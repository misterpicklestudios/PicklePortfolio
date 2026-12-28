"""Draws the mascot and the logos: python3 tools/brand.py (needs fonttools, brotli and playwright)"""
import pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from playwright.sync_api import sync_playwright
out = pathlib.Path(__file__).parent.parent / 'site/brand'
INK, PAPER, RED, GOLD, BRINE = '#16321c', '#fffdf2', '#d8412f', '#f7b92e', '#dfe88f'

LID = 'M112 74 Q112 58 128 58 H274 Q290 58 290 74 V108 Q290 122 274 122 H128 Q112 122 112 108Z'
HAND = 'M326 214 Q322 238 344 240 Q368 240 370 214 Q374 200 384 190 Q392 178 382 173 Q374 170 366 182 L362 188 L364 158 Q364 147 355 147 Q347 147 346 158 L345 184 L336 156 Q332 146 323 150 Q316 154 319 164 L326 190 Q322 200 326 214Z'
BODY = 'M196 92 C282 86 312 176 304 284 C298 384 270 456 200 456 C130 456 102 388 100 290 C98 176 118 98 196 92Z'
limbs = f'''<g stroke="{INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
<path fill="none" d="M164 440L158 486M236 440L242 486"/><path d="M166 482q-54-14-58 20h58z" fill="{RED}"/><path d="M234 482q54-14 58 20h-58z" fill="{RED}"/>
<path fill="none" d="M108 300Q62 322 72 366"/><circle cx="74" cy="380" r="17" fill="{PAPER}"/>
<g class="wave"><path fill="none" d="M298 296Q350 290 346 240"/><path d="{HAND}" fill="{PAPER}" stroke-width="8"/></g></g>'''
head = f'''<path d="{BODY}" fill="#5f9e2f"/><path d="M262 128C300 200 304 370 236 440C290 420 300 330 300 270C300 200 288 150 262 128Z" fill="#3f7a20"/>
<path d="{BODY}" fill="none" stroke="{INK}" stroke-width="9"/><path d="M126 216C124 172 136 140 156 126" fill="none" stroke="#a5d05b" stroke-width="11" stroke-linecap="round"/>
<g fill="#3f7a20"><circle cx="124" cy="352" r="5"/><circle cx="142" cy="398" r="7"/><circle cx="176" cy="430" r="5"/><circle cx="222" cy="418" r="7"/></g><g fill="#2f6118"><circle cx="284" cy="248" r="6"/><circle cx="276" cy="356" r="6"/><circle cx="258" cy="400" r="5"/></g>
<g stroke="{INK}" stroke-width="8" stroke-linejoin="round" fill="{PAPER}"><ellipse cx="166" cy="208" rx="27" ry="32"/><ellipse cx="236" cy="208" rx="27" ry="32"/></g>
<g class="pupils"><g fill="{INK}"><circle cx="170" cy="211" r="13"/><circle cx="240" cy="211" r="13"/></g><g fill="{PAPER}"><circle cx="175" cy="205" r="4.5"/><circle cx="245" cy="205" r="4.5"/></g></g>
<path d="M174 284Q201 316 228 284" fill="{RED}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M201 254C186 238 162 246 152 262C146 272 136 272 130 264C132 290 160 298 180 290C192 286 199 278 201 272C203 278 210 286 222 290C242 298 270 290 272 264C266 272 256 272 250 262C240 246 216 238 201 254Z" fill="{INK}"/>
<g stroke="{INK}" stroke-width="8" stroke-linejoin="round" fill="{GOLD}"><path d="M201 350L156 328Q148 350 156 374Z"/><path d="M201 350L246 328Q254 350 246 374Z"/><rect x="189" y="337" width="24" height="27" rx="8"/></g>
'''
lid = f'''<g class="lid" transform="rotate(-8 200 104)"><clipPath id="lid"><path d="{LID}"/></clipPath><path d="{LID}" fill="{PAPER}"/><g clip-path="url(#lid)" fill="{RED}"><path d="M112 58h30v32h-30zM172 58h30v32h-30zM232 58h30v32h-30zM142 90h30v32h-30zM202 90h30v32h-30zM262 90h30v32h-30z"/></g><path d="{LID}" fill="none" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/></g>'''
head += lid
svg = lambda box, body, label='Mister Pickle': f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" aria-label="{label}">{body}</svg>\n'

font = TTFont(out.parent / 'fonts/bowlby-one.woff2'); gs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font['head'].unitsPerEm
def text(s, size, x, y, fill):
    k, d = size / upm, []
    for ch in s:
        g = gs[cmap[ord(ch)]]; pen = SVGPathPen(gs, ntos=lambda v: f'{v:.0f}'); g.draw(pen)
        d.append(f'<path transform="translate({x:.1f} {y}) scale({k:.4f} {-k:.4f})" d="{pen.getCommands()}"/>'); x += g.width * k
    return f'<g fill="{fill}">{"".join(d)}</g>', x

def badge(bg):  # head and shoulders in a round jar lid
    return f'''<clipPath id="ring"><circle cx="256" cy="256" r="226"/></clipPath><circle cx="256" cy="256" r="246" fill="{INK}"/><circle cx="256" cy="256" r="228" fill="{bg}"/>
<g clip-path="url(#ring)"><g transform="translate(-47 -20) scale(1.5)">{head}</g></g><circle cx="256" cy="256" r="234" fill="none" stroke="{GOLD}" stroke-width="14"/><circle cx="256" cy="256" r="224" fill="none" stroke="{INK}" stroke-width="7"/><g transform="translate(-47 -20) scale(1.5)">{lid}</g>'''
def lockup(ink):
    a, w1 = text('Mister Pickle', 170, 560, 262, ink); b, w2 = text('Studios', 112, 564, 400, '#3f7a20' if ink == INK else BRINE)
    return svg(f'0 0 {max(w1, w2) + 20:.0f} 512', badge(BRINE) + a + b, 'Mister Pickle Studios')

files = {'mascot': svg('46 32 354 482', limbs + head), 'icon': svg('0 0 512 512', badge(BRINE)), 'logo': lockup(INK), 'logo-on-dark': lockup(PAPER),
         'avatar': svg('0 0 512 512', f'<rect width="512" height="512" fill="{BRINE}"/><g transform="translate(-97 -38) scale(1.75)">{head}</g>')}
for n, s in files.items(): (out / f'{n}.svg').write_text(s)
with sync_playwright() as p:
    b = p.chromium.launch()
    for n, w, h, name in (('mascot', 1062, 1446, 'mascot'), ('icon', 1024, 1024, 'icon'), ('icon', 180, 180, 'icon-180'), ('avatar', 1024, 1024, 'avatar'), ('logo', 1800, None, 'logo'), ('logo-on-dark', 1800, None, 'logo-on-dark')):
        if h is None: v = files[n].split('viewBox="')[1].split('"')[0].split(); h = round(w * float(v[3]) / float(v[2]))
        g = b.new_page(viewport=dict(width=w, height=h)); g.set_content('<style>*{margin:0}svg{display:block;width:100vw}</style>' + files[n]); g.screenshot(path=str(out / f'{name}.png'), omit_background=True); g.close()
