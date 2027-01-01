"""The graphics card stops while a friend is in the room: the game is saved, says so, and the same picture comes back. Needs: npx peerjs"""
import os,subprocess,sys; sys.path.insert(0,os.path.dirname(__file__))
from play import *
LIGHT="()=>{const c=document.createElement('canvas');c.width=64;c.height=36;const x=c.getContext('2d',{willReadFrequently:true});APP.frame(performance.now());x.drawImage(document.getElementById('gl'),0,0,64,36);const d=x.getImageData(0,0,64,36).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s/(64*36*3)}"
if __name__=='__main__':
    srv=subprocess.Popen(['npx','peerjs','--port','9556','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL,start_new_session=True); time.sleep(3); I='globalThis.RIP_RELAY="";globalThis.RIP_PEER={host:"127.0.0.1",port:9556,path:"/",secure:false,config:{iceServers:[]}};'
    opt=lambda n,g:I+'localStorage.getItem("pickle.rip3d.opt")||localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:%d,name:"%s"}));'%(g,n)
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(args=ARGS+['--disable-features=WebRtcHideLocalIpsWithMdns']); a=page(b,init=opt('Host',1),size=(960,600)); g=page(b,init=opt('Guest',0),size=(640,480))
            a.evaluate('()=>{APP.walk();void APP.net.host()}'); until(a,'a.net.code'); g.evaluate("c=>{APP.net.join(c).then(()=>APP.walk())}",A(a,'a.net.code')); until(a,'a.others.size===1'); stand(a,-1,0,0); was=a.evaluate(LIGHT)
            a.evaluate("()=>{APP.world.s.cash=4321;globalThis.X=APP.r.getContext().getExtension('WEBGL_lose_context');X.loseContext()}"); a.wait_for_selector('#lost',timeout=20000); assert a.evaluate("JSON.parse(localStorage.getItem('pickle.rip3d')).cash")==4321,'saved at once'; shot(a,'l1-stopped',300)
            a.evaluate('X.restoreContext()'); until(a,"!document.querySelector('#lost')&&!a.r.getContext().isContextLost()"); a.wait_for_timeout(3000); now=a.evaluate(LIGHT); print('light',was,now); assert was>20 and abs(now-was)<was*.15,'the same picture as before'; assert A(a,'[a.gfx,a.opt.gfx]')==[0,1],'less to do for the card, and what you chose stays'; assert a.evaluate("JSON.parse(localStorage.getItem('pickle.rip3d.opt')).gfx")==1; until(a,'a.net.players.size===1&&a.others.size===1'); a.evaluate("APP.world.s.cash=5000;APP.after()"); until(g,'w.s.cash===5000'); shot(a,'l2-back')
            # it does not come back: a button that starts the game again, with the save
            a.evaluate('X.loseContext()'); a.wait_for_selector('#lost button',timeout=60000); shot(a,'l3-stuck',300); a.click('#lost button'); a.wait_for_function('globalThis.APP&&document.querySelector("#play")&&!APP.r.getContext().isContextLost()',timeout=90000); assert A(a,'w.s.cash')==5000; assert A(a,'[a.gfx,a.opt.gfx]')==[1,1],'the next time your own level again'
            # the settings say it, and pressing your level again brings it back at once
            a.evaluate('APP.gone();APP.useOpt();APP.ui.sets()'); assert 'Your choice stays Medium' in a.inner_text('#win'); a.locator('.seg button',has_text='Medium').first.click(); assert A(a,'a.gfx')==1 and 'stays' not in a.inner_text('#win')
            # on Auto it picks a lower level itself, and remembers it
            c=page(b,init='globalThis.RIP_PACE=1;globalThis.RIP_RELAY="";',size=(960,600)); c.evaluate("()=>{const P=APP.pace;P.gpu='GeForce RTX';P.choose('a');APP.useOpt();APP.walk()}"); assert A(c,'[a.gfx,a.opt.gfx,a.pace.on]')==[2,2,True]
            c.evaluate("()=>{globalThis.X=APP.r.getContext().getExtension('WEBGL_lose_context');X.loseContext()}"); c.wait_for_selector('#lost',timeout=20000); c.evaluate('X.restoreContext()'); until(c,"!document.querySelector('#lost')&&a.gfx===1"); o=c.evaluate("JSON.parse(localStorage.getItem('pickle.rip3d.opt'))"); print('Auto after a stop',o['gfx'],o['auto']); assert o['gfx']==1 and o['auto']['on'] and o['auto']['cap']==1 and not A(c,'a.less'); assert not c.errs,c.errs
            assert not a.errs and not g.errs,(a.errs,g.errs); print('lost ok'); b.close()
    finally: os.killpg(srv.pid,15)
