// Earth Is Hungry: the rules, without drawing. Nothing resets; every system keeps growing on the ones before it.
globalThis.EarthCore = (function () {
  'use strict';
  // value: hearts per portion. base/grow: machine price. rate: portions per machine per second. eats: what one portion needs. full: portions that restore this vital.
  const FOODS = [
    { id: 'compost', name: 'Compost', vital: 'Soil', machine: 'Compost Heap', value: 1, base: 15, grow: 1.13, rate: .5, eats: {}, full: 3e12 },
    { id: 'water', name: 'Meltwater', vital: 'Oceans', machine: 'Comet Catcher', value: 4, base: 500, grow: 1.14, rate: .4, eats: {}, full: 1e12 },
    { id: 'algae', name: 'Algae', vital: 'Air', machine: 'Algae Vat', value: 60, base: 3e4, grow: 1.15, rate: .3, eats: { compost: 4, water: 2 }, full: 1.2e11 },
    { id: 'seeds', name: 'Seed Bread', vital: 'Forests', machine: 'Seed Bakery', value: 1200, base: 4e6, grow: 1.16, rate: .22, eats: { algae: 3, water: 8 }, full: 1.5e10 },
    { id: 'critters', name: 'Critter Stew', vital: 'Wildlife', machine: 'Ark Kitchen', value: 3e4, base: 1e9, grow: 1.17, rate: .16, eats: { seeds: 3, algae: 6 }, full: 2e9 },
    { id: 'songs', name: 'Songs', vital: 'People', machine: 'Village', value: 9e5, base: 5e11, grow: 1.18, rate: .1, eats: { critters: 3, seeds: 8 }, full: 2.5e8 },
  ];
  const IX = Object.fromEntries(FOODS.map((f, i) => [f.id, i]));
  // [id, name, what it does, price, needs(state)]
  const n = (s, i) => s.own[i];
  const BOOK = [
    ['spoon', 'Bigger spoon', 'Each toss feeds ×3', 60], ['hold', 'Steady hand', 'Hold the button to keep tossing', 200],
    ['foreman0', 'Heap foreman', 'Buys Compost Heaps for you', 4000, (s) => n(s, 0) >= 15], ['rot', 'Slow rot', 'Compost Heaps ×2', 8000, (s) => n(s, 0) >= 20],
    ['nose', 'Nose for cravings', 'Cravings are worth ×2 more', 20000, (s) => s.count.crave >= 5], ['foreman1', 'Comet foreman', 'Buys Comet Catchers for you', 150000, (s) => n(s, 1) >= 15],
    ['ladle', 'Orbital ladle', 'Each toss also feeds 2 seconds of all production', 400000, (s) => n(s, 2) >= 3], ['net', 'Wider nets', 'Comet Catchers ×2', 600000, (s) => n(s, 1) >= 25],
    ['burp', 'Burp jar', 'Catches golden burps for you', 1.5e6, (s) => s.count.burp >= 3], ['sun', 'Mirror lamps', 'Algae Vats ×2', 6e6, (s) => n(s, 2) >= 20],
    ['foreman2', 'Vat foreman', 'Buys Algae Vats for you', 1.2e7, (s) => n(s, 2) >= 20], ['thrift', 'Nothing wasted', 'Kitchens need 25% fewer ingredients', 4e7, (s) => n(s, 3) >= 5],
    ['waiter', 'Robot waiter', 'Serves every craving on its own', 1e8, (s) => s.count.crave >= 30], ['yeast', 'Wild yeast', 'Seed Bakeries ×2', 9e8, (s) => n(s, 3) >= 20],
    ['foreman3', 'Bakery foreman', 'Buys Seed Bakeries for you', 2e9, (s) => n(s, 3) >= 20], ['worms', 'Happy worms', 'Compost Heaps +1% per Seed Bakery', 6e9, (s) => n(s, 3) >= 30],
    ['party', 'Party planner', 'Feasts last twice as long', 2e10, (s) => s.count.feast >= 8], ['clerk', 'Order clerk', 'Finishes orders and picks boons for you', 8e10, (s) => s.wishes >= 10],
    ['herd', 'Migration maps', 'Ark Kitchens ×2', 3e11, (s) => n(s, 4) >= 20], ['foreman4', 'Ark foreman', 'Buys Ark Kitchens for you', 8e11, (s) => n(s, 4) >= 20],
    ['tide', 'Good tides', 'Comet Catchers +1% per Ark Kitchen', 3e12, (s) => n(s, 4) >= 30], ['sleep', 'Night shift', 'Kitchens earn 100% while you are away, instead of 50%', 1e13, (s) => n(s, 4) >= 40],
    ['choir', 'Village choirs', 'Villages ×2', 1.5e14, (s) => n(s, 5) >= 20], ['foreman5', 'Village foreman', 'Buys Villages for you', 4e14, (s) => n(s, 5) >= 20],
    ['compass', 'Shared recipes', 'Everything +1% per village', 2e15, (s) => n(s, 5) >= 30], ['feastbell', 'Dinner bell', 'Feasts ×2 stronger', 1.5e16, (s) => n(s, 5) >= 45],
  ].map(([id, name, what, price, needs]) => ({ id, name, what, price, needs: needs || (() => true) }));
  // Who comes back, and when: [id, name, vital index, share of that vital, note]
  const RESIDENTS = [
    ['worm', 'Earthworm', 0, .3, 'First back. Never left, it claims.'], ['beetle', 'Beetle', 0, .55, 'Carries everything. Owns nothing.'], ['mole', 'Mole', 0, .85, 'Has no idea there was an apocalypse.'],
    ['jelly', 'Jellyfish', 1, .35, 'Zero thoughts. Great mood.'], ['fish', 'Herring', 1, .6, 'There were two. Now there are nine million.'], ['whale', 'Blue whale', 1, .92, 'Sang one note. The sea remembered it.'],
    ['moss', 'Moss', 2, .45, 'Patient. Winning.'], ['bird', 'Swallow', 2, .75, 'Late for spring by four hundred years.'],
    ['bee', 'Bee', 3, .4, 'Everyone stood up and clapped.'], ['deer', 'Deer', 3, .62, 'Ate the first new tree. We do not talk about it.'], ['owl', 'Owl', 3, .88, 'Asks who. Nobody knows.'],
    ['fox', 'Fox', 4, .45, 'Already stole a spoon.'], ['bear', 'Bear', 4, .7, 'Slept through the whole thing.'], ['turtle', 'Sea turtle', 4, .92, 'Left before the end. Just arrived.'],
    ['cat', 'Cat', 5, .5, 'Acts as if it did all this.'], ['child', 'A child', 5, .9, 'Asked what the old sky looked like.'],
  ].map(([id, name, v, at, note]) => ({ id, name, v, at, note }));
  const many = (i) => FOODS[i].machine.replace(/y$/, 'ie') + 's';
  const BOONS = [
    ...FOODS.map((f, i) => ({ id: 'food' + i, name: f.name + ' day', what: `${many(i)} +25%`, ok: (s) => s.own[i] > 0 })),
    { id: 'all', name: 'Second helping', what: 'Everything +8%', ok: () => true }, { id: 'hand', name: 'Strong arm', what: 'Tosses +40%', ok: () => true },
    { id: 'crave', name: 'Good listener', what: 'Cravings +30%', ok: () => true }, { id: 'joy', name: 'Easily pleased', what: 'The joy bar fills 10% faster', ok: (s) => (s.boon.joy || 0) < 15 },
    { id: 'burp', name: 'Fizzy water', what: 'Golden burps come 8% sooner', ok: (s) => (s.boon.burp || 0) < 12 && s.count.burp > 0 }, { id: 'feast', name: 'Long table', what: 'Feasts +15% stronger', ok: (s) => s.count.feast > 0 },
  ];
  const BN = Object.fromEntries(BOONS.map((b) => [b.id, b]));
  const STEPS = [10, 25, 50, 75, 100]; // machines that double a kitchen; after that every 50
  const doubles = (k) => STEPS.filter((x) => k >= x).length + Math.max(0, Math.floor((k - 100) / 50));
  const nextStep = (k) => STEPS.find((x) => x > k) || 100 + 50 * (Math.floor((k - 100) / 50) + 1);
  const r = (a) => a[Math.floor(Math.random() * a.length)];

  function fresh() {
    return { v: 1, hearts: 0, total: 0, own: FOODS.map(() => 0), stock: FOODS.map(() => 0), fed: FOODS.map(() => 0), valve: FOODS.map(() => .5), auto: FOODS.map(() => true), book: [], boon: {}, back: [], orders: [], wishes: 0, offer: null, crave: null, craveT: 6, joy: 0, feast: 0, burpT: 70, burp: 0, rush: 0,
      count: { toss: 0, crave: 0, feast: 0, burp: 0, star: 0 }, hand: 0, time: 0, at: Date.now(), home: false, seen: [] };
  }
  function make(saved) {
    const s = fresh(); if (saved && saved.v === 1) for (const k in s) if (saved[k] !== undefined && saved[k] !== null) s[k] = !Array.isArray(s[k]) && s[k] && typeof s[k] === 'object' ? { ...s[k], ...saved[k] } : saved[k];
    let ev = []; const say = (t, d) => { if (ev.length < 80) ev.push({ t, ...d }); };
    const has = (id) => s.book.includes(id), b = (id) => s.boon[id] || 0;
    const vital = (i) => Math.min(1, (Math.log10(1 + s.fed[i]) / Math.log10(1 + FOODS[i].full)) ** 1.6);
    const over = (i) => Math.max(0, Math.floor(Math.log10(Math.max(1, s.fed[i] / FOODS[i].full)) * 2)); // growth beyond healthy, without an end
    const habit = () => FOODS.reduce((a, _, i) => a + vital(i), 0) / FOODS.length;
    const paradise = () => FOODS.reduce((a, _, i) => a + over(i), 0);
    const all = () => (1 + .08 * b('all')) * (1 + .04 * s.back.length) * (1 + .05 * paradise()) * (has('compass') ? 1 + .01 * s.own[5] : 1);
    const boost = () => (s.feast > 0 ? (3 + .45 * b('feast')) * (has('feastbell') ? 2 : 1) : 1) * (s.rush > 0 ? 2 : 1);
    const X2 = ['rot', 'net', 'sun', 'yeast', 'herd', 'choir'];
    const perSec = (i) => s.own[i] * FOODS[i].rate * 2 ** doubles(s.own[i]) * (has(X2[i]) ? 2 : 1) * (1 + .25 * b('food' + i)) * all() * (i === 0 && has('worms') ? 1 + .01 * s.own[3] : i === 1 && has('tide') ? 1 + .01 * s.own[4] : 1);
    const need = () => has('thrift') ? .75 : 1;
    const open = (i) => i === 0 || s.own[i] > 0 || s.total >= FOODS[i].base * .4;
    const price = (i, k = 1) => { const f = FOODS[i], p = f.base * f.grow ** s.own[i]; return Math.ceil(p * (f.grow ** k - 1) / (f.grow - 1)); };
    const most = (i) => { const f = FOODS[i], p = f.base * f.grow ** s.own[i]; return Math.max(0, Math.floor(Math.log(1 + s.hearts * (f.grow - 1) / p) / Math.log(f.grow))); };
    function eat(i, q) { if (!(q > 0)) return 0; const h = q * FOODS[i].value * boost(); s.fed[i] += q * boost(); s.hearts += h; s.total += h; return h; }
    function buy(i, k = 1) { if (!open(i) || k < 1) return false; const p = price(i, k); if (s.hearts < p) return false; const d = doubles(s.own[i]); s.hearts -= p; s.own[i] += k; if (doubles(s.own[i]) > d) say('double', { i, k: s.own[i] }); if (s.own[i] === k) say('first', { i }); return true; }
    const visible = (u) => has(u.id) || s.total >= u.price * .15 && u.needs(s);
    function learn(id) { const u = BOOK.find((x) => x.id === id); if (!u || has(id) || !visible(u) || s.hearts < u.price) return false; s.hearts -= u.price; s.book.push(id); say('learn', { id }); return true; }

    // ---- by hand ----
    const handful = (i) => (1 + perSec(i) * .12) * (has('spoon') ? 3 : 1) * (1 + .4 * b('hand'));
    const craving = () => (4 + (has('nose') ? 4 : 0)) * (1 + .3 * b('crave'));
    function toss(i, auto) {
      if (!open(i) || (i > 0 && !s.own[i])) return null; const hit = s.crave === i, q = handful(i) * (hit ? craving() : 1);
      let h = eat(i, q); if (!auto) { s.count.toss++; if (has('ladle')) FOODS.forEach((_, k) => { h += eat(k, perSec(k) * 2 * .2); }); }
      joy((hit ? 9 : 1.2) * (auto ? .5 : 1)); if (hit) { s.count.crave++; s.crave = null; s.craveT = 9 + Math.random() * 8; }
      say('toss', { i, h, hit, auto }); return h;
    }
    function joy(q) { if (s.feast > 0) return; s.joy += q * (1 + .1 * b('joy')); if (s.joy >= 100) { s.joy = 0; s.feast = has('party') ? 40 : 20; s.count.feast++; say('feast', {}); } }
    function burp() { if (!(s.burp > 0)) return 0; s.burp = 0; s.count.burp++; s.rush = Math.max(s.rush, 25); const h = Math.max(30, income() * 60); s.hearts += h; s.total += h; say('burp', { h }); return h; }

    function star() { s.count.star++; const h = Math.max(20, income() * 20); s.hearts += h; s.total += h; joy(6); return h; }

    // ---- orders: they never run out ----
    const have = (o) => o.k === 'feed' ? s.fed[o.i] - o.from : o.k === 'own' ? s.own[o.i] : s.count[o.k] - o.from;
    function order() {
      const lvl = s.wishes + s.orders.length, all0 = FOODS.map((_, i) => i).filter((i) => s.own[i] > 0), left = all0.filter((i) => !s.orders.some((o) => o.i === i)), up = left.length ? left : all0, kinds = ['feed', 'feed', 'own', 'crave', 'burp', 'feast'].filter((k) => !s.orders.some((o) => o.k === k && k !== 'feed')), k = up.length ? r(kinds) : 'crave';
      if (k === 'feed') { const i = r(up), sec = 40 + Math.min(1200, lvl * 14); return { k, i, from: s.fed[i], n: Math.ceil(Math.max(20, perSec(i) * sec * .7)) }; }
      if (k === 'own') { const i = r(up); return { k, i, n: Math.max(5, s.own[i] + Math.ceil(3 + Math.min(12, lvl / 6))) }; }
      return { k, from: s.count[k], n: k === 'crave' ? 3 + Math.min(12, Math.floor(lvl / 5)) : k === 'burp' ? 1 + Math.min(3, Math.floor(lvl / 12)) : 1 + Math.min(4, Math.floor(lvl / 10)) };
    }
    const ready = (o) => have(o) >= o.n;
    function deliver(x) {
      const o = s.orders[x]; if (!o || !ready(o) || s.offer) return false; s.orders.splice(x, 1); s.wishes++;
      const pool = BOONS.filter((q) => q.ok(s)), pick = []; while (pick.length < 3 && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id); s.offer = pick; say('offer', {}); return true;
    }
    function take(id) { if (!s.offer || !s.offer.includes(id)) return false; s.offer = null; s.boon[id] = b(id) + 1; say('boon', { id }); return true; }

    // ---- time ----
    let lastIn = FOODS.map(() => 0);
    const income = () => lastIn.reduce((a, x) => a + x, 0);
    let slow = 0;
    function step(dt, away) {
      s.time += dt; const nd = need(), used = FOODS.map(() => 0);
      for (let i = 0; i < FOODS.length; i++) {
        if (!s.own[i]) { lastIn[i] = 0; continue; }
        let q = perSec(i) * dt; const want = q;
        for (const k in FOODS[i].eats) q = Math.min(q, s.stock[IX[k]] / (FOODS[i].eats[k] * nd));
        for (const k in FOODS[i].eats) { const u = q * FOODS[i].eats[k] * nd; s.stock[IX[k]] = Math.max(0, s.stock[IX[k]] - u); used[IX[k]] += u; }
        s.busy = s.busy || []; s.busy[i] = want ? q / want : 1;
        const last = !FOODS.some((f, j) => j > i && s.own[j] && FOODS[i].id in f.eats), cap = perSec(i) * 90 + 5;
        let feed = last ? q : q * s.valve[i]; s.stock[i] += q - feed; if (s.stock[i] > cap) { feed += s.stock[i] - cap; s.stock[i] = cap; } if (last && s.stock[i] > 0) { const d = Math.min(s.stock[i], cap * dt / 10); s.stock[i] -= d; feed += d; }
        lastIn[i] = eat(i, feed) / dt;
      }
      s.feast = Math.max(0, s.feast - dt); s.rush = Math.max(0, s.rush - dt); if (away) return;
      if (s.crave === null) { s.craveT -= dt; if (s.craveT <= 0) { const up = FOODS.map((_, i) => i).filter((i) => i === 0 || s.own[i] > 0); s.crave = r(up); s.craveT = 14; say('crave', { i: s.crave }); } }
      else { s.craveT -= dt; if (has('waiter') && s.craveT < 12) toss(s.crave, true); else if (s.craveT <= 0) { s.crave = null; s.craveT = 6 + Math.random() * 6; } }
      if (s.burp > 0) { s.burp -= dt; if (has('burp') && s.burp < 9) burp(); } else if (s.total > 400) { s.burpT -= dt; if (s.burpT <= 0) { s.burpT = (80 + Math.random() * 60) * .92 ** b('burp'); s.burp = 11; say('burpUp', {}); } }
      if ((slow += dt) < .5) return; slow = 0;
      while (s.orders.length < 3 && s.total > 120) s.orders.push(order());
      if (has('clerk')) { if (s.offer) take(s.offer.includes('all') ? 'all' : r(s.offer)); else { const x = s.orders.findIndex(ready); if (x >= 0) deliver(x); } }
      FOODS.forEach((_, i) => { if (has('foreman' + i) && s.auto[i] && s.hearts > price(i) * 4) buy(i, Math.max(1, Math.floor(most(i) / 4))); });
      for (const a of RESIDENTS) if (!s.back.includes(a.id) && vital(a.v) >= a.at) { s.back.push(a.id); say('back', { id: a.id }); }
      if (!s.home && habit() >= .9999) { s.home = true; say('home', {}); }
    }
    function tick(dt) { while (dt > 1e-9) { const d = Math.min(dt, .1); step(d); dt -= d; } }
    function away(sec) { sec = Math.min(sec, 86400); if (sec < 30) { tick(sec); return 0; } const h = s.total, half = has('sleep') ? 1 : .5; sec *= half; s.feast = s.rush = 0; for (let t = 0; t < sec; t += 5) step(Math.min(5, sec - t), true); return s.total - h; }
    const drain = () => { const e = ev; ev = []; return e; };
    return { s, has, vital, over, habit, paradise, all, boost, perSec, open, price, most, buy, visible, learn, handful, craving, toss, burp, star, have, ready, deliver, take, income, tick, away, drain, doubles, nextStep, need, busy: (i) => (s.busy && s.busy[i] !== undefined ? s.busy[i] : 1) };
  }
  return { many, FOODS, IX, BOOK, RESIDENTS, BOONS, BN, make };
})();
