"""A hit has to stay readable while its light flashes, by day and at night. Usage: python3 test/flash.py folder [real]"""
import sys,os,io,base64; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from look import *
from PIL import Image
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); bad=[]
    for when,m in [('day',600),('night',1290)]:
        for k in [3,5,8]:
            p=page(b,init='localStorage.setItem("pickle.rip3d.opt",JSON.stringify({gfx:2,ink:4,hat:0,lang:"en"}));'); p.evaluate('APP.walk()'); p.wait_for_timeout(1500)
            got=p.evaluate("""async([m,k])=>{const a=APP,w=a.world;w.w.min=1440+m;const s=w.sets.find(s=>w.setOpen(s));await a.file(s.id);const R=a.desk.RARE,l=w.files.get(s.id).cards.filter(c=>R[c.k]>=3).sort((x,y)=>Math.abs(R[x.k]-k)-Math.abs(R[y.k]-k)),c=l[0];w.addPacks(s,1);const act=a.act.bind(a);a.act=async(n,x)=>{const r=await act(n,x);if(n==='rip')r.cards=[{id:String(c.id),v:c.p,nw:true}];return r};const st=a.bench.step.bind(a.bench);let hot=0;a.bench.step=(dt)=>{if(a.holdF)return;st(dt);const g=a.bench.glow.intensity;if(g>0&&a.desk.stack){hot++;if(hot===4)a.holdF=1}};await a.sit();return [c.k,R[c.k]]}""",[m,k])
            until(p,'a.bench.pull',90000); p.keyboard.press('Space'); until(p,'a.desk.stack',90000); p.wait_for_timeout(800)
            for _ in range(40):
                if A(p,'!!a.holdF'): break
                if A(p,'a.bench.glow.intensity<=0'): p.keyboard.press('Space') # on a slow computer the light would be gone before four pictures were drawn with it
                p.wait_for_timeout(400)
            assert A(p,'!!a.holdF'); hq(p,f'flash-{when}-{k}',300); im=Image.open(f'{out}/flash-{when}-{k}.jpg').convert('L'); n=im.size[0]*im.size[1]; white=sum(im.histogram()[250:])/n; print(when,got,'white',round(white,3)); white>.12 and bad.append((when,k,white)); assert not p.errs,p.errs; p.close()
    assert not bad,bad; print('flash ok')
