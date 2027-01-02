"""Every page of the computer and the bulk box open, in a new game and in a full one. Usage: python3 test/screens.py [folder for screenshots]"""
from play import *
FULL="""async()=>{const w=APP.world,l=w.sets.filter(s=>!s.promo).slice(0,3);for(const s of l){w.s.open[s.key]=1;await APP.file(s.id);const o=w.s.c[s.key]||={};for(const c of w.files.get(s.id).cards)o[c.id]=[4,0,0,c.p];w.mark(s)}
 const s=w.sets.filter(x=>!x.promo)[3];w.s.open[s.key]=1;await APP.file(s.id);const c=w.files.get(s.id).cards[0];for(let i=0;i<3;i++)w.gain(s.key,String(c.id),.07);w.s.cash=5000;APP.after();return [w.dupes(0).length,w.dupes(.5).length,w.dupes(0,.5).length,w.w.twin.length]}"""
# The long lists: every row is there, only those near the screen are filled in, and nothing jumps
def long(p):
    sets=p.evaluate("()=>{const w=APP.world;for(const s of w.sets.slice(0,220))w.s.open[s.key]=1;w.w.mk.q=0;w.w.mk.b={};APP.set('pick');APP.ui.csort='new';APP.ui.tab='coll';APP.ui.pc();return w.sets.filter(s=>w.s.open[s.key]).length}"); R='.cset'; FULL='.cset:not(.far)'; TOP="e=>[e.scrollTop,e.scrollHeight]"
    n=p.locator(FULL).count(); assert p.locator(R).count()==sets>150 and n<80,(sets,n); print('collection',sets,'rows, filled in at first',n); until(p,"!a.ui.rn&&!a.ui.rest.size&&w.sets.every(s=>!w.s.open[s.key]||w.counts(s))",180000)
    bad="()=>{const b=document.querySelector('#win').getBoundingClientRect();return [...document.querySelectorAll('.far')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>b.top&&r.top<b.bottom&&r.height}).length}"
    p.evaluate('APP.ui.pc()'); high=p.locator('#pcb').evaluate(TOP)[1]; p.evaluate("document.querySelector('#pcb').scrollTop=1e6"); until(p,"[...document.querySelectorAll('.cset')].at(-1).getBoundingClientRect().top<innerHeight"); p.wait_for_function(f"!({bad})()"); assert p.locator(R).last.locator('.lvl').count(); assert abs(p.locator('#pcb').evaluate(TOP)[1]-high)<=4,'the list is as high as before its rows were filled in'; assert p.locator(FULL).count()<sets*.6; shot(p,'w4-list-end',300)
    y=p.locator('#pcb').evaluate(TOP)[0]; p.evaluate('APP.ui.pc()'); assert p.locator('#pcb').evaluate(TOP)[0]==y and not p.evaluate(bad),'drawn again: the same place, and nothing empty in sight'
    # search: what you type stays, the cursor too, and the same rows come back
    I=p.locator('#pcb input[type=search]'); I.click(); p.evaluate("globalThis.keep=[...document.querySelectorAll('.cset')]")
    for i,x in enumerate(['b','ba','bas','base']):
        p.keyboard.type(x[-1]); got=p.evaluate("q=>{const l=[...document.querySelectorAll('.cset')];return [l.length,l.every(e=>keep.includes(e)&&e.querySelector('strong').textContent.toLowerCase().includes(q)),document.activeElement.value,document.activeElement.selectionStart]}",x); assert got[0] and got[1:]==[True,x,i+1],got; assert not p.evaluate(bad)
    for i in range(4): p.keyboard.press('Backspace')
    assert p.locator(R).count()==sets and not p.evaluate(bad); p.keyboard.press('Tab'); assert p.evaluate("document.activeElement.id")=='tobook','Tab goes on from the search box'
    p.locator(R).nth(200).locator('strong').scroll_into_view_if_needed(); p.locator(R).nth(200).locator('button').last.focus(); p.locator(R).nth(200).locator('.lvl').first.wait_for(); p.wait_for_function(f"!({bad})()")
    # buy from a set far down: the list stays where it is
    p.evaluate("()=>{APP.world.s.cash=5000;APP.ui.shop=null;APP.ui.tab='shop';APP.ui.pc()}"); S='.slist button.srow'; n=p.locator(S).count(); assert n>150 and p.locator(S+':not(.far)').count()<80; k=p.evaluate("()=>{const w=APP.world,l=[...document.querySelectorAll('.slist button.srow')],T=w.sets.filter(s=>w.s.open[s.key]&&!s.promo&&w.shelf[s.i].some(x=>w.open(x)&&w.mleft(x))).map(s=>s.name);return l.findLastIndex(e=>T.includes(e.querySelector('strong').textContent))}"); assert k>100; p.locator(S).nth(k).click(); assert p.locator(S).nth(k).get_attribute('aria-current')=='true' and p.locator(S).nth(k).locator('.bar').count()==1; y=p.locator('#pcl').evaluate(TOP)[0]; assert y>1000
    P=A(p,'w.w.parcels.length'); p.locator('.prods .ad:enabled').first.click(); assert p.locator('#pcl').evaluate(TOP)[0]==y; p.locator('#order').click(); until(p,f'w.w.parcels.length==={P+1}'); assert p.locator('#pcl').evaluate(TOP)[0]==y and not p.evaluate(bad); shot(p,'w5-shop-far',300); p.locator('#pcl input').click(); p.keyboard.type('jungle'); assert p.locator(S).count()>=1 and not p.evaluate(bad) and p.evaluate("document.activeElement.value")=='jungle'; assert not p.errs,p.errs
# What is left of the smallest window (1000 x 640) inside its edge; the binder with the longest name of a set: everything fits
def small(p):
    p.set_viewport_size(dict(width=984,height=601)); p.evaluate("()=>{const w=APP.world;globalThis.LONG=w.sets.filter(s=>!s.promo).sort((a,b)=>b.name.length-a.name.length)[0];w.s.open[LONG.key]=1;}")
    p.evaluate("()=>{APP.walk();APP.set('pick');APP.ui.arcade()}"); shot(p,'w7-small-arcade',300); assert p.evaluate("()=>{const w=document.querySelector('#win'),b=w.getBoundingClientRect().bottom;return w.scrollHeight<=w.clientHeight+1&&document.querySelector('.arcw canvas').getBoundingClientRect().bottom<b}"),'the basket is in sight'
    p.evaluate("async()=>{APP.walk();await APP.file(LONG.id);const o=APP.world.s.c[LONG.key]||={};for(const c of APP.world.files.get(LONG.id).cards)o[c.id]=[1,0,0,c.p];APP.world.mark(LONG);APP.openBinder(LONG)}"); until(p,"a.mode==='binder'&&!!document.querySelector('#booktop .lvl')"); shot(p,'w8-small-binder',300); assert p.evaluate("()=>{const r=document.querySelector('#booktop').getBoundingClientRect().right;return [...document.querySelectorAll('#booktop *')].every(e=>e.getBoundingClientRect().right<=r)}"),'the bars are in the bar'; p.evaluate('APP.walk()'); assert not p.errs,p.errs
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
        p.locator('.pickw .seg button').nth(1).click(); assert p.locator(G).count()==min(48,A(p,'w.dupes(.5).length')); assert not p.errs,p.errs
        # the shop: Max puts in what fits, and one button buys everything sealed you can still get today
        p.evaluate("()=>{APP.walk();APP.set('pick');APP.world.s.cash=5000;APP.ui.tab='shop';APP.ui.pc()}"); p.wait_for_selector('.prods .mx'); shot(p,'w4-shop'); p.locator('.prods .mx:not([disabled])').first.click(); [[k,n]]=A(p,'[...a.ui.cart]'); assert n>1 and n==A(p,'w.mleft(w.prod.get("'+k+'"))'); assert p.locator('.prods .mx').first.is_disabled(); shot(p,'w5-max',300)
        want=A(p,'w.mall(a.ui.shop,w.s.cash)'); assert want['packs']>10; p.click('#buyall'); until(p,'w.w.mk.q>0'); assert A(p,'w.w.mk.q')==want['packs']; assert p.locator('#buyall').is_disabled(); assert A(p,'a.ui.cart.size')<=1; shot(p,'w6-all')
        for cash in (5000,123456789):
            for wd in (1000,1280,1920):
                p.set_viewport_size(dict(width=wd,height=720)); p.evaluate("c=>{APP.world.s.cash=c;APP.ui.pc()}",cash); assert p.evaluate("(()=>{const w=document.getElementById('win').getBoundingClientRect().right+1;return ['.pc header .x','.money','.cart','.shop'].every(q=>document.querySelector(q).getBoundingClientRect().right<=w)})()"),('everything stays on the screen',cash,wd)
        p.set_viewport_size(dict(width=1280,height=720)); p.locator('.pc nav button').last.click(); shot(p,'w7-rich'); assert not p.errs,p.errs
        long(p)
        small(p)
        print('screens ok'); b.close()
