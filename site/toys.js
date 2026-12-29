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

  const money = (n, l) => new Intl.NumberFormat(l === 'nl' ? 'nl-BE' : 'en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: n >= 1000 ? 0 : 2 }).format(n);
  // Card photos and prices come live from TCGdex, like in the apps themselves
  const CARD = (path) => `https://assets.tcgdex.net/en/${path}/low.webp`, asked = new Map();
  const priceOf = (id) => { if (!asked.has(id)) asked.set(id, fetch('https://api.tcgdex.net/v2/en/cards/' + id).then((r) => r.json()).then((c) => { const p = c.pricing?.cardmarket || {}; return [p.trend, p.avg30, p.avg].find((x) => x > 0) || 0; }).catch(() => { asked.delete(id); return 0; })); return asked.get(id); };
  // What you did in a sample stays when the page is drawn again in the other language
  const keep = { chase: new Set(), binder: new Set([0, 1, 3, 6]), vol: [70, 85, 55, 40], muted: false, year: 1800, fed: 0, ask: 100, coin: { own: [0, 0, 0], have: 0, on: false } };

  return {
    // The real planet from the game: every bite heals it a little
    earth(box, l) {
      const t = l === 'nl' ? { hint: 'Tik om de aarde te voeden, sleep om ze te draaien.', go: ['Meer!', 'Mmm, water.', 'Ik voel me al beter.', 'Er groeit iets!', 'Er loopt iets over mij.', 'Ik leef weer!'], a: 'Voed de aarde' } : { hint: 'Tap to feed the Earth, drag to spin it.', go: ['More!', 'Mmm, water.', 'I feel better already.', 'Something is growing!', 'Something is walking on me.', 'I am alive again!'], a: 'Feed the Earth' };
      const c = h('canvas', { 'aria-hidden': 'true' }), b = h('button', { type: 'button', class: 'globe', 'aria-label': t.a }, c), line = h('p', { class: 'result', role: 'status' }, t.hint), w = EarthWorld.make(c), F = EarthCore.FOODS;
      const st = { vital: F.map((_, i) => i ? 0 : .12), own: F.map((_, i) => i ? 0 : 1), busy: F.map(() => 1), back: [], feast: false, burp: 0 }; let fed = keep.fed, wide = 0;
      const grow = () => { F.forEach((_, k) => { st.vital[k] = Math.min(1, Math.max(k ? 0 : .12, (fed - k * 4) / 14)); if (fed > k * 5) st.own[k] = 5; }); st.back = EarthCore.RESIDENTS.filter((q) => st.vital[q.v] >= q.at).map((q) => q.id); line.textContent = t.go[Math.min(5, Math.floor(fed / 6))]; }; if (fed) grow();
      w.attach(b, (p) => { const i = Math.min(5, Math.floor(fed / 5)), m = w.mouth(); w.send(i, p ? w.at(...p) : w.at(m.x, m.y + m.r), true); keep.fed = ++fed; grow(); });
      box.append(b, line);
      return { frame() { const W = b.clientWidth, H = b.clientHeight; if (W !== wide) { wide = W; w.size(W, H, { x: 0, y: 0, w: W, h: H }); } st.live = !still.matches; st.time = performance.now() / 1000 * 7; w.draw(still.matches ? 9000 : performance.now(), st); } };
    },

    // Guess the year, plus the real countdown to the next set
    clever(box, l) {
      const t = l === 'nl'
        ? { q: 'De allereerste website gaat online.', a: 'Welk jaar was dit?', go: 'Vastleggen', next: 'Nieuwe spelletjes over', exact: 'Precies juist!', off: (n, s) => `${n} jaar te ${s ? 'laat' : 'vroeg'}. Het was 1991.`, y: 'Jaar' }
        : { q: 'The very first website goes online.', a: 'What year was this?', go: 'Lock it in', next: 'New games in', exact: 'Spot on!', off: (n, s) => `${n} ${n === 1 ? 'year' : 'years'} too ${s ? 'late' : 'early'}. It was 1991.`, y: 'Year' };
      const year = h('output', { class: 'year' }, String(keep.year)), slide = h('input', { type: 'range', min: 1600, max: 2025, value: keep.year, 'aria-label': t.y });
      const out = h('p', { class: 'result', role: 'status' }), clock = h('strong', {});
      const set = (d) => { slide.value = +slide.value + d; year.textContent = slide.value; keep.year = +slide.value; out.textContent = ''; out.classList.remove('won'); };
      slide.addEventListener('input', () => set(0));
      box.append(h('p', { class: 'count' }, t.next + ' ', clock), h('div', { class: 'ask' }, h('p', { class: 'fact' }, t.q), h('p', {}, t.a),
        h('div', { class: 'pick' }, h('button', { type: 'button', 'aria-label': '-1', onclick: () => set(-1) }, '−'), year, h('button', { type: 'button', 'aria-label': '+1', onclick: () => set(1) }, '+')), slide,
        h('button', { type: 'button', class: 'btn', onclick: () => { const d = slide.value - 1991; out.textContent = d ? t.off(Math.abs(d), d > 0) : t.exact; out.classList.toggle('won', !d); } }, t.go), out));
      const tick = () => { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const s = Math.max(0, Math.floor((m - n) / 1000)); clock.textContent = [s / 3600, s / 60 % 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':'); };
      tick(); return tick;
    },

    // Real cards with today's prices, straight from the source Chaselist uses; tap to put them on the list
    chase(box, l) {
      const t = l === 'nl' ? { hint: 'Tik op de kaarten die je wil.', sum: (n, e) => `${n === 1 ? '1 kaart' : n + ' kaarten'} op je lijst, samen ongeveer ${e}`.replace(/, samen ongeveer $/, '.'), note: 'Echte kaarten met de Cardmarket-prijs van nu.', off: 'De prijzen komen nu niet door.' } : { hint: 'Tap the cards you want.', sum: (n, e) => `${n === 1 ? '1 card' : n + ' cards'} on your list, together about ${e}`.replace(/, together about $/, '.'), note: 'Real cards with the Cardmarket price of right now.', off: 'The prices are not coming through right now.' };
      const line = h('p', { class: 'result', role: 'status' }, t.hint), fine = h('p', { class: 'fine' }, t.note), on = new Map([...keep.chase].map((id) => [id, null]));
      const say = () => { const v = [...on.values()]; line.textContent = on.size ? t.sum(on.size, v.some((x) => x === null) ? '…' : v.some((x) => !x) ? '' : money(v.reduce((a, b) => a + b, 0), l)) : t.hint; };
      box.append(h('div', { class: 'cards' }, ...[['base1-58', 'Pikachu', 'base/base1/58'], ['sv03.5-199', 'Charizard ex', 'sv/sv03.5/199'], ['swsh7-215', 'Umbreon VMAX', 'swsh/swsh7/215']].map(([id, name, img]) => {
        const price = h('span', { class: 'price' }, '…'), c = h('button', { type: 'button', class: 'card real', 'aria-pressed': String(on.has(id)) }, h('b', {}, name), h('span', { class: 'pic' }, h('img', { src: CARD(img), alt: '', loading: 'lazy', width: 245, height: 337 })), price); let eur = null;
        priceOf(id).then((x) => { eur = x; price.textContent = x ? money(x, l) : '–'; if (!x) fine.textContent = t.off; if (on.has(id)) { on.set(id, x); say(); } });
        c.addEventListener('pointermove', (e) => { if (still.matches) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.setProperty('--ry', (x - .5) * 28 + 'deg'); c.style.setProperty('--rx', (.5 - y) * 22 + 'deg'); c.style.setProperty('--sx', x * 100 + '%'); });
        c.addEventListener('pointerleave', () => ['--rx', '--ry'].forEach((k) => c.style.removeProperty(k)));
        c.addEventListener('click', () => { on.has(id) ? on.delete(id) : on.set(id, eur); keep.chase = new Set(on.keys()); c.setAttribute('aria-pressed', on.has(id)); say(); });
        return c;
      })), line, fine); say();
    },

    // The first page of the real 151 binder: tap an empty pocket and the card slides in
    binder(box, l) {
      const t = l === 'nl' ? { hint: 'Tik op een leeg vakje.', left: (n, v, w) => `Nog ${n} te gaan.` + (v ? ` Waard ${v}, nog nodig ${w}.` : ''), all: (v) => 'Blad compleet!' + (v ? ` Waard ${v}.` : ''), again: 'Leeg het blad' } : { hint: 'Tap an empty pocket.', left: (n, v, w) => `${n} to go.` + (v ? ` Worth ${v}, still needed ${w}.` : ''), all: (v) => 'Page complete!' + (v ? ` Worth ${v}.` : ''), again: 'Empty the page' };
      const line = h('p', { class: 'result', role: 'status' }, t.hint), page = h('div', { class: 'sleeves' }), again = h('button', { type: 'button', class: 'mute', onclick: () => { keep.binder.clear(); draw(); } }, t.again), eur = Array(9).fill(null);
      const N = ['Bulbasaur', 'Ivysaur', 'Venusaur ex', 'Charmander', 'Charmeleon', 'Charizard ex', 'Squirtle', 'Wartortle', 'Blastoise ex'];
      const add = (inside) => { if (eur.some((x) => x === 0)) return ''; const v = eur.filter((_, i) => keep.binder.has(i) === inside); return v.some((x) => x === null) ? '…' : money(v.reduce((a, b) => a + b, 0), l); };
      const slots = N.map((name, i) => {
        const img = CARD(`sv/sv03.5/00${i + 1}`), b = h('button', { type: 'button', class: 'sleeve', 'aria-label': `00${i + 1} ${name}` }, h('img', { class: 'ghost', src: img, alt: '', loading: 'lazy' }), h('b', {}, `00${i + 1}`), h('span', {}, h('img', { src: img, alt: '', loading: 'lazy' })));
        b.addEventListener('click', () => { keep.binder.has(i) ? keep.binder.delete(i) : keep.binder.add(i); draw(); }); return b;
      });
      function draw() {
        const n = 9 - keep.binder.size; slots.forEach((b, i) => b.setAttribute('aria-pressed', String(keep.binder.has(i))));
        line.textContent = !n ? t.all(add(true)) : n === 9 ? t.hint : t.left(n, add(true), add(false)); line.classList.toggle('won', !n); again.disabled = n === 9;
      }
      page.append(...slots); N.forEach((_, i) => priceOf(`sv03.5-00${i + 1}`).then((x) => { eur[i] = x; draw(); })); draw(); box.append(page, h('div', { class: 'under' }, line, again));
    },

    // Three real cards on the counter: choose what you ask, see what eBay leaves you
    stand(box, l) {
      const t = l === 'nl' ? { q: 'Wat vraag je?', of: (n) => `${n}% van de marktprijs`, sum: (a, b) => `Samen ${a}. Na de kosten van eBay hou je ongeveer ${b} over.`, off: 'De prijzen zijn even niet te bereiken.' } : { q: 'What do you ask?', of: (n) => `${n}% of the market price`, sum: (a, b) => `${a} together. After the fees of eBay you keep about ${b}.`, off: 'The prices cannot be reached right now.' };
      const C = [['sv03.5-168', 'Charmander'], ['sv03.5-170', 'Squirtle'], ['sv03.5-166', 'Bulbasaur']], eur = [null, null, null], line = h('p', { class: 'result', role: 'status' }, '…'), pct = h('output', {}), slide = h('input', { type: 'range', min: 50, max: 150, step: 5, value: keep.ask, 'aria-label': t.q });
      const tags = C.map(() => h('b', { class: 'ptag' }, '…')), fee = (n) => n * .1142 + (n > 10 ? .35 : .05);
      const draw = () => { const k = keep.ask / 100, v = eur.map((x) => x && Math.round(x * k * 20) / 20); pct.textContent = t.of(keep.ask); tags.forEach((e, i) => { e.textContent = v[i] ? money(v[i], l) : v[i] === null ? '…' : '–'; }); line.textContent = v.some((x) => x === null) ? '…' : v.some((x) => !x) ? t.off : t.sum(money(v.reduce((a, b) => a + b, 0), l), money(v.reduce((a, b) => a + b - fee(b), 0), l)); };
      slide.addEventListener('input', () => { keep.ask = +slide.value; draw(); });
      C.forEach(([id], i) => priceOf(id).then((x) => { eur[i] = x || 0; draw(); })); draw();
      box.append(h('div', { class: 'awn', 'aria-hidden': 'true' }), h('div', { class: 'stall' }, ...C.map(([id, name], i) => h('span', {}, h('img', { src: CARD(`sv/sv03.5/${id.slice(-3)}`), alt: name, loading: 'lazy', width: 245, height: 337 }), tags[i]))), h('label', { class: 'ask1' }, h('span', {}, t.q, ' ', pct), slide), line);
    },

    // A mixer: the bars dance as loud as you set them
    display(box, l) {
      const t = l === 'nl' ? { hint: 'Schuif aan de volumes.', apps: ['Totaal', 'Discord', 'Chrome', 'Roblox'], mute: 'Dempen', un: 'Geluid aan' } : { hint: 'Drag the volumes.', apps: ['Master', 'Discord', 'Chrome', 'Roblox'], mute: 'Mute', un: 'Unmute' };
      const vol = keep.vol, col = ['#f2f2f5', '#5b6cff', '#3a9d4f', '#d9d9de']; let muted = keep.muted;
      const bars = h('div', { class: 'eq', 'aria-hidden': 'true' }, ...Array.from({ length: 32 }, () => h('i', {})));
      const mixer = h('div', { class: 'mixer' }, ...t.apps.map((a, i) => {
        const o = h('output', {}, String(vol[i])), r = h('input', { type: 'range', min: 0, max: 100, value: vol[i], 'aria-label': a }), f = h('span', { class: 'fader', style: `--c:${col[i]};--v:${vol[i]}%` }, r);
        r.addEventListener('input', () => { vol[i] = +r.value; o.textContent = r.value; f.style.setProperty('--v', r.value + '%'); paint(); });
        return h('label', {}, f, h('span', {}, a), o);
      }));
      const m = h('button', { type: 'button', class: 'mute', onclick: () => { keep.muted = muted = !muted; m.textContent = muted ? t.un : t.mute; paint(); } }, muted ? t.un : t.mute);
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

    // The Bronze Coin Factory from the game: the same upgrades, prices and sums, only the clock runs faster
    coin(box, l) {
      const FAST = 12, t = l === 'nl' ? { coins: 'Bronze Coins', sec: 'per seconde', first: 'Eerste dropper (gratis)', hint: 'Start je Bronze Coin Factory.', done: 'In de game staan er nog vijf machines naast.', note: `Echte prijzen en opbrengst uit de game. Hier loopt de klok ${FAST} keer sneller.` } : { coins: 'Bronze Coins', sec: 'per second', first: 'First dropper (free)', hint: 'Start your Bronze Coin Factory.', done: 'In the game five more machines stand next to it.', note: `Real prices and output from the game. The clock runs ${FAST} times faster here.` };
      const U = [['Dropper Speed', 10, (n) => Math.floor(40 * 3 ** n + .5)], ['Coin Value', 12, (n) => Math.floor(60 * 3.2 ** n + .5)], ['Extra Droppers', 5, (n) => [300, 6000, 120000, 2500000, 50000000][n]]], own = keep.coin.own; let have = keep.coin.have, on = keep.coin.on, next = 0;
      const value = () => 2 * 1.35 ** own[1], wait = () => 2.5 / (1 + .2 * own[0]), perSec = () => (on ? (1 + own[2]) * value() / wait() : 0), few = (x) => (x < 10 ? x.toLocaleString(l === 'nl' ? 'nl-BE' : 'en', { maximumFractionDigits: 1 }) : num(x, l));
      const total = h('strong', {}), rate = h('span', {}), line = h('p', { class: 'result', role: 'status' }, t.hint), stage = h('div', { class: 'stage plant' }), go = h('button', { type: 'button', class: 'buy start', onclick: () => { keep.coin.on = on = true; go.remove(); line.textContent = ''; show(); } }, t.first);
      const buys = U.map(([, max, cost], i) => h('button', { type: 'button', class: 'buy', onclick: () => { const c = cost(own[i]); if (own[i] >= max || have < c || !on) return; keep.coin.have = have -= c; own[i]++; if (i === 2) { line.textContent = t.done; build(); } show(); } }));
      const build = () => { stage.replaceChildren(...Array.from({ length: 1 + own[2] }, () => h('i', { class: 'dropper' })), h('i', { class: 'belt' })); };
      function show() { total.textContent = num(have, l); rate.textContent = `+${few(perSec())} ${t.sec}`; buys.forEach((b, i) => { const max = own[i] >= U[i][1], c = max ? 0 : U[i][2](own[i]); if (b._n !== own[i]) { b._n = own[i]; b.replaceChildren(h('span', {}, `${U[i][0]}${own[i] ? ' ' + own[i] : ''}`), h('b', {}, max ? 'MAX' : num(c, l))); } b.setAttribute('aria-disabled', !on || max || have < c); }); }
      build(); show(); box.append(h('p', { class: 'bank' }, total, ' ' + t.coins, rate), stage, go, h('div', { class: 'buys' }, ...buys), line, h('p', { class: 'fine' }, t.note)); if (on) { go.remove(); line.textContent = own[2] ? t.done : ''; }
      let last = 0;
      return { frame() {
        const now = performance.now(), dt = Math.min(.25, (now - (last || now)) / 1000); last = now; if (!on) return; keep.coin.have = have += perSec() * dt * FAST; next -= dt; show();
        if (next <= 0 && !still.matches) { next = Math.max(.16, wait() / 5); stage.querySelectorAll('.dropper').forEach((d) => { if (d.children.length < 4) { const c = h('i', { class: 'coin' }); d.append(c); setTimeout(() => c.remove(), 900); } }); }
      } };
    },
  };
})();
