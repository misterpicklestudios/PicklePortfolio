"""Auto graphics in the game itself: the one move of old options, less when it is slow, the words in the settings, and a chosen level that stays. Usage: python3 test/auto.py [folder for screenshots]"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
INIT='globalThis.RIP_PACE=1;localStorage.getItem("pickle.rip3d.opt")||localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:2,ink:4,hat:0,mouse:1.5}));'
# As if this were a real graphics card, with made-up times: 16 pictures a second. The game's own loop stands still meanwhile
SLOW1='''()=>{const a=APP,P=a.pace;a.soft=P.still=false;P.gpu='GeForce RTX';P.choose('a');a.optK='';a.useOpt();const own=a.adapt.bind(a);a.adapt=()=>0;let t=1e6;a.ad=t;const l=[];const now=()=>[a.opt.gfx,a.r.getPixelRatio(),!!a.comp,a.comp?.renderTarget2.width,a.house.sun.shadow.mapSize.x];l.push(now());for(let i=0;i<400&&a.opt.gfx===2;i++){t+=60;own(t)}a.frame(performance.now());l.push(now());for(let i=0;i<800;i++){t+=60;own(t)}a.frame(performance.now());l.push(now());l.push(JSON.parse(localStorage.getItem('pickle.rip3d.opt')).auto);a.soft=P.still=true;a.adapt=own;a.optK='';a.useOpt(true);return l}'''
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,size=(1280,720),init=INIT); o=A(p,'a.opt'); print(o); assert o['auto']['on'] and o['mouse']==1.5
        p.evaluate('APP.ui.sets()'); assert p.locator('.seg button[aria-pressed=true]').first.inner_text()=='Auto'; assert 'Auto picked Low' in p.inner_text('#win'); shot(p,'auto-settings',600)
        p.evaluate('APP.walk()'); until(p,"a.mode==='walk'"); l=p.evaluate(SLOW1); print(l); assert l[0][0]==2 and l[0][4]==4096; assert l[1][0]==1 and l[1][2] and l[1][4]==2048; assert l[2][1]<1 and l[2][3]==int(1280*l[2][1]); assert l[3]['on'] and l[3]['low']==1; assert not p.errs,p.errs
        # nobody sees the room, so it is not drawn: that is no reason to draw more
        assert p.evaluate("()=>{const P=APP.pace,o=P.step,l=[];P.step=function(d,j,m){l.push(!!m);return 0};APP.adapt(performance.now());APP.unseen=true;APP.adapt(performance.now());APP.unseen=false;P.step=o;return l}")==[True,False]
        p.evaluate('APP.ui.sets()'); p.locator('.seg button',has_text='High').first.click(); assert 'Auto picked' not in p.inner_text('#win'); assert p.locator('.seg button[aria-pressed=true]').first.inner_text()=='High'; shot(p,'auto-high',600)
        p.reload(); p.wait_for_function('globalThis.APP&&document.querySelector("#play")',timeout=90000); o=A(p,'a.opt'); print(o); assert o['gfx']==2 and o['auto']=={'on':False}; assert not A(p,'a.pace.on'); assert not p.errs,p.errs; print('auto ok'); b.close()
