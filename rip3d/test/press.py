"""A page that draws itself again never does so under a button you are pressing: that click would be lost. Every page that can, alone and as host. Runs at the end of town.py; by itself: python3 test/press.py"""
import os,sys; sys.path.insert(0,os.path.dirname(__file__))
from play import *
WHY={'the clock':"w.w.min+=11;w.w.co&&(w.w.co.t=0);w.tick(.1);APP.ui.tk=2;APP.ui.tick();APP.ui.tk=11;APP.ui.tick()",'news':"APP.changed({'w.staff':1})",'bars that came in':"APP.ui.later()",'the answer to a click before':"APP.ui.do('lamp',{})",'a friend at the door':"APP.changed()",'a card in the binder':"APP.binder.draw()"}
def held(p,name,open_,button,why,then):
    'Press, let the page do its thing, look whether the button is still there, let go, and see that it did what it should'
    p.evaluate(open_); p.wait_for_selector(button); p.wait_for_timeout(250); q=p.evaluate("(s)=>{const r=(window.B=[...document.querySelectorAll(s)].at(-1)).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",button); p.mouse.move(*q); p.mouse.down(); p.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);window.B=e?.closest('button')||B;window.AT=[e?.tagName,e?.id,e?.className,APP.mode,document.querySelector('#win').className,!!document.querySelector('#win :active')].join(' ')}",q); p.evaluate("()=>{const w=APP.world;"+why+"}"); p.wait_for_timeout(650); there=p.evaluate('B.isConnected'); p.mouse.up()
    try: p.wait_for_function('()=>{const a=APP,w=a.world;return '+then+'}',timeout=2500); did=True
    except Exception: did=False
    return [] if there and did else [name+' ['+p.evaluate('AT')+']'+(': the button went away' if not there else '')+(': the click was lost' if not did else '')]
# Notes: which buttons they lie on, and what is left of a button inside its window
OVER='''()=>{const T=[...document.querySelectorAll('.toast')].map(e=>e.getBoundingClientRect()),box=document.querySelector('#toasts').getBoundingClientRect(),o=[];const cut=(e)=>{let r=e.getBoundingClientRect(),l=r.left,t=r.top,R=r.right,b=r.bottom;for(let a=e.parentElement;a;a=a.parentElement){const c=getComputedStyle(a);if(c.overflowX!=='visible'||c.overflowY!=='visible'){const q=a.getBoundingClientRect();l=Math.max(l,q.left);t=Math.max(t,q.top);R=Math.min(R,q.right);b=Math.min(b,q.bottom)}}return[l,t,R,b]};const seen=getComputedStyle(document.querySelector('#toasts')).overflow==='hidden';for(const b of document.querySelectorAll('#win button,#win input,#win select,#win .money,#deskbar button,#bookbar button,#booktop button,#side button,#h-cash')){const [l,t,R,B]=cut(b);if(R-l<3||B-t<3)continue;if(T.some(q=>{const a=seen?Math.max(q.top,box.top):q.top,c=seen?Math.min(q.bottom,box.bottom):q.bottom;return c>a&&q.left<R-2&&q.right>l+2&&a<B-2&&c>t+2}))o.push((b.className+' '+(b.getAttribute('aria-label')||b.textContent||b.id)).trim().slice(0,28))}return [T.length,o.length,o.slice(0,9)]}'''
def notes(p):
    'With a window open the notes cover no button, in a small window and a large one, and the same bot does not fill the screen'
    p.evaluate("()=>{const w=APP.world;w.tick=()=>0;for(const k of ['soldT','odT','vT','ot'])clearTimeout(APP[k])}"); # nothing of the game itself comes in between
    bad=[]; was=p.viewport_size; pc=lambda t:"APP.ui.tab='%s';APP.set('pc');APP.ui.pc()"%t
    for w,h in ((1000,640),(2560,1440)):
        p.set_viewport_size(dict(width=w,height=h))
        for n,js in [('shop',pc('shop')),('my room',pc('home')),('employees',pc('crew')),('travel',"APP.set('pick');APP.ui.travel()"),('bulk box',"APP.set('pick');APP.ui.bulkbox()"),('pull book',"APP.set('pick');APP.ui.pullbook(null)"),('friends',"APP.set('net');APP.ui.net()")]:
            p.evaluate("()=>{APP.walk();"+js+";document.querySelector('#toasts').replaceChildren();for(const e of [{e:'bot',b:'fetch',n:2},{e:'bot',b:'sale',n:4},{e:'bot',b:'fetch',n:1},{e:'slvl',n:0,l:4},{e:'bot',b:'post',n:4,x:7.2},{e:'cv'},{e:'rent',x:18}])APP.event(e);APP.ui.toast('Twice');APP.ui.toast('Twice')}"); p.wait_for_timeout(400); r=p.evaluate(OVER)
            if r[1] or not r[0]: bad.append(f'{n} at {w}: a note on {r}')
        l=p.evaluate("[...document.querySelectorAll('.toast')].map(x=>x.textContent)"); p.evaluate("document.querySelector('#toasts').replaceChildren()")
        if 'Twice ×2' not in l or len(l)!=5: bad.append('not one note for the same kind: '+str(l))
        p.evaluate("()=>{for(const n of [2,1])APP.event({e:'bot',b:'fetch',n})}"); l=p.evaluate("[...document.querySelectorAll('.toast')].map(x=>x.textContent)")
        if len(l)!=1 or '3' not in l[0]: bad.append('the courier bot: '+str(l))
    p.evaluate('()=>{delete APP.world.tick;APP.walk()}'); p.set_viewport_size(was); return bad
def pages(p):
    'Every page of the computer can be reached in every window, also when you are rich and everywhere something waits for you'
    bad=[]; was=p.viewport_size; p.evaluate("()=>{const w=APP.world;w.tick=()=>0;window.WAS=w.s.cash;w.s.cash=12345678;APP.walk();APP.ui.tab='shop';APP.set('pc');APP.ui.pc()}")
    for w in (1000,1180,1181,1280,1350,1351,1440,1600,1700,1701,1920,2560):
        p.set_viewport_size(dict(width=w,height=800)); p.evaluate("()=>{APP.ui.pc();const P=APP.t.pc;document.querySelectorAll('.pc nav button').forEach(b=>{const n=b.firstChild.textContent,t={[P.market]:'!',[P.shows]:'!',[P.sell]:'188',[P.trade]:'3',[P.up]:'12'}[n];b.querySelector('i')?.remove();if(t){const i=document.createElement('i');i.textContent=t;b.append(i)}})}"); p.wait_for_timeout(150); over=p.evaluate("(()=>{const n=document.querySelector('.pc > header > nav'),b=[...n.querySelectorAll('button')].at(-1).getBoundingClientRect(),m=document.querySelector('.pc .money').getBoundingClientRect();return [n.scrollWidth-n.clientWidth,Math.round(b.right-m.left)]})()")
        if over[0]>1 or over[1]>0: bad.append(f'computer at {w}: the last page is out of sight {over}')
    p.evaluate("()=>{delete APP.world.tick;APP.world.s.cash=WAS;APP.walk()}"); p.set_viewport_size(was); return bad
def room(p):
    'The note of the courier, and hanging something up next to a thing that only a newer version knows'
    bad=[]; van="()=>{const w=APP.world;w.tick=()=>0;APP.vanFor=null;APP.house.jobs=[];document.querySelector('#toasts').replaceChildren();globalThis.BOX=APP.house.courier;APP.house.courier=f=>{globalThis.DROP=f};w.w.parcels.push({id:'v9',at:'porch',n:w.porch(),furn:'lamp',big:2});APP.event({e:'van',id:'v9'})}"; note="[...document.querySelectorAll('.toast')].map(x=>x.textContent).filter(x=>/courier/.test(x)).length"
    for gone in (0,1):
        p.evaluate(van); p.evaluate("(g)=>{const w=APP.world;if(g)w.w.parcels=w.w.parcels.filter(x=>x.id!=='v9');DROP();w.w.parcels=w.w.parcels.filter(x=>x.id!=='v9');APP.house.courier=BOX;APP.dirty=true}",gone); n=p.evaluate(note)
        if n!=1-gone: bad.append(f'the note of the courier came {n} times, parcel gone: {gone}')
    n=len(p.errs); p.evaluate("()=>{const w=APP.world;w.w.furn.push({id:'zz',t:'rocket',x:-1.2,y:1.6,z:3.9,r:Math.PI,s:[]});w.w.loose.frame=1;APP.walk();APP.pos.set(-1.2,0,2.2);APP.yaw=Math.PI;APP.pitch=0;APP.placing('frame')}"); p.wait_for_timeout(900)
    if len(p.errs)>n: bad.append('placing next to a strange thing: '+p.errs.pop())
    if not A(p,"!!a.ghost?.g.visible"): bad.append('nothing to hang up')
    p.evaluate("()=>{const w=APP.world;APP.walk();w.w.furn=w.w.furn.filter(f=>f.id!=='zz');delete w.w.loose.frame;delete w.tick;document.querySelector('#toasts').replaceChildren()}"); return bad
def run(p):
    p.evaluate("()=>{APP.act('up',{id:'x'});Object.assign(APP.world.s.up,{hall:1,trade:1,botw:1})}"); bad=[]; pc=lambda t:"()=>{APP.walk();APP.ui.tab='%s';APP.set('pc');APP.ui.pc()}"%t
    for t in ['shop','market','coll','sell','trade','shows','crew','bots','grade','up','home']:
        for y in ['the clock','news','bars that came in','the answer to a click before'][:4 if t in('shop','crew') else 2]: bad+=held(p,f'{t}, {y}',pc(t),'.pc header .x',WHY[y],"a.mode==='walk'")
    for n,o in [('travel','APP.ui.travel()'),('employees','APP.ui.crewWin()'),('bulk box','APP.ui.bulkbox()')]:
        for y in ['the clock','the answer to a click before']: bad+=held(p,f'{n}, {y}',"()=>{APP.walk();APP.set('pick');"+o+"}",'#win header .x',WHY[y],"a.mode==='walk'")
    p.evaluate("()=>{const w=APP.world;APP.walk();return APP.openBinder(w.sets.find(s=>w.s.open[s.key]))}"); until(p,"a.mode==='binder'&&!a.binder.busy"); bad+=held(p,'binder','()=>0','#bookbar button:first-child',WHY['a card in the binder'],"a.mode==='walk'")
    bad+=held(p,'friends',"()=>{APP.set('net');APP.ui.net()}",'.net .x',WHY['a friend at the door'],"a.mode==='walk'")
    # a new hit in the pull book, one that has only just been drawn
    bad+=held(p,'pull book',"()=>{const w=APP.world;w.w.pb.w=[[0,'x',1,5]];w.w.pb.l=[[0,'x','1',5,1,'One','rr']];w.w.pb.n=1;APP.set('pick');APP.ui.pullbook(null)}",'.pullb header .x',"w.w.pb.n++;w.w.pb.l.push([0,'x','2',6,1,'Two','rr'])","a.mode==='walk'")
    p.evaluate('APP.walk()'); return bad+notes(p)+pages(p)+room(p)
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b,init='globalThis.RIP_RELAY="";'); p.click('#play'); until(p,"a.mode==='walk'"); bad=run(p); print('\n'.join(bad) or 'press ok'); assert not bad and not p.errs,p.errs
