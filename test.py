"""Opens the site on a computer and a phone size and plays every sample. Usage: python3 test.py [folder for screenshots]"""
import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright, expect
out=sys.argv[1] if len(sys.argv)>1 else '/tmp'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='site'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,hh,n in((1280,860,'d'),(390,844,'m')):
        g=b.new_page(viewport=dict(width=w,height=hh),locale='nl-BE');e=[];g.on('pageerror',lambda x:e.append(str(x)));g.on('response',lambda r:r.status>399 and e.append(r.url));g.goto(f'http://127.0.0.1:{s.server_port}/');g.wait_for_selector('#mascot svg')
        expect(g.locator('html')).to_have_attribute('lang','en'); expect(g.locator('#contents')).to_have_text('Contents: 4 projects')
        g.locator('#mascot').click(); g.wait_for_timeout(430); g.screenshot(path=f'{out}/v-{n}-hero.png')
        for a in ('clever','chase','display','coin'):
            t=g.locator('#'+a); t.scroll_into_view_if_needed(); g.wait_for_timeout(900); t.locator('.buddy').click()
            if a=='clever':
                t.locator('input').fill('1990'); t.get_by_label('+1').click(); t.get_by_text('Lock it in').click(); expect(t.locator('.result')).to_have_text('Spot on!')
            if a=='chase': t.locator('.card').nth(0).click(); t.locator('.card').nth(2).click(); expect(t.locator('.result')).to_contain_text('2 cards on your list, together about €227')
            if a=='display':
                seen={t.locator('.eq').evaluate("e=>[...e.children].map(x=>x.style.transform).join()") for _ in range(6) if not g.wait_for_timeout(130)}; print('moments',len(seen)); assert len(seen)>3; t.locator('.fader input').nth(1).fill('100'); expect(t.locator('.mixer output').nth(1)).to_have_text('100')
            if a=='coin':
                for _ in range(36): t.locator('button.coin').click(no_wait_after=True)
                t.locator('.buy').nth(1).click(); expect(t.locator('.bank')).to_contain_text('+1 per second'); g.wait_for_timeout(1200)
            t.evaluate('e=>scrollTo({top:e.offsetTop-60,behavior:"instant"})'); g.wait_for_timeout(500); g.screenshot(path=f'{out}/v-{n}-{a}.png')
        g.locator('.zoom').first.click(); expect(g.locator('dialog img')).to_be_visible(); g.keyboard.press('Escape'); expect(g.locator('dialog')).to_have_count(0)
        g.locator('#lang').click(); expect(g.locator('html')).to_have_attribute('lang','nl'); expect(g.get_by_text('Open de pot')).to_be_attached(); g.reload(); expect(g.locator('html')).to_have_attribute('lang','nl')
        wide=g.evaluate('document.documentElement.scrollWidth-innerWidth'); assert wide<=0,wide; out_=g.evaluate("[...document.querySelectorAll('.toy,.label,.toy *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className)"); assert not out_,out_; assert not e,e; g.locator('#lang').click(); g.wait_for_timeout(300); g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(500); g.screenshot(path=f'{out}/v-{n}-full.png',full_page=True)
    print('all good')
