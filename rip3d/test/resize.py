"""Another size of the window, or another graphics level, leaves nothing behind on the graphics card. Usage: python3 test/resize.py"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
# the shadows are drawn each time here: otherwise their shaders are made at the first thing that moves, somewhere halfway
HEAD='''const a=APP,was=[a.soft,a.opt.gfx],m=()=>[a.r.info.memory.textures,a.r.info.programs.length],go=()=>{for(let i=0;i<2;i++){a.house.sun.shadow.needsUpdate=a.house.spot.shadow.needsUpdate=true;a.frame(performance.now())}},lv=(q)=>{a.soft=false;a.opt.gfx=q;a.optK='';a.useOpt(true);go()},end=()=>{[a.soft,a.opt.gfx]=was;a.optK='';a.useOpt(true)};'''
SIZE='(q)=>{'+HEAD+'''lv(q);const n=m(),l=[],W=innerWidth;for(let i=0;i<12;i++){Object.defineProperty(globalThis,'innerWidth',{value:W-(i%3)*20,configurable:true,writable:true});a.size();go();l.push(m())}Object.defineProperty(globalThis,'innerWidth',{value:W,configurable:true,writable:true});a.size();go();const c=a.comp,b=a.r.domElement,fit=!c||[c.renderTarget2.width,c.renderTarget2.height].join()===[b.width,b.height].join();end();return {before:n,after:l,fit}}'''
LEVELS='()=>{'+HEAD+'''for(let i=0;i<2;i++)for(const q of [0,1,2])lv(q);/* going back from the highest to the lowest makes a few shaders once */const n=m(),l=[];for(let i=0;i<6;i++){for(const q of [0,1,2])lv(q);l.push(m())}end();return {before:n,after:l}}'''
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,size=(640,360)); p.evaluate('APP.walk()'); until(p,"a.mode==='walk'"); p.wait_for_timeout(4000); bad=[]
        def check(name,r):
            print(name,'pictures and shaders before',r['before'],'after',r['after'],flush=True)
            first,rest=r['after'][1],r['after'][2:] # a shadow that is only drawn when something moves makes its shaders a little later, once. After that nothing may be added
            if not all(x[0]<=first[0] and x[1]<=first[1] for x in rest) or first[1]>r['before'][1]+4 or first[0]>r['before'][0]+2 or not r.get('fit',True): bad.append(name)
        for q in (0,1,2): check(f'12 sizes at level {q}:',p.evaluate(SIZE,q))
        check('6 times through all levels:',p.evaluate(LEVELS)); assert not bad,('something stays behind',bad); assert not p.errs,p.errs; print('resize ok'); b.close()
