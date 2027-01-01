"""At the highest graphics level every shadow map is drawn once per frame, not again for the soft shade in the corners. Usage: python3 test/shadows.py"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
COUNT='''()=>{const a=APP,s=a.r.shadowMap,o=s.render;let n=0;a.soft=false;a.opt.gfx=2;a.optK='';a.useOpt(true);s.render=function(l,sc,c){if(l.length&&sc===a.scene&&(s.autoUpdate||s.needsUpdate))n++;return o.call(this,l,sc,c)};a.frame(performance.now());const one=n,ao=a.comp.passes.length;s.render=o;const on=s.enabled&&s.autoUpdate;a.soft=true;a.optK='';a.useOpt(true);return {one,ao,on}}'''
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,size=(640,360)); p.evaluate('APP.walk()'); until(p,"a.mode==='walk'"); r=p.evaluate(COUNT); print(r); assert r['ao']==3,'the soft shade is not on'; assert r['on'],'shadows were left switched off'; assert r['one']==1,'shadow maps drawn %s times in one frame'%r['one']; assert not p.errs,p.errs; print('shadows ok'); b.close()
