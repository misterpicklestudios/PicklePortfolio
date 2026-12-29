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
wart = lambda x, y, r: f'<circle cx="{x}" cy="{y}" r="{r}" fill="#3f7a20"/><circle cx="{x - r * .3:.1f}" cy="{y - r * .35:.1f}" r="{r * .42:.1f}" fill="#a5d05b"/>'
WARTS = ''.join(wart(*w) for w in ((122, 322, 6), (142, 398, 8), (176, 432, 6), (222, 420, 8), (262, 392, 6), (284, 300, 7), (276, 352, 6), (118, 284, 4), (164, 404, 4), (244, 408, 4), (222, 142, 5), (150, 160, 4)))
limbs = f'''<g stroke="{INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
<path fill="none" d="M164 440L158 486M236 440L242 486"/><path d="M166 482q-54-14-58 20h58z" fill="{RED}"/><path d="M234 482q54-14 58 20h-58z" fill="{RED}"/><g stroke="{PAPER}" stroke-width="5"><path d="M142 487l6 7M132 489l5 6M258 487l-6 7M268 489l-5 6"/></g><g stroke-width="5"><path d="M106 502h62M232 502h62" stroke="{PAPER}"/></g>
<path fill="none" d="M108 300Q62 322 72 366"/><circle cx="74" cy="380" r="17" fill="{PAPER}"/>
<g class="wave"><path fill="none" d="M298 296Q350 290 346 240"/><path d="{HAND}" fill="{PAPER}" stroke-width="8"/></g></g>'''
head = f'''<path d="{BODY}" fill="#5f9e2f"/><path d="M262 128C300 200 304 370 236 440C290 420 300 330 300 270C300 200 288 150 262 128Z" fill="#3f7a20"/>
<path d="{BODY}" fill="none" stroke="{INK}" stroke-width="9"/><path d="M126 216C124 172 136 140 156 126" fill="none" stroke="#a5d05b" stroke-width="11" stroke-linecap="round"/>
{WARTS}<path d="M150 446Q124 410 116 350M182 452Q176 440 174 424M232 446Q250 424 258 402" fill="none" stroke="#3f7a20" stroke-width="4" stroke-linecap="round"/><g fill="#e8806b" opacity=".55"><ellipse cx="126" cy="246" rx="13" ry="8"/><ellipse cx="280" cy="246" rx="12" ry="8"/></g>
<g stroke="{INK}" stroke-width="8" stroke-linejoin="round" fill="{PAPER}"><ellipse cx="166" cy="208" rx="27" ry="32"/><ellipse cx="236" cy="208" rx="27" ry="32"/></g>
<g class="pupils"><g fill="{INK}"><circle cx="170" cy="211" r="13"/><circle cx="240" cy="211" r="13"/></g><g fill="{PAPER}"><circle cx="175" cy="205" r="4.5"/><circle cx="245" cy="205" r="4.5"/></g></g>
<g class="blink" fill="#5f9e2f" stroke="{INK}" stroke-width="8"><ellipse cx="166" cy="208" rx="27" ry="32"/><ellipse cx="236" cy="208" rx="27" ry="32"/><path d="M141 214q25 16 50 0M211 214q25 16 50 0" fill="none" stroke-linecap="round"/></g>
<path class="brows" d="M142 168Q160 154 182 164M220 164Q242 154 260 168" fill="none" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>
<path d="M174 284Q201 316 228 284" fill="{RED}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>
<path d="M201 254C186 238 162 246 152 262C146 272 136 272 130 264C132 290 160 298 180 290C192 286 199 278 201 272C203 278 210 286 222 290C242 298 270 290 272 264C266 272 256 272 250 262C240 246 216 238 201 254Z" fill="{INK}"/>
<g stroke="{INK}" stroke-width="8" stroke-linejoin="round" fill="{GOLD}"><path d="M201 350L156 328Q148 350 156 374Z"/><path d="M201 350L246 328Q254 350 246 374Z"/><rect x="189" y="337" width="24" height="27" rx="8"/></g>
'''
lid = f'''<g class="lid" transform="rotate(-8 200 104)"><clipPath id="lid"><path d="{LID}"/></clipPath><path d="{LID}" fill="{PAPER}"/><g clip-path="url(#lid)" fill="{RED}"><path d="M112 58h30v32h-30zM172 58h30v32h-30zM232 58h30v32h-30zM142 90h30v32h-30zM202 90h30v32h-30zM262 90h30v32h-30z"/></g><path d="M120 114H282" stroke="{INK}" stroke-opacity=".25" stroke-width="8"/><path d="M126 67H238" stroke="#fff" stroke-opacity=".75" stroke-width="6" stroke-linecap="round"/><path d="{LID}" fill="none" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/></g>'''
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

# ---- the living versions for the website ----
import random; random.seed(7)
def cuke(x, y, a, k): return f'<g class="float" style="--d:{random.uniform(5, 9):.1f}s"><g transform="translate({x} {y}) rotate({a}) scale({k})"><path d="M-46 0C-46-24 46-24 46 0C46 24-46 24-46 0Z" fill="#6fa838" stroke="{INK}" stroke-width="7"/><path d="M-28-8H20" stroke="#a5d05b" stroke-width="6" stroke-linecap="round"/><circle cx="-14" cy="7" r="3" fill="#3f7a20"/><circle cx="16" cy="6" r="3" fill="#3f7a20"/></g></g>'
def dill(x, y, a): return f'<g class="float" style="--d:{random.uniform(6, 10):.1f}s"><g transform="translate({x} {y}) rotate({a})" fill="none" stroke="#3f7a20" stroke-width="5" stroke-linecap="round"><path d="M0 60V-50M0 30l-22-20M0 30l22-20M0 6l-20-20M0 6l20-20M0-18l-15-16M0-18l15-16"/></g></g>'
def garlic(x, y, a): return f'<g class="float" style="--d:7.5s"><path transform="translate({x} {y}) rotate({a})" d="M0-24C5-10 24-4 22 12C20 26-20 26-22 12C-24-4-5-10 0-24Z" fill="{PAPER}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/></g>'
JAR = 'M120 436V470C120 494 70 500 70 550V690Q70 738 118 738H422Q470 738 470 690V550C470 500 420 494 420 470V436Z'
bubbles = ''.join(f'<circle class="bub" cx="{random.randint(95, 445)}" cy="720" r="{random.choice((4, 5, 7, 9))}" style="--d:{random.uniform(3, 6.5):.1f}s;--w:{random.uniform(-6, 0):.1f}s"/>' for _ in range(16))
corns = ''.join(f'<circle cx="{random.randint(90, 450)}" cy="{random.randint(700, 726)}" r="6" fill="{random.choice((INK, "#7a4a1c", RED))}"/>' for _ in range(15))
drops = ''.join(f'<path class="drop" style="--x:{x}px;--y:{y}px" d="M270 440q-9 14 0 20q9-6 0-20z" fill="#c3d25c" stroke="{INK}" stroke-width="4"/>' for x, y in ((-170, -90), (-110, -170), (-50, -120), (60, -140), (120, -180), (180, -80)))
label_a, w = text('Mister Pickle', 30, 0, 0, INK)
hero = f'''<defs><clipPath id="jar"><path d="{JAR}"/></clipPath></defs><ellipse cx="270" cy="744" rx="226" ry="13" fill="{INK}" opacity=".22"/>
<path d="{JAR}" fill="#eef4c2"/><path d="M112 436h316v-26q0-10-10-10H122q-10 0-10 10z" fill="#eef4c2" stroke="{INK}" stroke-width="8"/>
<g clip-path="url(#jar)"><path d="M60 492H480V750H60Z" fill="#c3d25c"/>{cuke(112, 600, 70, .95)}{cuke(428, 610, 105, 1)}{dill(398, 560, 20)}{dill(136, 690, -35)}{garlic(424, 690, 15)}</g>
<g class="hop"><g class="bob"><g transform="translate(48 12) scale(1.1)">{limbs}{head}</g></g></g>{drops}
<g clip-path="url(#jar)"><path class="surf" d="M-120 494q35-14 70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0V760H-120Z" fill="#b9c94a" opacity=".5"/>{corns}<g fill="#fffdf2" fill-opacity=".55" stroke="{PAPER}" stroke-width="2">{bubbles}</g></g>
<path d="{JAR}" fill="none" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/><path d="M112 437h316M120 462h300" stroke="{INK}" stroke-width="7" stroke-linecap="round"/><path d="M92 560V676" stroke="#fff" stroke-opacity=".8" stroke-width="11" stroke-linecap="round"/><path d="M92 698v8" stroke="#fff" stroke-opacity=".8" stroke-width="11" stroke-linecap="round"/>
<g transform="rotate(-2 270 640)"><path d="M130 590H410V700H130Z" fill="{PAPER}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/><path d="M130 590H410V604H130ZM130 686H410V700H130Z" fill="{RED}"/><path d="M130 590H410V700H130Z" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/><g transform="translate({270 - w / 2:.0f} 648)">{label_a}</g><text id="contents" x="270" y="674" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="800" font-size="17" fill="#3f7a20"></text></g>'''
grip = f'<g fill="{PAPER}" stroke="{INK}" stroke-width="7" stroke-linejoin="round"><path d="M70 318v-22q0-11 10-11t10 9q2-10 11-10t11 10q2-9 10-9t10 11v22z"/><path d="M270 318v-22q0-11 10-11t10 9q2-10 11-10t11 10q2-9 10-9t10 11v22z"/></g>'
props = {
  'earth': f'<g transform="rotate(22 330 170)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"><path d="M322 150h18v96h-18z" fill="#cfd8dc"/><path d="M331 72c22 0 32 20 32 42s-14 40-32 40-32-18-32-40 10-42 32-42Z" fill="#cfd8dc"/><circle cx="331" cy="110" r="22" fill="#3b92d1"/><path d="M314 100q12-14 22-6t2 14-10 6-14-14ZM336 122q8-6 14-2-2 10-12 8Z" fill="#6fbf4b" stroke-width="4"/></g>',
  'clever': f'<g transform="rotate(24 312 180)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"><path d="M302 118h20v88h-20z" fill="{GOLD}"/><path d="M302 206h20l-10 24z" fill="{PAPER}"/><path d="M302 104h20v16h-20z" fill="{RED}"/></g>',
  'chase': f'<g transform="rotate(12 340 200)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"><rect x="306" y="140" width="84" height="116" rx="9" fill="{GOLD}"/><rect x="317" y="152" width="62" height="50" rx="3" fill="#7fb2ea" stroke-width="5"/><path d="M348 160l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="{PAPER}" stroke="none"/><path d="M319 218h58M319 234h38" stroke-width="6" stroke-linecap="round"/></g>',
  'stand': f'<g transform="rotate(14 338 190)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"><path d="M338 112l40 34v104h-80V146z" fill="{GOLD}"/><circle cx="338" cy="148" r="8" fill="#fffdf2" stroke-width="5"/><path d="M356 184a24 24 0 1 0 0 38M314 197h26M314 210h26" fill="none" stroke-width="6" stroke-linecap="round"/></g>',
  'display': f'<g stroke="{INK}" stroke-width="8" stroke-linejoin="round"><path d="M96 214C84 20 320 20 308 214" fill="none" stroke-width="26"/><path d="M96 214C84 20 320 20 308 214" fill="none" stroke="#7c5cff" stroke-width="12"/><rect x="74" y="188" width="34" height="66" rx="15" fill="#7c5cff"/><rect x="296" y="188" width="34" height="66" rx="15" fill="#7c5cff"/></g>',
  'coin': f'<g transform="rotate(-6 202 70)" stroke="{INK}" stroke-width="8" stroke-linejoin="round"><path d="M128 116L116 38L162 74L202 22L242 74L288 38L276 116Z" fill="{GOLD}"/><path d="M130 98H275" stroke-width="6"/><circle cx="202" cy="84" r="8" fill="{RED}" stroke-width="5"/><circle cx="160" cy="88" r="5" fill="#7fb2ea" stroke-width="4"/><circle cx="244" cy="88" r="5" fill="#7fb2ea" stroke-width="4"/></g>',
}
bare = head[:head.index('<g class="lid"')]
top = f'<path d="M140 124Q200 78 266 122" fill="none" stroke="#a5d05b" stroke-width="0"/>'
def peek(n): return svg('52 14 352 304', (bare + props[n] if n in ('display', 'coin') else head + props[n]) + grip)
live = {'hero': svg('30 44 480 716', hero), **{f'peek-{n}': peek(n) for n in props}}
for n, s in live.items(): (out / f'{n}.svg').write_text(s)
STILL = '<style>.blink,.drop{display:none}</style>'
files = {n: s.replace('</svg>', STILL + '</svg>') for n, s in files.items()}
for n, s in files.items(): (out / f'{n}.svg').write_text(s)
with sync_playwright() as p:
    b = p.chromium.launch()
    for n, w, h, name in (('mascot', 1062, 1446, 'mascot'), ('icon', 1024, 1024, 'icon'), ('icon', 180, 180, 'icon-180'), ('avatar', 1024, 1024, 'avatar'), ('logo', 1800, None, 'logo'), ('logo-on-dark', 1800, None, 'logo-on-dark')):
        if h is None: v = files[n].split('viewBox="')[1].split('"')[0].split(); h = round(w * float(v[3]) / float(v[2]))
        g = b.new_page(viewport=dict(width=w, height=h)); g.set_content('<style>*{margin:0}svg{display:block;width:100vw}</style>' + files[n]); g.screenshot(path=str(out / f'{name}.png'), omit_background=True); g.close()
