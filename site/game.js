// Out of the Jar: everything you see and touch. The rules are in gamecore.js, the words in gametext.js.
globalThis.PickleGame = (function () {
  'use strict';
  const C = PickleCore, FX = PickleFx, KEY = 'pickle.game', still = matchMedia('(prefers-reduced-motion: reduce)');
  let g, l = 'en', w = PickleWords.en, at = 'garden', on = false, box, ui = {}, scene = null, timer = null, last = 0, sinceSave = 0, sayFor = 0;

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'html') el.innerHTML = v; else if (v !== false && v != null) el.setAttribute(k, v);
    el.append(...kids.filter((x) => x != null && x !== false)); return el;
  }
  const put = (el, s) => { if (el.textContent !== s) el.textContent = s; };
  const attr = (el, k, v) => { v = String(v); if (el.getAttribute(k) !== v) el.setAttribute(k, v); };
  function num(n) {
    if (n < 1000) return (n < 10 && n % 1 > .05 ? Math.floor(n * 10) / 10 : Math.floor(n)).toLocaleString(l === 'nl' ? 'nl-BE' : 'en');
    const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'], e = Math.min(u.length - 1, Math.floor(Math.log10(n * 1.0000001) / 3)), x = n / 1000 ** e, d = x < 10 ? 2 : x < 100 ? 1 : 0;
    return (Math.floor(x * 10 ** d + 1e-6) / 10 ** d).toLocaleString(l === 'nl' ? 'nl-BE' : 'en', { minimumFractionDigits: d }) + u[e];
  }

  // ---- drawings, all in the same thick ink line ----
  const svg = (vb, body, cls) => `<svg viewBox="${vb}" aria-hidden="true"${cls ? ` class="${cls}"` : ''}><g stroke="#16321c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const I = {
    cuc: '<path d="M8 32C4 24 14 14 24 8S42 6 42 14 34 30 24 38 11 39 8 32Z" fill="#6fb52f"/><path d="M16 28L32 14" stroke="#b9e070" fill="none"/>',
    pickle: '<path d="M10 16h28v22q0 5-5 5H15q-5 0-5-5z" fill="#dfe88f"/><path d="M17 24v12M24 22v14M31 24v12" stroke="#5f9e2f" stroke-width="5"/><path d="M8 7h32v9H8z" fill="#d8412f"/>',
    coin: '<circle cx="24" cy="24" r="18" fill="#f7b92e"/><path d="M24 15v18M19 19q5-4 10 0M19 29q5 4 10 0" fill="none" stroke="#8a5a08"/>',
    pearl: '<circle cx="24" cy="24" r="17" fill="#f3e6f7"/><path d="M15 20q3-7 9-8" fill="none" stroke="#fff"/>',
    star: '<path d="M24 5l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 20l14-2z" fill="#ffe27a"/>',
    garden: '<path d="M24 44V20" fill="none"/><path d="M24 26C10 26 7 16 8 8c10 0 17 6 16 18ZM24 32c0-10 6-16 16-16 1 9-5 16-16 16Z" fill="#6fb52f"/>',
    cellar: '<path d="M8 44V20Q24 0 40 20V44Z" fill="#a8683c"/><path d="M24 11V44M8 28H40" fill="none"/>',
    market: '<path d="M10 22v21h28V22" fill="#fffdf2"/><path d="M6 8h36l3 12H3z" fill="#d8412f"/><path d="M17 8l-2 12M31 8l2 12" fill="none" stroke="#fffdf2"/>',
    lab: '<path d="M18 5h12M20 5v14L8 38q-2 6 4 6h24q6 0 4-6L28 19V5" fill="#fffdf2"/><path d="M14 32h20l5 8q0 4-4 4H13q-5 0-4-4z" fill="#9b6bdf"/>',
    sea: '<path d="M6 28q0-12 18-12t18 12-18 12S6 40 6 28Z" fill="#f7b92e"/><circle cx="18" cy="28" r="5" fill="#bfe6ea"/><path d="M28 16V6h7" fill="none"/>',
    sky: '<path d="M30 6a19 19 0 1 0 12 26A16 16 0 0 1 30 6Z" fill="#ffe27a"/>',
  };
  const icon = (k) => svg('0 0 48 48', I[k], 'i');
  const HERB = [
    '<path d="M24 44V8M24 34l-11-9M24 34l11-9M24 22l-9-8M24 22l9-8" fill="none" stroke="#3f7a20" stroke-width="5"/>',
    '<path d="M24 6c2 8 16 14 16 25 0 9-8 12-16 12S8 40 8 31C8 20 22 14 24 6Z" fill="#fffdf2"/><path d="M24 18v24" fill="none"/>',
    '<path d="M14 14c8-4 14 0 16 8s4 14 12 18C28 46 10 38 14 14Z" fill="#d8412f"/><path d="M16 14Q14 6 22 4" fill="none" stroke="#3f7a20"/>',
    '<path d="M14 18h20l3 22q0 4-4 4H15q-4 0-4-4z" fill="#f0c11d"/><path d="M19 18l5-14 5 14z" fill="#d8412f"/>',
    '<path d="M24 5C30 17 40 22 40 31a16 13 0 0 1-32 0C8 22 18 17 24 5Z" fill="#f59f1b"/><path d="M15 31q1 6 7 7" fill="none" stroke="#ffe27a"/>',
    '<path d="M24 16c12 0 16 6 15 13-1 8-10 11-15 17-5-6-14-9-15-17-1-7 3-13 15-13Z" fill="#a51e5c"/><path d="M24 16V6M24 16l-9-10M24 16l9-10" fill="none" stroke="#3f7a20"/>',
  ];
  const TASTE = {
    sour: '<path d="M4 24C10 10 38 10 44 24 38 38 10 38 4 24Z" fill="#ffe14d"/><path d="M14 22q6-5 12-5" stroke="#fff" fill="none"/>',
    sweet: HERB[4], hot: '<path d="M24 4c2 10 14 14 14 27a14 13 0 0 1-28 0c0-7 5-9 6-16 5 3 7 0 8-11Z" fill="#ef5b2b"/><path d="M24 26c5 5 6 14 0 15-6-1-5-9 0-15Z" fill="#ffe14d" stroke="none"/>',
  };
  const COLOR = { sour: '#ffe14d', sweet: '#f9b34a', hot: '#f0795a' };
  const face = (y) => `<g fill="#16321c" stroke="none"><circle cx="48" cy="${y}" r="5"/><circle cx="72" cy="${y}" r="5"/></g><path d="M50 ${y + 14}q10 9 20 0" fill="none"/>`;
  const GUEST = [
    '<path d="M60 20C62 36 100 44 100 84s-20 40-40 40-40 0-40-40S58 36 60 20Z" fill="#c58adf"/><path d="M60 20q-8-8-6-14M60 20q8-6 10-14" fill="none" stroke="#3f7a20"/>' + face(82),
    '<circle cx="60" cy="82" r="42" fill="#e4452f"/><path d="M60 42l-18-10M60 42l18-10M60 42V24" fill="none" stroke="#3f7a20" stroke-width="7"/>' + face(80),
    '<path d="M32 50Q60 34 88 50 92 100 60 128 28 100 32 50Z" fill="#f58a2b"/><path d="M60 42V14M56 42L38 20M64 42L82 20" fill="none" stroke="#3f7a20" stroke-width="7"/><path d="M34 96h12M72 108h10" fill="none" stroke="#b8571a"/>' + face(72),
    '<path d="M36 56q0-30 24-30t24 30v44q0 26-24 26t-24-26z" fill="#ffd84d"/><path d="M36 74q-14 26 8 52h32q22-26 8-52 0 30-24 40Q36 104 36 74Z" fill="#7dbb3c"/>' + face(56),
    '<path d="M46 46q14-14 28 0 4 20 18 38 10 42-32 42T28 84q14-18 18-38Z" fill="#5b3a8c"/><path d="M42 48q18-18 36 0M60 38V20" fill="none" stroke="#3f7a20" stroke-width="8"/><g stroke="#fffdf2" fill="#fffdf2"><circle cx="48" cy="80" r="4"/><circle cx="72" cy="80" r="4"/><path d="M50 94q10 9 20 0" fill="none"/></g>',
    '<path d="M22 66Q22 28 60 28t38 38q0 8-10 8H32q-10 0-10-8Z" fill="#d9a274"/><path d="M42 74h36l4 44q0 8-8 8H46q-8 0-8-8z" fill="#fff3dd"/>' + face(92),
  ];
  const RELIC = [
    'M18 5v12q0 6 6 6t6-6V5M24 5v38', 'M14 6h14v20q12 2 14 14H14z', 'M8 26q6 4 10 0-4-14 8-16 12 2 8 14 8 0 8 8-2 10-18 10T8 26ZM28 16h.1', 'M12 18h22v16q0 6-6 6H18q-6 0-6-6zM34 22q9 0 6 8-2 4-6 4M12 24L4 18M18 18q5-9 10 0', 'M15 15m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M22 22l19 19M33 33l6-6',
    'M6 38h36M14 38V10h20v28M14 30h20', 'M6 22h22l12-10v24L28 26H6zM14 26v10h8V26', 'M24 26m-17 0a17 17 0 1 0 34 0 17 17 0 1 0-34 0M24 16v10l7 4M12 8L6 13M36 8l6 5', 'M4 26Q8 8 24 8t20 18q-5-5-10 0-5-5-10 0-5-5-10 0-5-5-10 0ZM24 26v12q0 5 5 5t5-4', 'M7 38V14l9 10 8-15 8 15 9-10v24z', 'M24 28m-15 0a15 15 0 1 0 30 0 15 15 0 1 0-30 0M24 13V3M10 24h28M10 33h28M24 13q-10 15 0 30M24 13q10 15 0 30', 'M6 16h36v16H6zM18 16v16M30 16v16M6 24h36',
  ].map((d, i) => `<path d="${d}" fill="${['#cfd8dc', '#a8683c', '#ffd84d', '#bfe6ea', '#f7b92e', '#7f6bb5', '#f7b92e', '#fffdf2', '#e8806b', '#ffd84d', '#e6c8f2', '#d8412f'][i]}"/>`);
  const snail = svg('0 0 90 56', '<path d="M8 48h58q14 0 14-14V20" fill="none" stroke-width="13"/><path d="M8 48h58q14 0 14-14V20" fill="none" stroke="#f3c78a" stroke-width="6"/><circle cx="38" cy="28" r="19" fill="#d8412f"/><path d="M38 28q8-6 6 4t-14 2-4-16 20 0" fill="none"/><path d="M78 16l-4-10M82 16l5-9" fill="none"/>');
  const cucumber = svg('0 0 60 100', '<path d="M30 0V16" fill="none" stroke="#3f7a20" stroke-width="5"/><path class="body" d="M30 14C46 14 50 40 47 62 45 84 38 95 30 95S15 84 13 62C10 40 14 14 30 14Z"/><path d="M21 32q-2 18 1 34" fill="none" class="shine"/><path d="M36 34h.1M38 54h.1M33 74h.1" class="spot" stroke-width="6"/><g class="eyes" fill="#16321c" stroke="none"><circle cx="24" cy="50" r="3"/><circle cx="36" cy="50" r="3"/></g><path class="eyes" d="M26 58q4 4 8 0" fill="none" stroke-width="3"/>');
  const jarArt = svg('0 0 100 120', '<path class="glass" d="M18 32q-8 4-8 14v56q0 12 12 12h56q12 0 12-12V46q0-10-8-14z"/><g class="inside"><path class="liquid" d="M13 50h74v52q0 9-9 9H22q-9 0-9-9z" stroke="none"/><g class="gherkins"><path d="M26 62q9-4 10 14t-8 24q-9-2-9-18t7-20ZM48 56q10 0 10 22T48 102q-9-2-9-24t9-22ZM72 60q9 3 8 20t-9 20q-8-4-8-22t9-18Z"/></g></g><path d="M18 32q-8 4-8 14v56q0 12 12 12h56q12 0 12-12V46q0-10-8-14z" fill="none"/><path d="M20 52v34" fill="none" stroke="#fff" stroke-opacity=".7"/><g class="cap"><path d="M14 10h72v20H14z" fill="#d8412f"/><path d="M28 11v9M56 11v9M42 20v9M70 20v9" stroke="#fffdf2" stroke-width="13" stroke-linecap="butt"/><path d="M14 10h72v20H14z" fill="none"/></g>');
  const mouse = svg('0 0 80 60', '<circle cx="22" cy="18" r="12" fill="#e8a9a0"/><circle cx="56" cy="18" r="12" fill="#e8a9a0"/><path d="M12 40Q14 16 39 16t27 24q-6 16-27 16T12 40Z" fill="#b9b3a6"/><g fill="#16321c" stroke="none"><circle cx="30" cy="34" r="4"/><circle cx="48" cy="34" r="4"/><circle cx="39" cy="44" r="4"/></g>');
  const sub = svg('0 0 150 90', '<path d="M70 26V8h20" fill="none" stroke-width="6"/><path d="M52 30h36v-6H52z" fill="#d8412f"/><path d="M14 58q0-28 56-28 60 0 66 28-6 26-66 26T14 58Z" fill="#6fb52f"/><path d="M14 58L2 42v32z" fill="#d8412f"/><circle cx="52" cy="56" r="11" fill="#dff3f5"/><circle cx="84" cy="56" r="11" fill="#dff3f5"/><path d="M104 60q8 6 14-2" fill="none"/>');
  const crab = svg('0 0 80 56', '<path d="M20 34Q6 32 8 16M60 34q14-2 12-18M22 44l-10 8M58 44l10 8M30 48l-4 7M50 48l4 7" fill="none"/><path d="M8 18q-6-8 0-14l4 7 5-5q3 10-9 12ZM72 18q6-8 0-14l-4 7-5-5q-3 10 9 12Z" fill="#ef5b2b"/><ellipse cx="40" cy="36" rx="22" ry="14" fill="#ef5b2b"/><g fill="#16321c" stroke="none"><circle cx="33" cy="33" r="3"/><circle cx="47" cy="33" r="3"/></g>');

  // ---- keeping your game ----
  function save() { g.s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(g.s)); } catch { /* blocked: the game still runs */ } }
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch { /* blocked or broken */ }
    s = s || (g && g.s); g = C.make(s);
    const gone = s ? (Date.now() - g.s.at) / 1000 : 0, got = gone > 0 ? g.away(gone) : null;
    g.drain(); if (!g.has(at)) at = 'garden'; return got;
  }

  // ---- small helpers on screen ----
  function pop(el, text, cls) {
    if (!el || ui.scene.querySelectorAll('.g-pop').length > 16) return;
    const a = ui.scene.getBoundingClientRect(), b = el.getBoundingClientRect(), p = h('span', { class: 'g-pop ' + (cls || ''), 'aria-hidden': 'true', style: `left:${b.left - a.left + b.width / 2}px;top:${b.top - a.top + b.height / 3}px` }, text);
    ui.scene.append(p); setTimeout(() => p.remove(), 900);
  }
  function talk(text, sec = 4) { sayFor = sec; put(ui.say, text); }
  function toast(title, text, art) {
    const t = h('div', { class: 'g-toast' }, art && h('span', { html: art }), h('div', {}, h('b', {}, title), text && h('p', {}, text)));
    ui.toasts.append(t); while (ui.toasts.children.length > 3) ui.toasts.firstChild.remove(); setTimeout(() => t.remove(), 4800);
  }
  function card(title, body, button, big) {
    const d = h('dialog', { class: 'g-card', 'aria-label': title }, h('div', {}, h('img', { src: 'brand/mascot.svg', alt: '', width: big ? 170 : 110 }), h('h2', {}, title), ...body, h('button', { type: 'button', class: 'btn', onclick: () => d.close() }, button)));
    d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
  }

  // What the painted backdrop needs to know about the game
  function seen() {
    const a = ui.scene.getBoundingClientRect(), box2 = (q) => { const e = ui.scene.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left - a.left - 5, y: r.top - a.top - 5, w: r.width, h: r.height }; };
    const v = { lv: g.lv, streak: g.s.streak, relics: g.s.relics, done: at === 'sky' ? C.SKIES.slice(0, g.s.sky) : [], picks: [] };
    if (at === 'market') { v.floor = box2('.counter').y; v.top = box2('.awning').h; } if (at === 'lab') { v.kettle = box2('.kettle'); v.picks = scene?.picks?.() || []; const o = box2('.brew > div:last-child'); v.right = o && o.y < v.kettle.y + v.kettle.h && o.x > v.kettle.x ? o.x + o.w : 0; } return v;
  }
  const PUR = (r) => ui.res[r], again = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

  // ---- the six places ----
  const SCENES = {
    garden(el) {
      const cells = Array.from({ length: 12 }, (_, i) => h('button', { type: 'button', class: 'cuke', 'data-i': i, 'aria-label': `${w.res.cuc} ${i + 1}`, html: cucumber }));
      const field = h('div', { class: 'vines' }, ...cells), helper = h('span', { class: 'snail', html: snail });
      const grab = (i) => { const n = g.pick(i); if (n) hear(); return n; };
      field.addEventListener('pointerover', (e) => { const c = e.target.closest('.cuke'); if (c) grab(+c.dataset.i); });
      field.addEventListener('pointerdown', (e) => { if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId); });
      field.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') { const c = document.elementFromPoint(e.clientX, e.clientY)?.closest('.cuke'); if (c) grab(+c.dataset.i); } });
      field.addEventListener('click', (e) => { const c = e.target.closest('.cuke'); if (c) grab(+c.dataset.i); });
      el.append(field, h('div', { class: 'soil' }, helper));
      return {
        paint() { cells.forEach((c, i) => { const t = g.s.slots[i]; c.disabled = t === undefined; if (t === undefined) return; c.style.setProperty('--g', (.25 + .75 * t).toFixed(2)); c.classList.toggle('ripe', t >= 1); }); helper.hidden = !g.lv('snail'); },
        on: { pick: (e) => { const c = cells[e.i]; pop(c, '+' + num(e.n), e.gold ? 'gold' : ''); FX.burst(c, 'leaf', 3, { at: .15, v: 130 }); FX.burst(c, e.gold ? 'spark' : 'drop', e.gold ? 16 : 5, { r: e.gold ? 13 : 6, v: e.gold ? 300 : 170 }); FX.fly(c, PUR('cuc'), icon('cuc')); if (!e.by) FX.play(e.gold ? 'gold' : 'pick', e.i); } },
      };
    },
    cellar(el) {
      const jars = Array.from({ length: 6 }, (_, i) => {
        const b = h('button', { type: 'button', class: 'pot', onclick: () => { g.jar(i); hear(); } }, h('span', { html: jarArt }), h('span', { class: 'gauge' }, h('i', {}), h('u', {})), h('b', {}));
        return b;
      });
      const m = h('span', { class: 'mouse', html: mouse });
      el.append(h('div', { class: 'rack' }, ...jars), m);
      return {
        paint() {
          m.hidden = !g.lv('mouse'); const [a, b] = g.v.zone();
          jars.forEach((p, i) => {
            const j = g.s.jars[i]; p.hidden = !j; if (!j) return;
            const empty = j.t < 0, gold = g.golden(j), t = Math.max(0, j.t);
            p.className = 'pot' + (empty ? ' empty' : gold ? ' now' : j.t > b ? ' over' : '');
            p.style.setProperty('--t', t.toFixed(3)); p.style.setProperty('--a', a); p.style.setProperty('--b', b);
            const label = empty ? (g.s.res.cuc >= 5 ? `${w.fill} (${num(g.v.cap())})` : w.few) : gold ? w.gold : j.t > b ? w.late : w.wait;
            put(p.lastChild, label); attr(p, 'aria-label', `${w.jarN} ${i + 1}: ${label}`);
          });
        },
        on: { fill: (e) => { FX.burst(jars[e.i], 'drop', 7, { up: true, c: '#dfe88f', at: .3 }); FX.play('fill'); }, 'open-jar': (e) => { const j = jars[e.i]; pop(j, '+' + num(e.n), e.g ? 'gold' : ''); FX.burst(j, 'drop', 12, { up: true, c: ['#dfe88f', '#b9d65a'], at: .25, v: 280 }); if (e.g) FX.burst(j, 'spark', 18, { r: 13, v: 330, g: 200, at: .35 }); for (let k = 0; k < (e.g ? 3 : 1); k++) FX.fly(j, PUR('pickle'), icon('cuc')); if (!e.by) FX.play(e.g ? 'gold' : 'jar'); } },
      };
    },
    market(el) {
      const line = h('div', { class: 'queue' }), row = h('strong', {}), mult = h('span', {}), ord = h('span', {}), meter = h('i', {}); let seen = '';
      const give = (f) => { const r = g.serve(f); if (r === 'empty') talk(w.tip.empty); const c = line.firstChild; if (c && (r === 'ok' || r === 'wrong')) bye(c, r === 'ok'); hear(); scene.paint(); };
      const bye = (c, ok) => { FX.burst(c, ok ? 'heart' : 'note', ok ? 5 : 4, { up: true, at: .3, r: 11, g: 60, v: 130, l: 1 }); if (still.matches) return; const a = el.getBoundingClientRect(), q = c.getBoundingClientRect(), x = c.cloneNode(true); x.className = 'guest leaving ' + (ok ? 'happy' : 'cross'); x.removeAttribute('role'); x.setAttribute('aria-hidden', 'true'); x.style.cssText = `left:${q.left - a.left - 5}px;top:${q.top - a.top - 5}px;width:${q.width}px`; el.append(x); setTimeout(() => x.remove(), 620); };
      const jars = C.FLAVOURS.map((f, i) => h('button', { type: 'button', class: 'taste', style: `--c:${COLOR[f]}`, onclick: () => give(i) }, h('span', { html: svg('0 0 48 48', TASTE[f]) }), h('b', {}, w.serve[f]), h('kbd', {}, String(i + 1))));
      const cousin = h('span', { class: 'cousin', html: '<img src="brand/icon.svg" alt="">' });
      el.append(h('div', { class: 'awning' }), h('div', { class: 'row' }, h('span', {}, w.streak + ' '), row, mult, h('span', { class: 'heat' }, meter)), line, h('div', { class: 'counter' }, cousin, ...jars, ord));
      return {
        key(e) { const i = '123'.indexOf(e.key); if (e.key.length === 1 && i >= 0) give(i); },
        paint() {
          const id = g.s.queue.map((q) => q.id).join();
          if (id !== seen) { seen = id; line.replaceChildren(...g.s.queue.map((q, i) => h('span', { class: 'guest', role: i ? null : 'img', 'aria-label': i ? null : `${w.wants}: ${w.serve[C.FLAVOURS[q.want]]}`, html: svg('0 0 120 134', GUEST[q.who]) + `<span class="wish" style="--c:${COLOR[C.FLAVOURS[q.want]]}">${svg('0 0 48 48', TASTE[C.FLAVOURS[q.want]])}</span>` }))); }
          put(row, String(g.s.streak)); put(mult, `${w.pays} ×${g.v.streak().toLocaleString(l === 'nl' ? 'nl-BE' : 'en', { minimumFractionDigits: 1 })}`); meter.style.transform = `scaleX(${Math.min(1, g.s.streak / g.v.streakMax())})`;
          put(ord, `${num(g.v.order())} ${w.order}`); cousin.hidden = !g.lv('cousin');
        },
        on: { sale: (e) => { pop(line, '+' + num(e.n), e.tip ? 'gold' : ''); const n = Math.min(4, 1 + Math.floor(g.s.streak / 8)); for (let k = 0; k < n; k++) FX.fly(line.firstChild || line, PUR('coin'), icon('coin')); if (e.tip) FX.burst(line, 'coin', 24, { up: true, v: 420, r: 11, l: 1.1 }); again(row, 'thump'); FX.play(e.tip ? 'chest' : 'sale', g.s.streak % 10); }, cousin: (e) => { pop(cousin, '+' + num(e.n)); FX.fly(cousin, PUR('coin'), icon('coin')); }, wrong: () => { FX.play('wrong'); line.classList.remove('no'); void line.offsetWidth; line.classList.add('no'); } },
      };
    },
    lab(el) {
      let pick = [], note = w.choose, seen = -1;
      const herbs = w.herb.map((n, i) => h('button', { type: 'button', class: 'herb', 'aria-pressed': 'false', onclick: () => { pick = pick.includes(i) ? pick.filter((x) => x !== i) : pick.length < 3 ? [...pick, i] : [...pick.slice(1), i]; note = ''; if (pick.includes(i)) { FX.fly(herbs[i], pot, svg('0 0 48 48', HERB[i]), () => FX.burst(pot, 'drop', 8, { up: true, at: .1, c: ['#7cc043', '#fff3dd', '#ef5b2b', '#f0c11d', '#f59f1b', '#c22a72'][i], v: 240 })); FX.play('fill'); } scene.paint(); } }, h('span', { html: svg('0 0 48 48', HERB[i]) }), h('b', {}, n), h('small', {}, w.helps[i])));
      const holes = [0, 1, 2].map(() => h('span', { class: 'hole' })), go = h('button', { type: 'button', class: 'btn', onclick: () => { const m = g.mix(pick); if (m) { pick = []; hear(); } scene.paint(); } }), out = h('p', { class: 'out', role: 'status' });
      const pot = h('div', { class: 'kettle' }, ...holes), book = h('ol', { class: 'book' }), rid = h('ul', { class: 'riddles' });
      el.append(h('div', { class: 'herbs' }, ...herbs), h('div', { class: 'brew' }, pot, h('div', {}, out, go)), h('div', { class: 'pages' }, h('div', {}, h('h3', {}, w.riddles), rid), h('div', {}, h('h3', {}, w.book), book)));
      const effect = (m) => w.gives([...m].map((i) => w.helps[i]));
      return {
        picks: () => pick,
        paint() {
          herbs.forEach((b, i) => attr(b, 'aria-pressed', pick.includes(i)));
          holes.forEach((o, i) => { const k = pick[i] === undefined ? '' : String(pick[i]); if (o.dataset.k !== k) { o.dataset.k = k; o.innerHTML = k ? svg('0 0 48 48', HERB[k]) : ''; } });
          const m = [...pick].sort().join(''), known = g.s.mixes.includes(m), full = g.s.mixes.length >= 20;
          go.hidden = full; const html = `${w.brew} ${icon('coin')} ${num(g.v.mix())}`; if (go.dataset.t !== html) { go.dataset.t = html; go.innerHTML = html; }
          attr(go, 'aria-disabled', pick.length < 3 || known || g.s.res.coin < g.v.mix());
          put(out, known ? `${w.known}: ${w.mixes[m]}` : note || w.choose);
          if (seen !== g.s.mixes.length) {
            seen = g.s.mixes.length;
            book.replaceChildren(...C.MIXES.map((x) => g.s.mixes.includes(x) ? h('li', { class: C.SPECIALS.includes(x) ? 'sp' : 'got', title: effect(x) }, h('span', { html: [...x].map((i) => svg('0 0 48 48', HERB[i])).join('') }), w.mixes[x]) : h('li', {}, '?')));
            rid.replaceChildren(...C.SPECIALS.map((x) => g.s.mixes.includes(x) ? h('li', { class: 'got' }, `${w.solved} ${w.mixes[x]}`) : h('li', {}, w.riddle[x])));
          }
        },
        on: { mix: (e) => { note = `${w.mixes[e.m]}: ${effect(e.m)}.${e.special ? ' ' + w.special + '!' : ''}`.replace('!!', '!'); if (e.special) toast(w.mixes[e.m], w.special, icon('lab')); FX.burst(pot, 'paper', e.special ? 60 : 26, { up: true, at: .1, v: 460, wide: 120, r: 11, l: 1.2, c: FX.PAPER }); if (e.special) FX.burst(pot, 'spark', 24, { r: 16, v: 420, g: 100 }); FX.play(e.special ? 'done' : 'brew'); pot.classList.remove('boom'); void pot.offsetWidth; pot.classList.add('boom'); } },
      };
    },
    sea(el) {
      const N = C.SEA.w * C.SEA.h; let sig = '';
      const tiles = Array.from({ length: N }, (_, i) => h('button', { type: 'button', class: 'tile', onclick: () => { if (g.s.air < 1) talk(w.tip.air); g.dig(i); hear(); scene.paint(); } }));
      const air = h('i', {}), airN = h('b', {}), info = h('p', { class: 'where' }), shelf = h('ul', { class: 'relics' }), grid = h('div', { class: 'floor' }, ...tiles), pinch = h('span', { class: 'crab', html: crab });
      el.append(h('div', { class: 'dive' }, h('span', { class: 'sub', html: sub }), h('div', {}, info, h('div', { class: 'air' }, h('span', {}, w.air), h('span', { class: 'tube' }, air), airN)), pinch), grid, h('h3', {}, w.relics), shelf);
      return {
        paint() {
          const a = Math.floor(g.s.air), m = g.v.airMax(); air.style.transform = `scaleX(${Math.min(1, g.s.air / m).toFixed(3)})`; put(airN, `${a}/${m}`); pinch.hidden = !g.lv('crab'); grid.classList.toggle('dry', a < 1);
          put(info, `${w.depth} ${(g.s.relics + 1) * 100} m · ${w.chest} ${Math.min(g.s.chest + 1, 3)}/3`);
          const s = g.s.field.seen.join() + g.s.field.goal + g.s.relics; if (s === sig) return; sig = s;
          tiles.forEach((t, i) => { const d = g.s.field.seen.includes(i) ? g.far(i) : 0; t.className = 'tile' + (d ? ' seen d' + Math.min(d, 6) : ''); put(t, d ? String(d) : ''); attr(t, 'aria-label', d ? `${d} ${w.steps}` : `${w.dig}, ${i % C.SEA.w + 1}-${Math.floor(i / C.SEA.w) + 1}`); });
          shelf.replaceChildren(...RELIC.map((r, i) => i < g.s.relics ? h('li', { class: 'got', title: `${w.relic[i]}. ${w.joke[i]}`, html: svg('0 0 48 48', r) }) : h('li', {}, '?')));
        },
        on: { dig: (e) => { const t = tiles[e.i]; pop(t, '+' + num(e.n)); FX.burst(t, 'dot', 9, { c: ['#f0d28c', '#cfa95c', '#ffe7ad'], v: 150, r: 6 }); again(t, 'flip'); FX.fly(t, PUR('pearl'), icon('pearl')); if (!e.by) FX.play('dig'); }, chest: (e) => { const t = tiles[e.i]; pop(t, '+' + num(e.n), 'gold'); FX.burst(t, 'pearl', 22, { up: true, v: 420, r: 9, l: 1.1 }); FX.burst(t, 'spark', e.relic < 0 ? 10 : 30, { r: 15, v: 340, g: 90, l: 1 }); for (let k = 0; k < 4; k++) FX.fly(t, PUR('pearl'), icon('pearl')); FX.play(e.relic < 0 ? 'chest' : 'done'); if (e.relic < 0) { grid.classList.remove('shake'); void grid.offsetWidth; grid.classList.add('shake'); } } },
      };
    },
    sky(el) {
      const board = h('div', { class: 'heaven' }), row = h('div', { class: 'pens' }), gallery = h('ul', { class: 'gallery' }), text = h('p', { class: 'where' }); let sig = null, bars = [];
      const at2 = ([x, y]) => [x, y];
      const mini = (k) => `<svg viewBox="-4 -4 108 108" aria-hidden="true">${k.edges.map((e) => { const [a, b] = e.split('-').map((n) => k.p[n]); return `<path d="M${a}L${b}" stroke="#ffe27a" stroke-width="5" stroke-linecap="round"/>`; }).join('')}</svg>`;
      el.append(text, board, row, gallery);
      return {
        paint() {
          const k = g.sky(), s = [g.s.sky, g.paid(), g.s.trail.join(), g.s.done].join('|');
          if (s !== sig) {
            sig = s; row.replaceChildren(); board.className = 'heaven'; bars = [];
            gallery.replaceChildren(...C.SKIES.map((x, i) => i < g.s.sky ? h('li', { class: 'got', title: w.pic[x.id], html: mini(x) }) : h('li', {}, '?')));
            if (!k) {
              put(text, w.feast); board.classList.add('table');
              board.replaceChildren(h('img', { src: 'brand/mascot.svg', alt: '', class: g.s.done ? 'woke' : 'asleep' }), h('ul', {}, ...C.RES.map((r) => { const bar = h('i', {}), n = h('span', {}), b = h('button', { type: 'button', class: 'btn', onclick: () => { g.give(r); hear(); scene.paint(); } }, w.give); bars.push([r, bar, n, b]); return h('li', {}, h('span', { html: icon(r) }), h('span', { class: 'tube' }, bar), n, b); })));
            } else if (!g.paid()) {
              put(text, `${w.cloud} ${w.pic[k.id]}`); board.classList.add('clouds');
              const b = h('button', { type: 'button', class: 'btn', onclick: () => { g.reveal(); scene.paint(); }, html: `${w.reveal} ${icon('star')} ${num(k.price)}` }); bars = [b]; board.replaceChildren(b);
            } else {
              put(text, `${w.pic[k.id]}. ${w.pen}`); const t = g.s.trail, done = t.slice(1).map((n, i) => C.edge(n, t[i]));
              const lines = h('span', { class: 'lines', html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${k.edges.map((e) => { const [a, b] = e.split('-').map((n) => at2(k.p[n])); return `<path d="M${a}L${b}" class="${done.includes(e) ? 'lit' : ''}" vector-effect="non-scaling-stroke"/>`; }).join('')}</svg>` });
              board.replaceChildren(lines, ...k.p.map((p, i) => h('button', { type: 'button', class: 'dot' + (t.at(-1) === i ? ' here' : t.includes(i) ? ' lit' : ''), style: `left:${p[0]}%;top:${p[1]}%`, 'aria-label': `${w.res.star} ${i + 1}`, 'data-n': i, html: icon('star'), onclick: () => { const foc = i, was = g.star(i), me = board.querySelector(`[data-n="${foc}"]`); if (was && was !== 'back') { FX.burst(me, 'spark', was === 'done' ? 60 : 9, { r: was === 'done' ? 17 : 10, v: was === 'done' ? 520 : 170, g: 30, l: was === 'done' ? 1.3 : .7 }); FX.play(was === 'done' ? 'done' : 'star', g.s.trail.length); } if (was === null) { FX.play('wrong'); board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake'); } hear(); scene?.paint(); board.querySelector(`[data-n="${foc}"]`)?.focus({ preventScroll: true }); } })));
              row.append(h('button', { type: 'button', class: 'btn second', onclick: () => { g.wipe(); scene.paint(); } }, w.wipe), h('button', { type: 'button', class: 'btn second', onclick: () => { g.wipe(); scene.paint(); board.querySelector(`[data-n="${k.walk[0]}"]`).classList.add('hint'); } }, w.hint));
            }
          }
          if (!k) bars.forEach(([r, bar, n, b]) => { const f = g.s.feast[r] / C.FEAST[r]; bar.style.transform = `scaleX(${f})`; put(n, f >= .999999 ? w.full : `${num(g.s.feast[r])} / ${num(C.FEAST[r])}`); b.hidden = f >= .999999; });
          else if (!g.paid()) attr(bars[0], 'aria-disabled', g.s.res.star < k.price);
        },
        on: {},
      };
    },
  };

  // ---- what just happened ----
  function hear() {
    for (const e of g.drain()) {
      scene?.on[e.t]?.(e);
      if (e.t === 'sticker') { toast(`${w.newS} ${w.sticker[e.k]}`, w.how[e.k], icon('star')); ui.sig = ''; }
      if (e.t === 'chest' && e.relic >= 0) toast(w.relic[e.relic], `${w.joke[e.relic]} ${w.each}.`, svg('0 0 48 48', RELIC[e.relic]));
      if (e.t === 'sky') toast(w.pic[C.SKIES[e.i].id], w.shines, icon('sky'));
      if (e.t === 'feast') { FX.burst(ui.scene, 'paper', 150, { up: true, v: 700, wide: 500, r: 13, l: 2, c: FX.PAPER }); FX.play('done'); save(); const m = Math.round(g.s.time / 60); card(w.endT, [h('p', {}, w.end(m > 90 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`, num(g.s.sum.cuc)))], w.close, true); }
    }
  }
  function advice() {
    const s = g.s, t = w.tip;
    if (at === 'garden') return s.n.pick < 3 ? t.start : g.lv('snail') ? t.snail : t.garden;
    if (at === 'sky') return s.done ? t.done : g.feastReady() ? t.feast : t.sky;
    return t[at];
  }

  // ---- the page around it ----
  function shop() {
    const list = C.UPGRADES.filter((u) => u.place === at && g.shown(u)), sig = at + list.map((u) => u.id + g.lv(u.id)).join() + l;
    if (ui.shopSig !== sig) {
      const again = document.activeElement?.dataset?.up; ui.shopSig = sig;
      const open = list.filter((u) => g.lv(u.id) < u.max), full = list.filter((u) => g.lv(u.id) >= u.max);
      ui.cards = open.map((u) => {
        const [name, what] = w.up[u.id], b = h('button', { type: 'button', class: 'g-up', 'data-up': u.id }, h('b', {}, name), h('span', { class: 'lv' }, u.max > 1 ? `${g.lv(u.id)}/${u.max}` : ''), h('span', { class: 'what' }, what), h('span', { class: 'cost', html: `${icon(u.cur)} ${num(g.price(u.id))}` }));
        return [u, b];
      });
      ui.list.replaceChildren(...ui.cards.map((c) => c[1])); ui.full.replaceChildren(...full.map((u) => h('li', { title: w.up[u.id][1] }, w.up[u.id][0])));
      ui.fullT.hidden = !full.length; ui.allDone.hidden = !!open.length || !list.length; ui.shop.hidden = at === 'lab'; ui.main.classList.toggle('alone', at === 'lab');
      if (again) (ui.list.querySelector(`[data-up="${again}"]`) || ui.list.querySelector('button'))?.focus({ preventScroll: true });
    }
    ui.cards.forEach(([u, b]) => attr(b, 'aria-disabled', !g.can(u.id)));
  }
  let hold = null;
  function buy(id) { if (g.buy(id)) { shop(); paint(); const b = ui.list.querySelector(`[data-up="${id}"]`); if (b) again(b, 'bought'); FX.burst(ui.scene, 'spark', 9, { r: 12, v: 330, g: 60, wide: 260 }); FX.play('buy'); return true; } return false; }
  function stopHold() { clearTimeout(hold); hold = null; }

  function paint() {
    for (const r of C.RES) { const b = ui.res[r], shown = g.s.sum[r] > 0 || r === 'cuc'; b.hidden = !shown; if (shown) put(b.lastChild.firstChild, num(g.s.res[r])); }
    const n = g.next();
    C.PLACES.forEach((p) => { const b = ui.tabs[p], open = g.has(p); if (b.dataset.o !== String(open)) { b.dataset.o = open; b.disabled = !open; b.innerHTML = open ? icon(p) : svg('0 0 48 48', '<rect x="9" y="20" width="30" height="23" rx="5" fill="#fffdf2"/><path d="M15 20v-5a9 9 0 0 1 18 0v5" fill="none"/>', 'i'); b.append(h('span', {}, open ? w.place[p] : '?')); if (!open) b.setAttribute('aria-label', w.locked); else b.removeAttribute('aria-label'); } attr(b, 'aria-pressed', p === at); });
    ui.goal.hidden = !n;
    if (n) {
      const [r, need] = C.GATES[n], ready = g.s.res[r] >= need; put(ui.goalT, w.need(w.place[n])); ui.goalBar.style.transform = `scaleX(${Math.min(1, g.s.res[r] / need).toFixed(3)})`;
      const html = `${icon(r)} ${num(Math.min(g.s.res[r], need))} / ${num(need)}`; if (ui.goalN.dataset.t !== html) { ui.goalN.dataset.t = html; ui.goalN.innerHTML = html; }
      attr(ui.goalB, 'aria-disabled', !ready); ui.goal.classList.toggle('ready', ready);
    }
    if (sayFor <= 0) put(ui.say, advice());
    const sig = g.s.stickers.join() + l;
    if (ui.sig !== sig) { ui.sig = sig; put(ui.stickT, `${w.stickers} ${g.s.stickers.length}/${Object.keys(C.STICKERS).length}`); ui.stick.replaceChildren(...Object.keys(C.STICKERS).map((k) => { const got = g.s.stickers.includes(k); return h('li', { class: got ? 'got' : '' }, h('b', {}, got ? w.sticker[k] : '?'), h('span', {}, w.how[k])); })); }
    shop(); scene.paint();
  }
  function go(p) { if (!g.has(p)) return; at = p; ui.scene.className = 'g-scene ' + p; ui.scene.replaceChildren(); scene = null; const next = SCENES[p](ui.scene); scene = next; sayFor = 0; paint(); FX.open(ui.scene, p, seen); again(ui.scene, 'enter'); }

  function build() {
    ui = { res: {}, tabs: {}, cards: [] };
    const res = h('ul', { class: 'g-res' }, ...C.RES.map((r) => ui.res[r] = h('li', { title: w.res[r] }, h('span', { html: icon(r) }), h('span', {}, h('b', {}, '0'), h('small', {}, w.res[r])))));
    const tabs = h('div', { class: 'g-places' }, ...C.PLACES.map((p) => ui.tabs[p] = h('button', { type: 'button', onclick: () => go(p) })));
    ui.say = h('p', { role: 'status' }); ui.goalT = h('b', {}); ui.goalN = h('span', {}); ui.goalBar = h('i', {});
    ui.goalB = h('button', { type: 'button', class: 'btn', onclick: () => { const n = g.next(); if (g.open(n)) { g.drain(); save(); go(n); FX.play('open'); FX.burst(ui.scene, 'paper', 70, { up: true, v: 560, wide: 420, r: 12, l: 1.5, c: FX.PAPER }); toast(w.place[n], w.tip[n], icon(n)); ui.scene.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' }); } } }, w.open);
    ui.goal = h('div', { class: 'g-goal' }, ui.goalT, h('span', { class: 'tube' }, ui.goalBar), ui.goalN, ui.goalB);
    ui.scene = h('div', { class: 'g-scene' }); ui.list = h('div', { class: 'g-list' }); ui.full = h('ul', { class: 'g-full' }); ui.fullT = h('h3', {}, w.done); ui.allDone = h('p', {}, w.all);
    ui.list.addEventListener('pointerdown', (e) => { const b = e.target.closest('.g-up'); if (!b || e.button) return; const id = b.dataset.up; const more = (ms) => { hold = setTimeout(() => { if (buy(id)) more(110); else stopHold(); }, ms); }; stopHold(); more(450); });
    ui.list.addEventListener('click', (e) => { const b = e.target.closest('.g-up'); if (b) buy(b.dataset.up); });
    ui.shop = h('aside', { class: 'g-shop' }, ui.shopT = h('h2', {}), ui.list, ui.allDone, ui.fullT, ui.full); ui.main = h('div', { class: 'g-main' }, ui.scene, ui.shop);
    ui.stickT = h('summary', {}); ui.stick = h('ul', { class: 'g-stick' }); const noise = h('button', { type: 'button', class: 'btn second', 'aria-pressed': FX.loud, onclick: () => { FX.sound(!FX.loud); put(noise, FX.loud ? w.soundOn : w.soundOff); attr(noise, 'aria-pressed', FX.loud); } }, FX.loud ? w.soundOn : w.soundOff);
    ui.toasts = h('div', { class: 'g-toasts', role: 'status' });
    let sure = false; const wipe = h('button', { type: 'button', class: 'btn second', onclick: () => { if (!sure) { sure = true; wipe.textContent = w.sure; setTimeout(() => { sure = false; wipe.textContent = w.erase; }, 4000); return; } g = C.make(); save(); at = 'garden'; build(); } }, w.erase);
    box.replaceChildren(h('div', { class: 'g-top' }, h('h1', {}, w.title), res), h('div', { class: 'g-guide' }, h('img', { src: 'brand/avatar.svg', alt: 'Mister Pickle', width: 76, height: 76 }), ui.say, ui.goal), tabs, ui.main,
      h('details', { class: 'g-more' }, ui.stickT, h('p', {}, w.each2), ui.stick), h('div', { class: 'g-foot' }, h('p', {}, w.saved), h('span', { class: 'g-tools' }, noise, wipe)), ui.toasts);
    const oldGo = at; go(oldGo);
  }

  // ---- the clock ----
  function beat() {
    const now = performance.now(), dt = Math.min(5, (now - last) / 1000); last = now;
    g.tick(dt); hear(); sayFor -= dt; if (ui.shopFor !== at + l) { ui.shopFor = at + l; put(ui.shopT, w.shop[at] || ''); }
    paint(); if ((sinceSave += dt) > 5) { sinceSave = 0; save(); }
  }
  function start() {
    if (timer) return; const got = load(); build(); last = performance.now(); beat(); timer = setInterval(beat, 80); FX.start();
    if (got && !document.querySelector('dialog[open]')) card(w.awayT, [h('p', {}, w.away), h('ul', { class: 'g-got' }, ...Object.entries(got).map(([r, n]) => h('li', { html: `${icon(r)} ${num(n)} ${w.res[r]}` })))], w.nice);
  }
  function stop() { if (!timer) return; clearInterval(timer); timer = null; FX.stop(); stopHold(); save(); }
  document.addEventListener('visibilitychange', () => { if (on) document.hidden ? stop() : start(); });
  addEventListener('pagehide', stop); addEventListener('pageshow', () => { if (on && !document.hidden) start(); });
  for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, stopHold);
  addEventListener('keydown', (e) => { if (on && timer && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]')) scene.key?.(e); });

  return {
    show(el, lang) { box = el; l = lang; w = PickleWords[l]; if (on) { save(); build(); return; } on = true; if (!document.hidden) start(); },
    hide() { if (on) { on = false; stop(); } },
    get core() { return g; },
  };
})();
