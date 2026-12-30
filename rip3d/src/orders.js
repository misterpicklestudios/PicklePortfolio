// Orders from shops. Every order you finish makes your name bigger; a bigger name brings bigger orders that pay better. There is no end to it.
// Order: { oid, who, l: lines, flat, xp, gold, due }. Line: { k: kind, s: set, n: wanted, g: delivered, u: price each, m: limit in value, f: part of the value, v: value delivered }
import Core from './rules/core.js';
const { RARE } = Core, round = (x) => Math.round(x * 100) / 100;
export const TITLES = [[1, 'Kitchen table'], [3, 'Market stall'], [6, 'Corner shop'], [10, 'Town supplier'], [15, 'Regional wholesaler'], [21, 'National distributor'], [28, 'Continental supplier'], [36, 'World supplier'], [46, 'Household name'], [60, 'The Pickle Empire']];
export const WHO = ['The Corner Binder', 'Dragon’s Attic', 'Toploader Tom', 'Second Edition', 'Café Crit', 'The Holo Bar', 'Kids’ Club Oak Lane', 'Mint & Co', 'Card Barn', 'Rainy Day Games', 'The Lucky Sleeve', 'Pull Street', 'Grandma’s Toys', 'The Sorting Shed', 'Booster Bakery', 'Night Market 24', 'The Long Box', 'Crackle & Foil', 'Harbour Hobby', 'Brine Brothers', 'Station Kiosk', 'The Tin Man', 'School Fair Committee', 'Gherkin Games'];
export const titleAt = (r) => TITLES.filter((x) => x[0] <= r).at(-1)[1], nextTitle = (r) => TITLES.find((x) => x[0] > r) || null;
export const co0 = () => ({ r: 1, xp: 0, done: 0, made: 0, act: [], off: [], t: 0, auto: 1 });
const GROW = 1.2;
export const Orders = {
  get co() { return this.w.co; },
  oslots() { return 2 + this.lv('tslot'); },
  // What a good name does to every price
  opay() { return (1 + .05 * (this.co.r - 1)) * (1 + .06 * this.lv('thag')); },
  obonus() { return .3 + .06 * this.lv('tfast'); },
  oneed(r = this.co.r) { return Math.min(10, 2 + Math.floor(r / 3)); },
  // The loose pack of a set you can buy now, the cheapest one
  packOf(s) { return this.shelf[s.i].filter((p) => p.kind === 'pack' && this.open(p)).sort((a, b) => a.price - b.price)[0] || null; },
  cheap() { const k = Object.keys(this.s.open).length; if (this._ch?.k !== k) { let b = null; for (const s of this.sets) if (!s.promo && this.setOpen(s)) { const p = this.packOf(s); if (p && (!b || p.price < b.price)) b = p; } this._ch = { k, p: b }; } return this._ch.p; },
  onew() {
    const c = this.co, r = c.r, big = GROW ** Math.min(90, r - 1), pay = this.opay(), l = this.sets.filter((s) => !s.promo && this.setOpen(s) && this.packOf(s)), cheap = this.cheap(); if (!l.length || !cheap) return null;
    const own = l.filter((s) => this.s.c[s.key] || this.s.packs.some((p) => p.k === s.key)).slice(0, 12), one = (a) => a[Math.floor(this.rnd() * a.length)], gold = r >= 5 && this.rnd() < .12, parts = r >= 16 && this.rnd() < .25 ? 3 : r >= 8 && this.rnd() < .4 ? 2 : 1, kinds = [['c', 4], ...(r >= 2 ? [['a', 2]] : []), ...(r >= 3 ? [['p', 2]] : []), ...(r >= 4 ? [['h', 1.5]] : []), ...(r >= 5 && this.lv('slv') ? [['z', 1]] : []), ...(r >= 7 ? [['v', 1.2]] : [])], lines = [];
    while (lines.length < parts) {
      let x = this.rnd() * kinds.reduce((a, k) => a + k[1], 0), k = 'c'; for (const [q, w] of kinds) { if ((x -= w) < 0) { k = q; break; } } const s = own.length && this.rnd() < (this.lv('fplan') ? .4 : .92) ? one(own) : one(l), pack = this.packOf(s).price, size = (b) => { const n = Math.max(1, b * big * (.8 + this.rnd() * .5) / parts ** .7), g = n >= 1000 ? 50 : n >= 200 ? 10 : n >= 40 ? 5 : 1; return Math.max(1, Math.round(n / g) * g); };
      const L = { k, n: 0, g: 0 }; if (k === 'c') Object.assign(L, { s: s.key, n: size(18), u: .045 * pack * pay }); if (k === 'a') Object.assign(L, { n: size(28), u: .04 * cheap.price * pay }); if (k === 'z') Object.assign(L, { n: size(16), u: (.055 * cheap.price + .04) * pay }); if (k === 'p') Object.assign(L, { s: s.key, n: size(2.5), u: pack * (1.1 + Math.min(.3, .01 * r)) * (1 + .02 * this.lv('thag')) }); if (k === 'h') Object.assign(L, { n: size(1.6), f: round(1.05 * Math.sqrt(pay)), v: 0 }); if (k === 'v') { const m = one([2, 2, 5, ...(r > 14 ? [10] : [])]); Object.assign(L, { n: size(2.4 / (m / 2) ** .8), m, f: round(1.1 * Math.sqrt(pay)), v: 0 }); }
      if ('caz'.includes(k)) L.m = round(Math.max(1, L.u * 2.5)); if (L.u) L.u = Math.round(L.u * 1e4) / 1e4; if (!lines.some((y) => y.k === L.k && y.s === L.s)) lines.push(L);
    }
    return { oid: this.id(), who: Math.floor(this.rnd() * WHO.length), l: lines, flat: round(8 + 4 * r), xp: lines.length + (gold ? 1 : 0), ...(gold ? { gold: 1 } : {}) };
  },
  // What it brings: for cards that are paid by their value, what is in so far
  oworth(o) { let x = o.flat; for (const l of o.l) x += l.f ? l.v * l.f : l.n * l.u; return round(x * (o.gold ? 2.5 : 1)); },
  ofits(l, it, id, v, st) { if (l.g >= l.n) return false; if (l.k === 'c') return l.s === it.k && v < l.m; if (l.k === 'a') return v < l.m; if (l.k === 'z') return st > 0 && v < l.m; if (l.k === 'v') return v >= l.m; if (l.k === 'h') { const c = this.card(it.k, id); return !!c && !c.r && RARE[c.c.k] >= 3; } return false; },
  ocard(it, id, v, st) { for (const o of this.co.act) for (const l of o.l) if (this.ofits(l, it, id, v, st)) return l; return null; },
  // Takes what the orders need out of a thing on the belt. safe: never a card you still miss
  otake(it, safe) {
    const act = this.co.act; if (!act.length) return 0; let n = 0; if (it.ty === 'p') { for (const o of act) for (const l of o.l) if (l.k === 'p' && l.s === it.k && l.g < l.n && (it.q || 1) > 0) { const m = Math.min(l.n - l.g, (it.q ?? 1)); l.g += m; it.q = (it.q ?? 1) - m; if (Array.isArray(it.h)) it.h.splice(0, m); n += m; } }
    else if (it.ty === 'c') { const set = this.byKey.get(it.k); if (!set || !this.cards(set)) return 0; it.l = it.l.filter(([id, v, st]) => { if (safe && !this.has(set, id)) return true; const l = this.ocard(it, id, v, st || 0); if (!l) return true; l.g++; if (l.f) l.v = round(l.v + v); n++; return false; }); }
    if (n) this.ofin(); return n;
  },
  ofin() {
    const c = this.co, w = this.w; for (const o of [...c.act]) { if (o.l.some((l) => l.g < l.n)) continue; c.act.splice(c.act.indexOf(o), 1); const fast = w.min <= o.due, x = round(this.oworth(o) * (fast ? 1 + this.obonus() : 1)); this.s.cash = round(this.s.cash + x); this.s.st.sold = round(this.s.st.sold + x); this.fearn(x); this.s.fans += 10 + 5 * c.r; c.done++; c.made = round(c.made + x); c.xp += o.xp; this.bump('trade'); this.say('odone', { who: o.who, x, fast: fast ? 1 : 0 });
      while (c.xp >= this.oneed()) { c.xp -= this.oneed(); c.r++; const g = this.ogift(); this.say('rank', { r: c.r, g: g?.key || '' }); } }
  },
  // Every step up comes with something sealed from a thankful shop
  ogift() { const top = 8 + this.co.r ** 2 * .7, l = [...this.prod.values()].filter((p) => p.price <= top && p.set && !p.inner && this.open(p)).sort((a, b) => b.price - a.price).slice(0, 10), p = l[Math.floor(this.rnd() * l.length)]; if (!p) return null; if (p.kind === 'pack') this.addPacks(p.set, 1, null, p.id); else this.s.stock[p.key] = (this.s.stock[p.key] || 0) + 1; return p; },
  otick() {
    const c = this.co, now = this.w.min; if (!this.lv('trade')) return; if (c.off.length < 3 && now >= c.t) { const o = this.onew(); if (o) c.off.push(o); c.t = now + (c.off.length < 3 ? 25 : 60); }
    if (this.lv('fclerk') && c.auto && c.act.length < this.oslots() && c.off.length) { const slv = this.w.fb.some((b) => b.t === 'slv'), o = c.off.find((x) => x.l.every((l) => l.k !== 'z' || slv)); if (o) OACT.oget.call(this, { oid: o.oid }); }
  },
  // A buying robot that follows the orders: each one looks after another line
  oplan(n) { const l = []; for (const o of this.co.act) for (const x of o.l) if (x.g < x.n) l.push(x); if (!l.length) return null; const x = l[n % l.length], s = x.s && this.byKey.get(x.s); return s ? this.packOf(s) || this.cheap() : this.cheap(); },
  // What lies in your room for an order: doubles and packs
  ohave(o) { let n = 0; for (const [, , m] of this.ofrom(o)) n += m; return n; },
  ofrom(o) {
    const out = [], left = new Map(o.l.map((l) => [l, l.n - l.g])), d = o.l.some((l) => l.k !== 'p') ? this.dupes(0).reverse() : []; for (const l of o.l) if (l.k === 'p') { const q = this.s.packs.find((p) => p.k === l.s), m = Math.min(q?.n || 0, left.get(l)); if (m) out.push([l, { p: l.s }, m]); }
    for (const x of d) { let n = x.n; for (const l of o.l) { if (!n || l.k === 'p' || !left.get(l)) continue; const st = this.best(x.k, x.id); if (!this.ofits(l, { k: x.k }, x.id, x.v, st)) continue; const m = Math.min(n, left.get(l)); left.set(l, left.get(l) - m); n -= m; out.push([l, x, m]); } } return out;
  },
};
export const OACT = {
  oget({ oid }) { const c = this.co, i = c.off.findIndex((o) => o.oid === oid); if (i < 0) return { no: 'gone' }; if (c.act.length >= this.oslots()) return { no: 'full' }; const [o] = c.off.splice(i, 1); o.due = this.w.min + 2 * 1440; c.act.push(o); return {}; },
  oskip({ oid }) { const c = this.co, i = c.off.findIndex((o) => o.oid === oid); if (i < 0) return { no: 'gone' }; c.off.splice(i, 1); c.t = Math.max(c.t, this.w.min + 25); return {}; },
  odrop({ oid }) { const c = this.co, i = c.act.findIndex((o) => o.oid === oid); if (i < 0) return { no: 'gone' }; c.act.splice(i, 1); return {}; },
  oauto({ on }) { this.co.auto = on ? 1 : 0; return {}; },
  ohand({ oid }) {
    const o = this.co.act.find((x) => x.oid === oid); if (!o) return { no: 'gone' }; let n = 0; for (const [l, x, m] of this.ofrom(o)) { if (x.p) { const q = this.s.packs.find((p) => p.k === x.p); if (!q) continue; q.n -= m; if (q.h) { q.h.splice(0, m); if (!q.h.length) delete q.h; } if (q.n <= 0) this.s.packs.splice(this.s.packs.indexOf(q), 1); l.g += m; } else for (let j = 0; j < m; j++) { this.drop1(x.k, x.id); l.g++; if (l.f) l.v = round(l.v + x.v); } n += m; }
    if (!n) return { no: 'none' }; this.ofin(); return { n };
  },
};
