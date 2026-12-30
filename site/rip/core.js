// The rules of the game, without anything on screen, so they can be tested and simulated.
(function (root) {
  'use strict';
  const Odds = root.Odds || require('./odds.js'), Tree = root.Tree || require('./tree.js');
  const RARE = { god: 8, demi: 7, g1: 0, g2: 1, g3: 3, g4: 5, g5: 7, c: 0, u: 0, r: 1, mir: 1, h: 2, ball: 2, pik: 2, rr: 3, v: 3, tr: 3, pri: 3, amz: 3, rad: 3, brk: 3, chr: 3, tg: 3, ace: 3, cc: 4, vmax: 4, rrr: 4, ar: 4, ir: 4, sh: 4, shh: 4, srt: 4, master: 5, fa: 5, ur: 5, sr: 5, csr: 5, shu: 5, mar: 5, alt: 6, sec: 6, hr: 6, sir: 7, sar: 7, altx: 7, star: 7, mhr: 8, mur: 8, bwr: 8, fut: 8, rgb: 8 };
  const UNLOCK = { pack: '', blister: 'tins', tin: 'tins', bundle: 'tins', etb: 'etb', collection: 'etb', box: 'box', display: 'case', case: 'case' };
  const ERAS = { me: '', sv: '', swsh: 'swsh', sm: 'sm', xy: 'xy', bw: 'bw', hgss: 'dp', dp: 'dp', ex: 'ex', ecard: 'wotc', wotc: 'wotc' }, SIZE = { 2867: 4 }, COND = [.8, .92, 1], STEPS = [[.25, .002], [.5, .005], [.75, .008], [1, .025]];
  const LINE = ['me', 'sv', 'swsh', 'sm', 'xy', 'bw', 'hgss', 'dp', 'ex', 'ecard', 'wotc'];
  const LIM = { aslv: [5, 2, 1, .5, .1], atop: [50, 20, 10, 5, 2], agrade: [200, 100, 50, 25], asell: [.25, 1, 3, 10, 25], multi: [1, 2, 3, 4, 6, 8, 10, 12] };
  // A pack with nothing but hits: a chance per box, as collectors report it
  // God packs that collectors documented: [chance per pack, kind, cards]. Nobody prints these odds, so all are estimates from collectors.
  // line: a starter with its evolutions. eevee: every Eevee and evolution. eev3: three of those. Mainland China: none documented
  const GOD = {
    23709: [[1 / 250, 'god', 'sr*10']], s4a: [[1 / 600, 'god', 'sh*7 shu*3']], s8b: [[1 / 1600, 'god', 'c sr*10'], [1 / 1600, 'god', 'c chr*10']], s12a: [[1 / 1000, 'god', 'ar*5 sar*5']],
    sv2a: [[1 / 700, 'god', 'c line line']], sv4a: [[1 / 250, 'god', 'ar sh*6 shu*3']], sv8a: [[1 / 1000, 'god', 'c eevee'], [1 / 600, 'demi', 'mir*7 eev3']], sv11: [[1 / 800, 'god', 'ar*6 sar']], m2a: [[1 / 800, 'god', 'ar mar*5 sar*4']],
    23237: [[1 / 1000, 'demi', 'c*3 u*3 r line']], 23821: [[1 / 1000, 'god', 'ball eevee'], [1 / 600, 'demi', 'ball*7 sir*3']], 24325: [[1 / 800, 'god', 'ir*9 sir']], 24326: [[1 / 800, 'god', 'ir*9 sir']], 24541: [[1 / 1500, 'god', 'mar*3 sir*7']],
  };
  const LINES = [['Bulbasaur', 'Ivysaur', 'Venusaur ex'], ['Charmander', 'Charmeleon', 'Charizard ex'], ['Squirtle', 'Wartortle', 'Blastoise ex']], EEV = ['Eevee', 'Vaporeon', 'Jolteon', 'Flareon', 'Espeon', 'Umbreon', 'Leafeon', 'Glaceon', 'Sylveon'].map((x) => x + ' ex');
  const fresh = () => ({ v: 1, cash: 20, fans: 0, up: {}, stock: {}, packs: [], c: {}, slabs: [], at: [], st: { packs: 0, spent: 0, tips: 0, sold: 0, best: null, by: {}, spentUp: 0, grades: {} }, hype: 0, goal: 0, full: {}, auto: {}, seen: 0, sid: 1, set: {}, mach: [], keep: 0, tv: 2 });
  const round = (x) => Math.round(x * 100) / 100;

  // Small aims, one at a time, each with a reward. Their texts are in text.js
  const GOALS = [['rip1', 5, (g) => g.s.st.packs >= 1], ['cam', 6, (g) => g.lv('cam') >= 1], ['rip10', 12, (g) => g.s.st.packs >= 10], ['sell', 10, (g) => g.s.st.sold >= 5], ['sleeve', 15, (g) => g.lv('slv')], ['next1', 20, (g) => g.doneN() >= 1], ['tins', 25, (g) => g.lv('tins')], ['hit10', 25, (g) => g.s.st.best?.v >= 10], ['set25', 40, (g) => g.most() >= .25], ['era', 60, (g) => g.lv('swsh') || g.lv('ja')], ['etb', 80, (g) => g.lv('etb')], ['rip100', 100, (g) => g.s.st.packs >= 100], ['bud', 150, (g) => g.s.mach.length], ['hit50', 200, (g) => g.s.st.best?.v >= 50], ['box', 300, (g) => g.lv('box')], ['set50', 400, (g) => g.most() >= .5], ['grade', 500, (g) => g.lv('grade')], ['ten', 600, (g) => g.s.st.grades[10]], ['asia', 1000, (g) => g.lv('ja') && g.lv('ko') && g.lv('zh')], ['rip1000', 2500, (g) => g.s.st.packs >= 1000], ['case', 4000, (g) => g.lv('case')], ['hit250', 5000, (g) => g.s.st.best?.v >= 250], ['master', 1e4, (g) => g.s.full && Object.keys(g.s.full).length], ['fans', 15e3, (g) => g.s.fans >= 1e5], ['ex', 5e4, (g) => g.lv('ex')], ['wotc', 2e5, (g) => g.lv('wotc')], ['master5', 5e5, (g) => g.s.full && Object.keys(g.s.full).length >= 5], ['hit1000', 1e6, (g) => g.s.st.best?.v >= 1000], ['rip50k', 5e6, (g) => g.s.st.packs >= 5e4], ['master25', 5e7, (g) => g.s.full && Object.keys(g.s.full).length >= 25], ['all', 1e9, (g) => g.s.full && Object.keys(g.s.full).length >= g.sets.length]];

  // Age of a set, and per age: how often a 10, then for each grade [times a loose $10 card, how that shrinks as the card gets dearer, at least, least dollars]
  const AGE = { wotc: 0, ecard: 0, ex: 1, dp: 1, hgss: 1, bw: 2, xy: 2, sm: 2, swsh: 3, sv: 3, me: 3 };
  const PSA = [
    { gem: .099, 10: [30, -.07, 3, 25], 9: [4.9, .02, 1.6, 14], 8: [2.4, .05, 1.2, 10], 7: [1.2, .08, .9, 8] },
    { gem: .068, 10: [58, -.15, 3, 25], 9: [6.2, .02, 1.6, 14], 8: [2.4, .08, 1.2, 10], 7: [1.3, .05, .9, 8] },
    { gem: .304, 10: [27, -.24, 2, 20], 9: [3.6, -.09, 1.1, 12], 8: [1.5, -.08, .85, 9], 7: [.9, -.03, .7, 7] },
    { gem: .46, 10: [8, -.25, 1.8, 18], 9: [1.9, -.25, 1, 10], 8: [1.5, -.2, .8, 8], 7: [1.05, -.1, .72, 6] }];
  class Game {
    constructor(data, opt = {}) {
      this.graded = data.psa || {}; this.sets = data.sets; this.products = data.products; this.rnd = opt.rnd || Math.random; this.files = new Map(); this.load = opt.load || (() => {}); this.s = opt.state ? { ...fresh(), tv: 0, ...opt.state, st: { ...fresh().st, ...opt.state.st } } : fresh();
      this.sets.forEach((s, i) => { s.i = i; s.key = (s.ref ? s.lang : '') + s.id; }); this.byKey = new Map(this.sets.map((s) => [s.key, s])); this.prod = new Map(); this.shelf = this.sets.map(() => []);
      const packPrice = {}; for (const p of this.products) if (p[2] === 'pack' && (!packPrice[p[1]] || p[5] < packPrice[p[1]])) packPrice[p[1]] = p[5];
      for (const [id, i, kind, n, name, price, inner, est] of this.products) { const s = this.sets[i], o = { est: !!est, id, key: s.key + ':' + id, set: s, kind, n, name, price, inner: inner ? s.key + ':' + inner : '' }; s.pack = packPrice[i] || price / Math.max(1, n); this.prod.set(o.key, o); this.shelf[i].push(o); }
      // The catalogue changes every week: forget what no longer exists
      const s = this.s; for (const k of Object.keys(s.stock)) if (!this.prod.has(k)) delete s.stock[k]; for (const k of Object.keys(s.c)) if (!this.byKey.has(k)) delete s.c[k]; s.packs = s.packs.filter((q) => this.byKey.has(q.k) && q.n > 0); this.tidy(); s.slabs = s.slabs.filter((x) => this.byKey.has(x.k)); s.at = s.at.filter((x) => this.byKey.has(x.k));
      this.dirty = true; this.sum = {}; this.news = []; this.map(); this.s.done = this.s.done || {};
      // Packs used to open by the dozen at once. Whoever had that keeps a machine for it
      if (!s.tv) { s.tv = 2; Tree.renew(s.up); }
      if (!s.mats) { s.mats = 1; if (s.up.multi) { s.up.swipe = 1; if (s.up.multi > 1) s.up.arip = 1; } }
      // The robot of before is now the first machine in the warehouse
      if (s.bud != null) { delete s.bud; delete s.hand; if (s.up.bud) { s.up.arip = 1; s.up.bud = Math.min(10, s.up.bud); if (!s.mach.length) { const k = Object.keys(s.st.by).filter((x) => this.byKey.has(x)).pop(), q = k && this.shelf[this.byKey.get(k).i].find((x) => x.kind === 'pack'); s.mach.push(this.newMach(q?.key)); } } }
      for (const m of s.mach) if (m.p && !this.prod.has(m.p)) { m.p = ''; m.q = 0; delete m.h; }
      // A save from before sets had to be unlocked: everything you started stays open
      if (!s.open) { s.open = {}; if (s.st.packs) { if (s.goal >= 5) s.goal++; for (const k of [...Object.keys(s.st.by), ...Object.keys(s.c), ...Object.keys(s.full), ...s.packs.map((q) => q.k), ...Object.keys(s.stock).map((q) => this.prod.get(q).set.key)]) if (this.byKey.has(k)) s.open[k] = 1; for (const k of Object.keys(s.full)) s.done[k] = 1; } }
      this.openSets(); this.news.length = 0;
    }
    // ---- the road through the sets
    // Per language and era the sets lie on a road, newest first. The goals of a set open the next two, so one dear set never blocks the way.
    // The first set of an older era asks for a few finished sets of the era before it, and for its upgrade
    map() { this.road = new Map(); for (const l of ['en', 'ja', 'ko', 'zh', 'cn']) { const eras = {}; let before = null; for (const e of LINE) { const r = this.sets.filter((s) => s.lang === l && s.era === e && this.shelf[s.i].length).sort((a, b) => a.on < b.on ? 1 : a.on > b.on ? -1 : a.i - b.i); if (!r.length) continue; eras[e] = r; r.forEach((s, i) => { s.at = i; s.road = r; s.before = before; }); before = r; } this.road.set(l, eras); } }
    doneIn(r) { let n = 0; for (const s of r) if (this.s.done[s.key]) n++; return n; }
    doneN() { let n = 0; for (const k in this.s.done) if (this.byKey.has(k)) n++; return n; }
    // Why a set is still closed: upgrades to get, and sets whose goals to finish
    gate(s) { const up = [ERAS[s.era], s.lang === 'en' ? '' : s.lang === 'cn' ? 'zh' : s.lang].filter((x) => x && !this.lv(x)), r = s.road; if (!r) return { up, any: [], n: 1, have: 0 }; if (s.at) { const any = [r[s.at - 1], r[s.at - 2]].filter(Boolean); return { up, any, n: 1, have: Math.min(1, this.doneIn(any)) }; } const n = s.before ? Math.min(3, s.before.length) : 0; return { up, any: s.before || [], era: 1, n, have: n ? Math.min(n, this.doneIn(s.before)) : 0 }; }
    // The closed sets you can work towards right now: the next ones on every road, and the first era still closed
    next(lang) { const out = []; let head = false; for (const r of Object.values(this.road.get(lang) || {})) for (const s of r) { if (this.s.open[s.key]) continue; if (!s.at) { if (!head) out.push(s); head = true; } else if (this.gate(s).any.some((x) => this.s.open[x.key])) out.push(s); } return out; }
    openSets() { const out = []; for (const s of this.sets) { if (this.s.open[s.key] || !s.road) continue; const x = this.gate(s); if (!x.up.length && x.have >= x.n) { this.s.open[s.key] = 1; out.push(s); } } this.news.push(...out.map((s) => ['open', s])); return out; }
    // The three goals of a set: open packs, collect different cards, pull a hit
    aims(s) {
      const f = this.files.get(s.id), by = this.s.st.by[s.key] || { n: 0 }; if (!f) return null; const less = 1 - .06 * this.lv('scout');
      if (!s.aim) { const small = s.lang !== 'en', n = Math.max(3, Math.round((10 + 5 * Math.min(s.at || 0, 12) + 14 * LINE.indexOf(s.era) + { en: 0, ja: 25, ko: 60, zh: 80, cn: 60 }[s.lang]) * (small ? 1.5 : 1) * Math.min(1, (6 / s.pack) ** .38))), M = f.master, q = small ? (s.box?.[1] || 5) : SIZE[s.id] || 10, l = this.baseRates(s).filter(([k]) => RARE[k] > 1); let k = ''; for (const [x] of [...l].sort((a, b) => RARE[b[0]] - RARE[a[0]])) { const all = l.reduce((a, [y, p]) => a + (RARE[y] >= RARE[x] ? p : 0), 0); if (all * n >= 1.2) { k = x; break; } } if (k) { const same = l.filter(([y]) => RARE[y] === RARE[k]).sort((a, b) => b[1] - a[1]); k = same[0][0]; } s.aim = { n, c: Math.max(5, Math.round(M * (1 - Math.exp(-q * n / M)) * .72)), k }; }
      const { n, c, k } = s.aim, N = Math.max(2, Math.round(n * less)), o = [{ t: 'rip', n: N, have: by.n }, { t: 'cards', n: Math.min(f.master, Math.max(4, Math.round(c * less))), have: this.owned(s) }]; if (k) { let h = 0; for (const y in by) if (RARE[y] >= RARE[k] && y !== 'n') h += by[y]; o.push({ t: 'hit', k, n: 1, have: h }); } for (const x of o) x.ok = x.have >= x.n; return o;
    }
    check(s) { if (this.s.done[s.key] || !this.s.open[s.key] || !s.road) return; const a = this.aims(s); if (!a || !a.every((x) => x.ok)) return; this.s.done[s.key] = 1; this.news.push(['done', s]); this.openSets(); }
    lv(id) { return this.s.up[id] || 0; }
    cards(set) { const f = this.files.get(set.id); if (!f) this.load(set.id); return f || null; }
    // One set's cards, in pools per rarity
    addFile(id, list) {
      const cards = list.map(([cid, n, num, k, p, rev, pic, est]) => ({ id: cid, n, num, k, p, rev, pic: pic || cid, est })), pool = {}, by = new Map(); for (const c of cards) { (pool[c.k] = pool[c.k] || []).push(c); by.set(String(c.id), c); }
      const rev = {}; for (const k of 'curh') if ((pool[k] || []).some((c) => c.rev)) rev[k] = pool[k].filter((c) => c.rev);
      this.files.set(id, { cards, pool, rev, by, master: cards.reduce((a, c) => a + 1 + (c.rev ? 1 : 0), 0) }); this.dirty = true; this.tal = {}; this.reprice(id); for (const s of this.sets) if (s.id === id && this.s.st.by[s.key]) this.check(s);
    }
    // Cards you already have follow the price of today
    reprice(id) { for (const set of this.sets) { if (set.id !== id) continue; const f = this.files.get(id), mine = this.s.c[set.key]; let hit = 0; for (const cid in mine) { const r = cid.endsWith('r'), c = f.by.get(r ? cid.slice(0, -1) : cid); if (!c) continue; const v = round(this.worth(set, c, r)); if (v !== mine[cid][3]) { mine[cid][3] = v; hit = 1; } } for (const x of this.s.slabs) if (x.k === set.key) { const r = x.id.endsWith('r'), c = f.by.get(r ? x.id.slice(0, -1) : x.id); if (c) x.raw = round(this.worth(set, c, r)); x.v = this.slab(set, x.raw ?? x.v, x.g, x.id); hit = 1; } if (hit) { this.mark(set); this.sum.v = null; } } }
    worth(set, c, r) { return Math.max(.01, (r ? c.rev : c.p) * (set.f || 1)); }

    // ---- shop
    open(p) { return this.setOpen(p.set) && (!UNLOCK[p.kind] || this.lv(UNLOCK[p.kind]) > 0); }
    setOpen(s) { return !!this.s.open[s.key]; }
    needs(p) { return [UNLOCK[p.kind]].filter((x) => x && !this.lv(x)); }
    // What it costs you. n: how many at once. m: bought by a machine
    price(p, n = 1, m) { const s = p.set, l = (x) => this.lv(x); return Math.max(.01, round(p.price * (1 - .05 * l('whole')) * (s.lang === 'en' ? 1 : 1 - .05 * l('impo')) * (this.old(s) ? 1 - .05 * l('vint') : 1) * (n >= 10 ? 1 - .02 * l('bulkd') : 1) * (m ? 1 - .025 * l('mdeal') : 1) * (1 - .01 * l('order') * (this.mates || 0)))); }
    buy(key, n = 1) { const p = this.prod.get(key); if (!p || !this.open(p)) return 0; n = Math.min(n, this.most1(p)); if (n < 1) return 0; const each = this.price(p, n); this.s.cash = round(this.s.cash - n * each); this.s.st.spent = round(this.s.st.spent + n * each); if (p.kind === 'pack') this.addPacks(p.set, n, null, p.id); else this.s.stock[key] = (this.s.stock[key] || 0) + n; return n; }
    // As many as you can pay for, at most 10,000 at a time
    most1(p) { const m = Math.floor(this.s.cash / this.price(p, 10) + 1e-9); return Math.min(1e4, m >= 10 ? m : Math.min(9, Math.floor(this.s.cash / this.price(p) + 1e-9))); }
    // Open every one you have of a product. What a Japanese box holds is written down pack by pack, so those go 200 at a time
    unpackAll(key, max = 1e4) { const p = this.prod.get(key); if (!p) return 0; let n = Math.min(this.s.stock[key] || 0, p.set.lang !== 'en' && !p.set.tiers && p.kind === 'box' ? 200 : 1e4, max), k = 0; while (k < n && this.unpack(key)) k++; return k; }
    // Packs in a sealed product, all the way down through displays and cases
    packsIn(p) { return p.inner ? p.n * this.packsIn(this.prod.get(p.inner)) : p.n; }
    // Take one product apart: gives what came out
    unpack(key) {
      const p = this.prod.get(key); if (!p || !this.s.stock[key]) return null; if (!--this.s.stock[key]) delete this.s.stock[key];
      if (p.inner) { this.s.stock[p.inner] = (this.s.stock[p.inner] || 0) + p.n; return { p, inner: this.prod.get(p.inner), n: p.n }; }
      const hits = p.set.lang !== 'en' && !p.set.tiers && p.kind === 'box' ? this.fillBox(p.set, p.n) : null; const slv = p.kind === 'etb' ? 65 : 0; this.s.slv = (this.s.slv || 0) + slv; this.addPacks(p.set, p.n, hits, p.kind === 'pack' ? p.id : 0); return { p, n: p.n, slv };
    }
    // One pile for every set. h: what a Japanese box puts in each pack, null where nothing is set
    addPacks(set, n, hits, pic) { const s = this.s, e = s.packs.find((q) => q.k === set.key); if (!e) { s.packs.push({ k: set.key, n, ...(hits ? { h: hits } : {}), ...(pic ? { pic } : {}) }); return; } if (hits || e.h) { e.h = [...(e.h || []), ...Array(e.n).fill(null)].slice(0, e.n).concat(hits || Array(n).fill(null)); if (e.h.every((x) => x == null)) delete e.h; } e.n += n; if (!e.pic && pic) e.pic = pic; }
    front(k) { const q = this.s.packs, i = q.findIndex((x) => x.k === k); if (i > 0) q.unshift(q.splice(i, 1)[0]); }
    tidy() { const old = this.s.packs; this.s.packs = []; for (const q of old) this.addPacks(this.byKey.get(q.k), q.n, q.h, q.pic); for (const k of Object.keys(this.s.stock)) if (this.prod.get(k)?.kind === 'pack') while (this.s.stock[k]) this.unpack(k); }
    left() { return this.s.packs.reduce((a, q) => a + q.n, 0); }

    // ---- what is inside
    // Japanese, Korean and Taiwanese boxes are packed so that each box holds a set number of hits
    fillBox(set, n) {
      const { b } = Odds.jp(set), got = Array.from({ length: n }, () => []), roll = (x) => Math.floor(x) + (this.rnd() < x % 1 ? 1 : 0), add = (k) => { const min = Math.min(...got.map((g) => g.length)), free = got.filter((g) => g.length === min); free[Math.floor(this.rnd() * free.length)].push(k); };
      for (const k in b) if (k === 'top') { let r = this.rnd(); for (const j in b.top) if ((r -= b.top[j]) < 0) { add(j); break; } } else for (let i = roll(b[k]); i > 0; i--) add(k);
      return got.map((g) => g.join(' '));
    }
    jpRates(set) { const { b } = Odds.jp(set), o = {}; for (const k in b) if (k === 'top') for (const j in b.top) o[j] = (o[j] || 0) + b.top[j] / set.box[0]; else o[k] = (o[k] || 0) + b[k] / set.box[0]; return o; }
    // The odds shown in the game: [rarity, chance per pack, counted or estimated]
    // Mainland China prints them on the box: each tier's share of all cards. Within a tier every card is taken to be equally common
    cnRates(set) { const f = this.files.get(set.id), o = {}; if (!f) return o; for (const [share, ks] of set.tiers) { const n = ks.reduce((a, k) => a + (f.pool[k]?.length || 0), 0); for (const k of ks) if (f.pool[k]) o[k] = share * set.box[1] * f.pool[k].length / n; } return o; }
    gods(set) { return set.tiers ? [] : GOD[set.id] || GOD[set.prof] || []; }
    godPack(set, f, [, kind, spec]) {
      const out = [], used = new Set(), sh = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, top = f.pool.sar || f.pool.sir || [], art = f.pool.ar || f.pool.ir || [], add = (c) => { if (c && !used.has(c.id)) { used.add(c.id); out.push({ c, r: 0 }); } }, lines = sh(LINES);
      for (const t of spec.split(' ')) { const [k, n = 1] = t.split('*'); if (k === 'line') { const l = lines.pop(); l.forEach((x, i) => add((i < 2 ? art : top).find((c) => c.n === x))); } else if (k === 'eevee' || k === 'eev3') for (const x of sh(EEV).slice(0, k === 'eev3' ? 3 : 9)) add(top.find((c) => c.n === x)); else for (let i = 0; i < n; i++) { const l = f.pool[k]; if (l) out.push({ c: this.pick(l, used), r: 0 }); } }
      out[kind] = true; return out;
    }
    rates(set) { const o = this.baseRates(set), by = {}; for (const [x, k] of this.gods(set)) by[k] = (by[k] || 0) + x; return [...o, ...Object.entries(by).map(([k, x]) => [k, x, 0])].sort((a, b) => b[1] - a[1]); }
    baseRates(set) { if (set.tiers) return Object.entries(this.cnRates(set)).map(([k, x]) => [k, x, set.printed ? 2 : 0]).sort((a, b) => b[1] - a[1]); const f = this.files.get(set.id), e = set.lang === 'en' ? Odds.en(set) : { r: this.jpRates(set), m: set.lang === 'ja' ? Odds.jp(set).m : [] }; return Object.entries(e.r).filter(([k]) => !f || f.pool[k]).map(([k, x]) => [k, k === 'h' && f && !f.pool.r ? Math.max(x, .85) : x, e.m.includes(k)]).sort((a, b) => b[1] - a[1]); }
    pick(list, used) { for (let i = 0; i < 12; i++) { const c = list[Math.floor(this.rnd() * list.length)]; if (!used.has(c.id) || i === 11) { used.add(c.id); return c; } } }
    roll(set, hits) {
      const f = this.cards(set); if (!f) return null; const { pool, rev } = f, used = new Set(), out = [], put = (k, r) => { const l = r ? rev[k] : pool[k]; if (l) out.push({ c: this.pick(l, used), r: r ? 1 : 0 }); return !!l; }, one = (keys) => { for (const k of keys) if (put(k)) return true; return false; };
      { let x = this.rnd(); for (const e of this.gods(set)) if ((x -= e[0]) < 0) return this.godPack(set, f, e); } if (hits === 'god') hits = null;
      const draw = (r, keys) => { let x = this.rnd(); for (const k of keys) if (r[k] && pool[k] && (x -= r[k]) < 0) return k; return ''; };
      const revs = () => { if (!rev.c && !rev.u && !rev.r) return one(['c', 'u', 'r', 'h']); let x = this.rnd() * 10; const k = x < 5.4 ? 'c' : x < 8.6 ? 'u' : x < 9.5 ? 'r' : 'h'; return put(rev[k] ? k : rev.c ? 'c' : 'r', 1); };
      if (set.tiers) { const any = (ks) => { const l = ks.map((k) => pool[k] || []), n = l.reduce((a, x) => a + x.length, 0); let i = Math.floor(this.rnd() * n); for (const x of l) if (i < x.length) { const c = x[i]; out.push({ c, r: 0 }); return; } else i -= x.length; }, size = set.box[1], [first, ...rest] = set.tiers, foil = size * (1 - first[0]), F = Math.floor(foil + 1e-6) + (this.rnd() < (foil + 1e-6) % 1 ? 1 : 0), all = rest.reduce((a, t) => a + t[0], 0); for (let i = 0; i < size - F; i++) any(first[1]); const got = []; for (let i = 0; i < F; i++) { let x = this.rnd() * all; const j = rest.findIndex((t) => (x -= t[0]) < 0); got.push(j < 0 ? 0 : j); } for (const j of got.sort()) any(rest[j][1]); return out; }
      if (set.lang !== 'en') {
                const size = set.box[1], r = this.jpRates(set), h = hits != null ? hits.split(' ').filter(Boolean) : Object.keys(r).filter((k) => this.rnd() < r[k]), good = h.filter((k) => pool[k] || k === 'master' || k === 'sar').map((k) => pool[k] ? k : pool.sr ? 'sr' : 'rr').slice(0, size - 2);
        const extra = pool.pik ? ['pik'] : pool.ball && size > 5 ? ['ball'] : pool.mir ? ['mir'] : []; if (!good.length) extra.push(pool.r ? 'r' : pool.h ? 'h' : 'c'); const low = size - good.length - extra.length;
        for (let i = 0; i < low; i++) one(i < Math.ceil(low * .7) ? ['c', 'u'] : ['u', 'c']); for (const k of extra) one([k, 'c']); for (const k of good.sort((a, b) => RARE[a] - RARE[b])) one([k, 'r', 'c']); return out;
      }
      const { r } = Odds.en(set), era = set.era;
      if (pool.pik) { for (let i = 0; i < 2; i++) one(['c', 'u']); one(['u', 'c']); one(['pik']); put(draw(r, ['rr']) || 'r'); one([draw(r, ['rgb', 'fut', 'sir', 'cc', 'ir']) || 'r', 'c']); return out; }
      if (SIZE[set.id]) { for (let i = 0; i < SIZE[set.id] - 1; i++) one(['h', 'r', 'c']); one([draw(r, ['sec', 'v', 'cc', 'fa', 'vmax']) || 'h', 'r']); return out; }
      if (era === 'sv' || era === 'me') {
        for (let i = 0; i < 4; i++) one(['c', 'u']); for (let i = 0; i < 3; i++) one(['u', 'c']);
        const a = draw(r, ['ace', 'sh', 'ball']), b = draw(r, ['bwr', 'mhr', 'hr', 'sir', 'mar', 'shu', 'ir', 'master']); a ? put(a) : revs(); b ? put(b) : revs(); put(draw(r, ['ur', 'rr'])) || one(['r', 'h', 'u']);
      } else {
        const wotc = era === 'wotc', com = wotc ? 7 : 5, unc = era === 'ex' || era === 'ecard' ? 2 : 3; for (let i = 0; i < com; i++) one(['c', 'u']); for (let i = 0; i < unc; i++) one(['u', 'c']);
        if (!wotc) { const a = draw(r, ['tg', 'sh', 'shh', 'rad', 'amz', 'pri', 'brk', 'ace']); a ? put(a) : revs(); }
        put(draw(r, ['altx', 'sec', 'alt', 'fa', 'shu', 'cc', 'vmax', 'star', 'v', 'h'])) || one(['r', 'h', 'u']);
      }
      return out;
    }

    // ---- ripping
    // Seconds per card for the machine that swipes, and what an audience adds when you do a whole pack by hand
    swipe() { return .55 * .83 ** this.lv('fast'); }
    byHand(r) { const x = r.tip * .36 * this.lv('touch'); this.s.cash += x; this.s.st.tips += x; return x; }
    fanUp() { return (1 + .3 * this.lv('cam')) * 1.3 ** this.lv('fest'); }
    // Viewers pay a base that grows with your stream, and cover part of what the pack cost
    tip(set, m) {
      const l = (x) => this.lv(x), base = 5 * (1 + .25 * Math.log10(1 + this.s.fans / 60) + .1 * l('light') + .16 * l('chan') + .25 * l('fest')), share = .1 + .03 * l('mic') + .048 * l('chan') + .05 * l('fest');
      return (base * Math.min(1, (set.pack / 5) ** .7) * (1 + this.bonus()) + share * set.pack) * (this.s.hype > 0 ? 1.25 : 1) * (1 + .0008 * l('streak') * (this.s.run || 0)) * (1 + .0016 * l('club') * Math.min(100, this.doneN())) * (set.lang === 'en' ? 1 : 1 + .1 * l('lang2')) * (LINE.indexOf(set.era) >= 4 ? 1 + .12 * l('retro') : 1) * (1 + .4 * l('tour')) * (1 + .004 * l('table') * (LIM.multi[l('multi')] - 1)) * (m ? 1 + .1 * l('mcam') : 1) * (1 + .04 * l('hi5') * (this.mates || 0)) * (1 + (this.crew || 0));
    }
    // Rip the next pack in the pile. "peek" gives the cards; they are yours at once
    rip() {
      const q = this.s.packs[0]; if (!q) return null; const set = this.byKey.get(q.k), got = this.roll(set, q.h ? q.h[0] : null); if (!got) return null;
      if (q.h) q.h.shift(); if (!--q.n) this.s.packs.shift(); this.s.run = Math.min(100, (this.s.run || 0) + 1); this.s.runT = 12; return this.keep(set, got, q.pic);
    }
    // What comes out of a pack is yours: cards, tips and fans. m: the machine that ripped it, if it was one
    keep(set, got, pic, m) {
      const s = this.s, st = s.st, big = this.rnd() < .008 * this.lv('whale'), sub = this.lv('sub') && (st.packs + 1) % 25 === 0, by = st.by[set.key] = st.by[set.key] || { n: 0 }; let tip = this.tip(set, m) * (big ? 10 : 1) * (sub ? 1 + 3 * this.lv('sub') : 1), fans = (set.pack / 5) ** .35, value = 0, sold = 0; by.n++; st.packs++; for (const k of ['god', 'demi']) if (got[k]) { by[k] = (by[k] || 0) + 1; st[k] = (st[k] || 0) + 1; }
      const cards = got.map(({ c, r }) => { const v = this.worth(set, c, r), k = r ? 'rev' : c.k; if (k !== 'c' && k !== 'u' && k !== 'rev' && k !== 'g1') by[k] = (by[k] || 0) + 1; if (v > 1.5) fans += v ** .55 * (1 + .5 * this.lv('clip')); value += v; const x = this.take(set, c, r, v); sold += x.sold; if (x.isNew) tip += .07 * this.lv('first') * v; if (!st.best || v > st.best.v) st.best = { k: set.key, id: c.id, r, v, n: c.n }; if (v >= 25 && this.lv('hype')) s.hype = Math.max(s.hype, 25 * this.lv('hype')); return { set, c, r, v, isNew: x.isNew, sold: x.sold, st: x.st }; });
      const more = this.rnd() < .016 * this.lv('extra'); if (more) { if (m) { m.q++; m.h?.push(null); } else this.addPacks(set, 1, null, pic); st.extra = (st.extra || 0) + 1; } if (big) st.big = (st.big || 0) + 1; const full = cards.some((x) => x.isNew) ? this.finish(set) : 0; this.check(set); fans *= this.fanUp(); s.fans += fans; s.cash += tip; st.tips += tip; return { set, cards, tip, fans, value, sold, big, sub, more, pic: pic || set.pic, full, god: !!got.god, demi: !!got.demi };
    }
    take(set, c, r, v) {
      const s = this.s, book = s.c[set.key] = s.c[set.key] || {}, id = c.id + (r ? 'r' : ''), had = book[id], isNew = !had, n = had ? had[0] + had[1] + had[2] : 0; let st = 0;
      const ls = LIM.asell[this.lv('asell') - 1] || 0; if (n > 0 && v < ls && !s.set.noSell) { const sold = v * COND[this.lv('aslv') && v >= LIM.aslv[this.lv('aslv') - 1] ? 1 : 0] * this.rate(); s.cash += sold; s.st.sold += sold; return { isNew: false, sold, st: 0 }; }
      if (this.lv('atop') && v >= LIM.atop[this.lv('atop') - 1] && s.cash >= .15) { st = 2; s.cash -= .15; } else if (this.lv('aslv') && v >= LIM.aslv[this.lv('aslv') - 1] && (s.slv || s.cash >= .02)) { st = 1; if (s.slv) s.slv--; else s.cash -= .02; }
      const e = had || (book[id] = [0, 0, 0, 0]); e[st]++; e[3] = round(v); if (isNew) this.mark(set); if (this.sum.v != null) this.sum.v += v * COND[st];
      if (st === 2 && this.lv('agrade') && v >= LIM.agrade[this.lv('agrade') - 1] && n > 0 && this.worthIt(set, v, id) > 0) this.submit(set, c, r); return { isNew, sold: 0, st };
    }

    // ---- aims and finished sets
    most() { let m = 0; for (const k in this.s.c) m = Math.max(m, this.progress(this.byKey.get(k))); return m; }
    goal() { const x = GOALS[this.s.goal || 0]; return x ? { id: x[0], pay: x[1], done: !!x[2](this) } : null; }
    claim() { const x = this.goal(); if (!x?.done) return 0; this.s.goal = (this.s.goal || 0) + 1; this.s.cash += x.pay; return x.pay; }
    // A finished master set pays a quarter of what it is worth, once
    // A master set pays for good: money every second, and more from tips and visitors. It stays yours, even when you sell cards from it later
    pays(set) { const f = this.files.get(set.id); if (!f) return 0; let v = 0; for (const c of f.cards) v += this.worth(set, c, 0) + (c.rev ? this.worth(set, c, 1) : 0); return round(Math.max(.1, v * 2e-4)); }
    finish(set) { const s = this.s; s.full = s.full || {}; s.inc = s.inc || {}; if (!this.files.get(set.id)) return 0; if (s.full[set.key]) { if (!s.inc[set.key]) s.inc[set.key] = this.pays(set); return 0; } if (this.owned(set) < this.size(set)) return 0; s.full[set.key] = 1; this.dirty = true; return s.inc[set.key] = this.pays(set); }
    setPay() { let x = 0; for (const k in this.s.inc || {}) x += this.s.inc[k]; return x * (1 + .3 * this.lv('party')); }

    // ---- sets
    // What you have of every rarity in a set: [rarity, have, total], the common ones first
    tally(set) { this.tal = this.tal || {}; if (this.tal[set.key]) return this.tal[set.key]; const f = this.files.get(set.id); if (!f) return null; const own = new Set(Object.keys(this.s.c[set.key] || {})); for (const l of [this.s.slabs, this.s.at]) for (const x of l) if (x.k === set.key) own.add(x.id); const o = {}, add = (k, id) => { const e = o[k] = o[k] || [k, 0, 0]; e[2]++; if (own.has(id)) e[1]++; }; for (const c of f.cards) { add(c.k, String(c.id)); if (c.rev) add('rev', c.id + 'r'); } const at = (k) => k === 'rev' ? 1.5 : k === 'c' ? -2 : k === 'u' ? -1 : RARE[k]; return this.tal[set.key] = Object.values(o).sort((a, b) => at(a[0]) - at(b[0]) || b[2] - a[2]); }
    // What the cards of one pack are worth on average, sold one by one
    ev(set) { const f = this.files.get(set.id); if (!f) return null; if (set.mean == null) { let v = 0; for (const [k, x] of this.baseRates(set)) if (RARE[k] >= 3 && f.pool[k]) v += x * f.pool[k].reduce((a, c) => a + this.worth(set, c, 0), 0) / f.pool[k].length; let low = 0; for (let i = 0; i < 60; i++) for (const { c, r } of this.roll(set, null) || []) if (r || RARE[c.k] < 3) low += this.worth(set, c, r); set.mean = v + low / 60; } return set.mean * this.rate() * .8; }
    mark(set) { this.dirty = true; if (this.tal) delete this.tal[set.key]; if (this.done) delete this.done[set.key]; }
    owned(set) { const b = this.s.c[set.key]; let n = b ? Object.keys(b).length : 0; const seen = new Set(b ? Object.keys(b) : []); for (const x of this.s.slabs) if (x.k === set.key && !seen.has(x.id)) { seen.add(x.id); n++; } for (const x of this.s.at) if (x.k === set.key && !seen.has(x.id)) { seen.add(x.id); n++; } return n; }
    size(set) { const f = this.files.get(set.id); return f ? f.master : set.m || set.n; }
    progress(set) { this.done = this.done || {}; return this.done[set.key] ?? (this.done[set.key] = Math.min(1, this.owned(set) / this.size(set))); }
    bonus() { if (this.dirty) { let b = 0, full = 0; const keys = new Set([...Object.keys(this.s.full || {}).filter((k) => this.byKey.has(k)), ...Object.keys(this.s.c), ...this.s.slabs.map((x) => x.k)]); for (const k of keys) { const p = this.s.full?.[k] ? 1 : this.progress(this.byKey.get(k)); for (const [at, x] of STEPS) if (p >= at) b += x; if (p >= 1) full++; } this.sum.b = b; this.sum.full = full; this.dirty = false; } return this.sum.b * (1 + .2 * this.lv('bind')); }
    has(set, id) { return !!this.s.c[set.key]?.[id] || this.s.slabs.some((x) => x.k === set.key && x.id === id) || this.s.at.some((x) => x.k === set.key && x.id === id); }

    // ---- selling and protecting
    rate() { return .75 + .025 * this.lv('store'); }
    gone(set, id) { delete this.s.c[set.key][id]; if (!Object.keys(this.s.c[set.key]).length) delete this.s.c[set.key]; this.mark(set); this.sum.v = null; }
    sell(set, id, st) { const e = this.s.c[set.key]?.[id]; if (!e || !e[st]) return 0; const x = e[3] * COND[st] * this.rate(); e[st]--; this.s.cash += x; this.s.st.sold += x; this.sum.v = null; if (!(e[0] + e[1] + e[2])) this.gone(set, id); return x; }
    doubles(max = Infinity, only) { let n = 0, v = 0; for (const k in this.s.c) if (!only || only.key === k) for (const id in this.s.c[k]) { const e = this.s.c[k][id], x = e[0] + e[1] + e[2]; if (x < 2 || e[3] >= max) continue; let keep = 1; for (const st of [2, 1, 0]) { const m = e[st] - Math.min(keep, e[st]); keep -= Math.min(keep, e[st]); n += m; v += m * e[3] * COND[st]; } } return { n, v: v * this.rate() }; }
    sellDoubles(max = Infinity, only) { const r = this.doubles(max, only); for (const k in this.s.c) if (!only || only.key === k) for (const id in this.s.c[k]) { const e = this.s.c[k][id]; if (e[0] + e[1] + e[2] < 2 || e[3] >= max) continue; let keep = 1; for (const st of [2, 1, 0]) { const m = Math.min(keep, e[st]); e[st] = m; keep -= m; } } this.s.cash += r.v; this.s.st.sold += r.v; this.sum.v = null; return r; }
    protect(set, id, to) { const e = this.s.c[set.key]?.[id], free = to === 1 && this.s.slv > 0, cost = free ? 0 : [0, .02, .15][to]; if (!e || !this.lv(['', 'slv', 'top'][to]) || this.s.cash < cost) return false; const from = to === 2 ? (e[1] ? 1 : 0) : 0; if (!e[from]) return false; e[from]--; e[to]++; if (free) this.s.slv--; this.s.cash -= cost; this.sum.v = null; return true; }
    // Everything above a price, in one go
    protectAll(to, min) { let n = 0; for (const k in this.s.c) for (const id in this.s.c[k]) if (this.s.c[k][id][3] >= min) while (this.protect(this.byKey.get(k), id, to)) n++; return n; }
    buyPrice(set, c, r) { return Math.max(.1, round(this.worth(set, c, r) * (1.25 - .05 * this.lv('sdeal')))); }
    buySingle(set, c, r) { const p = this.buyPrice(set, c, r); if (!this.lv('single') || !this.setOpen(set) || this.s.cash < p) return false; this.s.cash -= p; const id = c.id + (r ? 'r' : ''), b = this.s.c[set.key] = this.s.c[set.key] || {}; (b[id] = b[id] || [0, 0, 0, round(this.worth(set, c, r))])[1]++; this.mark(set); this.sum.v = null; this.check(set); return true; }
    missing(set) { const f = this.cards(set), out = []; if (f) for (const c of f.cards) { if (!this.has(set, String(c.id))) out.push([c, 0]); if (c.rev && !this.has(set, c.id + 'r')) out.push([c, 1]); } return out; }

    // ---- grading
    old(set) { return ['wotc', 'ecard', 'ex', 'dp', 'hgss'].includes(set.era); }
    // What PSA really gives and what a graded card is worth next to a loose one, by age. Shares and rates: CardTrack, Pokémon card grading guide, 28 December 2026 (CC BY 4.0), 6,610 English cards; how it changes with price and for Japanese cards is fitted to their tables
    psa(set) { return PSA[AGE[set.era] ?? 3]; }
    gradeOdds(set) { const t = Math.min(.85, this.psa(set).gem * (1 + .16 * this.lv('eye'))); return [[10, t], [9, (1 - t) * .6], [8, (1 - t) * .29], [7, (1 - t) * .11]]; }
    // id: a well-known card can have its own measured prices for a 10 and a 9
    slab(set, v, g, id) { const own = !/r$/.test(id) && this.graded[id]; if (own && set.lang === 'en' && g > 8) return round(Math.max(v, own[10 - g])); const [at, pow, least, floor] = this.psa(set)[g] || this.psa(set)[7], far = set.lang === 'en' ? 1 : { 10: .42, 9: .62, 8: .75, 7: .85 }[g]; const x = Math.max(floor * (set.lang === 'en' ? 1 : .6), v * Math.max(least, at * (Math.max(v, .5) / 10) ** pow * far)); return round(own && set.lang === 'en' ? Math.min(x, own[1] * (g === 8 ? .85 : .7)) : x); }
    // PSA asks more for dearer cards: its price levels of December 2026, shipping included; above the last level a share of the value
    fee(v, set, id) { const top = this.slab(set, v, 10, id); return round((top <= 500 ? 39.99 : top <= 1000 ? 59.99 : top <= 1500 ? 79.99 : top <= 2500 ? 199 : Math.max(299, top * .04)) * (1 - .08 * this.lv('subs'))); }
    // On average, is sending this card in worth it?
    worthIt(set, v, id) { return this.gradeOdds(set).reduce((a, [g, p]) => a + p * this.slab(set, v, g, id), 0) - this.fee(v, set, id) - v; }
    slots() { return 5 + 8 * this.lv('gslot'); }
    time() { return 120 * .7 ** this.lv('gfast'); }
    // The first raw copy of a card belongs in the binder, so only doubles can be sent in
    submit(set, c, r) { const id = c.id + (r ? 'r' : ''), e = this.s.c[set.key]?.[id]; if (!e || !e[2] || e[0] + e[1] + e[2] < 2 || !this.lv('grade') || this.s.at.length >= this.slots() || this.s.cash < this.fee(e[3], set, id)) return false; this.s.cash -= this.fee(e[3], set, id); e[2]--; this.s.at.push({ k: set.key, id, v: e[3], n: c.n, t: this.time() }); if (!(e[0] + e[1] + e[2])) { delete this.s.c[set.key][id]; } this.mark(set); this.sum.v = null; return true; }
    back(x) { const set = this.byKey.get(x.k); let r = this.rnd(), g = 7; for (const [n, p] of this.gradeOdds(set)) if ((r -= p) < 0) { g = n; break; } const s = { sid: this.s.sid++, k: x.k, id: x.id, n: x.n, g, v: this.slab(set, x.v, g, x.id), raw: x.v }; this.s.slabs.push(s); this.s.st.grades[g] = (this.s.st.grades[g] || 0) + 1; this.mark(set); this.sum.v = null; return s; }
    slabPay(x) { return x.v * this.rate() * (x.g === 10 ? 1 + .06 * this.lv('pop') : 1); }
    sellSlab(sid) { const i = this.s.slabs.findIndex((x) => x.sid === sid); if (i < 0) return 0; const [x] = this.s.slabs.splice(i, 1), v = this.slabPay(x); this.s.cash += v; this.s.st.sold += v; this.mark(this.byKey.get(x.k)); this.sum.v = null; return v; }

    // Graded cards up to a grade and under a price. When there is no raw copy in the binder, the best slab stays
    slabsTo(grade, max = Infinity) { const keep = new Map(); for (const x of this.s.slabs) if (!this.s.c[x.k]?.[x.id]) { const b = keep.get(x.k + x.id); if (!b || x.v > b.v) keep.set(x.k + x.id, x); } const l = this.s.slabs.filter((x) => x.g <= grade && x.v < max && keep.get(x.k + x.id) !== x); return { l, n: l.length, v: l.reduce((a, x) => a + this.slabPay(x), 0) }; }
    sellSlabs(grade, max) { const r = this.slabsTo(grade, max), out = new Set(r.l); if (!r.n) return r; this.s.slabs = this.s.slabs.filter((x) => !out.has(x)); this.s.cash += r.v; this.s.st.sold += r.v; for (const k of new Set(r.l.map((x) => x.k))) this.mark(this.byKey.get(k)); this.sum.v = null; return r; }

    // ---- upgrades
    cost(id) { const u = Tree.by[id], l = this.lv(id); return l >= u.max ? Infinity : this.dear(u.cost * u.grow ** l); }
    // Late upgrades get dearer than their list price, as your income runs away by then. Always a price that reads well
    dear(x) { x = x < 1500 ? x * .8 : 1200 * (x / 1500) ** 1.3; const k = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return Math.round(x / k) * k; }
    ready(id) { const u = Tree.by[id]; return (!u.coop || !!this.coop) && u.need.every((x) => this.lv(x)) && this.setsFor(u) >= (u.sets?.[1] || 0); }
    // Some upgrades ask for finished sets as well: of one era, or any at all
    setsFor(u) { if (!u.sets) return 0; const [e, n] = u.sets, r = e ? this.road.get('en')[e] || [] : null; return Math.min(n, r ? this.doneIn(r) : this.doneN()); }
    upgrade(id) { const c = this.cost(id); if (!this.ready(id) || this.s.cash < c) return false; this.s.cash -= c; this.s.st.spentUp += c; this.s.up[id] = this.lv(id) + 1; this.openSets(); if (id === 'scout') for (const s of this.sets) if (this.s.st.by[s.key]) this.check(s); return true; }

    // ---- time
    value() { if (this.sum.v == null) { let v = 0; for (const k in this.s.c) for (const id in this.s.c[k]) { const e = this.s.c[k][id]; v += e[3] * (e[0] * COND[0] + e[1] * COND[1] + e[2]); } let g = 0; for (const x of this.s.slabs) g += x.v; v += g; for (const x of this.s.at) v += x.v; this.sum.v = v; this.sum.g = g; } return this.sum.v; }
    perSec() { return ((this.lv('spons') ? .0025 * this.s.fans ** .6 * 1.8 ** (this.lv('spons') - 1) * (1 + .3 * this.lv('merch')) : 0) + (this.lv('shelf') ? 1.5 ** (this.lv('shelf') - 1) * .001 * (this.value() + .5 * this.lv('wall') * (this.sum.g || 0)) ** .85 : 0) + this.setPay()) * (1 + this.bonus()) * (1 + (this.crew || 0)); }
// Packs a second when you autorip on all your mats; every machine runs at a share of that
    mySpeed() { return LIM.multi[this.lv('multi')] / (10 * this.swipe() * 1.15 + .9); }
    places() { return this.lv('arip') ? 4 + 2 * this.lv('hall') : 0; }
    machCost() { return Math.round(400 * 2.6 ** this.s.mach.length); }
    newMach(p) { return { p: p || '', l: 1, on: 1, a: 0, q: 0, n: 0, sp: 0, got: 0, v: 0 }; }
    buyMach() { const c = this.machCost(); if (this.s.mach.length >= this.places() || this.s.cash < c) return false; this.s.cash -= c; this.s.st.spentUp += c; const last = this.s.mach.at(-1)?.p || this.shelf[this.sets.findIndex((x) => x.key === (this.s.packs[0]?.k || Object.keys(this.s.st.by).filter((k) => this.s.open[k]).pop()))]?.find((x) => x.kind === 'pack')?.key || [...this.prod.values()].find((x) => x.kind === 'pack' && this.open(x))?.key; this.s.mach.push(this.newMach(last)); return true; }
    machPct(m) { return (.1 + .05 * (m.l - 1)) * (1 + .0625 * this.lv('bud')) * (1 + .25 * this.lv('plant')) * (1 + .04 * this.lv('crewm') * (this.mates || 0)); }
    machSpeed(m) { return this.mySpeed() * this.machPct(m); }
    machTop() { return 9 + 2 * this.lv('gears'); }
    machUp(m) { return m.l >= this.machTop() ? Infinity : Math.round(150 * 2.6 ** (m.l - 1)); }
    upMach(i) { const m = this.s.mach[i], c = this.machUp(m); if (this.s.cash < c) return false; this.s.cash -= c; this.s.st.spentUp += c; m.l++; return true; }
    // What a machine can take: packs, and with the unpacking line everything sealed that holds packs
    takes(p) { return this.open(p) && (p.kind === 'pack' || this.lv('unbox') > 0 && !p.inner); }
    // Packs already in the hopper go to your table
    setMach(i, key) { const m = this.s.mach[i], p = this.prod.get(key); if (!p || !this.takes(p)) return; const old = this.prod.get(m.p); if (m.q && old && m.p !== key) this.addPacks(old.set, m.q, m.h); if (m.p !== key) { m.q = 0; delete m.h; } m.p = key; m.st = ''; }
    // One pack out of a machine; it buys the next product by itself, but leaves you the money you want to keep
    work(m, i) {
      const p = this.prod.get(m.p), s = this.s; if (!p || !this.takes(p)) { m.st = 'cash'; return null; } if (!this.cards(p.set)) return null; if (!m.q) { const c = this.price(p, 1, 1); if (s.cash - c < (s.keep || 0)) { m.st = 'cash'; return null; } s.cash = round(s.cash - c); s.st.spent = round(s.st.spent + c); m.sp += c; m.q = p.n; if (p.set.lang !== 'en' && !p.set.tiers && p.kind === 'box') m.h = this.fillBox(p.set, p.n); else delete m.h; }
      const got = this.roll(p.set, m.h ? m.h.shift() : null); if (!got) return null; m.q--; m.st = ''; const r = this.keep(p.set, got, p.id, m), best = r.cards.reduce((a, x) => x.v > a.v ? x : a); m.n++; m.nw = (m.nw || 0) + r.cards.filter((x) => x.isNew).length; m.got += r.tip + r.sold; m.v += r.value; if (!m.b || best.v > m.b.v) m.b = { k: p.set.key, id: best.c.id + (best.r ? 'r' : ''), n: best.c.n, v: best.v }; r.m = i; if (m.then && !m.q && this.lv('fore')) this.moveOn(m, i); return r;
    }
    // The foreman sends a machine to the next set when its job is done
    moveOn(m, i) {
      const s = this.prod.get(m.p).set, ok = (x) => m.then === 'goals' ? this.s.done[x.key] : this.s.full[x.key]; if (!ok(s)) return; const busy = new Set(this.s.mach.map((x) => this.prod.get(x.p)?.set)), l = []; for (const x of this.sets) { if (!this.s.open[x.key] || ok(x)) continue; const p = this.shelf[x.i].filter((y) => y.kind === 'pack').sort((a, b) => a.price - b.price)[0]; if (p) l.push(p); }
      l.sort((a, b) => busy.has(a.set) - busy.has(b.set) || (m.then === 'full' ? this.progress(b.set) - this.progress(a.set) : 0) || a.price - b.price); if (!l.length) return; this.setMach(i, l[0].key); this.news.push(['move', l[0].set, i]);
    }
    // Lets time pass; "budget" is the most packs to open in this step
    // lead: false when somebody else in your shared shop runs the machines, the visitors and the grader
    tick(dt, budget = 200, lead = true) {
      const s = this.s, ev = { money: 0, ripped: [], back: [] }; s.hype = Math.max(0, (s.hype || 0) - dt); if (s.run && (s.runT -= dt) <= 0) s.run = 0; if (!lead) { for (const x of s.at) x.t = Math.max(0, x.t - dt); return ev; } ev.money = this.perSec() * dt; s.cash += ev.money; if (this.lv('mail') && !s.gift) { s.mailT = (s.mailT ?? 60) - dt; if (s.mailT <= 0) { s.gift = this.parcel(); s.mailT = this.mailTime(); } }
      for (const x of s.at) x.t -= dt; for (let i = s.at.length - 1; i >= 0; i--) if (s.at[i].t <= 0) ev.back.push(this.back(s.at.splice(i, 1)[0]));
      if (this.lv('stock')) for (const k in s.auto) { const p = this.prod.get(k); if (p && !s.stock[k] && s.packs.reduce((a, q) => a + (q.k === p.set.key ? q.n : 0), 0) < LIM.multi[this.lv('multi')] && s.cash >= this.price(p) * 1.05) this.buy(k, Math.max(1, Math.min(500, Math.floor(LIM.multi[this.lv('multi')] * 3 / this.packsIn(p))))); }
s.mach.forEach((m, i) => { if (!m.on || !m.p) { m.a = 0; return; } m.a += dt * this.machSpeed(m); while (m.a >= 1) { if (budget-- <= 0) { m.a = Math.min(m.a, 1); break; } const r = this.work(m, i); if (!r) { m.a = Math.min(m.a, 1); break; } ev.ripped.push(r); m.a--; } });
      return ev;
    }
    // A fan sends you something sealed. It waits on the table until you open it
    mailTime() { return 420 * .82 ** (this.lv('mail') - 1); }
    parcel() { const top = Math.max(12, this.tip(this.sets.find((s) => this.setOpen(s)) || this.sets[0]) * (6 + 5 * this.lv('mail'))), l = [...this.prod.values()].filter((p) => this.open(p) && p.price <= top).sort((a, b) => b.price - a.price).slice(0, 12); return l.length ? l[Math.floor(this.rnd() * l.length)].key : ''; }
    takeGift() { const k = this.s.gift, p = this.prod.get(k); this.s.gift = ''; if (!p) return null; if (p.kind === 'pack') this.addPacks(p.set, 1, null, p.id); else this.s.stock[k] = (this.s.stock[k] || 0) + 1; this.s.st.gifts = (this.s.st.gifts || 0) + 1; return p; }
    nightHours() { return 1 + 3 * this.lv('night'); }
    broke() { if (this.s.packs.length || Object.keys(this.s.stock).length) return false; let min = Infinity; for (const p of this.prod.values()) if (p.kind === 'pack' && this.open(p)) min = Math.min(min, this.price(p)); return this.s.cash < min; }
    job() { const x = .5 + .02 * this.s.fans ** .5; this.s.cash += x; return x; }
  }
  const O = { LINE, GOALS, Game, fresh, RARE, LIM, STEPS, COND, UNLOCK, ERAS };
  if (typeof module !== 'undefined') module.exports = O; else root.Core = O;
})(globalThis);
