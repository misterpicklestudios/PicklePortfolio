// The small playable samples. Each gets its box and the language and may return a function that runs while it is on screen.
globalThis.TOYS = (function () {
  'use strict';
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : el.setAttribute(k, v);
    el.append(...kids.filter((x) => x != null)); return el;
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const num = (n, l) => Math.floor(n).toLocaleString(l === 'nl' ? 'nl-BE' : 'en');

  return {
    // The real planet from the game: every bite heals it a little
    earth(box, l) {
      const t = l === 'nl' ? { hint: 'Tik om de aarde te voeden, sleep om ze te draaien.', go: ['Meer!', 'Mmm, water.', 'Ik voel me al beter.', 'Er groeit iets!', 'Er loopt iets over mij.', 'Ik leef weer!'], a: 'Voed de aarde' } : { hint: 'Tap to feed the Earth, drag to spin it.', go: ['More!', 'Mmm, water.', 'I feel better already.', 'Something is growing!', 'Something is walking on me.', 'I am alive again!'], a: 'Feed the Earth' };
      const c = h('canvas', { 'aria-hidden': 'true' }), b = h('button', { type: 'button', class: 'globe', 'aria-label': t.a }, c), line = h('p', { class: 'result', role: 'status' }, t.hint), w = EarthWorld.make(c), F = EarthCore.FOODS;
      const st = { vital: F.map((_, i) => i ? 0 : .12), own: F.map((_, i) => i ? 0 : 1), busy: F.map(() => 1), back: [], feast: false, burp: 0 }; let fed = 0, wide = 0;
      w.attach(b, (p) => { const i = Math.min(5, Math.floor(fed / 5)), m = w.mouth(); w.send(i, p ? w.at(...p) : w.at(m.x, m.y + m.r), true); fed++; F.forEach((_, k) => { st.vital[k] = Math.min(1, Math.max(k ? 0 : .12, (fed - k * 4) / 14)); if (fed > k * 5) st.own[k] = 5; }); st.back = EarthCore.RESIDENTS.filter((q) => st.vital[q.v] >= q.at).map((q) => q.id); line.textContent = t.go[Math.min(5, Math.floor(fed / 6))]; });
      box.append(b, line);
      return { frame() { const W = b.clientWidth, H = b.clientHeight; if (W !== wide) { wide = W; w.size(W, H, { x: 0, y: 0, w: W, h: H }); } st.live = !still.matches; st.time = performance.now() / 1000 * 7; w.draw(still.matches ? 9000 : performance.now(), st); } };
    },

    // Guess the year, plus the real countdown to the next set
    clever(box, l) {
      const t = l === 'nl'
        ? { q: 'De allereerste website gaat online.', a: 'Welk jaar was dit?', go: 'Vastleggen', next: 'Nieuwe spelletjes over', exact: 'Precies juist!', off: (n, s) => `${n} jaar te ${s ? 'laat' : 'vroeg'}. Het was 1991.`, y: 'Jaar' }
        : { q: 'The very first website goes online.', a: 'What year was this?', go: 'Lock it in', next: 'New games in', exact: 'Spot on!', off: (n, s) => `${n} ${n === 1 ? 'year' : 'years'} too ${s ? 'late' : 'early'}. It was 1991.`, y: 'Year' };
      const year = h('output', { class: 'year' }, '1800'), slide = h('input', { type: 'range', min: 1600, max: 2025, value: 1800, 'aria-label': t.y });
      const out = h('p', { class: 'result', role: 'status' }), clock = h('strong', {});
      const set = (d) => { slide.value = +slide.value + d; year.textContent = slide.value; out.textContent = ''; };
      slide.addEventListener('input', () => set(0));
      box.append(h('p', { class: 'count' }, t.next + ' ', clock), h('div', { class: 'ask' }, h('p', { class: 'fact' }, t.q), h('p', {}, t.a),
        h('div', { class: 'pick' }, h('button', { type: 'button', 'aria-label': '-1', onclick: () => set(-1) }, '−'), year, h('button', { type: 'button', 'aria-label': '+1', onclick: () => set(1) }, '+')), slide,
        h('button', { type: 'button', class: 'btn', onclick: () => { const d = slide.value - 1991; out.textContent = d ? t.off(Math.abs(d), d > 0) : t.exact; out.classList.toggle('won', !d); } }, t.go), out));
      const tick = () => { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const s = Math.max(0, Math.floor((m - n) / 1000)); clock.textContent = [s / 3600, s / 60 % 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':'); };
      tick(); return tick;
    },

    // Invented cards that tilt and shine; tap to put them on the list
    chase(box, l) {
      const t = l === 'nl' ? { hint: 'Tik op de kaarten die je wil.', sum: (n, e) => `${n === 1 ? '1 kaart' : n + ' kaarten'} op je lijst, samen ongeveer € ${e}`, note: 'Verzonnen kaarten met verzonnen prijzen.' } : { hint: 'Tap the cards you want.', sum: (n, e) => `${n === 1 ? '1 card' : n + ' cards'} on your list, together about €${e}`, note: 'Made-up cards with made-up prices.' };
      const line = h('p', { class: 'result', role: 'status' }, t.hint); let sum = 0, n = 0;
      const art = {
        Dillbert: ['#7fb2ea', '<path d="M50 84C30 84 26 64 28 48C30 28 40 20 50 20C62 20 71 30 72 48C73 66 68 84 50 84Z" fill="#5f9e2f"/><path d="M50 20V6M50 12l-9-7M50 12l9-7" fill="none"/>', 12],
        Gherkane: ['#ff9d5c', '<path d="M22 70C16 46 34 26 54 28C74 30 84 48 80 66C76 82 28 88 22 70Z" fill="#8fc142"/><path d="M34 32L26 14L44 26M66 30L78 14L76 38" fill="#d8412f"/>', 48],
        Brinewing: ['#b18cff', '<path d="M34 46L8 26L14 60ZM66 46L92 26L86 60Z" fill="#f7b92e"/><path d="M50 84C34 84 30 66 32 50C34 34 42 26 50 26C60 26 67 34 68 50C69 68 66 84 50 84Z" fill="#3f7a20"/>', 215],
      };
      box.append(h('div', { class: 'cards' }, ...Object.entries(art).map(([name, [bg, pic, price]]) => {
        const c = h('button', { type: 'button', class: 'card', 'aria-pressed': 'false', style: `--bg:${bg}` }), v = document.createElement('span');
        v.className = 'pic'; v.innerHTML = `<svg viewBox="0 0 100 92" aria-hidden="true"><g stroke="#16321c" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${pic}</g><g fill="#16321c"><circle cx="43" cy="50" r="4.5"/><circle cx="58" cy="50" r="4.5"/></g><path d="M44 62q6 6 13 0" fill="none" stroke="#16321c" stroke-width="4" stroke-linecap="round"/></svg>`;
        c.append(h('b', {}, name), v, h('span', { class: 'price' }, (l === 'nl' ? '€ ' : '€') + price));
        c.addEventListener('pointermove', (e) => { if (still.matches) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.setProperty('--ry', (x - .5) * 28 + 'deg'); c.style.setProperty('--rx', (.5 - y) * 22 + 'deg'); c.style.setProperty('--sx', x * 100 + '%'); });
        c.addEventListener('pointerleave', () => ['--rx', '--ry'].forEach((k) => c.style.removeProperty(k)));
        c.addEventListener('click', () => { const on = c.getAttribute('aria-pressed') !== 'true'; c.setAttribute('aria-pressed', on); n += on ? 1 : -1; sum += on ? price : -price; line.textContent = n ? t.sum(n, sum) : t.hint; });
        return c;
      })), line, h('p', { class: 'fine' }, t.note));
    },

    // One page of a binder: tap an empty pocket and a card slides in
    binder(box, l) {
      const t = l === 'nl' ? { hint: 'Tik op een leeg vakje.', left: (n) => `Nog ${n} te gaan.`, all: 'Blad compleet!', again: 'Leeg het blad' } : { hint: 'Tap an empty pocket.', left: (n) => `${n} to go.`, all: 'Page complete!', again: 'Empty the page' };
      const line = h('p', { class: 'result', role: 'status' }, t.hint), C = ['#ff9d5c', '#7fb2ea', '#b18cff', '#8fd06a', '#ffd34d', '#ff8fa8', '#7fd8c3', '#e5b07a', '#c9d7f2'];
      const page = h('div', { class: 'sleeves' }), again = h('button', { type: 'button', class: 'mute', onclick: () => fill([1, 4, 6]) }, t.again);
      function fill(on) {
        page.replaceChildren(...C.map((c, i) => {
          const b = h('button', { type: 'button', class: 'sleeve', 'aria-pressed': String(on.includes(i)), 'aria-label': `00${i + 1}`, style: `--bg:${c}` }, h('b', {}, `00${i + 1}`)), pic = document.createElement('span');
          pic.innerHTML = `<svg viewBox="0 0 60 82" aria-hidden="true"><rect x="8" y="14" width="44" height="34" rx="3" fill="#fffdf2"/><g transform="translate(30 31) rotate(${i * 40 - 160})"><rect x="-6" y="-13" width="12" height="26" rx="6" fill="#5f9e2f" stroke="#16321c" stroke-width="2.500"/><circle cx="-2" cy="-4" r="1.400"/><circle cx="3" cy="-4" r="1.400"/></g><path d="M10 57h34M10 66h26" stroke="#16321c55" stroke-width="4" stroke-linecap="round"/></svg>`; b.append(pic);
          b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); const n = page.querySelectorAll('[aria-pressed=false]').length; line.textContent = n ? t.left(n) : t.all; line.classList.toggle('won', !n); }); return b;
        })); line.textContent = t.hint; line.classList.remove('won');
      }
      fill([1, 4, 6]); box.append(page, h('div', { class: 'under' }, line, again));
    },

    // A mixer: the bars dance as loud as you set them
    display(box, l) {
      const t = l === 'nl' ? { hint: 'Schuif aan de volumes.', apps: ['Totaal', 'Game', 'Muziek', 'Voice'], mute: 'Dempen', un: 'Geluid aan' } : { hint: 'Drag the volumes.', apps: ['Master', 'Game', 'Music', 'Voice'], mute: 'Mute', un: 'Unmute' };
      const vol = [70, 85, 55, 40], col = ['#f2f2f5', '#ff5c5c', '#3ddc84', '#5b6cff']; let muted = false;
      const bars = h('div', { class: 'eq', 'aria-hidden': 'true' }, ...Array.from({ length: 32 }, () => h('i', {})));
      const mixer = h('div', { class: 'mixer' }, ...t.apps.map((a, i) => {
        const o = h('output', {}, String(vol[i])), r = h('input', { type: 'range', min: 0, max: 100, value: vol[i], 'aria-label': a }), f = h('span', { class: 'fader', style: `--c:${col[i]};--v:${vol[i]}%` }, r);
        r.addEventListener('input', () => { vol[i] = +r.value; o.textContent = r.value; f.style.setProperty('--v', r.value + '%'); paint(); });
        return h('label', {}, f, h('span', {}, a), o);
      }));
      const m = h('button', { type: 'button', class: 'mute', onclick: () => { muted = !muted; m.textContent = muted ? t.un : t.mute; paint(); } }, t.mute);
      let k = 0;
      function paint() {
        k += .16;
        [...bars.children].forEach((b, i) => {
          const g = Math.max(0, Math.sin(k * 2.1 + i * .9)) * vol[1], mu = (Math.sin(k * 1.3 + i * .35) * .5 + .5) * vol[2], vo = Math.max(0, Math.sin(k * 3.3 - i * .6)) * vol[3];
          b.style.transform = `scaleY(${muted ? .02 : Math.max(.02, (g + mu + vo) / 200 * vol[0] / 100).toFixed(3)})`;
        });
      }
      box.append(bars, mixer, h('div', { class: 'under' }, h('p', { class: 'result' }, t.hint), m)); paint();
      return still.matches ? null : { frame: paint };
    },

    // A tiny incremental: click, buy, let it run
    coin(box, l) {
      const t = l === 'nl' ? { coins: 'munten', click: 'Verdien munten', sec: 'per seconde', up: [['Sterkere klik', 10], ['Muntfabriek', 25], ['Dubbel alles', 150]], done: 'De echte game gaat nog veel verder.', hint: 'Tik op de munt.' } : { coins: 'coins', click: 'Earn coins', sec: 'per second', up: [['Stronger click', 10], ['Coin factory', 25], ['Double everything', 150]], done: 'The real game goes a lot further.', hint: 'Tap the coin.' };
      let have = 0, per = 1, auto = 0, times = 1; const cost = t.up.map((u) => u[1]), own = [0, 0, 0];
      const total = h('strong', {}), rate = h('span', {}), line = h('p', { class: 'result', role: 'status' }, t.hint), stage = h('div', { class: 'stage' });
      const coin = h('button', { type: 'button', class: 'coin', 'aria-label': t.click }); coin.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="64" r="52" fill="#7a4310"/><circle cx="60" cy="58" r="52" fill="#e39a45" stroke="#2a1405" stroke-width="6"/><circle cx="60" cy="58" r="38" fill="none" stroke="#a9621c" stroke-width="5"/><path d="M60 34l7 15 17 2-13 11 4 17-15-9-15 9 4-17-13-11 17-2z" fill="#ffd79a" stroke="#a9621c" stroke-width="3" stroke-linejoin="round"/><path d="M24 42q8-18 26-24" fill="none" stroke="#ffe9c7" stroke-width="7" stroke-linecap="round"/></svg>';
      const buys = t.up.map(([name], i) => h('button', { type: 'button', class: 'buy', onclick: () => {
        if (have < cost[i]) return; have -= cost[i]; own[i]++; cost[i] = Math.ceil(cost[i] * [1.6, 1.5, 4][i]);
        if (i === 0) per++; else if (i === 1) auto++; else times *= 2; if (own[2]) line.textContent = t.done; show();
      } }));
      function show() { total.textContent = num(have, l); rate.textContent = `+${num(auto * times, l)} ${t.sec}`; buys.forEach((b, i) => { b.replaceChildren(h('span', {}, `${t.up[i][0]}${own[i] ? ' ' + own[i] : ''}`), h('b', {}, num(cost[i], l))); b.setAttribute('aria-disabled', have < cost[i]); }); }
      coin.addEventListener('click', (e) => {
        have += per * times; show(); if (line.textContent === t.hint) line.textContent = '';
        const r = stage.getBoundingClientRect(), p = h('span', { class: 'plus', 'aria-hidden': 'true', style: `left:${e.clientX ? e.clientX - r.left : r.width / 2}px;top:${e.clientY ? e.clientY - r.top : r.height / 2}px` }, '+' + num(per * times, l));
        stage.append(p); setTimeout(() => p.remove(), 800); coin.classList.remove('hit'); void coin.offsetWidth; coin.classList.add('hit');
      });
      stage.append(coin); show();
      box.append(h('p', { class: 'bank' }, total, ' ' + t.coins, rate), stage, h('div', { class: 'buys' }, ...buys), line);
      return () => { if (auto) { have += auto * times; show(); } };
    },
  };
})();
