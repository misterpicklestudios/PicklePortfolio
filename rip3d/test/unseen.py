"""The window is minimised: the room is not drawn, everything else goes on, and the picture is right at once when you come back"""
import os,sys; sys.path.insert(0,os.path.dirname(__file__))
from play import *
DRAWN="()=>{globalThis.DRAWN=0;const r=APP.r.render.bind(APP.r);APP.r.render=(...a)=>{DRAWN++;return r(...a)}}"
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); a=page(b,init='{const n=()=>0;globalThis.desktop={lock:n,full:n,quit:n,update:n,updates:n,seen:(f)=>{globalThis.SEEN=f}};}',size=(960,600)); assert a.evaluate('typeof SEEN')=='function','the game listens'
        a.evaluate('()=>{APP.walk();APP.world.w.lamp=1}'); stand(a,-1,0,0); a.evaluate(DRAWN); until(a,'DRAWN>2')
        # nobody looks: no picture, but the clock, the save and what the others are told go on
        a.evaluate('()=>{SEEN(false);DRAWN=0;globalThis.MIN=APP.world.w.min;globalThis.TOLD=0;APP.net.flush=()=>{TOLD++}}'); until(a,'w.w.min>MIN+6&&TOLD>3'); assert a.evaluate('DRAWN')==0,'nothing is drawn'
        a.evaluate("()=>{const w=APP.world;w.s.cash=4321;w.w.parcels.push({id:'q',at:'room',x:-1,z:-2,furn:'plant',big:2});APP.dirty=true;APP.save()}"); assert a.evaluate("JSON.parse(localStorage.getItem('pickle.rip3d')).cash")==4321; until(a,"a.parcels.has('q')")
        # back: the very next frame is drawn, with what changed in the meantime
        n=a.evaluate("()=>new Promise((r)=>{SEEN(true);requestAnimationFrame(()=>requestAnimationFrame(()=>r(DRAWN)))})"); assert n>0,'drawn again at once'; shot(a,'u1-back')
        # and a player who does something is always there, whatever the window says
        a.evaluate('()=>{SEEN(false);DRAWN=0}'); a.wait_for_timeout(500); assert a.evaluate('DRAWN')==0; a.keyboard.press('Shift'); until(a,'DRAWN>0'); assert not a.errs,a.errs; print('unseen ok'); b.close()
