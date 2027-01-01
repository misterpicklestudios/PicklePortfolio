"""The moment for a really big hit: alone, skipped, small, off, in auto open, with less movement, and with a friend in the room. Usage: python3 test/bighit.py [folder for screenshots]"""
import subprocess
from play import *
# The last card of the next pack is a big hit, by the rule of the room itself. HOLD stops the clock of the moment, for a picture
SET="""(n=>{const w=APP.world,s=w.sets.find(s=>s.lang==='en'&&s.name===n);w.s.open[s.key]=1;return APP.file(s.id).then(()=>{const real=w.roll;w.roll=function(...a){const l=real.apply(w,a);if(a[0]===s&&globalThis.FORCE){const best=w.files.get(s.id).cards.slice().sort((a,b)=>b.p-a.p)[0];l[l.length-1]={c:best,r:0};delete l.god;delete l.demi}return l};globalThis.FORCE=1;w.s.packs=[];w.addPacks(s,40);APP.after();if(!APP.moment.held){const mo=APP.moment,t=mo.tick.bind(mo);mo.held=1;mo.tick=()=>{if(globalThis.HOLD!=null&&mo.on)mo.t0=Math.max(mo.t0,performance.now()-Math.max(0,HOLD-mo.t)*1000);t()}}})})"""
STATE="JSON.stringify([a.scene.children.length,a.holder.children.length,(()=>{let l=0;a.scene.traverseVisible(o=>{if(o.isLight)l++});return l})(),document.body.className,a.moment.g.parent===null,!!document.querySelector('#big:not([hidden])'),document.querySelector('#bigdim').style.opacity||'0',a.bench.glow.distance,a.moment.dim])"
def ready(p): until(p,'a.desk.on&&a.bench.pull',90000)
def to_big(p):
    'Rip the pack and go on until the big hit lies there, still face down'
    ready(p); n=A(p,'w.s.st.packs'); p.keyboard.press('Space'); until(p,f'a.desk.stack&&w.s.st.packs==={n+1}',90000)
    for _ in range(60):
        until(p,'a.bench.hot.length',90000)
        if A(p,"a.desk.stack?.filter(m=>!a.desk.done.includes(m)).length===1"): break
        n=A(p,'a.desk.done.length'); p.keyboard.press('Space'); until(p,f'a.desk.done.length>{n}',60000)
    until(p,"a.bench.hot.length&&document.querySelector('#label').textContent==='? ? ?'"); p.wait_for_timeout(300)
def next_pack(p):
    for _ in range(200):
        if A(p,'a.desk.on&&!a.desk.torn&&!!a.bench.pull||(a.desk.torn&&a.bench.hot.length&&a.bench.press(),false)'): return
        p.wait_for_timeout(400)
    raise AssertionError('no next pack')
def alone(b):
    p=page(b); p.evaluate(SET+"('Evolving Skies')"); p.evaluate('APP.walk()'); until(p,"a.mode==='walk'"); p.evaluate('APP.sit()'); to_big(p); was=A(p,STATE); progs=A(p,'a.r.info.programs.length'); lights=A(p,'[...a.furn.values()].map(o=>o.g.userData.light?.intensity||0).join()'); shot(p,'h0-before',300)
    assert not A(p,'!!a.moment.on'); p.evaluate('globalThis.HOLD=.85'); p.keyboard.press('Space'); until(p,'a.moment.on&&a.moment.t>=.85-.01'); assert A(p,"document.querySelector('#big').hidden"),'the name may not be there before the card is'; assert A(p,'a.desk.stack.at(-1).rotation.y')>3; shot(p,'h1-tension',300)
    p.evaluate('globalThis.HOLD=1.12'); until(p,'a.moment.t>=1.12-.01'); assert A(p,"document.querySelector('#big').hidden"); shot(p,'h2-turn',300); p.evaluate('globalThis.HOLD=1.9'); until(p,'a.moment.t>=1.9-.01'); x=p.inner_text('#big'); print(x.replace('\n',' | ')); assert 'Evolving Skies' in x and '$' in x and 'VMAX' in x; assert A(p,'a.moment.dim')<.3; shot(p,'h3-card',300); p.evaluate('globalThis.HOLD=2.55'); until(p,'a.moment.t>=2.55-.01'); shot(p,'h4-hold',300)
    p.evaluate('globalThis.HOLD=null'); until(p,'!a.moment.on',9000); p.wait_for_timeout(600); assert A(p,STATE)==was,(was,A(p,STATE)); assert A(p,'[...a.furn.values()].map(o=>o.g.userData.light?.intensity||0).join()')==lights; assert A(p,'a.r.info.programs.length')<=progs,'nothing new to build at the moment itself'; assert A(p,'!!a.desk.stack'),'the card waits for you'; shot(p,'h5-after',300)
    # a click skips it, and the card stays on the mat
    next_pack(p); to_big(p); p.keyboard.press('Space'); until(p,'a.moment.on'); t=time.time(); p.keyboard.press('Space'); until(p,'!a.moment.on'); print('skipped in',round(time.time()-t,2)); p.wait_for_timeout(500); assert A(p,'!!a.desk.stack&&a.desk.stack.at(-1).rotation.y<1'); assert A(p,STATE)==was,(was,A(p,STATE))
    # getting up in the middle of it
    next_pack(p); to_big(p); p.keyboard.press('Space'); until(p,'a.moment.on'); p.keyboard.press('q'); until(p,"a.mode==='walk'&&!a.moment.on"); p.wait_for_timeout(500); assert A(p,'a.moment.g.parent===null&&a.moment.dim===1&&document.body.className==="walk"')
    # how long the pictures take, before and during
    p.evaluate('APP.sit()'); to_big(p); T="new Promise(r=>{const l=[];let t=performance.now(),n=0;const f=()=>{const q=performance.now();l.push(q-t);t=q;++n<%d?requestAnimationFrame(f):r(l.slice(1).sort((a,b)=>a-b))};requestAnimationFrame(f)})"; q=lambda l:(round(l[len(l)//2]),round(l[-1])); n0=q(p.evaluate(T%30)); p.keyboard.press('Space'); until(p,'a.moment.on'); n1=q(p.evaluate(T%12)); print('a picture takes (middle, longest), ms: before',n0,'during',n1)
    # small, and off
    for v,name in [(1,'h6-small'),(0,'h7-off')]:
        next_pack(p); p.evaluate(f'APP.opt.big={v}'); to_big(p); p.evaluate('globalThis.HOLD=.5'); p.keyboard.press('Space'); until(p,'a.desk.stack.at(-1).rotation.y<1.5'); p.wait_for_timeout(300); k=A(p,'a.moment.on&&a.moment.on.kind'); assert k==('small' if v else None),k; assert A(p,'document.body.className')=='desk'; shot(p,name,200); p.evaluate('globalThis.HOLD=null'); until(p,'!a.moment.on')
    # auto open does not stop for it: easy, fast and turbo
    p.evaluate('APP.opt.big=2'); next_pack(p); p.evaluate("globalThis.KINDS=[];(()=>{const m=APP.moment,s=m.small.bind(m);m.small=(...a)=>{KINDS.push('small');s(...a)}})()")
    for n in (2,3):
        c=A(p,'w.s.st.packs'); p.evaluate(f'KINDS.length=0;APP.desk.setAuto({n})'); until(p,f'w.s.st.packs>={c+4}&&KINDS.length>=2',120000); assert A(p,"a.moment.on?.kind!=='full'&&document.body.className==='desk'"); n==3 and (until(p,"!document.querySelector('#big').hidden"),shot(p,'h8-turbo',100))
    p.evaluate('APP.desk.setAuto(0)'); p.keyboard.press('q'); until(p,"a.mode==='walk'")
    # a dear promo out of a box, of a set whose cards are not read yet
    K=A(p,"[...w.prod.values()].find(q=>w.promosIn(q)?.ids.length===1&&!w.files.has(q.set.id)&&(w.promo.sets[q.set.id]||[]).some(c=>String(c[0])===w.promosIn(q).ids[0]&&c[4]>=150)).key"); p.evaluate(f"(()=>{{const w=APP.world;w.s.packs=[];w.s.stock['{K}']=1;KINDS.length=0;APP.after();APP.set('desk');APP.desk.product(w.prod.get('{K}'))}})()")
    for _ in range(120):
        if A(p,'KINDS.length>0'): break
        p.evaluate('APP.bench.hot.length&&APP.bench.press()'); p.wait_for_timeout(500)
    assert A(p,'KINDS.length')==1,'the promo has its note'; shot(p,'h8b-promo',600); p.keyboard.press('q'); until(p,"a.mode==='walk'")
    # the switch in the settings
    p.evaluate('APP.menu();APP.ui.sets()'); shot(p,'h9-settings',500); p.locator('.form .seg').nth(1).locator('button').first.click(); assert A(p,'a.opt.big')==0; assert not p.errs,p.errs; p.close()
def calm(b):
    'Less movement: no paper, no swinging, the same card and words'
    p=page(b,init='localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:0}));'); p.emulate_media(reduced_motion='reduce'); p.evaluate(SET+"('Base Set')"); p.evaluate('APP.walk()'); p.evaluate('APP.sit()'); to_big(p); p.evaluate('globalThis.HOLD=1.9'); p.keyboard.press('Space'); until(p,'a.moment.on&&a.moment.t>=1.9-.01'); assert A(p,'!a.moment.paper.visible&&!a.moment.dust.visible'); assert 'Charizard' in p.inner_text('#big'); shot(p,'h10-calm',200); p.evaluate('globalThis.HOLD=null'); until(p,'!a.moment.on'); assert not p.errs,p.errs; p.close()
def together(b):
    I='globalThis.RIP_RELAY="";globalThis.RIP_PEER={host:"127.0.0.1",port:9555,path:"/",secure:false,config:{iceServers:[]}};'; o=lambda n:I+'localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:0,name:"%s"}));'%n; a=page(b,init=o('Host'),size=(960,600)); g=page(b,init=o('Guest'),size=(960,600)); a.click('#win button:nth-of-type(2)'); a.click('#host'); a.wait_for_selector('#code',timeout=60000); code=a.inner_text('#code'); a.evaluate(SET+"('Evolving Skies')"); g.click('#win button:nth-of-type(2)'); g.fill('#joincode',code); g.click('.net form button'); until(g,"a.net.role==='guest'&&a.mode==='walk'"); a.locator('.net .x').click(); until(a,"a.mode==='walk'&&w.w.st.length===1")
    g.evaluate("(()=>{const m=APP.moment,t=m.tick.bind(m);m.tick=()=>{if(globalThis.HOLD!=null&&m.on)m.t0=Math.max(m.t0,performance.now()-Math.max(0,HOLD-m.t)*1000);t()}})()"); stand(a,2.6,.6,-1.2,-.2); assert g.evaluate("APP.act('bighit',{v:1e6})")=={'no':'none'}
    # the guest has one at the desk of the house; the host walks around and only sees and hears it
    g.evaluate('APP.sit("")'); until(g,"a.mode==='desk'"); to_big(g); assert not A(a,'!!a.moment.on') and 'big hit' not in a.inner_text('#toasts'),'not before the card is turned'; a.evaluate('globalThis.HOLD=.6'); g.evaluate('globalThis.HOLD=1.9'); g.keyboard.press('Space'); until(a,"a.moment.on?.kind==='far'&&a.moment.t>=.6-.01"); until(g,'a.moment.t>=1.9-.01'); x=a.inner_text('#toasts'); print(x); assert 'Guest has a big hit' in x and '$' in x; assert A(a,"a.mode==='walk'&&!document.body.classList.contains('bigon')"); a.screenshot(path=f'{out}/h11-host-sees.png'); g.screenshot(path=f'{out}/h12-guest.png'); a.evaluate('globalThis.HOLD=null'); g.evaluate('globalThis.HOLD=null'); until(a,'!a.moment.on&&a.moment.g.parent===null&&a.bench.glow.distance<1'); until(g,'!a.moment.on')
    # and the other way round, while the guest is ripping too: a message, and nothing is taken away
    next_pack(g); sid=A(a,'w.w.st[0].id'); a.evaluate(f"APP.sit('{sid}')"); until(a,"a.mode==='desk'"); to_big(a); n=A(g,'a.desk.run'); a.keyboard.press('Space'); g.wait_for_function("document.querySelector('#toasts').textContent.includes('Host has a big hit')",timeout=60000); assert A(g,"a.mode==='desk'&&!a.moment.on")and A(g,'a.desk.run')==n; assert not a.errs and not g.errs,(a.errs,g.errs); a.close(); g.close()
if __name__=='__main__':
    srv=subprocess.Popen(['npx','peerjs','--port','9555','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL); only=os.environ.get('ONLY','')
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(args=ARGS+['--disable-features=WebRtcHideLocalIpsWithMdns'])
            for t in (alone,calm,together):
                if not only or t.__name__ in only: print('--',t.__name__,flush=True); t(b)
            b.close(); print('big hits ok')
    finally: subprocess.run(['pkill','-f','peerjs'])
