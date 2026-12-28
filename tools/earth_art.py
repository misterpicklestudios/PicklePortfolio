"""Draws every image for Earth Is Hungry with the game's own planet: Steam capsules, library art, icon and screenshots. Usage: python3 tools/earth_art.py"""
import http.server, threading, functools, json, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent; out = root / 'steam/assets'; web = root / 'site/earth/img'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root / 'site')); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{srv.server_port}/earth/'
PAGE = '''<!doctype html><style>@font-face{font-family:Jersey;src:url(fonts/jersey.woff2)}*{margin:0}body{overflow:hidden;background:%(bg)s}canvas{position:absolute;left:0;top:0;image-rendering:pixelated}
#l{position:absolute;font:%(fs)spx/.74 Jersey;color:#ffd34d;text-align:center;letter-spacing:.01em;-webkit-text-stroke:calc(%(fs)spx*.13) #1b1420;paint-order:stroke fill;filter:drop-shadow(0 calc(%(fs)spx*.05) 0 #1b1420);white-space:nowrap;left:%(lx)s%%;top:%(ly)s%%;transform:translate(-50%%,-50%%)}#l b{display:block;font-weight:400;font-size:%(k)sem;color:#fff6e0}</style><canvas id=c></canvas>%(logo)s
<script src=play/core.js></script><script src=play/world.js></script><script>
const F=%(free)s,V=%(v)s;const w=EarthWorld.make(c);w.size(innerWidth,innerHeight,{x:F[0]*innerWidth,y:F[1]*innerHeight,w:F[2]*innerWidth,h:F[3]*innerHeight});w.jump(V);w.turn(%(rot)s);
const st={vital:V,own:%(own)s,busy:[0,0,0,0,0,0],back:%(back)s,feast:false,burp:0};const m=w.mouth();w.look(m.x+m.r*%(lkx)s,m.y+m.r*%(lky)s);
window.go=()=>{let t=9000;for(let i=0;i<8;i++){w.draw(t,st);t+=30}if(%(food)d){for(let r=0;r<2;r++){for(let i=0;i<6;i++){const a=[-.2,.35,.9,2.3,2.8,3.3][i]+r*.25;w.send(i,w.at(m.x+Math.cos(a)*m.r*1.75,m.y-m.r*.3+Math.sin(a)*m.r*1.55),true)}for(let k=0;k<4;k++){w.draw(t,st);t+=30}}}else w.draw(t,st)}</script>'''
ALL = ['worm', 'beetle', 'mole', 'jelly', 'fish', 'whale', 'moss', 'bird', 'bee', 'deer', 'owl', 'fox', 'bear', 'turtle', 'cat', 'child']
LIVE = [.95, .9, .8, .9, .9, .75]; LOGO = '<div id=l>EARTH IS<b>HUNGRY</b></div>'
def spec(**k): return {'bg': '#0a1720', 'fs': 100, 'lx': 50, 'ly': 50, 'k': 1.42, 'logo': LOGO, 'free': [0, 0, 1, 1], 'v': LIVE, 'rot': 3.3, 'own': [9] * 6, 'back': ALL, 'lkx': -1, 'lky': -.8, 'food': 1, **k}
ART = {
    'header_capsule': (920, 430, spec(fs=117, lx=29, free=[.42, -.25, .66, 1.5])), 'small_capsule': (462, 174, spec(fs=70, lx=33, free=[.5, -.45, .62, 1.9], food=0)),
    'main_capsule': (1232, 706, spec(fs=172, lx=29, free=[.4, -.22, .7, 1.44])), 'vertical_capsule': (748, 896, spec(fs=168, ly=19, free=[-.12, .24, 1.24, .98])),
    'itch_cover': (630, 500, spec(fs=104, ly=23, free=[-.05, .3, 1.1, 1.25])),
    'library_capsule': (600, 900, spec(fs=134, ly=17, free=[-.2, .22, 1.4, .92])), 'library_header': (920, 430, spec(fs=117, lx=29, free=[.42, -.25, .66, 1.5])),
    'library_hero': (3840, 1240, spec(logo='', free=[.42, -.3, .5, 1.6])), 'page_background': (1438, 810, spec(logo='', food=0, own=[0] * 6, back=[], v=[.2, .05, .1, 0, 0, 0], free=[.2, .1, .6, 1.6])),
    'library_logo': (1280, 640, spec(fs=300, logo=LOGO + '<style>canvas{display:none}</style>', bg='transparent')), 'app_icon': (184, 184, spec(logo='', food=0, own=[0] * 6, back=[], free=[-.33, -.18, 1.66, 1.36], lkx=0, lky=0)),
}
BOOKS = ['spoon', 'hold', 'foreman0', 'rot', 'nose', 'foreman1', 'ladle', 'net', 'burp', 'sun', 'foreman2', 'thrift', 'waiter', 'yeast', 'foreman3', 'worms', 'party']
SHOTS = [
    ('1_hungry', 'kitchen', dict(own=[7, 0, 0, 0, 0, 0], fed=[900, 0, 0, 0, 0, 0], total=1100, hearts=84, joy=35), 0), ('2_oceans', 'kitchen', dict(own=[58, 41, 22, 0, 0, 0], fed=[2e8, 6e7, 3e6, 0, 0, 0], total=3e8, hearts=4.2e5, back=ALL[:2] + ['jelly'], wishes=14, book=BOOKS[:6], boon=dict(all=3, food0=2, crave=4), joy=60), 0),
    ('3_feast', 'kitchen', dict(own=[128, 97, 70, 44, 18, 0], fed=[8e10, 3e10, 6e9, 5e8, 2e7, 0], total=9e11, hearts=6e9, back=ALL[:4] + ['fish', 'moss', 'bee', 'deer', 'bird', 'fox'], wishes=60, book=BOOKS[:14], boon=dict(all=12, food0=5, crave=6, joy=4, feast=5)), 15),
    ('4_cookbook', 'book', dict(own=[150, 118, 82, 52, 27, 3], fed=[4e11, 1e11, 2e10, 2e9, 2e8, 3e5], total=2e12, hearts=9e10, back=ALL[:5] + ['moss', 'bird', 'bee', 'deer', 'fox', 'bear'], wishes=95, book=BOOKS, boon=dict(all=20, food0=9)), 0),
    ('5_home', 'back', dict(own=[230, 190, 150, 110, 70, 42], fed=[4e13, 2e13, 3e12, 4e11, 6e10, 9e9], total=6e16, hearts=6.4e8, back=ALL, wishes=400, home=True, book=BOOKS, boon=dict(all=60, food0=20), burp=8.5, burpT=0), 0), ('6_orders', 'boon', dict(own=[190, 150, 110, 75, 40, 12], fed=[5e12, 9e11, 1e11, 8e9, 1e9, 2e7], total=7e14, hearts=2.1e9, back=ALL[:12], wishes=210, book=BOOKS, boon=dict(all=31, food0=9, food1=12, food2=8, food3=7, crave=16, hand=11, joy=9, feast=8), offer=['all', 'food3', 'feast']), 0),
]
with sync_playwright() as p:
    b = p.chromium.launch()
    for n, (w, h, k) in ART.items():
        g = b.new_page(viewport=dict(width=w, height=h)); html = PAGE % {a: (json.dumps(x) if isinstance(x, list) else x) for a, x in k.items()}; g.route('**/art.html', lambda r: r.fulfill(content_type='text/html', body=html)); g.goto(base + 'art.html'); g.evaluate('document.fonts.load("20px Jersey")'); g.wait_for_timeout(150); g.evaluate('go()'); g.screenshot(path=str(out / f'{n}.png'), omit_background=True); g.close()
    im = Image.open(out / 'app_icon.png').convert('RGB'); im.save(out / 'app_icon.jpg', quality=95); im.resize((256, 256), Image.NEAREST).save(root / 'steam/desktop/icon.ico', sizes=[(16, 16), (32, 32), (48, 48), (256, 256)]); im.save(web / 'icon.png')
    for n, tab, st, feast in SHOTS:
        g = b.new_page(viewport=dict(width=1920, height=1080)); s = json.dumps({'v': 1, 'count': dict(toss=99, crave=40, feast=9, burp=8), **st})
        g.add_init_script(f"{{const s={s};s.at=Date.now();localStorage['earth.save']=JSON.stringify(s)}}"); g.goto(base + 'play/'); g.wait_for_timeout(600); g.locator(f'.tabs button[data-id={tab}]').click()
        if feast: g.evaluate(f'EARTH.core.s.feast={feast}')
        g.wait_for_timeout(6200); [(g.mouse.click(700 + i * 90, 880 - i * 30), g.wait_for_timeout(90)) for i in range(4)]; g.wait_for_timeout(120); g.screenshot(path=str(out / f'screenshot_{n}.png'))
        Image.open(out / f'screenshot_{n}.png').convert('RGB').resize((1440, 810), Image.LANCZOS).save(web / f'{n[2:]}.webp', quality=88); (root / f'site/img/earth-{n[2:]}.webp').write_bytes((web / f'{n[2:]}.webp').read_bytes()) if tab != 'book' else None; g.close()
Image.open(out / 'main_capsule.png').convert('RGB').save(web / 'cover.webp', quality=90)
