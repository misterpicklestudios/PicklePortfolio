"""Every desk opens packs from the same pile, whichever way it stands. Usage: python3 test/desks.py [folder for screenshots]"""
from play import *
def rip(p,n):
    until(p,"a.desk.on&&a.bench.pull",90000); p.wait_for_timeout(700); p.mouse.move(500,330); p.mouse.down(); p.mouse.move(640,330,steps=5); p.mouse.move(1000,330,steps=6); p.mouse.up(); until(p,f'w.s.st.packs==={n}'); until(p,'a.desk.stack')
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); p=page(b); p.wait_for_timeout(1500); p.click('#play'); until(p,"a.mode==='walk'"); PI=3.14159; done=0
    p.evaluate("(async()=>{const w=APP.world,l=w.sets.filter(s=>!s.promo&&s.pack).slice(0,14);for(const s of l){w.s.open[s.key]=1;await APP.file(s.id);w.addPacks(s,3)}w.lv('room')||(w.s.up?0:0);[[-2.2,1.2,0],[-.4,-1.6,3.14159],[1.2,.8,1.5708]].forEach(([x,z,r],i)=>w.w.furn.push({id:'t'+i,t:'bench',x,y:0,z,r,s:[]}));APP.after()})()"); until(p,"[...a.furn.values()].filter(o=>o.t==='bench').length===3"); stand(p,2.2,3,.55,-.3); shot(p,'d0-room',2500)
    all=A(p,'w.left()'); assert all==42
    for i,(x,z,r) in enumerate([(-2.2,1.2,0),(-.4,-1.6,PI),(1.2,.8,PI/2),(None,)*3]):
        if x is None: stand(p,3.4,-1.55,-PI/2,-.35)
        else:
            import math; stand(p,x+math.sin(r)*.95,z+math.cos(r)*.95,r,-.38)
        until(p,"a.now?.e&&a.now.p?.includes('Packs')"); print(i,A(p,'[a.now.h,a.now.p]')); p.keyboard.press('e'); until(p,"a.mode==='desk'"); assert p.locator('.piles button').count()==14,'all sets in the bar'
        # pick another set in the bar, then open it by hand
        until(p,"a.desk.on&&a.bench.pull",90000); p.locator('.piles button').nth(12).scroll_into_view_if_needed(); p.locator('.piles button').nth(12).click(); p.wait_for_timeout(300); until(p,"document.querySelectorAll('.piles button')[12].classList.contains('on')"); done+=1; rip(p,done); shot(p,f'd{i+1}-desk',1200); assert A(p,'w.left()')==all-done
        # a friend takes a pack meanwhile: the bar follows
        if i==0: p.evaluate("(()=>{const w=APP.world;w.usePacks(w.s.packs[5].k,1);APP.after()})()"); all-=1; p.wait_for_function("n=>document.querySelector('#deskbar > span').textContent.includes(n)",arg=str(all-done),timeout=30000)
        p.keyboard.press('q'); until(p,"a.mode==='walk'"); p.wait_for_timeout(500)
    # auto open: easy and fast click for you, turbo rips whole packs; and nothing is made again for every pack
    p.evaluate("APP.sit('t1')"); until(p,"a.mode==='desk'"); n=A(p,'w.s.st.packs'); p.keyboard.press('a'); p.keyboard.press('a'); until(p,'a.desk.auto===2'); until(p,f'w.s.st.packs>={n+2}',90000); p.locator('.auto button').nth(3).click(); until(p,f'w.s.st.packs>={n+7}',90000); g=A(p,'a.r.info.programs.length'); until(p,f'w.s.st.packs>={n+12}',90000); assert A(p,'a.r.info.programs.length')-g<=3; assert A(p,'w.pulln')==A(p,'w.s.st.packs'); shot(p,'d5-turbo',300); p.locator('.auto button').first.click(); until(p,'a.desk.auto===0'); p.wait_for_timeout(1500); n=A(p,'w.s.st.packs'); p.wait_for_timeout(3000); assert A(p,'w.s.st.packs')==n; p.keyboard.press('q'); until(p,"a.mode==='walk'")
    # an empty pile fills up while you sit there: the first pack comes by itself. And the last one is taken while it lies in front of you
    p.evaluate("(()=>{const w=APP.world;w.s.packs=[];APP.after()})()"); p.evaluate("APP.sit('t1')"); until(p,"a.mode==='desk'"); until(p,'a.desk.idle'); assert not A(p,'a.desk.on'); p.evaluate("(()=>{const w=APP.world;w.addPacks(w.sets.find(s=>w.s.open[s.key]),1);APP.after()})()"); until(p,'a.desk.on&&a.bench.pull',30000); p.evaluate("(()=>{const w=APP.world;w.s.packs=[];APP.after()})()"); until(p,'!a.desk.on',30000); assert not p.errs,p.errs; import spare; spare.check(p,A,until,shot); b.close(); print('desks ok')
