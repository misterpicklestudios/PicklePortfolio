"""Sealed products from the rack while you sit at the ripping table. Usage: python3 test/crack.py [folder for screenshots]"""
from play import *
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); p=page(b); p.wait_for_timeout(1500); p.click('#play'); until(p,"a.mode==='walk'")
    p.evaluate("(async()=>{const w=APP.world,l=w.sets.filter(s=>!s.promo&&s.pack).slice(0,4);for(const s of l){w.s.open[s.key]=1;await APP.file(s.id);for(const q of w.shelf[s.i].filter(q=>q.kind!=='pack').slice(0,3))w.s.stock[q.key]=4}APP.after()})()"); p.evaluate("APP.sit()"); until(p,"a.mode==='desk'")
    total=A(p,'Object.entries(w.s.stock).reduce((x,[k,n])=>x+n*w.packsIn(w.prod.get(k)),0)'); p.click('#sealed'); p.wait_for_selector('#win.sealp'); k=p.locator('.sl').first.get_attribute('data-key'); p.locator('.sl .pm button[aria-label="+"]').first.click(); p.locator('.sl .pm button[aria-label="+"]').first.click(); p.locator('.sl').nth(1).locator('.mx').click(); shot(p,'c0-choose',1500); p.click('#crack'); until(p,'w.left()>0'); assert p.evaluate("k=>APP.world.s.stock[k]",k)==2; until(p,"a.desk.on&&a.bench.pull",90000)
    # Esc closes the list, and only then you stand up; the keys of the table do nothing behind it
    n=A(p,'w.s.st.packs'); p.keyboard.press('Space'); p.wait_for_timeout(800); assert A(p,'w.s.st.packs')==n; p.keyboard.press('Escape'); p.wait_for_timeout(300); assert A(p,'a.mode')=='desk' and p.locator('#win').is_hidden()
    # one on the table, with its own show, while a pack lies there
    p.keyboard.press('o'); p.wait_for_selector('#win.sealp'); m=A(p,'w.left()'); p.locator('.sl > button').first.click(); until(p,f'w.left()>{m}'); assert p.locator('#win').is_hidden(); shot(p,'c1-on-the-table',2500)
    for i in range(60):
        if A(p,"a.desk.on&&a.bench.pull"): break
        p.keyboard.press('Space'); p.wait_for_timeout(700)
    until(p,"a.desk.on&&a.bench.pull",60000)
    # everything, while turbo runs
    p.keyboard.press('o'); p.wait_for_selector('#win.sealp'); p.click('#selall'); p.evaluate('APP.desk.setAuto(3)'); p.click('#crack'); until(p,'!Object.keys(w.s.stock).length'); until(p,"document.querySelector('#win').hidden"); until(p,f'w.left()+w.s.st.packs>={total}'); until(p,'w.s.st.packs>2',90000); assert p.locator('#sealed').is_disabled(); shot(p,'c2-all',800); assert not p.errs,p.errs; b.close(); print('crack ok')
