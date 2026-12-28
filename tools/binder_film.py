"""Films Binderful with its real card data, for the project page. Runs on GitHub (.github/workflows/pictures.yml)."""
import io, pathlib, random, urllib.request
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from playwright.sync_api import sync_playwright, expect
URL = 'https://binderful.misterpicklesstudios.workers.dev/'; out = pathlib.Path('raw'); out.mkdir(exist_ok=True); note = lambda s: print('::notice::' + s)
def table(card, seed, size=(1280, 960)):
    """A card lying on a wooden table, photographed by hand"""
    r = random.Random(seed); w, h = size; t = Image.new('RGB', size, (116, 78, 48)); d = ImageDraw.Draw(t)
    for y in range(h): k = r.randint(-7, 7) + (-16 if y % 190 < 3 else 0); d.line([(0, y), (w, y)], fill=(116 + k, 78 + k, 48 + k))
    t = t.filter(ImageFilter.GaussianBlur(1.1)); req = urllib.request.Request(f'https://assets.tcgdex.net/en/{card}/high.webp', headers={'user-agent': 'Mozilla/5.0'})
    c = Image.open(io.BytesIO(urllib.request.urlopen(req).read())).convert('RGB').resize((520, 715)); m = Image.new('L', c.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 519, 714), 24, fill=255)
    a = r.uniform(-2.5, 2.5); c, m = c.rotate(a, expand=True, resample=3), m.rotate(a, expand=True, resample=3); x, y = (w - c.width) // 2 + r.randint(-14, 14), (h - c.height) // 2 + r.randint(-14, 14)
    s = Image.new('L', size, 0); s.paste(m, (x + 9, y + 14)); s = s.filter(ImageFilter.GaussianBlur(14)); t = Image.composite(Image.new('RGB', size, (30, 18, 10)), t, s.point(lambda v: v * .7)); t.paste(c, (x, y), m)
    g = Image.linear_gradient('L').rotate(r.choice([0, 90, 180])).resize(size); t = Image.blend(t, Image.composite(ImageEnhance.Brightness(t).enhance(1.18), ImageEnhance.Brightness(t).enhance(.8), g), .8)
    return t.filter(ImageFilter.GaussianBlur(.8))
def fill(p, sets):
    p.evaluate("""async (sets) => { for (const [id, part, every] of sets) { const s = await Store.setOf(id), o = { ['b:' + id]: 'master' }; s.cards.forEach((c, i) => { const v = Core.versions(c).filter((x) => !x.grand); if ((i * 7919) % 100 < part) o[`c:${c.id}|${v[0].key}`] = 1; if (v[1] && (i * 104729) % 100 < every) o[`c:${c.id}|${v[1].key}`] = 1; }); Store.set(o); } const d = Date.now(); Store.set(Object.fromEntries([610, 655, 640, 702, 760, 748, 820, 905].map((x, i) => ['w:' + new Date(d - (8 - i) * 864e5 * 3).toISOString().slice(0, 10), x]))); }""", sets); p.wait_for_timeout(1500)
def until(p, js, tries=60):
    for _ in range(tries):
        if p.evaluate(js): return True
        p.wait_for_timeout(500)
    return False
def ready(p): until(p, "[...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight&&i.getBoundingClientRect().left<innerWidth).every(i=>i.complete)"); p.wait_for_timeout(900)
SETS = [['sv03.5', 74, 52], ['base1', 40, 0], ['swsh7', 34, 20], ['sv08.5', 58, 30], ['sv08', 45, 25]]
table('sv/sv03.5/025', 3).save(out / 'cam.jpg', quality=92); (out / 'cam.mjpeg').write_bytes((out / 'cam.jpg').read_bytes() * 30)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-video-capture=raw/cam.mjpeg'])
    c = b.new_context(viewport=dict(width=1280, height=810), device_scale_factor=1.5, locale='en-GB'); p = c.new_page(); p.goto(URL); p.wait_for_selector('.empty'); fill(p, SETS)
    p.evaluate("localStorage.setItem('binderful.tip','true')"); p.goto(URL + '#/'); p.reload(); p.wait_for_selector('.top:not([hidden]) .mini', timeout=60000); ready(p); p.screenshot(path='raw/shelf.png')
    p.goto(URL + '#/set/sv03.5'); p.wait_for_selector('.pocket'); [(p.keyboard.press('ArrowRight'), p.wait_for_timeout(1100)) for _ in range(2)]; ready(p); p.screenshot(path='raw/book.png'); st = c.storage_state(indexed_db=True)
    v = b.new_context(viewport=dict(width=1280, height=810), locale='en-GB', storage_state=st, record_video_dir='raw/v', record_video_size=dict(width=1280, height=810)); q = v.new_page(); q.goto(URL + '#/set/sv03.5')
    q.wait_for_selector('.pocket'); q.evaluate("Store.set({'b:sv03.5':'master'})"); [(q.keyboard.press('ArrowRight'), q.wait_for_timeout(1300)) for _ in range(5)]; [(q.keyboard.press('ArrowLeft'), q.wait_for_timeout(800)) for _ in range(5)]; ready(q); t0 = q.evaluate('performance.now()')
    q.wait_for_timeout(700)
    for r in range(3):
        for _ in range(3):
            e = q.locator('.book .pocket.out')
            if e.count(): e.first.click(); q.wait_for_timeout(620)
        q.locator('.pager button').last.click(); q.wait_for_timeout(1250)
    pathlib.Path('raw/len').write_text(str((q.evaluate('performance.now()') - t0) / 1000)); path = q.video.path(); v.close(); pathlib.Path(path).rename('raw/film.webm')
    m = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, is_mobile=True, has_touch=True, locale='en-GB', storage_state=st); f = m.new_page(); errs = []; f.on('pageerror', lambda e: errs.append(str(e)))
    f.goto(URL + '#/scan'); f.wait_for_timeout(2500)
    if f.get_by_role('button', name='Turn on the camera').is_visible(): f.get_by_role('button', name='Turn on the camera').click()
    expect(f.locator('.hitcard h2')).to_be_visible(timeout=60000); ready(f); note('camera sees: ' + f.locator('.hitcard').inner_text().replace('\n', ' | ')); f.screenshot(path='raw/phone1.png')
    # twelve photos of real cards, the set not chosen
    good = 0; test = {'sv/sv03.5/006': 'Charizard ex', 'sv/sv03.5/133': 'Eevee', 'sv/sv03.5/199': 'Charizard ex', 'base/base1/4': 'Charizard', 'base/base1/58': 'Pikachu', 'swsh/swsh7/215': 'Umbreon VMAX', 'sv/sv08/238': 'Pikachu ex', 'sv/sv03.5/143': 'Snorlax', 'swsh/swsh3/136': 'Furret', 'sv/sv03.5/007': 'Squirtle', 'base/base1/2': 'Blastoise', 'sv/sv08.5/161': 'Umbreon ex'}
    for i, (card, name) in enumerate(test.items()):
        table(card, i + 20).save('raw/one.jpg', quality=88); f.evaluate("document.querySelector('.result').replaceChildren()"); f.locator('input[type=file]').set_input_files('raw/one.jpg')
        try: assert until(f, "!!document.querySelector('.hitcard h2') || /Not sure|not ready/.test(document.querySelector('.result').textContent)", 100); got = f.locator('.result').inner_text().split('\n')
        except Exception: got = ['nothing']
        ok = name in got; good += ok
        if not ok: note(f'{card}: expected {name}, got {got[:3]}')
    note(f'photos recognised: {good} of {len(test)}')
    f.goto(URL + '#/set/sv03.5'); f.wait_for_selector('.pocket'); f.locator('.pager button').last.click(); f.wait_for_timeout(1000); f.locator('.pager').scroll_into_view_if_needed(); f.evaluate('scrollTo(0,document.querySelector(".book").getBoundingClientRect().top+scrollY-150)'); ready(f); f.screenshot(path='raw/phone2.png')
    f.locator('.pocket.in').nth(1).click(); f.wait_for_selector('dialog.card'); f.wait_for_timeout(2500); ready(f); f.screenshot(path='raw/phone3.png'); note('errors: ' + str(errs)); b.close()
