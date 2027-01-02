"""The files of a big collection: read one by one, up to four at a time when that is slow, not read on for a room you have left, and all there in the end. Usage: python3 test/load.py"""
from play import *
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); p=page(b,init='globalThis.RIP_RELAY="";',size=(480,270)); p.evaluate('APP.walk()'); until(p,"a.mode==='walk'"); until(p,'[...a.files.values()].every(x=>!x.then)')
    # a room with forty more sets in it, and a door that lets the files through only when the test says so
    p.evaluate('''()=>{const a=APP,s=JSON.parse(JSON.stringify(a.world.s)),l=a.world.sets.filter(x=>!x.promo&&!a.files.has(x.id)&&!s.c[x.key]).slice(0,40);globalThis.IDS=l.map(x=>x.id);for(const x of l)s.c[x.key]={};globalThis.ROOM=JSON.stringify(s);globalThis.WAIT=[];globalThis.ASKED=0;const f=globalThis.fetch;globalThis.fetch=(u,...r)=>/^data\\//.test(u)?(ASKED++,new Promise(ok=>WAIT.push(ok)).then(()=>f(u,...r))):f(u,...r);a.visit(JSON.parse(ROOM))}'''); until(p,'WAIT.length===1'); p.wait_for_timeout(500); assert A(p,'ASKED')==1,'one by one'
    go='()=>{for(const ok of WAIT.splice(0))ok()}'; most=0
    for _ in range(6): p.evaluate(go); p.wait_for_timeout(400); most=max(most,A(p,'WAIT.length'))
    assert most==4,most; n=A(p,'ASKED')
    p.evaluate('()=>{APP.home();for(const ok of WAIT.splice(0))ok()}'); until(p,'[...a.files.values()].every(x=>!x.then)'); p.wait_for_timeout(1000); assert A(p,'ASKED')==n,'goes on reading for a room you left'; assert A(p,'w===a.home0')
    p.evaluate('()=>{APP.visit(JSON.parse(ROOM));globalThis.GO=setInterval(()=>{for(const ok of WAIT.splice(0))ok()},20)}'); until(p,'IDS.every(id=>w.files.has(id))&&[...a.files.values()].every(x=>!x.then)'); assert A(p,'ASKED')==40,'every file is asked for once'; assert not p.errs,p.errs; print('load ok'); b.close()
