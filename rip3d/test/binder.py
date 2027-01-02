"""The card on top of the pile has to be the card that goes in, however it is put in. Usage: python3 test/binder.py [folder for screenshots]"""
import sys
from play import *
SPY="""()=>{const B=APP.binder,W=APP.world,log=globalThis.LOG=[],act=APP.act.bind(APP),tex=(m)=>m?.userData.front.material.map,want=(id)=>{const m=B.mesh(id),t=tex(m);m.userData.free();return t};let last=null,tick=()=>{const t=B.top();if(t)last={id:t.userData.id,ok:tex(t)===want(t.userData.id),first:B.waiting()[0]===t.userData.id};requestAnimationFrame(tick)};tick();
APP.act=async(n,a)=>{if(n!=='file')return act(n,a);const t=B.top(),e={id:a.id,top:t?.userData.id,pic:t&&tex(t)===want(a.id)};const r=await act(n,a);log.push(e);setTimeout(()=>{e.fly=B.flying?tex(B.flying)===want(a.id):null;e.under=B.top()?.userData.id??B.tray.children.find(m=>Math.abs(m.rotation.y)<1)?.userData.id??null},40);return r}}"""
SAME="(()=>{const B=a.binder,bad=[];for(const g of [B.L,B.R])for(const s of g.userData.slots||[]){const n=w.count(B.set.key,s.id);if(!!s.mesh!==(n>0))bad.push('pocket '+s.id);if(n&&w.w.pile.some(q=>q[0]===B.set.key&&q[1]===s.id))bad.push('double '+s.id);if(s.want!==w.w.pile.some(q=>q[0]===B.set.key&&q[1]===s.id))bad.push('glow '+s.id);if(s.mesh){const m=B.mesh(s.id);if(m.userData.front.material.map!==s.mesh.userData.front.material.map)bad.push('photo '+s.id);m.userData.free()}}return bad})()"
def check(p,n):
    l=p.evaluate('LOG'); assert len(l)>=n,(n,len(l))
    for e in l: assert e['id']==e['top'] and e['pic'],e; assert e.get('fly') is not False and not e.get('under'),e
    p.evaluate('LOG.length=0'); bad=A(p,SAME); assert not bad,bad
def quiet(p): until(p,'!a.binder.busy&&!a.binder.running')
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); p=page(b); p.wait_for_timeout(1500); p.click('#play'); until(p,"a.mode==='walk'")
    p.evaluate("(async()=>{const w=APP.world,s=w.sets.find(s=>w.setOpen(s));await APP.file(s.id);w.addPacks(s,5);for(let i=0;i<5;i++)await APP.act('rip',{k:s.key});await APP.openBinder(s)})()"); until(p,"a.mode==='binder'&&a.binder.set&&a.binder.top()"); quiet(p); p.wait_for_timeout(900); p.evaluate(SPY); n=A(p,'w.w.pile.length'); print('pile',n); assert n>30
    shot(p,'b1-open',600); p.wait_for_selector('.nw b',timeout=60000); assert A(p,"document.querySelector('.nw b').textContent.includes(w.card(a.binder.set.key,a.binder.top().userData.id).c.n)")
    # one at a time
    for i in range(3): p.keyboard.press('Space'); (i==1 and shot(p,'b2-fly',60)); p.wait_for_timeout(200); quiet(p)
    check(p,3)
    # a card from further down the pile
    third=A(p,"a.binder.tray.children.find(m=>m.userData.i===3).userData.id"); p.evaluate("id=>APP.binder.file(id)",third); quiet(p); l=p.evaluate('LOG'); assert l[-1]['id']==third,l; check(p,1)
    # a glowing pocket that is not next
    s=A(p,"(()=>{const B=a.binder,f=B.waiting()[0];for(const k of ['L','R'])for(const s of B[k].userData.slots||[])if(s.want&&s.id!==f)return [k,s.X,s.Y,s.id];return null})()")
    if s: x=p.evaluate("([k,X,Y])=>{const B=APP.binder,v=B[k].userData.sheet.localToWorld(B.g.position.clone().set(X,Y,0)).project(APP.fgCam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]}",s); p.mouse.click(*x); p.wait_for_timeout(200); quiet(p); assert p.evaluate('LOG')[-1]['id']==s[3]; check(p,1)
    # a panel about another card goes away when a card goes in
    p.evaluate("(()=>{const B=APP.binder,s=[...B.L.userData.slots,...(B.R.userData.slots||[])].find(s=>!s.mesh);APP.ui.missing(B.set,s)})()"); assert p.locator('#side').is_visible(); p.keyboard.press('Space'); p.wait_for_timeout(200); assert not p.locator('#side').is_visible(); quiet(p); check(p,1)
    # closing the binder with a card in the air, and opening it again at once
    p.evaluate("(async()=>{const s=APP.binder.set;APP.binder.file();await new Promise(r=>setTimeout(r,60));APP.walk();await APP.openBinder(s)})()"); until(p,"a.binder.set&&a.binder.top()"); p.wait_for_timeout(3000); quiet(p); until(p,"a.binder.g.visible&&Math.abs(a.binder.g.position.y-1)<.1"); assert not A(p,SAME); assert A(p,"a.binder.g.visible&&Math.abs(a.binder.g.position.y-1)<.1"); p.evaluate('LOG.length=0')
    # a friend files a card while yours is on its way
    left=A(p,'w.w.pile.length'); p.evaluate("(()=>{const B=APP.binder,l=B.waiting();B.file();setTimeout(()=>{APP.world.act('file',{k:B.set.key,id:l.at(-1)},'x');APP.changed({'w.pile':1})},80)})()"); p.wait_for_timeout(1500); quiet(p); p.wait_for_timeout(600); assert A(p,'w.w.pile.length')==left-2; check(p,1)
    # a friend files a card, or one is sold, while a page is in the air: the page that lands has to be right too
    for what in ('friend','sold'):
        for ms in (0,120,240):
            p.evaluate("([what,ms])=>{const a=APP,w=a.world,B=a.binder,k=B.set.key,id=what==='friend'?B.waiting().at(-1):B.list.find(i=>w.has(B.set,i)),n=Math.floor(B.at.get(id)/18);B.spread===n&&(B.spread=n?n-1:n+1,B.refresh());B.go(n).then(()=>B.draw());setTimeout(()=>{if(what==='friend'){w.act('file',{k,id},'x');a.changed({'w.pile':1})}else{delete w.s.c[k][id];a.changed({['c.'+k]:1})}},ms)}",[what,ms]); p.wait_for_timeout(700); quiet(p); x=A(p,SAME); assert not x,('a page that turned',what,ms,x)
    # the whole pile
    left=A(p,'w.w.pile.length'); p.keyboard.down('Space'); p.wait_for_timeout(1500); shot(p,'b3-run',0); until(p,'w.w.pile.length===0',480000); p.keyboard.up('Space'); quiet(p); p.wait_for_timeout(700); check(p,left); assert A(p,'a.binder.tray.children.length')==0; assert not p.errs,p.errs; shot(p,'b4-done',500); b.close(); print('binder ok')
