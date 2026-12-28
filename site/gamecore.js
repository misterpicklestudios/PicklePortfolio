// Out of the Jar: the rules, without any drawing. Six places, each with its own way of playing. Nothing ever resets.
// Every upgrade is one line in UPGRADES: [id, place, currency, first price, price growth, most levels, needs].
globalThis.PickleCore = (function () {
  'use strict';
  const PLACES = ['garden', 'cellar', 'market', 'lab', 'sea', 'sky'];
  const RES = ['cuc', 'pickle', 'coin', 'pearl', 'star'];
  // What opens each place
  const GATES = { cellar: ['cuc', 250], market: ['pickle', 400], lab: ['coin', 6000], sea: ['coin', 1e7], sky: ['pearl', 40000] };
  const UPGRADES = [
    ['plant', 'garden', 'cuc', 10, 1.75, 11], ['soil', 'garden', 'cuc', 20, 1.75, 40], ['water', 'garden', 'cuc', 45, 2.1, 10], ['snail', 'garden', 'cuc', 120, 2.5, 8],
    ['gold', 'garden', 'coin', 80, 2.6, 10, 'market'], ['glass', 'garden', 'coin', 900, 7, 6, 'market'], ['moon', 'garden', 'star', 40, 6, 4, 'sky'],
    ['jar', 'cellar', 'cuc', 700, 3.4, 5], ['big', 'cellar', 'cuc', 500, 2.7, 20], ['salt', 'cellar', 'pickle', 40, 2.3, 25], ['warm', 'cellar', 'pickle', 90, 2.6, 8], ['mouse', 'cellar', 'pickle', 250, 1, 1],
    ['nose', 'cellar', 'coin', 2500, 1, 1, 'market'], ['zone', 'cellar', 'coin', 300, 4, 4, 'market'], ['lid', 'cellar', 'pearl', 120, 6, 4, 'sea'],
    ['basket', 'market', 'coin', 25, 2.9, 20], ['sign', 'market', 'coin', 40, 2.3, 25], ['patter', 'market', 'coin', 150, 3, 6], ['cousin', 'market', 'coin', 400, 3.6, 5], ['tips', 'market', 'coin', 900, 6, 4], ['velvet', 'market', 'pearl', 200, 6, 4, 'sea'],
    ['tank', 'sea', 'pearl', 12, 1.9, 8], ['pump', 'sea', 'pearl', 18, 2, 8], ['sieve', 'sea', 'pearl', 25, 2.05, 16], ['crab', 'sea', 'pearl', 60, 2.6, 6], ['sonar', 'sea', 'pearl', 300, 5, 3], ['lamp', 'sea', 'star', 60, 6, 3, 'sky'],
    ['wish', 'sky', 'star', 30, 2.6, 10], ['choir', 'sky', 'star', 120, 5, 5],
  ].map(([id, place, cur, base, grow, max, needs]) => ({ id, place, cur, base, grow, max, needs }));
  const UP = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

  // The lab: six herbs, each helps its own corner. Five mixes are house specials.
  const HERBS = ['dill', 'garlic', 'chili', 'mustard', 'honey', 'beet'];
  const MIXES = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) MIXES.push(`${a}${b}${c}`);
  const SPECIALS = ['012', '034', '135', '245', '123'];
  const FLAVOURS = ['sour', 'sweet', 'hot'];
  const SEA = { w: 7, h: 5, depths: 12, chests: 3 };

  // Star pictures: points, and one way to draw each without lifting the pen. That line is also what makes it solvable.
  const SKIES = [
    { id: 'bow', p: [[50, 50], [12, 22], [12, 78], [88, 22], [88, 78]], walk: [0, 1, 2, 0, 3, 4, 0] },
    { id: 'house', p: [[22, 84], [78, 84], [78, 42], [22, 42], [50, 10]], walk: [0, 1, 2, 3, 0, 2, 4, 3, 1] },
    { id: 'fish', p: [[8, 50], [42, 18], [42, 82], [68, 50], [92, 22], [92, 78]], walk: [1, 2, 0, 1, 3, 4, 5, 3, 2] },
    { id: 'crown', p: [[16, 84], [84, 84], [8, 24], [32, 54], [50, 12], [68, 54], [92, 24]], walk: [0, 2, 3, 4, 5, 6, 1, 0, 3, 5, 1, 3] },
    { id: 'rocket', p: [[50, 6], [34, 34], [66, 34], [34, 70], [66, 70], [12, 92], [88, 92], [50, 92]], walk: [5, 3, 1, 0, 2, 1, 4, 2, 3, 4, 6, 7, 5] },
    { id: 'tache', p: [[50, 36], [28, 14], [6, 46], [26, 66], [72, 14], [94, 46], [74, 66]], walk: [3, 2, 1, 3, 0, 1, 4, 0, 6, 4, 5, 6] },
    { id: 'star', p: [[50, 6], [93, 38], [77, 90], [23, 90], [7, 38]], walk: [0, 1, 2, 3, 4, 0, 2, 4, 1, 3, 0] },
    { id: 'gherkin', p: [[50, 5], [24, 22], [76, 22], [13, 50], [87, 50], [24, 78], [76, 78], [50, 95], [50, 50]], walk: [3, 1, 0, 2, 4, 6, 7, 5, 3, 8, 1, 2, 8, 6, 5, 8, 4] },
  ];
  const edge = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
  SKIES.forEach((s, i) => { s.edges = s.walk.slice(1).map((n, k) => edge(n, s.walk[k])); s.price = i ? Math.round(25 * 3.7 ** (i - 1)) : 0; });
  // The feast that ends the story: one gift from every place
  const FEAST = { cuc: 2e16, pickle: 5e15, coin: 3e15, pearl: 5e11, star: 1e6 };

  const STICKERS = {
    pick1: (s) => s.n.pick >= 1, pick500: (s) => s.n.pick >= 500, gold: (s) => s.n.gold >= 1, plants: (s) => lv(s, 'plant') >= 11,
    jar1: (s) => s.n.jar >= 1, perfect: (s) => s.n.perfect >= 1, perfect25: (s) => s.n.perfect >= 25, late: (s) => s.n.late >= 1,
    sale: (s) => s.n.sale >= 1, streak: (s) => s.n.best >= 15, streak50: (s) => s.n.best >= 50, wrong: (s) => s.n.wrong >= 1,
    mix1: (s) => s.mixes.length >= 1, special: (s) => SPECIALS.some((m) => s.mixes.includes(m)), mix20: (s) => s.mixes.length >= 20,
    dig: (s) => s.n.dig >= 1, relic: (s) => s.relics >= 1, lucky: (s) => s.n.lucky >= 1, relics: (s) => s.relics >= 12,
    sky1: (s) => s.sky >= 1, sky8: (s) => s.sky >= 8, million: (s) => s.sum.cuc >= 1e6, rich: (s) => s.sum.coin >= 1e9, feast: (s) => s.done,
  };

  const lv = (s, id) => s.up[id] || 0;
  const rnd = (n) => Math.floor(Math.random() * n);

  function fresh() {
    const z = () => Object.fromEntries(RES.map((k) => [k, 0]));
    return { v: 1, res: z(), sum: z(), up: {}, open: ['garden'], slots: [.7], jars: [{ t: -1 }], queue: [], streak: 0, mixes: [], air: 6, field: null, chest: 0, relics: 0, sky: 0, paid: 0, trail: [], feast: z(), done: false, stickers: [],
      n: { pick: 0, gold: 0, jar: 0, perfect: 0, late: 0, sale: 0, best: 0, wrong: 0, dig: 0, lucky: 0 }, clock: { snail: 0, cousin: 0, crab: 0 }, time: 0, at: Date.now() };
  }

  function make(saved) {
    const s = fresh();
    if (saved && saved.v === 1) for (const k of Object.keys(s)) if (saved[k] !== undefined) s[k] = s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) ? { ...s[k], ...saved[k] } : saved[k];
    let events = [];
    const say = (t, d) => { if (events.length < 60) events.push({ t, ...d }); };
    const has = (p) => s.open.includes(p);
    const gain = (k, n) => { s.res[k] += n; s.sum[k] += n; };

    // ---- what everything is worth ----
    const herb = (i) => 1 + .15 * s.mixes.filter((m) => m.includes(i)).length;
    const special = () => 1.5 ** s.mixes.filter((m) => SPECIALS.includes(m)).length;
    const all = () => special() * (1 + .15 * s.relics) * (1 + .02 * s.stickers.length) * 1.25 ** lv(s, 'wish');
    const hands = () => herb(3); // mustard: helpers work faster
    const luck = () => herb(4); // honey: more luck
    const v = {
      all, hands, luck,
      cuc: () => 1.35 ** lv(s, 'soil') * 2 ** lv(s, 'glass') * 5 ** lv(s, 'moon') * herb(0) * all(),
      grow: () => 4 / 1.16 ** lv(s, 'water'),
      goldChance: () => Math.min(.5, .02 * lv(s, 'gold') * luck()),
      snail: () => .4 * lv(s, 'snail') * hands(),
      cap: () => Math.ceil(20 * 1.6 ** lv(s, 'big')),
      ferment: () => 11 / 1.18 ** lv(s, 'warm'),
      zone: () => [.8 - .03 * lv(s, 'zone'), .92],
      perJar: () => v.cap() * .5 * 1.3 ** lv(s, 'salt') * 3 ** lv(s, 'lid') * herb(1) * all(),
      order: () => Math.ceil(5 * 1.6 ** lv(s, 'basket')),
      price: () => 1.3 ** lv(s, 'sign') * 3 ** lv(s, 'velvet') * herb(2) * all(),
      streakMax: () => 10 + 10 * lv(s, 'patter'),
      streak: () => 1 + .1 * Math.min(s.streak, v.streakMax()),
      cousin: () => .3 * lv(s, 'cousin') * hands(),
      airMax: () => 6 + 2 * lv(s, 'tank'),
      airRate: () => .2 * 1.15 ** lv(s, 'pump'),
      pearl: () => 1.7 ** s.relics * 1.4 ** lv(s, 'sieve') * 3 ** lv(s, 'lamp') * herb(5) * all(),
      crab: () => .04 * lv(s, 'crab') * hands(),
      star: () => (s.sky ? 1.9 ** (s.sky - 1) * .8 : 0) * 1.8 ** lv(s, 'choir') * Math.sqrt(all()),
      mix: () => 2500 * 3.8 ** s.mixes.length,
    };

    // ---- buying ----
    const price = (id) => Math.ceil(UP[id].base * UP[id].grow ** lv(s, id));
    const shown = (u) => has(u.place) && (!u.needs || has(u.needs));
    const can = (id) => shown(UP[id]) && lv(s, id) < UP[id].max && s.res[UP[id].cur] >= price(id);
    function buy(id) {
      if (!can(id)) return false;
      s.res[UP[id].cur] -= price(id); s.up[id] = lv(s, id) + 1;
      if (id === 'plant') s.slots.push(0);
      if (id === 'jar') s.jars.push({ t: -1 });
      if (id === 'tank') s.air += 2;
      return true;
    }
    const next = () => PLACES.find((p) => !has(p));
    function open(p) {
      const g = GATES[p]; if (!g || p !== next() || s.res[g[0]] < g[1]) return false;
      s.res[g[0]] -= g[1]; s.open.push(p); if (p === 'sea') newField(); if (p === 'market') fill(); say('open', { p }); return true;
    }

    // ---- garden ----
    function pick(i, by) {
      if (!(s.slots[i] >= 1)) return 0;
      const gold = Math.random() < v.goldChance(), n = v.cuc() * (gold ? 10 : 1);
      s.slots[i] = 0; gain('cuc', n); s.n.pick++; if (gold) s.n.gold++; say('pick', { i, n, gold, by }); return n;
    }
    // ---- cellar ----
    const golden = (j) => j.t >= v.zone()[0] && j.t <= v.zone()[1];
    function jar(i, by) {
      const j = s.jars[i]; if (!j) return 0;
      if (j.t < 0) {
        const n = Math.min(v.cap(), Math.floor(s.res.cuc)); if (n < Math.min(5, v.cap())) return 0;
        s.res.cuc -= n; j.t = 0; j.n = n / v.cap(); say('fill', { i }); return 1;
      }
      if (j.t < .15) return 0; // a double tap should not throw a jar away
      const g = golden(j), n = v.perJar() * j.n * (g ? 3 : j.t < v.zone()[0] ? j.t * .8 : 1);
      if (!by) { s.n.jar++; if (g) s.n.perfect++; if (j.t >= 1) s.n.late++; }
      j.t = -1; gain('pickle', n); say('open-jar', { i, n, g, by }); return n;
    }
    // ---- market ----
    const guest = () => ({ who: rnd(6), want: rnd(3), id: rnd(1e9) });
    const fill = () => { while (s.queue.length < 4) s.queue.push(guest()); };
    function sell(m) { const n = Math.min(v.order(), s.res.pickle); if (n < 1) return 0; s.res.pickle -= n; const c = n * v.price() * m; gain('coin', c); return c; }
    function serve(f) {
      const g = s.queue[0]; if (!g) return null;
      if (s.res.pickle < 1) return 'empty';
      if (g.want !== f) { s.streak = 0; s.n.wrong++; s.queue.shift(); fill(); say('wrong', {}); return 'wrong'; }
      s.streak++; s.n.best = Math.max(s.n.best, s.streak); s.n.sale++;
      const tip = lv(s, 'tips') && s.streak % 10 === 0, n = sell(v.streak() * (tip ? 1 + 5 * lv(s, 'tips') : 1));
      s.queue.shift(); fill(); say('sale', { n, tip }); return 'ok';
    }
    // ---- lab ----
    function mix(list) {
      const m = [...list].sort().join(''); if (!MIXES.includes(m) || s.mixes.includes(m) || !has('lab') || s.res.coin < v.mix()) return null;
      s.res.coin -= v.mix(); s.mixes.push(m); say('mix', { m, special: SPECIALS.includes(m) }); return m;
    }
    // ---- sea ----
    function newField() {
      s.field = { goal: rnd(SEA.w * SEA.h), seen: [], digs: 0 };
      for (let k = 0; k < lv(s, 'sonar'); k++) { const free = tiles().filter((i) => i !== s.field.goal); s.field.seen.push(free[rnd(free.length)]); }
    }
    const tiles = () => Array.from({ length: SEA.w * SEA.h }, (_, i) => i).filter((i) => !s.field.seen.includes(i));
    const far = (i) => Math.abs(i % SEA.w - s.field.goal % SEA.w) + Math.abs(Math.floor(i / SEA.w) - Math.floor(s.field.goal / SEA.w));
    function dig(i, by) {
      if (!s.field || s.field.seen.includes(i) || (!by && s.air < 1)) return null;
      if (!by) { s.air--; s.n.dig++; s.field.digs++; }
      if (i !== s.field.goal) { s.field.seen.push(i); const n = v.pearl(); gain('pearl', n); say('dig', { i, n, by }); return 'sand'; }
      if (!by && s.field.digs === 1) s.n.lucky++;
      s.chest++; const relic = s.chest >= SEA.chests && s.relics < SEA.depths, n = v.pearl() * 12 * luck();
      gain('pearl', n); if (relic) { s.chest = 0; s.relics++; }
      say('chest', { i, n, relic: relic ? s.relics - 1 : -1 }); newField(); return relic ? 'relic' : 'chest';
    }
    // ---- sky ----
    const sky = () => SKIES[s.sky];
    const paid = () => s.sky < SKIES.length && s.paid >= s.sky;
    function reveal() { const k = sky(); if (!k || paid() || s.res.star < k.price) return false; s.res.star -= k.price; s.paid = s.sky; return true; }
    function star(i) {
      const k = sky(); if (!k || !paid()) return null;
      const from = s.trail.at(-1);
      if (from === undefined) { s.trail.push(i); return 'start'; }
      if (i === from) { s.trail.pop(); return 'back'; }
      const e = edge(from, i), done = s.trail.slice(1).map((n, a) => edge(n, s.trail[a]));
      if (!k.edges.includes(e) || done.includes(e)) return null;
      s.trail.push(i);
      if (done.length + 1 < k.edges.length) return 'line';
      s.sky++; s.trail = []; say('sky', { i: s.sky - 1 }); return 'done';
    }
    const wipe = () => { s.trail = []; };
    const feastReady = () => s.sky >= SKIES.length;
    function give(k) {
      if (!feastReady()) return 0; const n = Math.min(s.res[k], FEAST[k] - s.feast[k]); if (n <= 0) return 0;
      s.res[k] -= n; s.feast[k] += n;
      if (!s.done && RES.every((r) => s.feast[r] >= FEAST[r] * .999999)) { s.done = true; say('feast', {}); }
      return n;
    }

    // ---- time ----
    function step(dt) {
      s.time += dt;
      const g = dt / v.grow(); for (let i = 0; i < s.slots.length; i++) if (s.slots[i] < 1) s.slots[i] = Math.min(1, s.slots[i] + g);
      const work = (k, rate, f) => { if (!rate) return; s.clock[k] += rate * dt; while (s.clock[k] >= 1) { if (!f()) { s.clock[k] = 1; break; } s.clock[k]--; } };
      work('snail', v.snail(), () => { const i = s.slots.findIndex((x) => x >= 1); return i >= 0 && pick(i, 'snail'); });
      if (has('cellar')) {
        const f = dt / v.ferment();
        s.jars.forEach((j, i) => {
          if (j.t >= 0) j.t = Math.min(1, j.t + f);
          if (!lv(s, 'mouse')) return;
          if (j.t < 0) { if (s.res.cuc >= v.cap()) jar(i, 'mouse'); } else if (lv(s, 'nose') ? golden(j) || j.t >= 1 : j.t >= 1) jar(i, 'mouse');
        });
      }
      if (has('market')) work('cousin', v.cousin(), () => { const n = sell(1); if (n) say('cousin', { n }); return n; });
      if (has('sea')) {
        s.air = Math.min(Math.max(s.air, v.airMax()), s.air + v.airRate() * dt);
        work('crab', v.crab(), () => { const t = tiles(); return dig(t[rnd(t.length)], 'crab'); });
      }
      if (has('sky')) gain('star', v.star() * dt);
      for (const k in STICKERS) if (!s.stickers.includes(k) && STICKERS[k](s)) { s.stickers.push(k); say('sticker', { k }); }
    }
    function tick(dt) { for (dt = Math.min(dt, 1800); dt > 0; dt -= .1) step(Math.min(dt, .1)); }
    // Away: play a short stretch for real, then stretch that over the time away (at most 12 hours, half speed)
    function away(sec) {
      sec = Math.min(sec, 43200); if (sec < 1800) { tick(sec); return null; }
      const before = { ...s.res }; tick(60); const got = {};
      for (const k of RES) { const d = s.res[k] - before[k]; if (d > 0) { const n = d * (sec - 60) / 120; gain(k, n); got[k] = d + n; } }
      events = events.filter((e) => e.t === 'sticker'); return Object.keys(got).length ? got : null;
    }
    const drain = () => { const e = events; events = []; return e; };
    return { s, v, lv: (id) => lv(s, id), has, price, shown, can, buy, next, open, pick, jar, golden, serve, mix, dig, far, sky, paid, reveal, star, wipe, feastReady, give, tick, away, drain };
  }
  return { PLACES, RES, GATES, UPGRADES, HERBS, MIXES, SPECIALS, FLAVOURS, SEA, SKIES, FEAST, STICKERS, make, edge };
})();
