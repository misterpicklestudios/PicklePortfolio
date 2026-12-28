from playwright.sync_api import sync_playwright, expect
import time
note = lambda s: print('::notice::' + str(s)[:900])
P = 'https://misterpicklestudios.github.io/PicklePortfolio/'; B = 'https://binderful.misterpicklesstudios.workers.dev/'
with sync_playwright() as p:
    b = p.chromium.launch(); bad = []
    def page(**k):
        g = b.new_page(**k); g.on('pageerror', lambda e: bad.append(str(e))); g.on('response', lambda r: r.status > 399 and bad.append(f'{r.status} {r.url}')); return g
    for vp in (dict(width=1280, height=860), dict(width=390, height=844)):
        g = page(viewport=vp); g.goto(P); t = g.locator('#binder'); t.locator('.toy').scroll_into_view_if_needed(); g.wait_for_timeout(2500); r = [t.locator('.result').inner_text()]
        t.get_by_role('button', name='Empty the page').click(); expect(t.locator('.sleeve[aria-pressed=true]')).to_have_count(0); r.append(t.locator('.result').inner_text())
        for i in range(9): t.locator('.sleeve').nth(i).click(no_wait_after=True)
        r.append(t.locator('.result').inner_text()); note(r); links = g.evaluate("[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith('http')&&!h.includes('#')))]"); g.close()
    res = []
    for l in links:
        try: res.append(f"{p.request.new_context(user_agent='Mozilla/5.0').get(l, timeout=20000).status} {l}")
        except Exception as e: res.append('?? ' + l)
    note('links: ' + ' | '.join(res))
    for vp in (dict(width=1280, height=860), dict(width=390, height=844)):
        g = page(viewport=vp, locale='en-GB'); out = []
        for s in ('sv03.5', 'base1', 'swsh7', 'svp', 'sv08.5'):
            t0 = time.time(); g.goto(B + '#/set/' + s); g.wait_for_selector('.pocket', timeout=40000); g.wait_for_timeout(300); tabs = g.locator('.levels b').all_inner_texts(); lvl = g.get_by_role('tab').nth(2); lvl.click(); g.locator('.pager button').last.click(); g.wait_for_timeout(1000); out.append(f'{s} {tabs} {g.locator(".pager .where span").inner_text()} {time.time()-t0:.1f}s')
        g.goto(B + '#/find')
        for w in ('Porygon2', 'mew 151', 'charizard 4/102'): g.get_by_placeholder('Name, for').fill(w); g.wait_for_timeout(2500); out.append(f'{w}: {g.locator(".cell").count()} {g.locator(".cell b").first.inner_text() if g.locator(".cell").count() else ""}')
        note(out); g.close()
    note('bad: ' + str(bad[:8])); b.close()
