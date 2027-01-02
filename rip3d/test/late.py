"""An order on a line that stands still: what you hear, and what happens to the basket. Needs peerjs, as two.py does. Usage: python3 test/late.py [folder for screenshots]"""
import os,subprocess,sys; sys.path.insert(0,os.path.dirname(__file__))
from play import *
if __name__=='__main__':
    srv=subprocess.Popen(['npx','peerjs','--port','9557','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL); time.sleep(3); I='globalThis.RIP_RELAY="";globalThis.RIP_PEER={host:"127.0.0.1",port:9557,path:"/",secure:false,config:{iceServers:[]}};localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:0,name:"%s",lang:"en",spend:true}));'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(args=ARGS+['--disable-features=WebRtcHideLocalIpsWithMdns']); h=page(b,init=I%'Host',size=(640,400)); g=page(b,init=I%'Guest',size=(1100,720)); h.evaluate('APP.walk()'); until(h,"a.mode==='walk'"); code=h.evaluate('APP.net.host()'); g.evaluate('c=>APP.net.join(c).then(()=>APP.walk())',code); until(g,"a.net.role==='guest'")
            h.evaluate("()=>{APP.world.s.cash=5000;APP.after()}"); until(g,'w.s.cash===5000'); g.evaluate("()=>{const c=APP.net.c,s=c.send.bind(c);window.HELD=null;c.send=m=>HELD&&m.a?HELD.push(m):s(m);window.stop=()=>{HELD=[]};window.go=()=>{const l=HELD;HELD=null;l.forEach(s)}}")
            T=g.evaluate('({...APP.t.net.late,slow:APP.t.net.err.slow,cash:APP.t.ev.cash})'); said=lambda x: "[...document.querySelectorAll('.toast')].some(e=>e.textContent.includes(%s))"%json.dumps(x); clean=lambda: g.evaluate("document.querySelector('#toasts').replaceChildren()"); yes=T['yes'].split('{')[0]; no=T['no'].split('{')[0]; P=lambda: A(h,'w.w.parcels.length')
            def late():
                g.evaluate('stop()'); g.click('#order'); until(g,said(T['slow'])); assert A(g,'a.ui.cart.size')>0,'nothing happened yet'; assert not A(g,said(yes))
            g.evaluate("()=>{APP.ui.tab='shop';APP.pc()}"); g.wait_for_selector('.prods .mx'); n=P()
            # everything the shop has of a pack: when it goes through the shop takes it out of the basket by itself, and that is no change of yours
            g.locator('.prods .mx:not([disabled])').first.click(); late(); shot(g,'l1-waiting',200); g.evaluate('go()'); until(g,said(yes)); assert A(g,'a.ui.cart.size')==0; assert not A(g,said(T['cart'])); assert P()==n+1; shot(g,'l2-after-all',200); clean()
            # you changed the basket meanwhile: it stays, and you hear that
            g.evaluate("()=>{APP.world.w.mk.b={};APP.ui.pc()}"); h.evaluate("()=>{APP.world.w.mk.b={};APP.world.w.mk.q=0;APP.after();APP.net.flush()}"); until(g,'w.w.mk.q===0'); g.locator('.prods .ad:not([disabled])').first.click(); late(); g.locator('.cart .pm button').last.click(); two=A(g,'[...a.ui.cart][0][1]'); assert two==2; g.evaluate('go()'); until(g,said(T['cart'])); assert A(g,'[...a.ui.cart][0][1]')==2; assert P()==n+2; shot(g,'l3-changed',200); clean()
            # it did not go through: you hear why, and the basket is still there
            late(); h.evaluate("()=>{APP.world.s.cash=0}"); g.evaluate('go()'); until(g,said(no)); assert A(g,said(T['cash'])); assert A(g,'[...a.ui.cart][0][1]')==2; assert P()==n+2; shot(g,'l4-not',200)
            assert g.locator('.toast').filter(has_text=no).count()==1; assert not g.errs+h.errs,(g.errs,h.errs); print('late answers ok'); b.close()
    finally: srv.terminate(); subprocess.run(['pkill','-f','peerjs --port 9557'])
