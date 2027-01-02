"""What goes wrong around the game: no photos, photos that never answer, and a computer that is full. Usage: python3 test/outside.py [folder for screenshots]"""
import os,sys; sys.path.insert(0,os.path.dirname(__file__))
import play; from play import *
mode='gone'; held=[]; lost=[]; gave=[]; missing=set()
def photos(p):
    def go(r):
        if mode=='gone' or r.request.url in missing: lost.append(r.request.url); return r.abort()
        if mode=='never': held.append(r); return
        gave.append(r.request.url); n=sum(map(ord,r.request.url)); r.fulfill(content_type='image/svg+xml',headers={'access-control-allow-origin':'*'},body=f'<svg xmlns="http://www.w3.org/2000/svg" width="500" height="698"><rect width="500" height="698" fill="hsl({n*37%360} 90% 50%)"/></svg>')
    for d in ('tcgplayer-cdn.tcgplayer.com','images.scrydex.com','assets.tcgdex.net'): p.route(f'https://{d}/**',go)
play.fake=photos
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,init='globalThis.RIP_RELAY="";',size=(960,600)); p.click('#play'); until(p,"a.mode==='walk'"); saw=[]; p.on('pageerror',lambda e:saw.append(str(e)))
        # no internet: every kind of box still stands on the rack, comes on the mat and opens
        for k in p.evaluate("[...new Set([...APP.world.prod.values()].map(p=>p.kind))].filter(k=>k!=='pack')"):
            p.evaluate("(k)=>{const w=APP.world,q=[...w.prod.values()].find(q=>q.kind===k);w.s.stock={[q.key]:2};window.K=q.key;APP.dirty=true}",k); until(p,"a.house.stock.children.some(g=>g.userData.hit?.userData.on.key===K)",30000); p.evaluate("()=>{APP.give({t:'prod',key:K});void APP.onDesk('')}"); until(p,"a.mode==='desk'&&a.bench.pull",30000); print(k,'opens without its photo',flush=True); p.evaluate("()=>{APP.give(null);APP.walk()}")
        # and then it is back: what is on show gets its photo, and so do the logos and the rack
        p.evaluate("()=>{const w=APP.world,s=w.sets.find(s=>w.s.open[s.key]),c=w.files.get(s.id).cards[0];window.C=[s.key,String(c.id)];w.into(s.key,String(c.id),1);w.act('file',{k:s.key,id:String(c.id)});w.act('show',{id:'a',n:0,k:s.key,cid:String(c.id)});APP.dirty=true}"); face="(()=>{const m=[];a.furn.get('a').items[0]?.traverse(o=>o.material?.map?.image?.width&&!o.material.map.image.src&&m.push(o.material.map.image));const q=m.find(i=>i.getContext);if(!q)return 0;const d=q.getContext('2d').getImageData(q.width>>1,20,1,1).data;return Math.max(d[0],d[1],d[2])-Math.min(d[0],d[1],d[2])})()"
        p.wait_for_timeout(2500); plain=A(p,face); assert plain<60,plain; mode='ok'; p.evaluate("()=>{dispatchEvent(new Event('online'))}"); until(p,face+'>120',20000); until(p,'[...a.logos.values()].some(x=>x.im)',20000); shot(p,'x1-back',500)
        # a card on show that has no photo at all does not keep the boxes from getting theirs
        mode='gone'; lost.clear(); p.evaluate("()=>{const w=APP.world,s=w.sets.find(s=>w.s.open[s.key]),c=w.files.get(s.id).cards[1];w.into(s.key,String(c.id),1);w.act('file',{k:s.key,id:String(c.id)});w.act('show',{id:'a',n:1,k:s.key,cid:String(c.id)});APP.dirty=true}"); p.wait_for_timeout(2500); missing=set(lost); assert missing
        box=p.evaluate("()=>{const w=APP.world,q=[...w.prod.values()].filter(q=>q.kind==='etb')[3];w.s.stock={[q.key]:1};window.K=q.key;APP.dirty=true;return q.id}"); until(p,"a.house.stock.children.some(g=>g.userData.hit?.userData.on.key===K)",30000); p.wait_for_timeout(1500); assert any(f'/{box}_' in u for u in lost); gave.clear(); mode='ok'; p.evaluate("()=>{dispatchEvent(new Event('online'))}")
        for _ in range(40):
            if any(f'/{box}_' in u for u in gave): break
            p.wait_for_timeout(500)
        else: raise AssertionError('the box stays without its photo')
        print('a card without a photo does not stop the boxes',flush=True); missing=set()
        # a line that is open but says nothing: after a while the pack comes on the mat without its photo, and the next one sooner
        mode='never'; p.evaluate("()=>{const w=APP.world,s=w.sets.find(s=>w.s.open[s.key]&&APP.titleOf(s));w.s.packs=[];w.addPacks(s,3);APP.bench.images.clear();APP.desk.setAuto(0);return void APP.sit()}"); t=time.time(); until(p,"a.mode==='desk'&&a.desk.on&&a.bench.pull",40000); print('a pack after',round(time.time()-t),'s'); p.keyboard.press('Space'); until(p,'a.desk.stack',20000); p.evaluate('APP.walk()'); assert not saw,saw
        # a computer that is full: it says so, also in the menu, keeps trying, and is quiet when it works again
        p.evaluate("()=>{const s=Storage.prototype.setItem;window.FULL=1;Storage.prototype.setItem=function(k,v){if(FULL&&k==='pickle.rip3d')throw new DOMException('full','QuotaExceededError');return s.call(this,k,v)};APP.world.s.cash=321;APP.save()}"); full=p.evaluate('APP.t.spare.full'); note="[...document.querySelectorAll('.toast')].filter(x=>x.textContent===a.t.spare.full).length"; assert A(p,note)==1; p.evaluate("()=>{document.querySelector('#toasts').replaceChildren();APP.save()}"); assert A(p,note)==0,'not every ten seconds'
        p.evaluate("()=>{APP.noRoomT-=3e5;APP.save()}"); assert A(p,note)==1,'but again after five minutes'; p.evaluate('APP.menu()'); assert full in p.inner_text('#win'); shot(p,'x2-full',300); p.evaluate("()=>{FULL=0;APP.save();APP.menu()}"); assert full not in p.inner_text('#win') and p.evaluate("JSON.parse(localStorage.getItem('pickle.rip3d')).cash")==321
        [r.abort() for r in held]; print('outside ok'); b.close()
