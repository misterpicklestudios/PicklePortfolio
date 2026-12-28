// Panels, buttons, saving and the clock.
(function () {
  'use strict';
  const C = EarthCore, KEY = 'earth.save', $ = (q) => document.querySelector(q), F = C.FOODS, url = EarthWorld.url;
  let g, tab = 'kitchen', bulk = 1, pick = 0, held = null, sig = {}, opts = { sound: true, music: true }, quiet = 0, floats = 0, sayT = 0, busy = F.map(() => 1), shownIn = 0, was = '';
  function h(tag, p, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(p || {})) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v); e.append(...kids.filter((x) => x != null && x !== false)); return e; }
  const put = (e, t) => { if (e.textContent !== t) e.textContent = t; }, attr = (e, k, v) => { v = String(v); if (e.getAttribute(k) !== v) e.setAttribute(k, v); };
  const pic = (k, c) => h('img', { src: url(k), alt: '', class: 'px ' + (c || ''), draggable: 'false' });
  const heart = () => h('span', { class: 'heart', 'aria-label': 'hearts' }, '♥');
  function num(n) { if (n < 1000) return n < 10 && n % 1 > .05 ? n.toFixed(1) : String(Math.floor(n)); const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'], e = Math.floor(Math.log10(n * 1.0000001) / 3); if (e >= u.length) return n.toExponential(2).replace('+', ''); const v = n / 1000 ** e, d = v < 10 ? 2 : v < 100 ? 1 : 0; return (Math.floor(v * 10 ** d + 1e-6) / 10 ** d).toFixed(d) + u[e]; }
  const time = (s) => s < 60 ? Math.ceil(s) + 's' : s < 3600 ? Math.floor(s / 60) + 'm' : Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm';

  // ---- save ----
  const save = () => { g.s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(g.s)); localStorage.setItem('earth.opts', JSON.stringify(opts)); } catch { /* blocked */ } };
  function load() { let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); Object.assign(opts, JSON.parse(localStorage.getItem('earth.opts')) || {}); } catch { /* new or broken */ } if (!s && g) s = g.s; g = C.make(s); const gone = s ? Math.max(0, (Date.now() - g.s.at) / 1000) : 0; const got = gone ? g.away(gone) : 0; g.drain(); for (const k in opts) EarthAudio.set(k, opts[k]); return gone > 120 && got > 0 ? [gone, got] : null; }

  // ---- what the Earth says ----
  const LINES = {
    start: 'Hello? Is someone up there? I could eat.', first: ['Warm. Crumbly. Thank you.', 'Oh. Oceans. I remember oceans.', 'I can smell something. I can smell!', 'There is something green on my knee.', 'Something with feet just walked over me.', 'Someone is singing. Do not stop.'],
    feast: 'Best day in four hundred years!', home: 'I am full. I am alive. Stay a while?', hungry: ['Is there more?', 'I used to have whales, you know.', 'You are good at this.', 'The moon says hello.', 'A little to the left.', 'My core is rumbling. That was me.', 'Do you smell rain?', 'Drag me. I like a good spin.', 'Is that a falling star? Catch it!'],
    moon: ['The moon says: finally.', 'The moon says: I saw everything.', 'The moon says: do I get a snack too?', 'The moon says: nice hair, Earth.'], ufo: ['Hey! That was my cow!', 'They always want a cow.', 'Bring her back by dinner.'], eye: ['Ow! That is my eye.', 'I need that one.', 'Please feed the mouth. The mouth.'], purr: ['Mmm. Right there.', 'You found my good continent.', 'That tickles in Belgium.'], whee: ['Wheeeee!', 'Two days in one second!', 'Everybody hold on to something!'], dizzy: ['Which way is north?', 'I am going to be seasick. On land.'],
    season: { Spring: 'Something is blossoming. Achoo.', Summer: 'Warm. The good kind this time.', Autumn: 'I love it when I turn orange.', Winter: 'Snow! Real snow!' },
  };
  function speak(t, s = 4.5) { put($('#speech'), t); $('#speech').classList.add('on'); sayT = s; }
  function toast(img, a, b, cls) { const e = h('div', { class: 'toast ' + (cls || '') }, img && pic(img), h('div', {}, h('b', {}, a), b && h('span', {}, b))); $('#toasts').append(e); while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove(); setTimeout(() => e.remove(), 5200); }
  function float(t, x, y, cls) { if (floats > 14) return; floats++; const e = h('span', { class: 'float ' + (cls || ''), style: `left:${x}px;top:${y}px` }, t); document.body.append(e); setTimeout(() => { e.remove(); floats--; }, 900); }
  function card(title, body, btn, extra) { const d = h('dialog', { 'aria-label': title }, h('h2', {}, title), ...body, h('div', { class: 'acts' }, extra, h('button', { class: 'go', type: 'button', onclick: () => d.close() }, btn))); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); return d; }

  // ---- layout ----
  let world, U = {};
  function layout() {
    const W = innerWidth, H = innerHeight, small = W < 900; document.body.classList.toggle('small', small); const top = $('#top').offsetHeight, l = small ? 0 : $('#left').offsetWidth + 8, r = small ? 0 : $('#right').offsetWidth + 8, tray = $('#tray').offsetHeight + 12, box = small ? { x: 0, y: top + 10, w: W, h: H * .46 - top - tray } : { x: l, y: top + 24, w: W - l - r, h: H - top - tray - 30 };
    world.size(W, small ? Math.ceil(H * .46) : H, box); const f = $('#feed').style; f.left = box.x + 'px'; f.top = top + 'px'; f.width = box.w + 'px'; f.height = (small ? H * .46 - top : H - top) + 'px'; const m = world.mouth(); $('#speech').style.left = m.x + 'px'; $('#speech').style.top = Math.max(top + 6, m.top - (small ? 34 : 62)) + 'px'; $('#tray').style.left = (box.x + box.w / 2) + 'px'; $('#tray').style.top = small ? H * .46 - tray + 6 + 'px' : '';
  }

  // ---- fixed parts ----
  function build() {
    U = {}; sig = {};
    U.h = h('strong', {}); U.rate = h('span', {}); U.hab = h('i', {}); U.habT = h('span', {});
    $('#top').replaceChildren(h('div', { class: 'purse' }, heart(), h('div', {}, U.h, U.rate)), h('div', { class: 'habit' }, U.habT, h('div', { class: 'bar' }, U.hab)), h('div', { class: 'right' }, U.year = h('span', { class: 'year' }), h('button', { type: 'button', class: 'plain', onclick: settings }, 'Menu')));
    U.vit = F.map((f, i) => { const bar = h('i', {}), t = h('span', {}); return { row: h('li', {}, pic(f.id), h('b', {}, f.vital), t, h('div', { class: 'bar v' + i }, bar)), bar, t }; });
    U.orders = h('div', { class: 'orders' }); U.ordT = h('h2', {});
    $('#left').replaceChildren(h('h2', {}, 'Vital signs'), h('ul', { class: 'vitals' }, ...U.vit.map((v) => v.row)), U.ordT, U.orders);
    U.tabs = [['kitchen', 'Kitchens'], ['book', 'Cookbook'], ['back', 'Residents'], ['boon', 'Boons']].map(([id, t]) => h('button', { type: 'button', 'data-id': id, onclick: () => { tab = id; sig = {}; paint(); } }, t));
    U.page = h('div', { class: 'page' }); $('#right').replaceChildren(h('div', { class: 'tabs' }, ...U.tabs), U.page);
    U.joy = h('i', {}); U.joyT = h('span', {}); U.foods = F.map((f, i) => h('button', { type: 'button', class: 'food', title: f.name, 'aria-label': f.name, onclick: () => { pick = i; paint(); } }, pic(f.id), h('kbd', {}, String(i + 1))));
    $('#tray').replaceChildren(h('div', { class: 'joy' }, U.joyT, h('div', { class: 'bar' }, U.joy)), h('div', { class: 'foods' }, ...U.foods)); layout();
  }
  function kitchen() {
    const open = F.map((_, i) => i).filter(g.open), nextUp = F.findIndex((_, i) => !g.open(i)), k = open.join() + g.s.book.filter((b) => b.startsWith('foreman')).join() + nextUp;
    if (sig.page !== 'k' + k) {
      sig.page = 'k' + k; U.m = open.map((i) => {
        const f = F[i], o = { i }; const eats = Object.keys(f.eats);
        o.own = h('span', { class: 'own' }); o.out = h('span', {}); o.busy = h('span', { class: 'busy' }); o.step = h('i', {}); o.stepT = h('small', {}); o.buy = h('button', { type: 'button', class: 'buy', onclick: () => { const q = amount(i); if (g.buy(i, q)) { EarthAudio.play('buy'); world.bump(i); again(o.buy, 'hit'); hear(); paint(); } } }, o.buyT = h('span', {}), o.cost = h('b', {}));
        const used = F.some((x, j) => j > i && f.id in x.eats && g.open(j)); if (used) { o.valveT = h('span', {}); o.valve = h('input', { type: 'range', min: 0, max: 100, step: 5, value: g.s.valve[i] * 100, 'aria-label': `${f.name}: share that goes straight to the Earth`, oninput: () => { g.s.valve[i] = o.valve.value / 100; paint(); } }); }
        if (g.has('foreman' + i)) o.auto = h('button', { type: 'button', class: 'auto', onclick: () => { g.s.auto[i] = !g.s.auto[i]; paint(); } });
        o.el = h('article', { class: 'machine' }, h('div', { class: 'who' }, pic('m_' + f.id), h('div', {}, h('h3', {}, f.machine, ' ', o.own), h('p', {}, o.out, eats.length ? h('span', { class: 'eats' }, ' from ', ...eats.flatMap((e) => [h('em', {}, String(f.eats[e])), pic(e, 'tiny')])) : null), o.busy)), o.buy, h('div', { class: 'step' }, h('div', { class: 'bar' }, o.step), o.stepT), (used || o.auto) && h('div', { class: 'flow' }, used && h('label', {}, o.valveT, o.valve), o.auto)); return o;
      });
      U.bulk = [1, 10, 0].map((q) => h('button', { type: 'button', onclick: () => { bulk = q; paint(); }, 'data-q': q }, q ? '×' + q : 'Max')); U.page.replaceChildren(h('div', { class: 'bulk' }, h('span', {}, 'Buy'), ...U.bulk), ...U.m.map((o) => o.el), nextUp > 0 ? h('p', { class: 'later' }, `Something new opens at ${num(F[nextUp].base * .4)} hearts earned.`) : '');
    }
    U.bulk.forEach((b) => attr(b, 'aria-pressed', +b.dataset.q === bulk));
    for (const o of U.m) {
      const i = o.i, q = amount(i), p = g.price(i, q); put(o.own, String(g.s.own[i])); put(o.out, `${num(g.perSec(i))} ${F[i].name.toLowerCase()} per second`); put(o.buyT, `Buy ${q}`); put(o.cost, '♥ ' + num(p)); attr(o.buy, 'aria-disabled', g.s.hearts < p);
      const st = g.nextStep(g.s.own[i]), from = st > 100 ? st - 50 : [0, 10, 25, 50, 75][[10, 25, 50, 75, 100].indexOf(st)]; o.step.style.transform = `scaleX(${(g.s.own[i] - from) / (st - from)})`; put(o.stepT, `×2 at ${st}`);
      const low = g.s.own[i] > 0 && busy[i] < .97; put(o.busy, low ? `Waiting for ingredients: running at ${Math.round(busy[i] * 100)}%` : ''); if (o.valve) { put(o.valveT, `${Math.round(g.s.valve[i] * 100)}% to the Earth, rest to the kitchens (${num(g.s.stock[i])} stored)`); if (document.activeElement !== o.valve) o.valve.value = g.s.valve[i] * 100; } if (o.auto) { put(o.auto, g.s.auto[i] ? 'Foreman on' : 'Foreman off'); attr(o.auto, 'aria-pressed', g.s.auto[i]); }
    }
  }
  const amount = (i) => bulk || Math.max(1, g.most(i));
  function book() {
    const list = C.BOOK.filter((u) => !g.has(u.id) && g.visible(u)), k = 'b' + list.map((u) => u.id).join() + g.s.book.length;
    if (sig.page !== k) { sig.page = k; U.b = list.map((u) => [u, h('button', { type: 'button', class: 'recipe', onclick: () => { if (g.learn(u.id)) { EarthAudio.play('learn'); hear(); paint(); } } }, h('b', {}, u.name), h('span', { class: 'cost' }, '♥ ' + num(u.price)), h('span', { class: 'what' }, u.what))]); U.page.replaceChildren(h('p', { class: 'later' }, list.length ? 'Learn a recipe once. It stays.' : 'Nothing new to learn yet. More kitchens bring more recipes.'), ...U.b.map((x) => x[1]), g.s.book.length ? h('h3', { class: 'known' }, `Known (${g.s.book.length}/${C.BOOK.length})`) : '', h('ul', { class: 'chips' }, ...C.BOOK.filter((u) => g.has(u.id)).map((u) => h('li', { title: u.what }, u.name)))); }
    U.b.forEach(([u, b]) => attr(b, 'aria-disabled', g.s.hearts < u.price));
  }
  function residents() {
    const k = 'r' + g.s.back.length; if (sig.page === k) return; sig.page = k; U.page.replaceChildren(h('p', { class: 'later' }, `${g.s.back.length} of ${C.RESIDENTS.length} came home. Each one: everything +4%.`), h('div', { class: 'album' }, ...C.RESIDENTS.map((r) => { const got = g.s.back.includes(r.id); return h('article', { class: got ? 'got' : '' }, pic(r.id), h('div', {}, h('b', {}, got ? r.name : '???'), h('span', {}, got ? r.note : `Needs ${F[r.v].vital} at ${Math.round(r.at * 100)}%`))); })));
  }
  function boons() {
    const k = 'o' + JSON.stringify(g.s.boon) + g.paradise(); if (sig.page === k) return; sig.page = k; const got = C.BOONS.filter((b) => g.s.boon[b.id]); U.page.replaceChildren(h('p', { class: 'later' }, got.length ? `${g.s.wishes} orders finished. Boons stack forever.` : 'Finish an order on the left to choose your first boon.'), ...got.map((b) => h('div', { class: 'boon' }, h('b', {}, b.name), h('span', { class: 'cost' }, '×' + g.s.boon[b.id]), h('span', { class: 'what' }, b.what))), g.paradise() ? h('div', { class: 'boon gold' }, h('b', {}, 'Overgrowth'), h('span', { class: 'cost' }, '×' + g.paradise()), h('span', { class: 'what' }, 'Everything +5%, for growing past healthy')) : '');
  }
  const again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }, some = (a) => a[Math.floor(Math.random() * a.length)];
  const wants = (o) => o.k === 'feed' ? `Feed ${num(o.n)} ${F[o.i].name.toLowerCase()}` : o.k === 'own' ? `Own ${o.n} ${C.many(o.i)}` : o.k === 'crave' ? `Serve ${o.n} cravings` : o.k === 'burp' ? `Catch ${o.n} golden ${o.n === 1 ? 'burp' : 'burps'}` : `Hold ${o.n} ${o.n === 1 ? 'feast' : 'feasts'}`;
  function orders() {
    const k = g.s.offer ? 'offer' + g.s.offer.join() : g.s.orders.map((o) => o.k + o.i + o.n).join(); if (sig.ord !== k) {
      sig.ord = k; if (g.s.offer) { put(U.ordT, 'Pick one boon'); U.o = []; U.orders.replaceChildren(...g.s.offer.map((id) => h('button', { type: 'button', class: 'ticket pickme', onclick: () => { if (g.take(id)) { EarthAudio.play('learn'); hear(); paint(); } } }, h('b', {}, C.BN[id].name), h('span', {}, C.BN[id].what)))); }
      else { put(U.ordT, 'Orders'); U.o = g.s.orders.map((o, x) => { const bar = h('i', {}), t = h('span', {}); return [o, bar, t, h('button', { type: 'button', class: 'ticket', onclick: () => { if (g.deliver(x)) { hear(); paint(); } } }, h('b', {}, wants(o)), t, h('div', { class: 'bar' }, bar))]; }); U.orders.replaceChildren(...U.o.map((o) => o[3]), g.s.orders.length ? '' : h('p', { class: 'later' }, 'Orders arrive once the Earth has had a bite.')); }
    } for (const [o, bar, t, b] of U.o || []) { const d = g.ready(o); bar.style.transform = `scaleX(${Math.min(1, Math.max(0, g.have(o) / o.n))})`; put(t, d ? 'Done! Collect your boon' : `${num(Math.max(0, g.have(o)))} / ${num(o.n)}`); attr(b, 'aria-disabled', !d); b.classList.toggle('done', d); }
  }
  function paint() {
    const s = g.s, inc = g.income(); shownIn += (inc - shownIn) * .25; put(U.h, num(s.hearts)); put(U.rate, `${num(shownIn)} per second${s.rush > 0 ? ` · fizz ×2 ${time(s.rush)}` : ''}`); const hab = g.habit(); U.hab.style.transform = `scaleX(${hab})`; put(U.habT, s.home ? `Habitable. Overgrowth ${g.paradise()}` : `Habitable: ${(Math.floor(hab * 1000) / 10).toFixed(1)}%`);
    U.vit.forEach((v, i) => { const on = g.open(i); v.row.classList.toggle('off', !on); const q = g.vital(i); v.bar.style.transform = `scaleX(${q})`; put(v.t, !on ? '' : g.over(i) ? `+${g.over(i)}` : Math.floor(q * 100) + '%'); });
    const wood = g.vital(3) > .2, t = wood ? `${world.season}, year ${Math.floor(s.time / EarthWorld.YEAR) + 1}` : ''; put(U.year, t); if (wood && world.season !== was) { if (was && sayT <= 0) speak(LINES.season[world.season]); was = world.season; }
    U.joy.style.transform = `scaleX(${s.feast > 0 ? s.feast / (g.has('party') ? 40 : 20) : s.joy / 100})`; put(U.joyT, s.feast > 0 ? `Feast! Everything ×${num(g.boost())}` : s.crave !== null ? `Craving: ${F[s.crave].name}!` : 'Joy'); $('#tray').classList.toggle('feast', s.feast > 0);
    if (pick && !s.own[pick]) pick = 0; U.foods.forEach((b, i) => { b.hidden = i > 0 && !s.own[i]; attr(b, 'aria-pressed', i === pick); b.classList.toggle('want', s.crave === i); }); U.tabs.forEach((b) => attr(b, 'aria-pressed', b.dataset.id === tab)); U.tabs[1].classList.toggle('new', C.BOOK.some((u) => !g.has(u.id) && g.visible(u) && s.hearts >= u.price));
    ({ kitchen, book, back: residents, boon: boons })[tab](); orders();
  }

  // ---- events ----
  function hear() {
    for (const e of g.drain()) {
      const m = world.mouth();
      if (e.t === 'toss') { if (e.auto) world.send(e.i, null, true); if (e.hit) { EarthAudio.play('crave'); float(`♥ ${num(e.h)}`, m.x, m.y - m.r * .5, 'big'); } }
      if (e.t === 'first') { toast('m_' + F[e.i].id, `${F[e.i].machine} in orbit`, `Feeds ${F[e.i].vital.toLowerCase()}.`); speak(LINES.first[e.i], 6); setTimeout(layout, 60); } if (e.t === 'double') { world.glow(['#8a5a34', '#4aa3df', '#6fbf4b', '#d9a066', '#e8432e', '#8d6bd1'][e.i]); EarthAudio.play('double'); toast('m_' + F[e.i].id, `${C.many(e.i)} doubled`, `You own ${e.k}.`); }
      if (e.t === 'learn' || e.t === 'boon') world.glow('#fff6e0'); if (e.t === 'feast') { world.glow('#ffd34d'); world.cheer(2.5); EarthAudio.play('feast'); speak(LINES.feast); } if (e.t === 'burp') { EarthAudio.play('burp'); float(`♥ ${num(e.h)}`, m.x, m.y - m.r, 'big'); }
      if (e.t === 'back') { world.glow('#f2718a'); world.cheer(1.2); const r = C.RESIDENTS.find((x) => x.id === e.id); EarthAudio.play('back'); toast(r.id, `${r.name} came home`, r.note, 'gold'); }
      if (e.t === 'home') { world.cheer(14); save(); speak(LINES.home, 12); EarthAudio.play('back'); card('The Earth is habitable again', [h('div', { class: 'row' }, ...['worm', 'whale', 'bee', 'fox', 'child'].map((k) => pic(k, 'huge'))), h('p', {}, `It took you ${time(g.s.time)}. The air is sweet, the seas are full and someone just hung out the laundry.`), h('p', {}, 'The Earth still has an appetite. From here it keeps overgrowing, orders keep coming and nothing ever resets.')], 'Keep feeding'); }
    }
  }
  function poke(q, a, b) {
    if (q.k === 'star') { const n = g.star(); EarthAudio.play('star'); float(`♥ ${num(n)}`, a, b - 10, 'big'); hear(); paint(); return; }
    if (q.k === 'friend') { const r = C.RESIDENTS.find((x) => x.id === q.id); EarthAudio.play('friend'); float(r.name, q.x, q.y - 14); return; }
    EarthAudio.play(q.k); speak(some(LINES[q.k]), 3);
  }
  function toss(cx2, cy2) { EarthAudio.wake(); if (world.hitBurp(cx2, cy2)) { g.burp(); hear(); paint(); return true; } const hit = !held && world.touch(cx2, cy2); if (hit) { poke(hit, cx2, cy2); return true; } const crave = g.s.crave, i = crave !== null && (g.has('waiter') || pick === crave) ? crave : pick, got = g.toss(i); if (got) { world.send(i, world.at(cx2, cy2), crave === i); setTimeout(() => EarthAudio.play('bite'), 380); if (crave !== i) float('+' + num(got), cx2, cy2 - 14); hear(); paint(); } return false; }
  function settings() {
    const flip = (k, t) => { const b = h('button', { type: 'button', class: 'plain', 'aria-pressed': opts[k], onclick: () => { opts[k] = !opts[k]; EarthAudio.wake(); EarthAudio.set(k, opts[k]); attr(b, 'aria-pressed', opts[k]); b.textContent = t + (opts[k] ? ': on' : ': off'); save(); } }, t + (opts[k] ? ': on' : ': off')); return b; };
    const tell = (s) => { const c = C.make(s); return `${(c.habit() * 100).toFixed(1).replace('.0', '')}% habitable, ${num(s.total || 0)} hearts earned, ${time(s.time || 0)} played`; };
    const read = (t) => { try { const s = JSON.parse(atob(t.replace(/\s/g, ''))), good = (a) => Array.isArray(a) && a.length === F.length && a.every((x) => Number.isFinite(x) && x >= 0); if (s.v !== 1 || !good(s.own) || !good(s.fed) || !good(s.stock) || !Number.isFinite(s.hearts) || !Number.isFinite(s.total) || !Array.isArray(s.book)) return null; C.make(s).tick(.1); return s; } catch { return null; } };
    const older = () => { try { return JSON.parse(localStorage.getItem(KEY + '.old')); } catch { return null; } };
    const swap = (s, line) => { save(); try { localStorage.setItem(KEY + '.old', JSON.stringify(g.s)); } catch { /* blocked */ } g = C.make(s && { ...s, at: Date.now() }); save(); sig = {}; pick = 0; d.close(); build(); paint(); speak(line, 7); };
    let sure = 0, found = null; const msg = h('p', { role: 'status' }), old = older();
    const box = h('textarea', { rows: 3, 'aria-label': 'Paste a save code here', placeholder: 'Paste a save code here', spellcheck: 'false', oninput: () => { found = box.value.trim() ? read(box.value) : null; use.hidden = !found; put(msg, !box.value.trim() ? '' : found ? 'Found: ' + tell(found) + '.' : 'That is not a complete save code from this game.'); } });
    const use = h('button', { type: 'button', class: 'go', hidden: '', onclick: () => swap(found, 'New stomach, same me.') }, 'Load this save');
    const copy = h('button', { type: 'button', class: 'plain', onclick: async () => { save(); const code = btoa(JSON.stringify(g.s)); try { await navigator.clipboard.writeText(code); put(msg, 'Copied. Paste it here on another device, or keep it somewhere safe.'); } catch { box.value = code; box.focus(); box.select(); put(msg, 'Copy the code in the box and keep it somewhere safe.'); } } }, 'Copy save code');
    const d = card('Menu', [h('div', { class: 'row' }, flip('sound', 'Sound'), flip('music', 'Music'), h('button', { type: 'button', class: 'plain', onclick: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.() }, 'Full screen')),
      h('p', {}, `Fed for ${time(g.s.time)}. ${num(g.s.total)} hearts earned, ${num(g.s.count.toss)} tosses. The game saves by itself in this browser.`),
      h('h3', {}, 'Take your Earth with you'), h('div', { class: 'row' }, copy), box, msg, h('div', { class: 'row' }, use, old && h('button', { type: 'button', class: 'plain', onclick: () => swap(old, 'Oh, this one again. I missed it.') }, 'Back to your previous Earth: ' + tell(old).split(',')[0]), h('button', { type: 'button', class: 'plain', onclick: (e) => { if (!sure++) { e.target.textContent = 'Really start over?'; return; } swap(undefined, LINES.start); } }, 'Start over')),
      h('p', { class: 'fine' }, 'Early version 0.2 by Mister Pickle Studios. Coastlines: Natural Earth.')], 'Back');
  }

  // ---- start ----
  const got = load(); world = EarthWorld.make($('#space')); build(); world.jump(F.map((_, i) => g.vital(i))); paint(); hear();
  const feed = $('#feed'); let mouse = [0, 0];
  addEventListener('pointermove', (e) => { mouse = [e.clientX, e.clientY]; world.look(...mouse); if (drag) turn(e); else if (e.target === feed && !e.buttons && world.onGlobe(...mouse)) stroke(e); }, { passive: true });
  // Drag to spin the planet, stroke it to make it purr
  let drag = null, petted = [0, 0, 0], quiet2 = 0;
  function turn(e) { const d = e.clientX - drag.x; if (!drag.on) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 9) return; drag.on = true; stop(); feed.classList.add('spin'); } world.turnBy(d); const n = performance.now(), dt = Math.max(1, n - drag.t); drag.v = drag.v * .6 + d / dt * 1000 * .4; drag.x = e.clientX; drag.t = n; }
  function release() { if (!drag) return; if (drag.on && performance.now() - drag.t < 90) { world.throwIt(drag.v); if (Math.abs(drag.v) > 900 && quiet2 < performance.now()) { quiet2 = performance.now() + 6000; EarthAudio.play('whee'); speak(some(LINES.whee), 2.5); setTimeout(() => { if (world.dizzy > .4) speak(some(LINES.dizzy), 3); }, 2700); } } drag = null; feed.classList.remove('spin'); }
  function stroke(e) { const d = Math.sign(e.movementX), n = performance.now(); if (!d || Math.abs(e.movementX) < 2) return; if (d !== petted[0]) { petted[1] = n - petted[2] < 700 ? petted[1] + 1 : 0; petted[2] = n; petted[0] = d; } if (petted[1] >= 4) { world.pet(); if (quiet2 < n) { quiet2 = n + 9000; EarthAudio.play('purr'); speak(some(LINES.purr), 3); } } } addEventListener('resize', layout); document.fonts?.ready.then(layout);
  const stop = () => { clearInterval(held); held = null; };
  feed.addEventListener('pointerdown', (e) => { if (e.button) return; mouse = [e.clientX, e.clientY]; if (world.onGlobe(...mouse)) { drag = { x: mouse[0], sx: mouse[0], sy: mouse[1], t: performance.now(), v: 0, on: false }; try { feed.setPointerCapture(e.pointerId); } catch { /* gone */ } } if (toss(...mouse)) return; stop(); if (g.has('hold')) held = setInterval(() => toss(...mouse), 170); });
  for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => { stop(); release(); });
  feed.addEventListener('click', (e) => { if (e.detail === 0) { const m = world.mouth(); toss(m.x, m.y + m.r); } }); // keyboard
  addEventListener('keydown', (e) => { if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; const i = '123456'.indexOf(e.key); if (e.key.length === 1 && i >= 0 && (i === 0 || g.s.own[i])) { pick = i; paint(); } });
  let before = performance.now(), saveT = 0, idle = 25;
  function beat() { const now = performance.now(), dt = Math.min(60, (now - before) / 1000); before = now; g.tick(dt); F.forEach((_, i) => { busy[i] += (g.busy(i) - busy[i]) * Math.min(1, dt * .8); }); hear(); paint(); EarthAudio.mood(g.habit()); EarthAudio.beat(); if ((sayT -= dt) <= 0) $('#speech').classList.remove('on'); if ((idle -= dt) <= 0) { idle = 45 + Math.random() * 60; if (sayT <= 0 && !g.s.feast) speak(LINES.hungry[Math.floor(Math.random() * LINES.hungry.length)]); } if ((saveT += dt) > 10) { saveT = 0; save(); } }
  let clock = setInterval(beat, 100);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); if (clock) { clearInterval(clock); clock = null; save(); } } else if (!clock) { const back = load(); before = performance.now(); sig = {}; paint(); clock = setInterval(beat, 100); if (back) welcome(back); } }); addEventListener('pagehide', save);
  const welcome = ([t, n]) => { if (!document.querySelector('dialog[open]')) card('Welcome back', [h('p', {}, `You were away for ${time(t)}. The kitchens kept cooking.`), h('p', { class: 'sum' }, '♥ ' + num(n))], 'Feed on'); };
  let frame = 0; (function loop(now) { if (now - frame > 30) { frame = now; if (!document.hidden) world.draw(now, { vital: F.map((_, i) => g.vital(i)), own: g.s.own, busy, back: g.s.back, feast: g.s.feast > 0, burp: g.s.burp, time: g.s.time, live: true }); } requestAnimationFrame(loop); })(0);
  if (got) welcome(got); else if (!g.s.count.toss) speak(LINES.start, 9);
  globalThis.EARTH = { get core() { return g; }, world, paint, speak };
})();
