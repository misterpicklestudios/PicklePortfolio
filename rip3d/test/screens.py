"""Every page of the computer and the bulk box open, in a new game and in a full one. Usage: python3 test/screens.py [folder for screenshots]"""
from play import *
FULL="""async()=>{const w=APP.world,l=w.sets.filter(s=>!s.promo).slice(0,3);for(const s of l){w.s.open[s.key]=1;await APP.file(s.id);const o=w.s.c[s.key]||={};for(const c of w.files.get(s.id).cards)o[c.id]=[4,0,0,c.p];w.mark(s)}
 const s=w.sets.filter(x=>!x.promo)[3];w.s.open[s.key]=1;await APP.file(s.id);const c=w.files.get(s.id).cards[0];for(let i=0;i<3;i++)w.gain(s.key,String(c.id),.07);w.s.cash=5000;APP.after();return [w.dupes(0).length,w.dupes(.5).length,w.dupes(0,.5).length,w.w.twin.length]}"""
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); p=page(b); p.click('#play'); until(p,"a.mode==='walk'")
        def tabs(name):
            p.evaluate("()=>{APP.set('pick');APP.ui.tab='shop';APP.ui.pc()}"); n=p.locator('.pc nav button').count(); assert n>=7
            for i in range(n):
                p.locator('.pc nav button').nth(i).click(); assert p.locator('.pc nav button').nth(i).get_attribute('aria-current')=='page',i; assert len(p.inner_text('.pc'))>120; assert not p.errs,(name,i,p.errs)
        tabs('new'); p.evaluate("()=>{APP.walk();APP.set('pick');APP.ui.bulkbox()}"); p.wait_for_selector('.pickw .seg'); p.evaluate('APP.walk()')
        every,dear,cheap,twin=p.evaluate(FULL); print(every,dear,cheap,twin); assert dear and cheap and twin==2; tabs('full')
        p.evaluate("()=>{APP.ui.tab='sell';APP.ui.pc()}"); p.wait_for_selector('#pcb .grid .pc1'); shot(p,'w1-sell'); own=A(p,'w.count(...(x=>[x.k,x.id])(w.dupes(.5)[0]))'); p.locator('#pcb .row + .grid .pc1 button').first.click(); until(p,'w.w.list.length===3'); assert own==4
        # at the box: everything, also the cheap ones and the ones that wait, page after page
        p.evaluate("()=>{APP.walk();APP.set('pick');APP.ui.bulkbox()}"); p.wait_for_selector('.pickw .pc1'); G='.pickw .grid .pc1'; assert p.locator(G).count()==48; shot(p,'w2-box'); total=A(p,'w.dupes(0).length')+1
        while p.locator('#moreB').count(): p.locator('#moreB').click()
        assert p.locator(G).count()==total,(p.locator(G).count(),total); assert p.locator(G+' button').count()==A(p,'w.dupes(.5).length'),'a cheap double goes to the card shop, not one by one'; p.locator(G).last.scroll_into_view_if_needed(); shot(p,'w3-box-end')
        p.locator('.pickw .seg button').nth(1).click(); assert p.locator(G).count()==min(48,A(p,'w.dupes(.5).length')); assert not p.errs,p.errs; print('screens ok'); b.close()
