"""The factory, the bots and the new screens, played with real keys and clicks. Usage: python3 test/plant.py folder [real]"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
from look import GROW,HQ,hq
UP="""()=>{const w=APP.world;w.s.cash=60000;for(const id of ['work','room','ship','botw','bfile','bsale','arip','hall','fsplit','fpow','fpow','fpow','fopen','fsort','ffile','fslv','fsell','fshow','fgrade','fboost','clip'])w.act('up',{id});w.s.cash=20000;APP.dirty=true}"""
LINE="""()=>{const w=APP.world,g=w,pk=w.s.packs[0].k,set=w.byKey.get(pk),key=w.shelf[set.i].find(p=>p.kind==='pack').key,bx=[...w.prod.values()].find(p=>p.kind==='box'&&w.open(p)).key,put=(t,i,j,d,o)=>{const r=w.act('fput',{t,i,j,d});if(r.no)throw new Error(t+i+','+j+r.no);if(o)w.act('fset',{id:r.id,...o});return r.id};
put('buy',1,8,3,{key,keep:0});for(let j=7;j>3;j--)put('belt',1,j,3);put('belt',1,3,0);put('belt',2,3,0);const r=put('rip',3,3,0);put('belt',4,3,0);put('sort',5,3,0,{f:'new'});put('file',6,3,0);put('belt',5,4,1);put('slv',5,5,1);put('belt',5,6,1);put('sort',5,7,1,{f:'v1'});put('belt',5,8,1);put('grade',5,9,1);put('sell',5,10,1);put('belt',4,7,2);put('bulk',3,7,2);put('belt',7,3,0);put('crate',8,3,0);
put('buy',12,1,2,{key:bx,keep:0});put('belt',11,1,2);put('open',10,1,2);put('belt',9,1,2);put('split',8,1,2);put('store',8,0,3);put('bridge',7,1,2);put('belt',6,1,2);put('crate',5,1,2);put('dock',11,9,2);put('belt',10,9,2);put('crate',9,9,2);put('post',12,10,3);put('gen',9,6,0);put('gen',10,6,0);put('boost',3,4,0);put('show',10,4,0);
for(let i=0;i<4;i++)w.act('fup',{id:r});for(let i=0;i<3000;i++)w.tick(.1);APP.dirty=true}"""
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,size=(1600,900)); PI=3.14159; p.evaluate(GROW); p.evaluate("APP.world.w.furn=APP.world.w.furn.filter(f=>f.t!=='cabinet')"); p.evaluate(UP); p.evaluate('APP.walk()'); until(p,"a.plant.on"); p.wait_for_timeout(4000 if not real else 40000)
        p.mouse.move(600,250)
        stand(p,-13,-1,PI/2,-.1); shot(p,'f0-empty'); stand(p,-14.5,-1,PI/2,-.75); p.keyboard.press('b'); until(p,"a.mode==='build'"); p.wait_for_timeout(600); print(A(p,'a.plant.aim&&[a.plant.aim.i,a.plant.aim.j]')); p.keyboard.press('2'); until(p,"a.plant.kindNow==='buy'"); stand(p,-14.5,-1,PI/2,-.75); print(A(p,'[a.mode,a.locked,a.plant.kindNow,!!a.plant.aim]')); p.mouse.down(); p.mouse.up(); until(p,'w.w.fb.length===1',9000); shot(p,'f1-build',900); p.keyboard.press('e'); until(p,"a.mode==='block'"); p.wait_for_selector('.pick .pc1'); shot(p,'f2-buyer',1500); p.locator('.pick .pc1').first.click(); until(p,'w.w.fb[0].key'); p.fill('#fq','surging'); p.wait_for_timeout(500); print('found',p.locator('.pick .pc1').count()); p.keyboard.press('Escape'); p.keyboard.press('Escape') if A(p,"a.mode==='block'") else 0; until(p,"a.mode==='build'")
        # a belt with the mouse held down
        d0=A(p,'w.w.fb.length'); p.keyboard.press('1'); stand(p,-14.5,1.5,PI/2,-.75); p.wait_for_timeout(500); p.mouse.down(); p.wait_for_timeout(300)
        for k in range(6): p.evaluate(f'APP.yaw={PI/2+.12*k}'); p.wait_for_timeout(500)
        p.mouse.up(); n=A(p,'w.w.fb.length'); print('belts',n-d0); assert n-d0>=2; p.keyboard.press('x'); until(p,f'w.w.fb.length==={n-1}'); p.keyboard.press('r'); p.keyboard.press('b'); until(p,"a.mode==='walk'"); assert not p.errs,p.errs
        p.evaluate("()=>{for(const b of [...APP.world.w.fb])APP.world.act('fdel',{id:b.id})}"); p.evaluate(LINE); p.wait_for_timeout(3000 if not real else 15000); print(A(p,"[w.frate(),w.power(),w.w.fb.map(b=>b.t+':'+(b.s||'')).join(' ')]"))
        for n,x,z,y,q in [('f3-hall',-13.2,-1.1,PI/2+.12,-.2),('f4-line',-21.5,1.2,.75,-.42),('f5-sort',-19.6,2.6,1.1,-.5),('f6-back',-25.4,4.3,-.95,-.22)]: stand(p,x,z,y,q); hq(p,n,1500)
        stand(p,-22,-2.2,.35,-.45); p.keyboard.press('b'); until(p,"a.mode==='build'"); p.keyboard.press('5'); shot(p,'f7-bar',1200); p.keyboard.press('b'); until(p,"a.mode==='walk'")
        # the bots
        for k in ('fetch','file','sale','post'): assert not A(p,f"w.act('bbuy',{{k:'{k}'}}).no"),k
        stand(p,3.1,-1.9,0,.05); hq(p,'g1-bots'); n=A(p,'w.w.pile.length'); p.evaluate("APP.askBot('file')"); until(p,f'w.w.pile.length<{n}'); p.evaluate("APP.askBot('post')"); p.wait_for_timeout(5000); stand(p,1.4,1.6,.5,.05); hq(p,'g2-work',500); assert not p.errs,p.errs
        # the computer
        p.evaluate("APP.ui.tab='bots';APP.pc()"); p.wait_for_selector('.bots'); shot(p,'h1-bots',900); p.evaluate("APP.ui.tab='fac';APP.ui.pc()"); shot(p,'h2-fac',900); p.evaluate("APP.ui.tab='up';APP.ui.ub='all';APP.ui.pc()"); shot(p,'h3-up',900)
        for k in ('fact','bots','era','stream'): p.evaluate(f"APP.ui.ub='{k}';APP.ui.pc()"); shot(p,'h4-'+k,700)
        p.evaluate("APP.ui.tab='home';APP.ui.pc()"); p.wait_for_timeout(1500); p.evaluate("document.querySelector('#pcb').scrollTop=9999"); shot(p,'h5-home',900); p.evaluate('APP.walk()')
        # an extra desk for a friend, and the new furniture
        p.evaluate("""()=>{const w=APP.world;w.w.furn=[['bench',-8.2,-2.2,0],['posters',-9,3.97,Math.PI,1.6],['clock',-7.2,3.96,Math.PI,1.75],['pennant',-10.6,3.97,Math.PI,2.2],['chair',-10.9,2.6,2.2],['fridge',-6.2,3.55,Math.PI],['arcade',-7.6,3.5,Math.PI],['wall4',-10.4,-3.88,0,1.5],['mach',-6.2,-3.4,0]].map(([t,x,z,r,y],i)=>({id:'z'+i,t,x,y:y||0,z,r,s:[]}));w.w.fb=w.w.fb;APP.dirty=true}"""); p.wait_for_timeout(500); stand(p,-8.8,-1.2,PI,-.05); hq(p,'i1-new'); stand(p,-8.6,2.6,.1,-.12); hq(p,'i2-new2'); stand(p,-8.2,-.9,0,-.5); until(p,"a.now?.h==='Extra ripping desk'"); p.keyboard.press('e'); until(p,"a.mode==='desk'&&a.bench.pull",90000); hq(p,'i3-desk',3000); p.keyboard.press('q'); until(p,"a.mode==='walk'"); p.evaluate('APP.world.crowd(4);APP.dirty=true'); stand(p,-3.4,3.1,-.75,-.2); hq(p,'i4-crowd'); assert not p.errs,p.errs
        p.evaluate('APP.world.crowd(1);APP.dirty=true'); stand(p,-2.6,9.2,-.2,.02); hq(p,'j1-front'); stand(p,-1,-.4,.2,.0); hq(p,'j2-books'); p.evaluate("APP.set('pick');APP.ui.arcade()"); shot(p,'j3-arcade',2500); print(p.errs); b.close(); print('plant ok')
