"""Opens the site on a computer and a phone size and plays every sample. Usage: python3 test.py [folder for screenshots]"""
import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright, expect
out=sys.argv[1] if len(sys.argv)>1 else '/tmp'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
def cards(p):
    'Stands in for TCGdex, so the test needs no internet'
    svg='<svg xmlns="http://www.w3.org/2000/svg" width="245" height="337"><rect width="245" height="337" rx="11" fill="#b9c4d6"/></svg>'; a={'access-control-allow-origin':'*'}
    p.route('https://assets.tcgdex.net/**',lambda r:r.fulfill(content_type='image/svg+xml',body=svg)); p.route('https://api.tcgdex.net/**',lambda r:r.fulfill(json={'pricing':{'cardmarket':{'trend':12.5}}},headers=a)); return p
def go(g,a):
    'Opens a tab, a shelf or a project'
    g.evaluate(f"location.hash='{a}'"); g.wait_for_timeout(300)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='site'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,hh,n in((1280,860,'d'),(390,844,'m')):
        g=cards(b.new_page(viewport=dict(width=w,height=hh),locale='nl-BE'));e=[];g.on('pageerror',lambda x:e.append(str(x)));g.on('response',lambda r:r.status>399 and e.append(r.url));g.goto(f'http://127.0.0.1:{s.server_port}/');g.wait_for_selector('#mascot svg')
        expect(g.locator('html')).to_have_attribute('lang','en'); expect(g.locator('#contents')).to_have_text('Contents: 10 projects')
        expect(g.locator('#fresh time')).to_contain_text('ago'); assert g.locator('#news .njar').count()==8 and g.evaluate("document.querySelector('.older').click()||document.querySelectorAll('#news .njar').length===NEWS.length") and g.locator('#latest .njar').count()==3 and g.evaluate("[...document.querySelectorAll('.ntag')].filter(e=>e.offsetHeight).every(e=>e.getBoundingClientRect().height+20<e.parentElement.getBoundingClientRect().height)")
        go(g,'news')
        assert g.locator('.way').count()==g.evaluate('CONTACT.filter(c=>c.url).length'); g.locator('#news').scroll_into_view_if_needed(); g.wait_for_timeout(400); g.screenshot(path=f'{out}/v-{n}-news.png'); g.evaluate('scrollTo(0,0)')
        go(g,'progress'); d=g.evaluate("fetch('progress.json').then(r=>r.json())"); g.locator('#progress').scroll_into_view_if_needed(); assert g.locator('#progress h3 a').count()==8 and g.locator('.pbar').count()==(9 if d['now'] else 8)
        assert all(x['on'] in d['projects'] or x['on'] in('site','game') for x in d['done']); g.wait_for_timeout(1500); assert g.evaluate("[...document.querySelectorAll('.pbar')].every(b=>Math.abs(b.firstChild.getBoundingClientRect().width/b.clientWidth*100-b.getAttribute('aria-valuenow'))<3)"); g.screenshot(path=f'{out}/v-{n}-progress.png'); g.evaluate('scrollTo(0,0)')
        # the shelves: every tile leads somewhere, and only one thing is on the page
        shown=lambda: g.evaluate("[...document.querySelectorAll('#projects > article')].filter(a=>a.offsetHeight).map(a=>a.id).join()")
        go(g,'premium'); g.wait_for_timeout(600); g.screenshot(path=f'{out}/v-{n}-premium.png'); go(g,'top'); g.wait_for_timeout(600); g.screenshot(path=f'{out}/v-{n}-home.png',full_page=True)
        for k,(a,c) in enumerate((('games',6),('pokemon',5))):
            g.locator('.shop').nth(k).click(); expect(g.locator('.pcard:visible')).to_have_count(c); assert g.locator('#shelfpage [role=progressbar]').count()==0; g.wait_for_timeout(1200); assert g.evaluate("[...document.querySelectorAll('.pcard video')].filter(v=>v.offsetHeight&&!v.paused).length")>0 or n+a=='mgames'; expect(g.locator('#tabs [aria-current]')).to_have_attribute('href','#'+a); assert shown()=='' and g.evaluate('scrollY')==0 and g.evaluate("document.documentElement.scrollWidth-innerWidth")<=0
            assert g.evaluate("Promise.all([...document.querySelectorAll('.pcard img')].map(i=>i.decode())).then(()=>true)"); g.screenshot(path=f'{out}/v-{n}-{a}-shelf.png',full_page=True); go(g,'top')
        g.locator('.shop').nth(2).click(); g.wait_for_timeout(300); assert shown()=='display'; expect(g.locator('#sub')).to_be_hidden(); g.go_back(); g.wait_for_timeout(300); expect(g.locator('.hero')).to_be_visible()
        go(g,'pokemon'); g.locator('.pcard:visible').nth(1).click(); g.wait_for_timeout(300); assert shown()=='chase'; g.locator('#sub a').nth(2).click(); g.wait_for_timeout(300); assert shown()=='stand'; expect(g.locator('#sub [aria-current]')).to_have_text('Cardstand'); expect(g.locator('#tabs [aria-current]')).to_have_text('Pokémon')
        assert g.locator('#premium').is_visible() and g.locator('#premium .buys a').nth(1).get_attribute('href').endswith('?wanted=true&monthly=true') and g.locator('#stand .links a').count()==2
        go(g,'contact'); assert shown()=='stand','the contact link stays on the page'; go(g,'about'); expect(g.locator('#about')).to_be_visible(); go(g,'top')
        g.locator('#mascot').click(); g.wait_for_timeout(430); g.screenshot(path=f'{out}/v-{n}-hero.png')
        for a in ('earth','clever','chase','binder','display','coin'):
            assert not e,e
            go(g,a); t=g.locator('#'+a); g.wait_for_timeout(900); t.locator('.buddy').click()
            if a=='earth':
                for _ in range(32): t.locator('.globe').click(position=dict(x=60,y=300),no_wait_after=True)
                expect(t.locator('.result')).to_have_text('I am alive again!'); g.wait_for_timeout(1500)
            if a=='clever':
                t.locator('input').fill('1990'); t.get_by_label('+1').click(); t.get_by_text('Lock it in').click(); expect(t.locator('.result')).to_have_text('Spot on!')
            if a=='chase': t.locator('.card').nth(0).click(); t.locator('.card').nth(2).click(); expect(t.locator('.price').first).to_contain_text('€'); expect(t.locator('.result')).to_contain_text('2 cards on your list, together about €')
            if a=='binder':
                full=t.locator('.sleeve[aria-pressed=true]'); empty=t.get_by_role('button',name='Empty the page'); expect(full).to_have_count(4)
                for _ in range(2):
                    empty.click(); expect(full).to_have_count(0); expect(t.locator('.result')).to_have_text('Tap an empty pocket.'); expect(empty).to_be_disabled()
                    for i in range(9): t.locator('.sleeve').nth(i).click(no_wait_after=True)
                    expect(full).to_have_count(9); expect(t.locator('.result')).to_have_text('Page complete! Worth €112.50.')
                t.locator('.sleeve').nth(4).click(); expect(t.locator('.result')).to_have_text('1 to go. Worth €100.00, still needed €12.50.')
            if a=='display':
                seen={t.locator('.eq').evaluate("e=>[...e.children].map(x=>x.style.transform).join()") for _ in range(6) if not g.wait_for_timeout(130)}; print('moments',len(seen)); assert len(seen)>3; t.locator('.fader input').nth(1).fill('100'); expect(t.locator('.mixer output').nth(1)).to_have_text('100')
            if a=='coin':
                t.get_by_text('First dropper').click(); expect(t.locator('.bank')).to_contain_text('+0.8 per second'); g.wait_for_timeout(6500); t.get_by_text('Dropper Speed').click(); expect(t.locator('.bank')).to_contain_text('+1 per second')
            t.evaluate('e=>scrollTo({top:e.offsetTop-60,behavior:"instant"})'); g.wait_for_timeout(500); g.screenshot(path=f'{out}/v-{n}-{a}.png')
        go(g,'clever'); d=g.locator('#clever .story'); d.locator('summary').click(); expect(d).to_contain_text('500 deals'); assert g.locator('.story').count()==7 and g.locator('.tell a').count()==14; expect(g.locator('#about')).to_contain_text('I am a pickle'); go(g,'about'); g.locator('#about').scroll_into_view_if_needed(); g.wait_for_timeout(500); g.screenshot(path=f'{out}/v-{n}-about.png'); assert not g.evaluate('VISITS.on')
        go(g,'earth'); g.locator('.clip').first.scroll_into_view_if_needed(); g.wait_for_function("(v=>!v.paused&&v.currentTime>.2)(document.querySelector('.clip video'))"); g.locator('.hold').first.click(); assert g.evaluate("[...document.querySelectorAll('.clip video')].every(v=>v.paused)")
        g.locator('.clip .zoom').first.click(); expect(g.locator('dialog video')).to_be_visible(); g.keyboard.press('Escape'); expect(g.locator('dialog')).to_have_count(0)
        go(g,'chase'); g.locator('#chase .thumbs button').nth(1).click(); g.locator('#chase figure .zoom').click(); expect(g.locator('dialog img')).to_be_visible(); g.keyboard.press('Escape'); expect(g.locator('dialog')).to_have_count(0)
        g.locator('#lang').click(); expect(g.locator('html')).to_have_attribute('lang','nl'); expect(g.locator('#binder .sleeve[aria-pressed=true]')).to_have_count(8); expect(g.locator('#binder .result')).to_contain_text('Nog 1 te gaan'); expect(g.locator('#chase .result')).to_contain_text('2 kaarten'); expect(g.locator('#coin .start')).to_have_count(0); expect(g.get_by_text('Kies een plank')).to_be_attached(); g.reload(); expect(g.locator('html')).to_have_attribute('lang','nl')
        wide=g.evaluate('document.documentElement.scrollWidth-innerWidth'); assert wide<=0,wide; out_=g.evaluate("[...document.querySelectorAll('.toy,.label,.toy *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className)"); assert not out_,out_; assert not e,e; g.locator('#lang').click(); g.wait_for_timeout(300); g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(500); g.screenshot(path=f'{out}/v-{n}-full.png',full_page=True)
        # the living part: the hunt, Dilly and the scenes
        go(g,'top'); g.evaluate("localStorage.removeItem('pickle.hunt')"); g.reload(); g.wait_for_selector('.gold'); assert g.locator('.gold').count()==12 and g.locator('.scene').count()==19
        # on a phone he only lives at the very bottom, where there is room for him
        if n=='m': expect(g.locator('.dilly')).to_be_hidden(); g.evaluate("scrollTo({top:1e6,behavior:'instant'})"); expect(g.locator('.dilly')).to_be_visible()
        g.wait_for_timeout(1500); box=g.locator('.dilly').bounding_box(); X,Y=box['x']+20,box['y']+30; g.mouse.move(X,Y); g.mouse.down(); g.mouse.move(X-60 if X>120 else X+60,Y-160,steps=6); g.mouse.up(); g.wait_for_timeout(120); assert g.locator('.dilly').bounding_box()['y']<box['y']-30; g.wait_for_timeout(1800)
        for i in range(12): g.locator('.gold').first.dispatch_event('click')
        expect(g.locator('.g-card')).to_contain_text('officially pickled'); expect(g.locator('body')).to_contain_class('golden'); g.locator('.g-card .btn').click(); assert not e,e
        # the game: its own tab, played from the first cucumber to the feast
        g.evaluate("localStorage.removeItem('pickle.game')"); go(g,'games'); g.locator('.pcard:visible').nth(5).click(); expect(g.locator('#projects')).to_be_hidden(); expect(g.locator('#game h1')).to_have_text('Out of the Jar'); core='PickleGame.core'; res=lambda k: g.evaluate(f"{core}.s.res['{k}']")
        g.wait_for_timeout(1800); g.locator('.cuke').first.click(); assert res('cuc')==1
        def rich(): g.evaluate(core+".s.res={cuc:3e16,pickle:6e15,coin:9e15,pearl:9e11,star:9e6}")
        expect(g.locator('.cuke svg').nth(1)).to_be_hidden(); rich(); g.locator('[data-up=plant]').click(); assert g.evaluate(core+'.s.slots.length')==2
        fits=lambda n: g.evaluate("[...document.querySelectorAll('.g-scene *, .g-shop *')].filter(e=>!e.closest('.sun,.cloud,.awning,.g-pop')&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className+'')")
        for i in range(1,6):
            rich(); g.locator('.g-goal .btn').click(force=True); g.wait_for_timeout(700); assert not fits(i),(i,fits(i)[:4])
            assert g.locator('.g-back').count()==1 and g.locator('.g-front').count()==1
            if i==1: g.evaluate("PickleGame.core.s.jars[0].t=-1"); g.locator('.pot').first.click(); g.evaluate("PickleGame.core.s.jars[0].t=.85"); g.locator('.pot').first.click(); assert g.evaluate(core+'.s.n.perfect')==1
            if i==2:
                for _ in range(5): g.locator('.taste').nth(g.evaluate(core+'.s.queue[0].want')).click()
                assert g.evaluate(core+'.s.streak')==5
                if n=='d': g.keyboard.press(str(1+g.evaluate(core+'.s.queue[0].want'))); assert g.evaluate(core+'.s.streak')==6
            if i==3:
                for k in (0,1,2): g.locator('.herb').nth(k).click()
                g.locator('.brew .btn').click(); expect(g.locator('.out')).to_contain_text('House special')
            if i==4:
                for _ in range(3): g.locator('.tile').nth(g.evaluate(core+'.s.field.goal')).click()
                assert g.evaluate(core+'.s.relics')==1
        for k in range(8):
            if k: rich(); g.locator('.heaven .btn').click()
            for d in g.evaluate(f'PickleCore.SKIES[{k}].walk'): g.locator('.dot').nth(d).click()
            assert g.evaluate(core+'.s.sky')==k+1
        g.locator('#lang').click(); expect(g.locator('.g-places')).to_contain_text('Pekelzee'); g.locator('#lang').click(); g.locator('.g-places button').nth(5).click()
        for k in range(5): rich(); g.locator('.table .btn').nth(k).click()
        expect(g.locator('.g-card')).to_contain_text('awake'); g.wait_for_timeout(400); g.screenshot(path=f'{out}/v-{n}-end.png'); g.locator('.g-card .btn').click()
        g.reload(); assert g.evaluate(core+'.s.done') and g.evaluate(core+'.s.sky')==8
        g.locator('.tabs a').first.click(); expect(g.locator('.hero')).to_be_visible(); g.evaluate("()=>{const s=JSON.parse(localStorage['pickle.game']);s.at-=4*3600e3;s.up.snail=2;localStorage['pickle.game']=JSON.stringify(s)}"); go(g,'game'); expect(g.locator('.g-card')).to_contain_text('away'); g.locator('.g-card .btn').click(); assert not e,e
        # Earth Is Hungry: its page, and the game from the first toss to a habitable planet
        g.goto(f'http://127.0.0.1:{s.server_port}/earth/'); g.wait_for_timeout(500); g.locator('#toss').click(position=dict(x=w-60,y=200)); assert g.evaluate('document.documentElement.scrollWidth-innerWidth')<=0; g.screenshot(path=f'{out}/v-{n}-earth-page.png')
        g.locator('#years').fill('100'); expect(g.locator('#stage')).to_have_text('Home'); g.locator('#globe').scroll_into_view_if_needed(); g.wait_for_timeout(1500); g.locator('.heal').screenshot(path=f'{out}/v-{n}-heal.png'); g.evaluate('scrollTo(0,0)')
        g.locator('.btn').first.click(); g.wait_for_selector('.machine'); g.wait_for_timeout(600); core='EARTH.core'; feed=lambda: g.locator('#feed').click(position=dict(x=70,y=60))
        for _ in range(4): feed()
        assert g.evaluate(core+'.s.total')>=4; m=g.evaluate('EARTH.world.mouth()'); g.mouse.move(m['x']-60,m['y']); g.mouse.down(); g.mouse.move(m['x']+90,m['y'],steps=4); g.mouse.up()
        assert g.evaluate("EARTH.core.star()")>=20; g.evaluate(core+'.s.hearts=1e4;'+core+'.s.total=1e4'); g.locator('.buy').first.click(); assert g.evaluate(core+'.s.own[0]')==1; expect(g.locator('.machine')).to_have_count(2)
        g.locator('.tabs button').nth(1).click(); g.locator('.recipe').first.click(); assert g.evaluate(core+'.s.book.length')==1
        g.evaluate("EARTH.core.s.orders=[{k:'own',i:0,n:1}]"); g.locator('.ticket.done').click(); g.locator('.pickme').first.click(); assert g.evaluate("Object.keys(EARTH.core.s.boon).length")==1
        g.evaluate("EARTH.core.s.fed=[1e14,1e14,1e13,1e13,1e13,1e13]"); expect(g.locator('dialog')).to_contain_text('habitable again'); g.locator('dialog .go').click(); g.locator('.tabs button').nth(2).click(); expect(g.locator('.album .got')).to_have_count(16)
        # take a save along: copy, start over, broken code, load, and back
        g.evaluate("navigator.clipboard.writeText=async t=>{window.code=t}"); menu=lambda: g.get_by_role('button',name='Menu',exact=True).click(); menu(); g.get_by_text('Copy save code').click(); expect(g.locator('dialog')).to_contain_text('Copied'); hearts=g.evaluate(core+'.s.total'); g.screenshot(path=f'{out}/v-{n}-save.png')
        g.get_by_text('Start over').click(); g.get_by_text('Really start over?').click(); expect(g.locator('dialog')).to_have_count(0); assert g.evaluate(core+'.s.total')<hearts/1e3; menu(); box=g.locator('dialog textarea'); box.fill(g.evaluate('code.slice(0,200)')); expect(g.locator('dialog')).to_contain_text('not a complete save code'); expect(g.get_by_text('Load this save')).to_be_hidden()
        box.fill(g.evaluate('code')); expect(g.locator('dialog')).to_contain_text('Found: 100% habitable'); g.screenshot(path=f'{out}/v-{n}-load.png'); g.get_by_text('Load this save').click(); expect(g.locator('dialog')).to_have_count(0); assert g.evaluate(core+'.s.total')>=hearts; menu(); g.get_by_text('Back to your previous Earth').click(); assert g.evaluate(core+'.s.total')<hearts/1e3; menu(); g.get_by_text('Back to your previous Earth').click(); assert g.evaluate(core+'.s.total')>=hearts
        g.reload(); assert g.evaluate(core+'.s.home') and g.evaluate(core+'.s.own[0]')>=1; assert not e,e
    # the visitor counter, with a stand-in for GoatCounter
    # the card source is down: no made-up sums
    g=b.new_page(); g.route('https://*.tcgdex.net/**',lambda r:r.abort()); g.goto(f'http://127.0.0.1:{s.server_port}/#chase'); g.locator('#chase .card').nth(1).click(); go(g,'binder'); g.locator('#binder .sleeve').nth(4).click()
    expect(g.locator('#chase .result')).to_have_text('1 card on your list.'); expect(g.locator('#binder .result')).to_have_text('4 to go.'); g.close()
    g=cards(b.new_page()); hits=[]; g.expose_function('hit',lambda p:hits.append(p)); g.add_init_script("globalThis.VISITS_CODE='test'"); g.route('https://gc.zgo.at/**',lambda r:r.fulfill(content_type='text/javascript',body='globalThis.goatcounter={count:(o)=>hit(o.path)}')); g.goto(f'http://127.0.0.1:{s.server_port}/'); g.wait_for_timeout(500)
    for x in ('coin','about','earth'): go(g,x); g.wait_for_timeout(500)
    g.evaluate("addEventListener('click',e=>e.preventDefault())"); g.locator('#earth .links a').first.click(); g.wait_for_timeout(300); assert {'see/hero','see/earth','see/coin','see/about','open/earth/earth/play'}<=set(hits),hits; assert len(hits)==len(set(hits)); expect(g.locator('#counts')).to_contain_text('without cookies')
    print('all good')
