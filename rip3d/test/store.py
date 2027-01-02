"""Your store: shelves, backroom and inventory, as you see them. Usage: python3 test/store.py [folder for screenshots]"""
from play import *
import math
PI=math.pi
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); p=page(b); p.wait_for_timeout(1500); p.click('#play'); until(p,"a.mode==='walk'")
    p.evaluate("""(async()=>{const w=APP.world,l=w.sets.filter(s=>!s.promo&&s.pack&&s.lang==='en').slice(0,7);for(const s of l){w.s.open[s.key]=1;await APP.file(s.id)}w.s.cash=9000;Object.assign(w.s.up,{work:1,room:1,stand:1,cases:1,shopf:1,shelf:5,order:1,tins:1,etb:1,box:1,store:1});for(const s of l){w.addPacks(s,22);for(let i=0;i<9;i++)w.act('rip',{k:s.key});for(const q of w.shelf[s.i].filter(q=>['blister','tin','etb','box','collection','bundle'].includes(q.kind)).slice(0,5))w.s.stock[q.key]=5}for(const x of [...w.w.pile])w.act('file',{k:x[0],id:x[1]});let n=0;for(const k in w.s.c)for(const [id,e] of Object.entries(w.s.c[k]).sort((x,y)=>y[1][3]-x[1][3]).slice(0,6)){w.into(k,id,e[3]);w.into(k,id,e[3]);if(n++<14)w.s.slabs.push({sid:w.s.sid++,k,id,n:'',g:8+n%3,v:20+n,raw:5})}w.w.min=1440+9.5*60;w.act('lease');w.w.shop.au=0;APP.after()})()"""); until(p,'w.w.shop')
    p.evaluate("APP.places.go('shop')"); until(p,"a.places.at==='shop'&&!a.places.busy"); assert A(p,'a.places.zones.shop.units.length')==11
    # the inventory: everything to the backroom with the buttons
    p.evaluate("APP.set('pick');APP.ui.stock('inv')"); p.wait_for_selector('#win.stk'); shot(p,'x0-inventory',2500)
    for k in ('pack','sealed','slab','card'): p.click(f'[data-bring={k}]'); p.wait_for_timeout(500)
    until(p,'w.backn()>60'); p.fill('.skf input','zzzz'); assert p.locator('.skt tbody tr').count()==0; p.fill('.skf input',''); shot(p,'x1-backroom-full',1500)
    p.evaluate("APP.ui.stock('shelves')"); p.click('#skarr'); until(p,'w.w.shop.it.length>40'); shot(p,'x2-shelves',2500); p.click('[data-unit="0"]'); p.wait_for_selector('#skfillu'); shot(p,'x3-one-shelf',2000)
    n=A(p,'w.onUnit(0).length'); p.click('.ski .pm button:first-child'); until(p,f'w.onUnit(0).length==={n-1}'); q=A(p,'Object.keys(w.w.shop.px||{}).length'); p.click('.ski .pm.pr button:last-child'); until(p,f'Object.keys(w.w.shop.px||{{}}).length==={q+1}'); p.evaluate("APP.ui.stock('set')"); shot(p,'x4-settings',800); p.evaluate("(()=>{const w=APP.world,S=w.w.shop;S.dy=[[1,42.5,6]];for(const x of S.it.slice(0,9))w.shsale(x,w.stval(x));APP.ui.stock('sales')})()"); assert p.locator('.days > div').count()==2; shot(p,'x5-sales',1500); p.evaluate('APP.walk()')
    # as it looks
    p.wait_for_timeout(9000); stand(p,102.4,63.2,.5,-.08); shot(p,'y0-store',5000); stand(p,99.2,63.6,-.15,-.1); shot(p,'y1-store',2500); stand(p,97.4,60.4,PI/2,-.12); shot(p,'y2-left',3000); stand(p,102.6,60,-PI/2,-.12); shot(p,'y3-right',3000)
    until(p,"a.now?.h",20000); print(A(p,'[a.now.h,a.now.p,a.now.k]')); p.evaluate("APP.use('e')"); p.wait_for_selector('#win.stk'); p.evaluate('APP.walk()')
    stand(p,96.1,56.6,0,-.05); shot(p,'y4-door',2500); stand(p,97.6,54.6,-.6,-.1); shot(p,'y5-backroom',7000); stand(p,100.6,53.6,0,-.1); shot(p,'y6-racks',3000); until(p,"a.now?.h",20000); print(A(p,'[a.now.h,a.now.p]'))


    # a customer goes to the shelf first
    stand(p,100,56.7,PI,-.1); until(p,'w.manned("shop")'); p.evaluate("(()=>{const w=APP.world,S=w.w.shop,x=S.it.find(y=>y.u===4)||S.it[0];S.cu=[{c:'z9',ink:2,hat:1,kd:'o',i:x.i,p:2,at:w.w.min+9,sp:1}]})()"); until(p,"a.places.cust.get('z9')"); assert A(p,"a.places.cust.get('z9').g.userData.way.length")>1; until(p,"a.places.cust.get('z9')?.b",30000); shot(p,'y7-customer',2500)
    assert A(p,"a.places.pr&&a.places.pr.geometry.index.count/6===[...a.places.items.values()].filter(o=>o.txt).length"),'every thing its price'
    # a box that came without its photo is made again when the photo is there
    n=A(p,'a.places.items.size'); assert A(p,"(()=>{const P=a.places,o=[...P.items.values()].find(o=>o.m?.userData.prod),k=o.m.userData.prod,b=[...P.items].filter(([,o])=>o.m?.userData.prod===k).length;P.again(new Set([k]));return P.items.size})()")<n; until(p,f'a.places.items.size==={n}')
    print('draw calls',A(p,'a.r.info.render.calls')); p.evaluate("APP.places.go('')"); until(p,"a.places.at===''&&!a.places.busy"); assert not p.errs,p.errs; b.close(); print('store ok')
