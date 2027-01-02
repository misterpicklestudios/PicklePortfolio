"""Market, employees, card shows and the store, as you see them. Usage: python3 test/town.py [folder for screenshots]"""
from play import *
import math
PI=math.pi
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); p=page(b); p.wait_for_timeout(1500); p.click('#play'); until(p,"a.mode==='walk'")
    # some money, cards, packs and all upgrades that this needs; a day with a show
    p.evaluate("""(async()=>{const w=APP.world,l=w.sets.filter(s=>!s.promo&&s.pack&&s.lang==='en').slice(0,9);w.w.mk.s=4321;for(const s of l){w.s.open[s.key]=1;await APP.file(s.id)}w.s.cash=1e7;for(const id of ['work','room','ship','hall','desks','desks','desks','cam','light','coffee','tins','etb','box','regular','regular','quota','order','store','stand','cases','shopf','shelf','slv'])w.act('up',{id});w.s.cash=4000;for(const s of l.slice(0,4)){w.addPacks(s,14);for(let i=0;i<10;i++)w.act('rip',{k:s.key})}for(const x of [...w.w.pile])w.act('file',{k:x[0],id:x[1]});for(const s of w.sets)if(w.s.c[s.key]){for(const [id,e] of Object.entries(w.s.c[s.key]).sort((x,y)=>y[1][3]-x[1][3]).slice(0,4)){w.into(s.key,id,e[3]);w.into(s.key,id,e[3])}break}w.w.min=1440+7.9*60;w.events.length=0;APP.after()})()"""); until(p,'w.day()===2&&w.w.cv.length===3&&w.w.sh&&!w.w.sh.over')
    n=A(p,'w.left()'); p.evaluate("(()=>{const w=APP.world;for(let i=0;i<4;i++){if(!w.w.cv.length)w.w.cv=[w.sface(),w.sface()];w.act('hire',{id:w.w.cv[0].id})}const S=w.w.staff;S[1].job='desk';S[2].job='rip';w.s.stock[w.shelf[w.byKey.get(w.s.packs[0].k).i].find(p=>p.kind==='etb').key]=2;APP.after()})()"); assert A(p,'w.w.staff.length')==4
    # the computer
    for t,nm in () if 'short' in sys.argv else (('shop','t0-shop'),('market','t1-market'),('crew','t2-crew'),('shows','t3-shows'),('up','t4-up')):
        p.evaluate(f"APP.ui.tab='{t}';APP.ui.ub='show';APP.pc()"); p.wait_for_selector('#win.pc'); shot(p,nm,2500)
    p.evaluate("APP.ui.tab='shop';APP.ui.pc()"); most=p.evaluate("(()=>{const u=APP.ui,w=APP.world,q=w.shelf[u.shop.i].filter(x=>x.kind==='pack'&&w.mleft(x))[0];return q?[q.key,w.mleft(q)]:null})()")
    if most:
        for i in range(most[1]+3): p.evaluate("([k])=>{const b=[...document.querySelectorAll('.prods li')].find(l=>l.querySelector('.pm button:last-child:not(:disabled), .ad:not(:disabled)')&&l.textContent.includes(APP.world.prod.get(k).name));(b?.querySelector('.pm button:last-child')||b?.querySelector('.ad'))?.click()}",most)
        assert p.evaluate("([k])=>APP.ui.cart.get(k)||0",most)<=most[1]
    p.evaluate("APP.walk()")
    # the workroom
    p.evaluate("APP.world.w.min=1440+9.2*60"); until(p,"a.office.crew.size>=3",60000); p.wait_for_timeout(500 if 'short' in sys.argv else 9000); stand(p,-13.4,-1,PI/2,-.12); shot(p,'t5-workroom',2500); stand(p,-20.5,-1.4,.5,-.25); shot(p,'t6-desks',1500); until(p,'w.w.staff.some(c=>c.t>0)',120000); assert A(p,'w.left()')==n,'your own pile stays yours'
    p.evaluate("APP.pos.set(-18.9,0,-3);APP.yaw=0;APP.pitch=-.3"); until(p,"a.now?.h",20000); p.evaluate("APP.use('e')"); p.wait_for_selector('#win.crewp'); shot(p,'t7-crew-in-place',1200); p.evaluate("APP.walk()")
    # to the show
    stand(p,3.6,6.6,-.55+PI,-.02); shot(p,'t8-sign',1500); p.evaluate("APP.world.w.min=1440+10.1*60"); until(p,'w.showOn()'); p.keyboard.press('m'); p.wait_for_selector('#go-show:not(:disabled)'); assert p.evaluate("()=>{const u=APP.ui,b=document.querySelector('#go-show'),x=b.textContent;APP.world.w.min+=7;u.redraw();return b.isConnected&&b.textContent!==x}"),'another minute: other words on the same button'; shot(p,'t9-where',800); p.click('#go-show'); until(p,"a.places.at==='show'&&a.mode==='walk'"); assert A(p,'w.w.sh.paid')==1
    shot(p,'u0-hall',6000); T=A(p,"a.places.zones.show.tables.map(o=>[o.g.position.x,o.g.position.z])"); x,z=T[1]; stand(p,x,z+1.25,0,-.32); shot(p,'u1-table',5000)
    # buy the first thing you can aim at, haggle over the next
    got=False
    for dx in (-.78,-.26,.26,.78):
        p.evaluate(f"APP.pos.set({x+dx},0,{z+1.05});APP.yaw=0;APP.pitch=-.62"); p.wait_for_timeout(1500)
        if A(p,"!!a.now?.h&&/worth/.test(a.now.p||'')"):
            if not got: shot(p,'u2-aim',300); d=A(p,'w.w.n.deal1||0'); p.evaluate("APP.use('e')"); until(p,f"(w.w.n.deal1||0)==={d+1}"); got=True
            elif A(p,"!!a.now?.f"): p.evaluate("APP.use('f')"); p.wait_for_timeout(600)
    assert got,'nothing to buy at the table'
    # your own stand: rent it, fill it, stand behind it, answer
    X=A(p,"(()=>{const s=a.places.zones.show.stand;return [s.x,s.z]})()"); stand(p,X[0],X[1]+1.2,0,-.3); shot(p,'u3-free',1200); p.evaluate("APP.use('e')"); p.wait_for_selector('#win.stp'); p.click('[data-add=d]'); until(p,'w.w.sh.st.it.length>0'); p.click('[data-add=s]'); until(p,'w.w.sh.st.it.some(x=>x.ty==="s")'); shot(p,'u4-goods',1500); p.evaluate("APP.walk()"); stand(p,X[0],X[1]-1.1,PI,-.12); until(p,'a.places.mine&&w.manned("show")')
    p.evaluate("(()=>{const w=APP.world,S=w.w.sh.st;S.cu=[{c:'z1',ink:1,hat:1,kd:'o',i:S.it[0].i,p:1.5,at:w.w.min,sp:1},{c:'z2',ink:3,hat:2,kd:'s',it:{...w.shitem(20,.6),p:3},p:3,at:w.w.min,sp:2}]})()"); shot(p,'u5-behind',4500); k=A(p,'w.w.n.vend||0'); p.evaluate(f"(()=>{{const o=APP.places.cust.get('z1');if(o){{APP.yaw=Math.atan2(APP.pos.x-o.g.position.x,APP.pos.z-o.g.position.z);APP.pitch=-.2}}}})()"); p.wait_for_timeout(1200); print(A(p,'a.now&&[a.now.h,a.now.p]')); p.evaluate("APP.use('e')"); until(p,f'(w.w.n.vend||0)>{k}',20000)
    p.evaluate("APP.world.w.sh.fl=0"); until(p,"a.places.zones.show.tables.some(o=>o.hot)",20000); H=A(p,"a.places.zones.show.tables.filter(o=>o.hot).map(o=>[o.g.position.x,o.g.position.z])[0]"); stand(p,H[0],H[1]+2.2,0,.02); shot(p,'u6-flash',2500)
    # the store, after the show has closed by itself
    p.evaluate("APP.world.w.min=1440+18*60+1"); until(p,"a.places.at===''&&!a.places.busy",30000); assert A(p,"w.w.sh.over"); shot(p,'u7-home',2500); p.evaluate("(()=>{const w=APP.world;w.act('lease');w.act('goods',{at:'shop',all:'d'});w.act('goods',{at:'shop',all:'s'});w.w.staff[0].job='shop';w.w.min=2880+9.5*60;APP.after()})()"); p.evaluate("APP.places.go('shop')"); until(p,"a.places.at==='shop'&&!a.places.busy"); shot(p,'v0-store',6000); stand(p,102.6,61.6,.72,-.1); shot(p,'v1-store',2500); stand(p,100,56.7,PI,-.1); shot(p,'v2-counter',2500); p.evaluate("(()=>{const w=APP.world,S=w.w.shop;S.cu=[{c:'z5',ink:1,hat:1,kd:'b',i:S.it[0].i,p:1,at:w.w.min,sp:1}]})()"); until(p,"(w.w.shop.n||0)>0",120000); print('store sold',A(p,'w.w.shop.n'))
    p.evaluate("APP.places.go('')"); until(p,"a.places.at===''&&!a.places.busy"); assert A(p,"a.scene.children.filter(c=>!c.visible).length")<4; import press; bad=press.run(p); assert not bad,bad; assert not p.errs,p.errs; b.close(); print('town ok')
