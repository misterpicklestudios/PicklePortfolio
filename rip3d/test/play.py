"""Plays Rip Room 3D from the first order to the binder, in a headless browser. Usage: python3 test/play.py [folder for screenshots] [real: use the real photos]"""
import http.server,threading,functools,os,sys,time,json,socket,subprocess
from playwright.sync_api import sync_playwright
out=sys.argv[1] if len(sys.argv)>1 else '/tmp'; real='real' in sys.argv; SLOW=bool(os.environ.get('RIP_SLOW')) # a computer with little power: light graphics, more time
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='dist'));threading.Thread(target=s.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{s.server_port}/'
def listen(cmd):
    'Starts a small server on a port that nobody uses, and waits until it answers: two tests can run next to each other. cmd(port) is how to start it. Gives the program and the port'
    x=socket.socket(); x.bind(('127.0.0.1',0)); q=x.getsockname()[1]; x.close(); v=subprocess.Popen(cmd(str(q)),stdout=subprocess.DEVNULL,start_new_session=True)
    for _ in range(1200):
        assert v.poll() is None,'the server for playing together stopped'
        try: socket.create_connection(('127.0.0.1',q),1).close(); return v,q
        except OSError: time.sleep(.05)
    raise Exception('the server for playing together does not answer')
def meet():
    'A meeting place of our own for playing together: the program (stop it with leave), and what the game has to know about it'
    v,q=listen(lambda q:['npx','peerjs','--port',q,'--path','/','--host','127.0.0.1']); return v,'globalThis.RIP_PEER={host:"127.0.0.1",port:%d,path:"/",secure:false,config:{iceServers:[]}};'%q
def leave(v):
    try: os.killpg(v.pid,15)
    except ProcessLookupError: pass
def fake(p):
    'Plain stand-ins for the photos, so the test needs no internet'
    def go(r):
        u=r.request.url; n=sum(map(ord,u)); card='scrydex' in u or 'tcgdex' in u; w,h=(500,698) if n%3 or card else (500,900)
        r.fulfill(content_type='image/svg+xml',headers={'access-control-allow-origin':'*'},body=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="hsl({n*37%360} 55% 55%)"/><rect x="30" y="60" width="{w-60}" height="{h*.45}" fill="hsl({n*91%360} 60% 75%)"/><circle cx="250" cy="{h*.3}" r="90" fill="hsl({n*53%360} 60% 40%)"/><text x="40" y="{h*.65}" font-size="42" font-family="sans-serif" fill="#fff">{n}</text></svg>')
    for d in ('tcgplayer-cdn.tcgplayer.com','images.scrydex.com','assets.tcgdex.net'): p.route(f'https://{d}/**',go)
def page(b,lang='en-US',size=(1280,720),init=''):
    c=b.new_context(viewport=dict(width=size[0],height=size[1]),locale=lang,bypass_csp=True); p=c.new_page(); p.errs=[]; p.on('pageerror',lambda e:p.errs.append(str(e))); p.on('console',lambda m:('Peer' in m.text and print(m.text[:160])) or m.type in('error',) and 'favicon' not in m.text and p.errs.append(m.text)); p.add_init_script('globalThis.RIP_TEST=1;'+('localStorage.getItem("pickle.rip3d.opt")||localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:0}));' if SLOW else '')+init)
    if not real: fake(p)
    p.goto(URL); p.wait_for_function('globalThis.APP&&document.querySelector("#play")',timeout=90000); return p
A=lambda p,x: p.evaluate('()=>{const a=APP,w=a.world;return '+x+'}')
def shot(p,n,wait=1500): p.wait_for_timeout(wait); p.screenshot(path=f'{out}/{n}.png',timeout=90000); print('shot',n,flush=True)
def until(p,x,t=60000):
    t*=3 if SLOW else 1
    try: p.wait_for_function('()=>{const a=APP,w=a.world;return '+x+'}',timeout=t)
    except Exception: print('STUCK ON',x,'\n  the game:',A(p,"JSON.stringify([a.mode,a.hand&&{t:a.hand.t,k:a.hand.k,id:a.hand.id},a.now&&[a.now.h,a.now.p,Object.keys(a.now)],a.pos,a.yaw,a.pitch,a.foot,document.activeElement?.outerHTML.slice(0,120),w.w.furn.map(f=>[f.id,f.t,f.s?.map(x=>x&&(x.id||x.key))]),[...document.querySelectorAll('.toast')].map(x=>x.textContent)])"),p.errs,flush=True); raise
def stand(p,x,z,yaw,pitch=0): p.evaluate(f'APP.pos.set({x},0,{z});APP.yaw={yaw};APP.pitch={pitch};APP.vel.set(0,0,0)'); p.wait_for_timeout(900)
ARGS=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b); PI=3.14159
        shot(p,'01-menu',4000); assert not p.errs,p.errs
        p.click('#play'); until(p,"a.mode==='walk'"); stand(p,1.4,2.2,-2.5+PI*.62); shot(p,'02-room'); assert not p.errs,p.errs
        # order a pack on the computer
        stand(p,3.4,1.15,-PI/2,-.25); until(p,"a.now?.h"); print(A(p,'a.now.h')); p.keyboard.press('e'); p.wait_for_selector('.pc .prods',timeout=20000); shot(p,'03-shop',2500); assert A(p,"document.querySelector('.fp b').textContent===a.ui.usd(w.tip(a.ui.shop))"); p.locator('.prods li button').first.click(); p.locator('#order').click(); until(p,'w.w.parcels.length===1'); assert A(p,'w.s.cash')<25; shot(p,'04-ordered',800); p.locator('.pc header .x').click(); until(p,"a.mode==='walk'")
        # the courier
        p.evaluate('APP.world.w.parcels[0].t=APP.world.w.min'); stand(p,2.7,5.3,PI,0); p.wait_for_function("document.querySelector('#toasts').textContent.includes('courier')",timeout=90000); shot(p,'05-van',100); stand(p,2.1,4.3,PI,-1.15); until(p,"a.now?.h==='Parcel'"); shot(p,'06-parcel',300); p.keyboard.press('e'); until(p,"a.hand?.t==='parcel'")
        stand(p,3.4,-1.55,-PI/2,-.35); until(p,"a.now?.h==='Your desk'"); shot(p,'07-carry',600); p.keyboard.press('e'); until(p,"a.mode==='desk'"); p.wait_for_timeout(2500); shot(p,'08-cut',200); p.mouse.click(640,300); until(p,'w.left()===1'); shot(p,'09-out',1200)
        until(p,'a.bench.hot.length&&a.desk.on',60000); shot(p,'10-pack',1500); p.mouse.move(500,330); p.mouse.down(); p.mouse.move(640,330,steps=5); shot(p,'11-tear',300); p.mouse.move(1000,330,steps=6); p.mouse.up(); until(p,'w.s.st.packs===1'); n=A(p,'w.w.pile.length'); print('cards',n); assert n>=9
        shot(p,'12-card',2500)
        for i in range(60):
            if A(p,'!a.desk.stack'): break
            p.keyboard.press('Space'); p.wait_for_timeout(350)
            if i==6: shot(p,'13-cards',200)
        shot(p,'14-sum',500); assert not p.errs,p.errs
        # what you pulled stays in sight, and comes up large under the mouse
        p.wait_for_selector('#pulls:not([hidden]) ol li'); assert A(p,'w.tops.length')==3 and abs(A(p,'w.pulls[0].v-w.pullv'))<.01; p.hover('#pulls ol li'); p.wait_for_selector('#peek:not([hidden]) strong'); p.mouse.move(700,20); until(p,"document.querySelector('#peek').hidden")
        # into the binder, by the bookcase
        p.wait_for_timeout(3000); p.keyboard.press('q'); until(p,"a.mode==='walk'"); stand(p,-4.6,-2.9,.3,-.1); until(p,"a.now?.p?.includes('Master')"); print(A(p,'a.now.h')); shot(p,'15-case',600); p.keyboard.press('e'); until(p,"a.mode==='binder'&&a.binder.set",30000); shot(p,'16-binder',3000); p.keyboard.down('Space'); until(p,'w.w.pile.length===0',90000); p.keyboard.up('Space'); shot(p,'17-filed',1500); assert A(p,'Object.keys(w.s.c[Object.keys(w.s.c)[0]]).length')>=8
        until(p,"[a.binder.L,a.binder.R].some(g=>g.userData.slots?.some(s=>s.mesh))"); x=A(p,"(()=>{const s=a.binder.L.userData.slots?.find(s=>s.mesh)||a.binder.R.userData.slots.find(s=>s.mesh),v=s.mesh.getWorldPosition(new s.mesh.position.constructor()).project(a.fgCam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]})()"); p.mouse.click(*x); shot(p,'18-zoom',2500); p.keyboard.press('Escape'); p.keyboard.press('Escape'); until(p,"a.mode==='walk'")
        # show a card on the wall shelf
        stand(p,-2.95,2.6,PI,0.02); until(p,"a.now?.h==='Empty place'"); p.keyboard.press('e'); p.wait_for_selector('.pc1'); shot(p,'19-pick',1200); p.locator('.pc1').first.click(); until(p,"w.w.furn[0].s.some(Boolean)"); shot(p,'20-shelf',3000); assert not p.errs,p.errs
        # the pull book, open beside the keyboard: every hit is in it, the most valuable first, and Escape closes it
        p.evaluate("(()=>{const w=APP.world,k=w.sets.find(s=>w.s.open[s.key]);const c=w.files.get(k.id).cards.filter(c=>c.p>1).slice(0,30).map((c,i)=>({c:{...c,k:'sar'},r:0,v:i+1}));w.bookIn('me',k,c);w.w.pb.l.push([0,'gone','1',3,1,'Card of a set that is gone','sar']);w.w.pb.n++})()"); stand(p,3.4,.68,-PI/2,-.72); until(p,"a.now?.h==='Pull book'"); p.keyboard.press('e'); p.wait_for_selector('.pullb li'); p.locator('.pullb .seg button').nth(1).click(); until(p,"document.querySelector('.pullb li b').textContent===a.ui.usd(Math.max(...w.w.pb.l.map(x=>x[3])))"); p.hover('.pullb li:nth-child(3)'); p.wait_for_selector('#bigpic:not([hidden]) strong'); shot(p,'20b-pull-book',900); p.mouse.move(640,3); p.click('#bpnext'); until(p,"a.ui.bpO.page===1"); p.keyboard.press('Escape'); until(p,"a.mode==='walk'&&document.querySelector('#win').hidden"); assert not p.errs,p.errs
        p.evaluate("APP.ui.tab='coll';APP.pc()"); p.wait_for_selector('#tobook'); p.click('#tobook'); p.wait_for_selector('.pullb li'); p.click('.pullb .x'); p.wait_for_selector('#tobook'); p.evaluate("APP.ui.tab='shop';APP.walk()"); until(p,"a.mode==='walk'"); assert not p.errs,p.errs
        # a promo: ordered loose, and the grandmaster view of the binder
        stand(p,3.4,1.15,-PI/2,-.25); until(p,"a.now?.h==='Computer'"); p.keyboard.press('e'); p.wait_for_selector('.pc .prods',timeout=20000); shot(p,'21-shop',1500); p.locator('.pcb > .seg button').nth(1).click(); p.wait_for_selector('.l1 .pc1'); shot(p,'22-promos',1500); p.locator('.l1 .pc1 button').first.click(); p.locator('#order').click(); until(p,'w.w.parcels.length===1&&w.w.parcels[0].cards.length===1'); p.locator('.pc nav button').nth(2).click(); shot(p,'23-collection',1500); p.locator('.pc nav button').nth(4).click(); shot(p,'24-upgrades',800); p.locator('.pc nav button').nth(5).click(); shot(p,'25-room',3000); p.locator('.pc header .x').click(); until(p,"a.mode==='walk'")
        p.evaluate("APP.act('open',{id:APP.world.w.parcels[0].id})"); p.evaluate('APP.world.w.parcels[0].at="porch"'); p.evaluate("APP.act('open',{id:APP.world.w.parcels[0].id})"); until(p,'w.w.pile.length===1'); p.evaluate('APP.openNew()'); until(p,"a.mode==='binder'&&a.binder.level==='grand'",30000); shot(p,'26-grand',2500); p.keyboard.press('Space'); until(p,'w.w.pile.length===0',30000); shot(p,'27-promo-in',1500); assert A(p,'w.counts(a.binder.set).grand[0]')==11 and A(p,'w.counts(a.binder.set).master[0]')==10; p.locator('#booktop .lvl').first.click(); until(p,"a.binder.level==='set'"); shot(p,'28-set',1200)
        # from the binder to a frame: the card goes along in your hand
        p.evaluate("(()=>{const b=APP.binder,i=b.list.findIndex(id=>APP.world.free(b.set.key,id)>0);b.jump(Math.floor(i/18))})()"); until(p,"!a.binder.busy&&[...(a.binder.L.userData.slots||[]),...(a.binder.R.userData.slots||[])].some(s=>s.mesh)"); p.wait_for_timeout(600)
        q=A(p,"(()=>{const s=[...(a.binder.L.userData.slots||[]),...(a.binder.R.userData.slots||[])].find(s=>s.mesh&&w.free(a.binder.set.key,s.id)>0),v=s.mesh.getWorldPosition(new s.mesh.position.constructor()).project(a.fgCam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]})()"); p.mouse.click(*q); p.wait_for_selector('#showit'); shot(p,'29-card',1200); p.click('#showit'); until(p,"a.hand?.t==='card'&&a.mode==='walk'"); stand(p,-2.95,2.6,PI,0.02); p.evaluate('APP.now=null'); until(p,"a.now?.h&&a.now.e"); p.wait_for_timeout(500); n=A(p,'w.w.furn[0].s.filter(Boolean).length'); p.keyboard.press('e'); p.wait_for_timeout(4000)
        if A(p,'w.w.furn[0].s.filter(Boolean).length')==n: print('E did nothing the first time, once more',flush=True); p.keyboard.press('e')
        until(p,f"w.w.furn[0].s.filter(Boolean).length==={n}+1||w.w.furn[0].s.filter(Boolean).length==={n}-1"); p.evaluate('APP.give(null)')
        # carry a binder to a stand
        until(p,"a.mode==='walk'"); p.evaluate("(()=>{const w=APP.world;w.w.loose.stand=1;APP.act('place',{t:'stand',x:-2,y:0,z:-.6,r:0})})()"); stand(p,-4.6,-2.9,.3,-.1); until(p,"a.now?.f"); p.keyboard.press('f'); until(p,"a.hand?.t==='book'"); shot(p,'30-carry-book',900); stand(p,-2,.35,0,-.5); until(p,"a.now?.h?.includes('Stand')"); p.keyboard.press('e'); until(p,"w.w.furn.at(-1).s[0]?.t==='book'"); shot(p,'31-stand',3000); until(p,"a.now?.h==='Delta Reign'"); p.keyboard.press('e'); until(p,"a.mode==='binder'&&a.binder.set"); p.wait_for_timeout(1200)
        for _ in range(20):
            if A(p,'a.binder.spread')>=1: break
            p.keyboard.press('ArrowRight'); p.wait_for_timeout(2500)
        # on a slow computer the page turns after we looked, and a second press turned one more: what counts is that the stand shows the page where we stopped
        p.wait_for_timeout(1500); until(p,'!a.binder.busy'); n=A(p,'a.binder.spread'); assert n>=1,n; p.keyboard.press('Escape'); until(p,f"a.mode==='walk'&&w.w.furn.at(-1).s[0].p==={n}"); assert A(p,'a.isAway(w.w.furn.at(-1).s[0].k)'); assert not p.errs,p.errs
        # a big collection: the list fills in by itself, and the game goes on
        p.evaluate("(()=>{const w=APP.world;for(const s of w.sets.slice(0,150))w.s.open[s.key]=1;w.dirty=true;APP.ui.tab='coll';APP.ui.csort='near';APP.pc()})()"); until(p,"document.querySelectorAll('.cset').length>=150&&!a.ui.rn&&!a.ui.rest.size&&w.sets.every(s=>!w.s.open[s.key]||w.counts(s))&&document.querySelectorAll('.cset .bar').length>=30",90000); shot(p,'32-big',1500); p.evaluate("APP.ui.csort='new';APP.walk()"); until(p,"a.mode==='walk'")
        print('fps', p.evaluate('new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>3000?r((n/3).toFixed(1)):requestAnimationFrame(f)};f()})')); q=A(p,'[Object.keys(w.w.qd).length,w.s.cash,w.quest().id]'); print(q); assert q[0]>=6; b.close(); print('played')
