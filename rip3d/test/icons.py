"""The pictures of the furniture on the page "My room": one is made per picture of the game, all of them come, and they are the same as made at once. Usage: python3 test/icons.py [folder for screenshots]"""
from play import *
WATCH="""()=>{const a=APP,f=a.icon1;globalThis.MADE=[];globalThis.FRAMES=0;const g=a.frame.bind(a);a.frame=(n)=>{FRAMES++;g(n)};a.icon1=function(t,...x){const had=this.iconC.has(t),c=f.call(this,t,...x);if(!had)MADE.push([t,FRAMES]);return c}}"""
SAME="""()=>{const a=APP,l=[...document.querySelectorAll('.furn .ph canvas')],keys=[...a.iconC.keys()],data=(c)=>c.getContext('2d').getImageData(0,0,260,220).data,out=[];for(const [i,o] of l.entries()){const t=[...a.iconC.keys()].find((k)=>k===KEYS[i]),was=data(o);a.iconC.delete(t);const now=data(a.icon1(t));let d=0,max=0,ink=0;for(let q=0;q<now.length;q++){const e=Math.abs(now[q]-was[q]);if(e>max)max=e;if(e>2)d++;if(was[q]<200)ink++}out.push([t,d,max,ink])}return out}"""
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,size=(960,540),init='globalThis.RIP_RELAY="";'); p.click('#play'); until(p,"a.mode==='walk'"); p.evaluate(WATCH)
        p.evaluate("()=>{APP.ui.tab='home';APP.pc()}"); p.wait_for_selector('.furn .ph canvas'); all_=p.locator('.furn .ph canvas').count(); assert all_>30,all_
        # away again before they are all there: nothing is made for a page that is gone, and the rest comes the next time
        until(p,'MADE.length>=3'); p.evaluate('APP.walk()'); n=p.evaluate('MADE.length'); assert n<all_,(n,all_); f=p.evaluate('FRAMES'); until(p,f'FRAMES>={f+8}'); assert p.evaluate('MADE.length')<=n+1,'made for nobody'
        # the page drawn again and again, as after buying something: every picture still comes, and only once
        p.evaluate("()=>{APP.ui.tab='home';APP.pc()}"); p.wait_for_selector('.furn .ph canvas')
        for i in range(3): m=p.evaluate('MADE.length'); until(p,f'MADE.length>={min(all_,m+3)}'); p.evaluate('APP.ui.pc()')
        until(p,f'MADE.length==={all_}'); made=p.evaluate('MADE'); assert len({t for t,_ in made})==all_,'one was made twice'; assert len({f for _,f in made})==all_,'two in one picture of the game'; f=p.evaluate('FRAMES'); until(p,f'FRAMES>={f+2}'); shot(p,'icons',300)
        p.evaluate('(l)=>{globalThis.KEYS=l}',[t for t,_ in made]); l=p.evaluate(SAME); bad=[x for x in l if x[3]<300 or x[0] not in('plant','jar') and (x[2]>8 or x[1]>200)]; print('pictures',len(l),'most different dots',max(x[1] for x in l if x[0] not in('plant','jar')),'biggest difference',max(x[2] for x in l if x[0] not in('plant','jar')),'least drawn',min(x[3] for x in l)); assert len(l)==all_ and not bad,bad # leaves and gherkins lie by chance
        assert not p.errs,p.errs; b.close(); print('icons ok')
