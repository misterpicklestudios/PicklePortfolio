"""Two players whose computers cannot reach each other: everything goes through our own server. With [url] the real one. Usage: python3 test/around.py [folder] [wss://...]"""
import os,subprocess,sys; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); LIVE=next((x for x in sys.argv if x.startswith('ws')),'')
from play import *
srv=None if LIVE else subprocess.Popen(['node',HERE+'/relay.mjs','9556'],stdout=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); U=LIVE or 'ws://127.0.0.1:9556/v1/room'
        # case 1: the public server is gone. case 2: they find each other, but no direct line ever comes
        for case in ('nobody','blocked'):
            I=f'globalThis.RIP_RELAY="{U}";'+('globalThis.RIP_PEER={host:"127.0.0.1",port:9,path:"/",secure:false};' if case=='nobody' else 'globalThis.RIP_PEER={host:"127.0.0.1",port:9555,path:"/",secure:false,config:{iceServers:[],iceTransportPolicy:"relay"}};')
            pj=None if case=='nobody' else subprocess.Popen(['npx','peerjs','--port','9555','--path','/','--host','127.0.0.1'],stdout=subprocess.DEVNULL,start_new_session=True); time.sleep(0 if case=='nobody' else 3)
            o='localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:0,name:"%s",ink:0,hat:1,lang:"en",spend:true}));'; a=page(b,init=I+o%'Host',size=(700,460)); g=page(b,init=I+o%'Guest',size=(700,460)); t=time.time(); code=a.evaluate('APP.net.host()'); print(case,'open after',round(time.time()-t,1)); a.evaluate('APP.walk()')
            t=time.time(); r=g.evaluate("APP.net.join('ZZZZZZ').then(()=>'in',e=>e.message)"); assert r=='code',r; print('wrong code after',round(time.time()-t,1)); t=time.time(); r=g.evaluate("c=>APP.net.join(c).then(()=>'in',e=>e.message)",code); assert r=='in',r; print('in after',round(time.time()-t,1)); g.evaluate('APP.walk()')
            assert A(g,'a.net.p===null'),'not the direct way'; until(a,'a.net.players.size===1&&a.others.size===1'); until(g,'a.others.size===1'); stand(a,-1,0,0); until(g,"Math.abs([...a.others.values()][0].position.x+1)<.3"); a.evaluate("()=>{const w=APP.world,s=w.sets.find(s=>w.setOpen(s)&&!s.promo);w.addPacks(s,3);APP.after()}"); until(g,'w.left()===3'); r=g.evaluate("APP.act('rip',{k:APP.world.s.packs[0].k})"); assert len(r['cards'])>=5; until(a,'w.left()===2')
            # the host's line drops: it comes back by itself and nobody is thrown out
            a.evaluate("APP.net.door.ws.close()"); a.wait_for_timeout(3500); until(a,'a.net.door.ws?.readyState===1'); r=g.evaluate("APP.act('rip',{k:APP.world.s.packs[0].k})"); assert r.get('cards'),r; assert A(a,'a.net.players.size')==1
            g.evaluate('APP.net.end();APP.home()'); until(a,'a.net.players.size===0&&a.others.size===0'); r=g.evaluate("c=>APP.net.join(c).then(()=>'in',e=>e.message)",code); assert r=='in',r; a.evaluate('APP.net.end()'); until(g,"a.net.role==='solo'",60000)
            bad=[e for x in (a,g) for e in x.errs if 'ERR_' not in e and 'WebSocket' not in e and 'eer' not in e]; assert not bad,bad; a.close(); g.close()
            if pj: os.killpg(pj.pid,15)
        b.close(); print('around ok')
finally:
    if srv: srv.kill()
