"""The bookcase: the picture with the backs of the binders grows with them, one change sends one back, and new binders come a few at a time. Usage: python3 test/backs.py [folder for screenshots]"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
COUNT='''()=>{const g=APP.r.getContext(),f=g.texSubImage2D;globalThis.UP=[];g.texSubImage2D=function(...a){const s=a.at(-1);if(s&&s.width===85&&s.height===341)UP.push(1);else if(s&&s.width>=4096)UP.push(9999);return f.apply(this,a)}}'''
OPEN='''(n)=>{const w=APP.world;for(const s of w.sets.slice(0,n))w.s.open[s.key]=1;APP.dirty=true}'''
FULL='a.shelfSets.length>={0}&&a.shelfSets.every(s=>a.backs.ready.has(s.key))&&!a.backs.todo.size'
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,size=(960,540)); p.evaluate(COUNT); p.evaluate('APP.walk()'); until(p,"a.mode==='walk'"); stand(p,-1.2,-.6,.45,-.05); until(p,FULL.format(1)); assert A(p,'[a.backs.wide,a.backs.high]')==[1024,512]
        p.wait_for_timeout(1500); p.evaluate('UP.length=0'); p.evaluate("()=>{const w=APP.world,s=APP.shelfSets[0];w.w.lvl[s.key]={set:1};APP.dirty=true}"); until(p,'UP.length>0'); p.wait_for_timeout(1500); n=A(p,'UP'); print('one back changed, sent:',n); assert n==[1]
        p.evaluate("()=>{globalThis.F=[];const f=APP.backs.frame.bind(APP.backs);APP.backs.frame=()=>{const n=UP.length,r=f();F.push(UP.length-n);return r}}")
        for k,wide,high in ((30,1024,1024),(60,2048,1024),(150,4096,2048),(400,4096,3072)):
            p.evaluate('F.length=0'); p.evaluate(OPEN,k); until(p,FULL.format(k)); print(k,'binders, picture',A(p,'[a.backs.wide,a.backs.high]'),'most in one frame',A(p,'Math.max(...F)')); assert A(p,'[a.backs.wide,a.backs.high]')==[wide,high] and A(p,'Math.max(...F)')<=12; shot(p,f'backs-{k}',800)
        # every binder has its own back: the picture of the label is that of its set
        assert A(p,"new Set(a.shelfSets.map(s=>a.backs.uv(s.key).join())).size===a.shelfSets.length"); assert A(p,"a.shelfSets.every((s,i)=>Math.abs(a.labels.geometry.attributes.uv.getX(i*4)-a.backs.uv(s.key)[0])<1e-6&&Math.abs(a.labels.geometry.attributes.uv.getY(i*4)-a.backs.uv(s.key)[1])<1e-6)")
        # the graphics card stops and comes back: everything is painted again
        p.evaluate("()=>{UP.length=0;APP.r.domElement.dispatchEvent(new Event('webglcontextrestored'))}"); until(p,'UP.length>=400'); until(p,FULL.format(400)); assert not p.errs,p.errs; print('backs ok'); b.close()
