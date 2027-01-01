"""An open binder on a stand is only made again when a card on these two pages goes in, and its pockets light up for a card that waits. Usage: python3 test/standbook.py [folder for screenshots]"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from play import *
SET="()=>{const w=APP.world,s=w.sets.find(s=>w.setOpen(s)&&!s.promo);return APP.file(s.id).then(()=>{globalThis.S=s;w.w.loose.stand=1;const r=APP.world.act('place',{t:'stand',x:-2,y:0,z:-.6,r:0});APP.world.act('show',{id:r.id,n:0,book:s.key});globalThis.N=0;const o=APP.openBook;APP.openBook=function(...a){N++;return o.apply(this,a)};APP.dirty=true;globalThis.IT=()=>APP.furn.get(r.id).items[0];globalThis.L=w.files.get(s.id).lists[w.goalOf(s)]})}"
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,size=(960,540)); p.evaluate('APP.walk()'); until(p,"a.mode==='walk'"); p.evaluate(SET); until(p,'IT()?.userData.pages'); stand(p,-2,.35,0,-.5); p.wait_for_timeout(1500); assert A(p,'N')==1
        want='IT().userData.pages.flatMap(p=>p.userData.slots).filter(s=>s.want).length'
        p.evaluate('APP.world.w.pile.push([S.key,L[3],.2],[S.key,L[30],.2]);APP.dirty=true'); until(p,want+'===1'); p.wait_for_timeout(800); assert A(p,'N')==1,'a card that waits makes the binder again'; shot(p,'stand-wait',300)
        p.evaluate("APP.act('file',{k:S.key,id:L[30]})"); p.wait_for_timeout(1200); assert A(p,'N')==1,'a card for another page makes the binder again'
        p.evaluate("APP.act('file',{k:S.key,id:L[3]})"); until(p,'N===2&&IT()?.userData.pages?.flatMap(p=>p.userData.slots)[3].mesh'); until(p,want+'===0'); shot(p,'stand-in',500)
        # not looked at: nothing is painted, and it is right as soon as you look
        stand(p,-2,.35,3.14,0); p.wait_for_timeout(900); p.evaluate('APP.world.w.pile.push([S.key,L[5],.2]);APP.dirty=true'); p.wait_for_timeout(1300); assert A(p,want)==0; stand(p,-2,.35,0,-.5); until(p,want+'===1'); assert A(p,'N')==2; assert not p.errs,p.errs; print('stand ok'); b.close()
