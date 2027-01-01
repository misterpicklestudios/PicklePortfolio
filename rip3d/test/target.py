"""The room is always drawn in the one target with smooth edges, frame after frame. Usage: python3 test/target.py"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
ROOM='''(q)=>{const a=APP,r=a.r,o=r.render,was=a.soft,l=[];a.soft=false;a.opt.gfx=q;a.optK='';a.useOpt(true);r.render=function(s,c){if(s===a.scene&&!s.overrideMaterial){const t=r.getRenderTarget();l.push([t?t.samples:-1,t===a.comp.renderTarget1?1:2])}return o.call(this,s,c)};for(let i=0;i<4;i++)a.frame(performance.now());r.render=o;const out={rooms:l,first:[a.comp.renderTarget1.samples,a.comp.renderTarget1.depthBuffer]};a.soft=was;a.optK='';a.useOpt(true);return out}'''
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,size=(640,360)); p.evaluate('APP.walk()'); until(p,"a.mode==='walk'")
        for q in (1,2): r=p.evaluate(ROOM,q); print(q,r); assert r['rooms']==[[4,2]]*4,'the room was drawn without smooth edges'; assert r['first']==[0,False]
        assert not p.errs,p.errs; print('target ok'); b.close()
