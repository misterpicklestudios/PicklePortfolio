"""Two players in one room: a host, a guest, one wallet. Needs: npx peerjs --port 9555"""
import os,subprocess; sys_=os.path.dirname(__file__); import sys; sys.path.insert(0,sys_)
from play import *
if __name__=='__main__':
    srv=subprocess.Popen(['npx','peerjs','--port','9555','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL); time.sleep(3); I='globalThis.RIP_PEER={host:"127.0.0.1",port:9555,path:"/",secure:false,config:{iceServers:[]}};'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(args=ARGS+['--disable-features=WebRtcHideLocalIpsWithMdns']); a=page(b,init=I+'localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:0,name:"Host",ink:0,hat:1,lang:"en",spend:true}));',size=(960,600)); g=page(b,init=I+'localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:0,name:"Guest",ink:1,hat:4,lang:"en"}));',size=(960,600))
            a.click('#win button:nth-of-type(2)'); a.click('#host'); a.wait_for_selector('#code',timeout=60000); code=a.inner_text('#code'); print(code); shot(a,'m1-code')
            g.click('#win button:nth-of-type(2)'); shot(g,'m0-join'); g.fill('#joincode','ZZZZZZ'); g.click('.net form button'); g.wait_for_function("document.querySelector('.say').textContent.length>5",timeout=40000); print(g.inner_text('.say')); g.fill('#joincode',code.lower()); g.click('.net form button'); until(g,"a.net.role==='guest'&&a.mode==='walk'"); a.locator('.net .x').click(); until(a,"a.mode==='walk'&&a.net.players.size===1")
            stand(a,-1,0,0); stand(g,1.2,2,.6); until(a,'a.others.size===1'); until(g,'a.others.size===1'); shot(g,'m2-guest'); 
            # the guest buys with the host's money, and both see the parcel
            r=g.evaluate("APP.act('order',{items:[[APP.world.shelf[APP.world.sets.find(s=>APP.world.s.open[s.key]).i].find(p=>p.kind==='pack').key,2]]})"); print(r); until(a,'w.w.parcels.length===1'); until(g,'w.w.parcels.length===1&&Math.abs(w.s.cash-25)>5'); assert A(a,'w.s.cash')==A(g,'w.s.cash'); a.evaluate('APP.world.w.parcels[0].t=0'); until(g,"w.w.parcels[0].at==='porch'"); i=A(g,'w.w.parcels[0].id')
            g.evaluate("APP.take(APP.world.w.parcels[0])"); until(g,"a.hand"); no=a.evaluate(f"APP.act('grab',{{id:'{i}'}})"); assert no.get('no'),no; until(a,"[...a.others.values()][0].userData.held.startsWith('parcel')"); stand(g,-.2,-1.6,2.3); a.evaluate('APP.yaw=-.45;APP.pitch=-.1'); shot(a,'m3-host-sees')
            g.evaluate(f"APP.act('open',{{id:'{i}'}})"); until(a,'w.left()===2'); r=a.evaluate("APP.act('rip',{k:APP.world.s.packs[0].k})"); r2=g.evaluate("APP.act('rip',{k:APP.world.s.packs[0].k})"); print(len(r['cards']),len(r2['cards'])); until(g,'w.w.pile.length===a.world.s.st.packs*10&&w.s.st.packs===2'); k=A(a,'w.w.pile[0]'); g.evaluate(f"APP.act('file',{{k:'{k[0]}',id:'{k[1]}'}})"); until(a,f"w.count('{k[0]}','{k[1]}')===1"); until(g,f"w.count('{k[0]}','{k[1]}')===1")
            a.evaluate("APP.net.said('host','hello')"); until(g,"document.querySelector('#said').textContent.includes('hello')"); a.evaluate('APP.opt.spend=false'); assert g.evaluate("APP.act('up',{id:'cam'})")=={'no':'host'}
            a.evaluate('APP.world.w.min=21*60'); until(g,'w.hour()>=20'); assert a.evaluate("APP.act('bed',{on:1})")['wait']==1; assert g.evaluate("APP.act('bed',{on:1})").get('slept'); until(g,'w.day()===2'); own=g.evaluate('APP.home0.s.cash'); assert own==25
            same=lambda: A(a,'JSON.stringify([w.s.c,w.w.pile,w.w.furn,w.s.packs,Math.round(w.s.cash*100)])')==A(g,'JSON.stringify([w.s.c,w.w.pile,w.w.furn,w.s.packs,Math.round(w.s.cash*100)])'); g.wait_for_timeout(2000); assert same()
            a.evaluate('APP.net.end()'); until(g,"a.net.role==='solo'&&a.world===a.home0",90000); assert not a.errs and not [e for e in g.errs if 'ZZZZZZ' not in e],(a.errs,g.errs); print('together ok'); b.close()
    finally: subprocess.run(['pkill','-f','peerjs'])
