"""The spare copies in the real game: a damaged save, going back, loading a wrong save, and a game that cannot start. Usage: python3 test/spare.py [folder for screenshots]"""
import os,sys; sys.path.insert(0,os.path.dirname(__file__))
KEYS="Object.keys(localStorage).filter(k=>k.startsWith('pickle.rip3d.'+%r)).length"
def check(p,A,until,shot):
    'p: a page where the game runs. It ends with a game that was played, in the menu'
    def again(): p.reload(); p.wait_for_function('globalThis.APP&&document.querySelector("#play")',timeout=90000)
    def hurt(x): p.evaluate("x=>{APP.wiped=true;localStorage.setItem('pickle.rip3d',x)}",x); again()
    p.errs.clear(); p.evaluate("()=>{const w=APP.home0;w.s.cash=777;w.s.st.packs=9;w.w.n.order=1;APP.save()}"); again(); assert A(p,KEYS%'copy')>=1; assert not p.locator('#saved').count()
    # the quick save of every ten seconds writes the same as the whole one, also after a binder changed, and closing the game always makes the whole text
    same="localStorage.getItem('pickle.rip3d')===JSON.stringify(APP.home0.s)"; assert p.evaluate("()=>{const w=APP.world,s=w.sets.find(s=>w.s.open[s.key]);APP.save(true);w.addPacks(s,3);for(let i=0;i<3;i++)w.act('rip',{k:s.key});for(const x of [...w.w.pile])w.act('file',{k:x[0],id:x[1]});APP.save(true);const a="+same+";w.s.st.packs=9;w.s.packs=[];w.s.cash=777;w.s.c[s.key]={1:[1,0,0,1]};APP.save(true);const b="+same+";w.s.c[s.key][1][0]=5;dispatchEvent(new Event('pagehide'));const c="+same+";delete w.s.c[s.key];w.w.pile=[];w.w.twin=[];APP.save();return [a,b,c,!!APP.light.off]}")==[True]*4
    # damaged: the copy opens, one sentence says so, and the game saves again
    hurt('{"cash":7'); assert int(A(p,'w.s.cash'))==777; assert 'damaged' in p.inner_text('#saved'); shot(p,'s1-damaged'); p.evaluate('APP.save()'); assert A(p,"JSON.parse(localStorage.getItem('pickle.rip3d')).st.packs")==9; assert A(p,KEYS%'bad')==1
    # a wrong save text changes nothing
    p.locator('#win button',has_text='Settings').click(); p.wait_for_selector('.spares li'); bad=p.evaluate("async()=>{try{const z=await new Response(new Blob(['{\"cash\":1,\"c\":{},\"w\":{\"parcels\":[4]}}']).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();await APP.load('RIP3D.'+btoa(String.fromCharCode(...new Uint8Array(z))));return 'loaded'}catch(e){return e.message}}"); assert bad=='save',bad; assert not A(p,'a.wiped')
    # going back: first a question, then the game of now is a copy itself
    p.evaluate("()=>{APP.home0.s.cash=55;APP.home0.s.st.packs=12}"); p.locator('.spares li button').first.click(); assert 'Go back' not in p.inner_text('.spares .sure'); p.locator('.spares .sure').scroll_into_view_if_needed(); shot(p,'s2-sure'); p.locator('.spares .sure .alt').click(); assert not p.locator('.spares .sure').count(); assert A(p,'w.s.cash')==55
    p.locator('.spares li button').first.click(); p.locator('.spares .sure .red').click(); p.wait_for_function("globalThis.APP&&!APP.wiped&&APP.home0.s.st.packs===9&&document.querySelector('#play')",timeout=90000); p.wait_for_timeout(500); assert int(A(p,'w.s.cash'))==777; assert not p.locator('#saved').count()
    p.click('#play'); until(p,"a.mode==='walk'"); p.evaluate("()=>{APP.ui.tab='home';APP.pc()}"); p.wait_for_selector('.pc .spares li'); assert 'Day 1, $55, 12 packs ripped' in p.inner_text('.spares'); p.locator('.pc .spares').scroll_into_view_if_needed(); p.evaluate("document.querySelector('#pcb').scrollTop=1e6"); shot(p,'s3-computer'); p.locator('.pc header .x').click(); until(p,"a.mode==='walk'"); assert not p.errs,p.errs
    # the game does not start at all: the copies are on the screen
    p.add_init_script("if(sessionStorage.stop)HTMLCanvasElement.prototype.getContext=()=>null"); p.evaluate("sessionStorage.stop=1"); p.reload(); p.wait_for_selector('.rescue .spares li',timeout=90000); shot(p,'s4-stuck'); p.evaluate("delete sessionStorage.stop"); n=p.evaluate('()=>'+KEYS%'copy'); p.locator('.rescue li',has_text='$55').locator('button').click(); p.locator('.rescue .red').click(); p.wait_for_function("globalThis.APP&&APP.home0.s.st.packs===12&&document.querySelector('#play')",timeout=90000); assert n>=1; p.errs.clear(); print('spare copies ok')
if __name__=='__main__':
    from play import *
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b); print('room for letters',p.evaluate("()=>{let n=0;const q='x'.repeat(1e5);try{for(;n<200;n++)localStorage.setItem('zz'+n,q)}catch{};for(let i=0;i<n;i++)localStorage.removeItem('zz'+i);return n*1e5}")); check(p,A,until,shot); b.close()
