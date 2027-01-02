"""Employees: always there, day and night, and a friend sees the same. Pictures of the workroom at 8:00, 14:00 and 23:00"""
import os,subprocess,sys; sys.path.insert(0,os.path.dirname(__file__))
from play import *
PI=3.14159; I='globalThis.RIP_RELAY="";globalThis.RIP_PEER={host:"127.0.0.1",port:9557,path:"/",secure:false,config:{iceServers:[]}};'
ALL="a.office.crew.size===6&&[...a.office.crew.values()].every(g=>g.parent)"
SEES="[...a.office.crew.values()].map(g=>g.userData.says)"
def clock(p,d,h): p.evaluate(f"()=>{{APP.world.w.min=1440*{d}+{h}*60;APP.after()}}")
if __name__=='__main__':
    srv=subprocess.Popen(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','node_modules','.bin','peerjs'),'--port','9557','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL); time.sleep(3)
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(args=ARGS+['--disable-features=WebRtcHideLocalIpsWithMdns']); a=page(b,init=I+'localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:1,name:"Host",ink:0,hat:1,lang:"en",spend:true}));',size=(1280,720)); a.click('#win button:nth-of-type(2)'); a.click('#host'); a.wait_for_selector('#code',timeout=60000); code=a.inner_text('#code'); a.locator('.net .x').click(); until(a,"a.mode==='walk'")
            a.evaluate("""(async()=>{const w=APP.world,l=w.sets.filter(s=>!s.promo&&s.pack&&s.lang==='en').slice(0,6);for(const s of l){w.s.open[s.key]=1;await APP.file(s.id)}w.s.cash=1e7;for(const id of ['work','room','ship','hall','desks','desks','desks','desks','desks','store','stand'])w.act('up',{id});w.s.cash=90000;w.w.min=1440+8.2*60})()"""); until(a,'w.w.cv.length>0')
            a.evaluate("()=>{const w=APP.world;while(w.w.staff.length<6){if(!w.w.cv.length)w.w.cv=[w.sface(),w.sface(),w.sface()];w.act('hire',{id:w.w.cv[0].id})}for(const s of w.sets.filter(s=>w.s.open[s.key]&&w.files.has(s.id)).slice(0,4))w.addPacks(s,300);APP.after()}"); until(a,ALL); stand(a,-13.6,-1,PI/2,-.1)
            # the beginning of a day: everybody opens packs at their own desk, and says so
            clock(a,2,8); until(a,SEES+".every(x=>x)&&w.w.staff.every(c=>w.snow(c).do==='rip')"); until(a,"[...a.office.crew.values()].every(g=>g.userData.sit&&g.position.y<.1)",90000); shot(a,'c1-eight',1500); n=A(a,'w.left()'); until(a,f'w.left()<{n}-8',90000); until(a,"[...a.office.crew.values()].some(g=>g.userData.held==='card')",60000); shot(a,'c2-best-card',100)
            stand(a,-20.6,-1.6,-.35,-.28); shot(a,'c2-desk',1200)
            clock(a,2,14); stand(a,-13.6,-1,PI/2,-.1); shot(a,'c3-two',2500); assert A(a,ALL)
            # the window: the numbers run on, and what you opened stays open
            a.evaluate("()=>{APP.set('pick');APP.ui.crewWin()}"); a.wait_for_selector('#win.crewp [data-cd]'); x=a.inner_text('[data-cd]'); a.evaluate("()=>{globalThis.EL=document.querySelector('#win.crewp select')}"); a.wait_for_function("x=>document.querySelector('[data-cd]').textContent!==x",arg=x,timeout=60000); assert a.evaluate('EL.isConnected'),'the window was made again only because a pack was opened'; shot(a,'c4-window',300); a.evaluate('APP.walk()')
            # nothing left on the pile but what you keep: they say so
            a.evaluate("()=>{const w=APP.world;w.act('skeep',{n:20});let n=w.left()-20;for(const q of w.s.packs){const k=Math.min(q.n,n);q.n-=k;n-=k;delete q.h}w.s.packs.splice(0,w.s.packs.length,...w.s.packs.filter(q=>q.n>0));APP.after()}"); until(a,"w.left()===20&&"+SEES+".every(x=>x.startsWith('Keeping your last 20'))"); shot(a,'c5-keeping',1500); a.wait_for_timeout(3000); assert A(a,'w.left()')==20
            # the night: on a break, and nobody is gone
            clock(a,2,23); until(a,SEES+".every(x=>x.startsWith('On a break'))"); until(a,"[...a.office.crew.values()].every(g=>!g.userData.way.length)",90000); assert A(a,ALL); shot(a,'c6-eleven',1500); stand(a,-21.5,1.3,1.15,-.12); shot(a,'c7-sofa',1500)
            d=A(a,"(()=>{const l=[...a.office.crew.values()].map(g=>g.position);return Math.min(...l.flatMap((p,i)=>l.slice(i+1).map(q=>Math.hypot(p.x-q.x,p.z-q.z))))})()"); assert d>.6,f'two on the same spot: {d}'
            # opened again in the night: they stand there at once, nobody comes in through the door
            a.evaluate("()=>{APP.office.of=null}"); until(a,"a.office.of===w"); assert A(a,"[...a.office.crew.values()].every(g=>!g.userData.way.length&&g.position.x<-15)"),'right away in their place'
            # a friend: everybody is there, and what they do runs on
            stand(a,-13.6,-1,PI/2,-.1);
            g=page(b,init=I+'localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:0,name:"Guest",ink:1,hat:4,lang:"en"}));',size=(960,600))
            g.click('#win button:nth-of-type(2)'); g.fill('#joincode',code); g.click('.net form button'); until(g,"a.net.role==='guest'&&a.mode==='walk'",120000); stand(g,-13.6,-1.4,PI/2,-.1); until(g,ALL); until(g,SEES+".every(x=>x.startsWith('On a break'))"); shot(g,'c8-guest-night',1500)
            a.evaluate("()=>{const w=APP.world;w.act('skeep',{n:0});w.addPacks(w.sets.find(s=>w.s.open[s.key]&&w.files.has(s.id)),400)}"); clock(a,3,8); until(g,"w.hour()>=7&&w.hour()<22&&"+SEES+".filter(x=>/^Opening packs|\\$/.test(x)).length===6",120000); n=A(g,'w.w.staff.reduce((t,c)=>t+c.t,0)'); until(g,f'w.w.staff.reduce((t,c)=>t+c.t,0)>{n}+6',90000); shot(g,'c9-guest-day',1500); assert A(g,ALL)
            # an employee at the show is not in the workroom, and is back afterwards; who is let go is really gone
            n=A(a,'w.w.staff.length'); a.evaluate("()=>APP.world.act('fire',{id:APP.world.w.staff[5].id})"); a.evaluate('APP.after()'); until(a,"a.office.crew.size===5"); until(g,"a.office.crew.size===5"); assert A(a,"a.scene.children.filter(o=>o.userData.body&&o.userData.says).length")==5,'nobody stays behind'
            assert not a.errs and not g.errs,(a.errs,g.errs); b.close(); print('crew ok')
    finally: srv.terminate()
