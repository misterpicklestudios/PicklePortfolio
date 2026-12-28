import pathlib
from playwright.sync_api import sync_playwright
pathlib.Path('raw').mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for n, w, h in (('d', 1280, 900), ('m', 390, 844)):
        g = b.new_page(viewport=dict(width=w, height=h)); bad = []; g.on('pageerror', lambda e: bad.append(str(e))); g.on('requestfailed', lambda r: bad.append(r.url)); g.on('response', lambda r: r.status > 399 and bad.append(f'{r.status} {r.url}')); g.goto('https://misterpicklestudios.github.io/PicklePortfolio/'); g.wait_for_selector('#mascot svg')
        for a in ('chase', 'binder', 'display', 'coin'):
            t = g.locator('#' + a); t.locator('.toy').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})"); g.wait_for_timeout(3500)
            if a == 'chase': t.locator('.card').nth(0).click(); t.locator('.card').nth(2).click()
            if a == 'binder': [t.locator('.sleeve').nth(i).click() for i in (0, 5, 8)]
            if a == 'coin': t.locator('.start').click(); g.wait_for_timeout(6500); t.get_by_text('Dropper Speed').click(); g.wait_for_timeout(9000)
            g.wait_for_timeout(1000); g.screenshot(path=f'raw/{n}-{a}.png'); print('::notice::' + n + ' ' + a + ': ' + t.locator('.toy').inner_text().replace('\n', ' | ')[:260])
        print('::notice::bad: ' + str(bad[:5]))
