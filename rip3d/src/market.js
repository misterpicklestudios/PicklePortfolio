// The market: what is in stock today, what it costs today, how much one customer may take, and drops. Only rules here.
// Prices start from the real price of a product. How they move from day to day is made up by the game, and the screen says so.
// Everything about a day follows from the number in w.mk.s, so a save only holds what you bought and what that did to the price.
const DAY = 1440, OPEN = 480, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), round = (x) => Math.round(x * 100) / 100;
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// [pieces in stock on a normal day, pieces for one customer a day]
const STOCK = { pack: [17, 8], blister: [6, 2], tin: [4, 2], bundle: [4, 1], collection: [3, 1], etb: [3, 1], box: [3, 1], display: [1.4, 1], case: [1.2, 1] };
// Sold in one chain of shops only: here they come by in drops and at card shows
const RARELY = /Pokemon Center|Ultra-Premium|Costco|Sam's Club/;
export const mk0 = () => ({ s: Math.floor(Math.random() * 1e9), d: -1, b: {}, q: 0, c: 0, p: {}, dr: null, nx: 0, ln: [] });
export const Market = {
  mday() { return Math.floor((this.w.min - OPEN) / DAY); },
  exclusive(p) { return RARELY.test(p.name); },
  // How wanted a set is, from about -1 (nobody looks at it) to 2 (everybody wants it). The same for everybody in the room, and it can be looked up for days that are over
  heat(set, day = this.mday()) {
    const k = this.w.mk.s + set.key, a = hash(k + 'a'), b = hash(k + 'b'), c = hash(k + 'c'), wk = Math.floor((day + a * 7) / 6), hype = hash(k + 'h' + wk), into = ((day + a * 7) / 6 - wk), hump = Math.sin(Math.PI * into);
    return .55 * Math.sin(day / (1.3 + 1.6 * a) + b * 6.28) + .3 * Math.sin(day / (.62 + .3 * c) + a * 6.28) + .3 * (hash(k + 'd' + day) - .5) + (hype < .14 ? 1.5 * hump : hype > .86 ? -.7 * hump : 0);
  },
  // Times the normal price: the mood of the day, and what your own shopping did to it
  mfact(set, day) { return clamp(1 + .15 * this.heat(set, day) + (day == null ? this.w.mk.p[set.key] || 0 : 0), .72, 1.6); },
  price(p) { return round(p.price * (1 - .03 * this.lv('whole')) * (this.w ? this.mfact(p.set) : 1)); },
  // Cards of a set that everybody wants sell for a little more
  cheat(set) { return clamp(1 + .08 * this.heat(set), .9, 1.18); },
  // What the shop has today, before you bought any
  mstock(p) {
    if (this.exclusive(p)) return 0; const [n] = STOCK[p.kind], day = this.mday(), r = hash(this.w.mk.s + p.key + day), h = this.heat(p.set), old = p.price / Math.max(1, this.packsIn(p)) > 40 ? .45 : 1;
    if (r < .06 + .05 * Math.max(0, h) && day > 1) return 0; return Math.max(p.kind === 'pack' && day < 3 ? 6 : 1, Math.round(n * (.55 + .9 * hash(p.key + day + this.w.mk.s)) * (1 - .3 * clamp(h, 0, 1.6)) * old * (1 + .15 * this.lv('regular'))));
  },
  mlimit(p) { const l = this.lv('regular'); return STOCK[p.kind][1] + (p.kind === 'pack' ? 3 * l : p.kind === 'case' || p.kind === 'display' ? Math.floor(l / 4) : Math.floor(l / 2)); },
  mleft(p) { return Math.max(0, Math.min(this.mstock(p), this.mlimit(p)) - (this.w.mk.b[p.key] || 0)); },
  // Everything together: so many packs a day come to one address. One big thing always fits when you bought nothing yet
  mquota() { return 36 + 18 * this.lv('quota') + (this.lv('case') ? 180 : 0); },
  mroom() { return Math.max(0, this.mquota() - this.w.mk.q); },
  mfit(p, n) { const x = this.packsIn(p), m = this.mroom(); return this.w.mk.q || x <= m ? Math.min(n, Math.floor(m / x)) : Math.min(n, 1); },
  // The most you can still put with what is in the basket (l): stock, your share, the delivery and your money
  mmax(p, l = [], cash = this.s.cash) {
    const have = l.find((x) => x[0] === p.key)?.[1] || 0, x = this.packsIn(p), at = l.reduce((a, [k, n]) => a + n * this.packsIn(this.prod.get(k)), 0), free = this.mroom() - at, one = !this.w.mk.q && !at && x > free ? 1 : Math.max(0, Math.floor(free / x));
    return Math.max(0, Math.min(this.mleft(p) - have, one, Math.floor((cash + 1e-6) / this.price(p))));
  },
  // Everything sealed you can get today: first this set, then the cheapest per pack. One order holds 40 different things
  mall(set, cash) {
    const l = [], c = (p) => this.price(p) / Math.max(1, this.packsIn(p)); let sum = 0, packs = 0; const all = [...this.prod.values()].filter((p) => this.open(p) && this.mleft(p) > 0), left = all.length; all.sort((a, b) => (b.set === set) - (a.set === set) || c(a) - c(b));
    for (const p of all) { if (l.length >= 40 || packs >= this.mroom()) break; const n = this.mmax(p, l, cash - sum); if (n > 0) { l.push([p.key, n]); sum += n * this.price(p); packs += n * this.packsIn(p); } } return { l, sum: round(sum), packs, left };
  },
  mcards() { return 12 + 6 * this.lv('sdeal'); },
  mtook(p, n) { const k = this.w.mk, x = this.packsIn(p) * n; k.b[p.key] = (k.b[p.key] || 0) + n; k.q += x; k.p[p.set.key] = Math.min(.4, (k.p[p.set.key] || 0) + x * .003); },
  // ---- drops: something special, for a few hours, and other people want it too
  dropLive() { const d = this.w.mk.dr, m = this.w.min; return !!d && m >= d.a && m < d.z && this.dropLeft() > 0; },
  dropLeft() { const d = this.w.mk.dr; if (!d) return 0; const t = clamp((this.w.min - d.a) / (d.z - d.a), 0, 1); return Math.max(0, Math.ceil(d.n * (1 - t ** .8)) - d.got); },
  dropMax() { return 1 + Math.floor(this.lv('alert') / 2); },
  dropNew() {
    const cap = Math.max(48, this.s.cash * 1.1), l = [...this.prod.values()].filter((p) => this.setOpen(p.set) && !['pack', 'case', 'display'].includes(p.kind) && p.price >= 16 && p.price * .8 <= cap); if (!l.length) return null; const ex = l.filter((p) => this.exclusive(p)), from = ex.length && this.rnd() < .7 ? ex : l, p = from[Math.floor(this.rnd() * from.length)];
    const start = (this.mday() + 1) * DAY + OPEN + 60 + Math.floor(this.rnd() * 8) * 60; return { key: p.key, a: start, z: start + 150 + 45 * this.lv('alert'), n: 6 + Math.floor(this.rnd() * 14), got: 0, p: round(p.price * (.6 + this.rnd() * .2)) };
  },
  mtick() {
    const k = this.w.mk, d = this.mday(), m = this.w.min; if (k.d !== d) { const gone = k.d < 0 ? 1 : d - k.d; k.d = d; k.b = {}; k.q = 0; k.c = 0; for (const s in k.p) { k.p[s] *= .55 ** gone; if (k.p[s] < .004 || !this.byKey.has(s)) delete k.p[s]; } if (gone > 0) this.mbuy(); }
    if (k.dr && (!this.prod.has(k.dr.key) || m >= k.dr.z)) { k.dr = null; k.nx = m + (10 + this.rnd() * 22) * 60; } if (k.dr && !k.dr.on && m >= k.dr.a) { k.dr.on = 1; this.say('dropon', { key: k.dr.key, x: k.dr.p }); }
    if (!k.dr && this.day() >= 2 && m >= k.nx) { k.dr = this.dropNew(); if (k.dr) this.say('drop', { key: k.dr.key, t: k.dr.a }); else k.nx = m + 300; }
  },
  // The shopping list: bought by itself every morning, as far as stock and money go
  mbuy() { const k = this.w.mk; if (!k.ln.length || !this.lv('order')) return; const items = []; let cash = this.s.cash - 20; for (const [key, n0] of k.ln) { const p = this.prod.get(key); if (!p || !this.open(p)) continue; const n = Math.min(n0, this.mleft(p), Math.floor(cash / this.price(p))); if (n > 0) { items.push([key, n]); cash -= n * this.price(p); } } if (!items.length) return; const r = this.act('order', { items }, 'list'); if (!r.no) this.say('listed', { x: r.sum, n: this.w.parcels.at(-1).items.reduce((a, x) => a + x[1], 0) }); },
};
export const MACT = {
  drop({ n = 1 }) { const d = this.w.mk.dr, p = d && this.prod.get(d.key); if (!p || !this.dropLive()) return { no: 'late' }; n = Math.floor(Math.min(Math.max(1, +n || 1), this.dropLeft(), this.dropMax() - d.got)); if (n < 1) return { no: 'limit' }; if (!this.pay(round(n * d.p))) return { no: 'cash' }; d.got += n; this.s.st.spent = round(this.s.st.spent + n * d.p); this.bump('drop'); const q = this.parcel({ items: [[p.key, n]], big: 1 }, 150 * .8 ** this.lv('ship')); return { n, x: round(n * d.p), t: q.t }; },
  // l: [[product, how many]], what you want every morning
  list({ l }) { if (!this.lv('order')) return { no: 'none' }; const out = []; for (const x of (Array.isArray(l) ? l : []).slice(0, 12)) { const p = Array.isArray(x) && this.prod.get(x[0]), n = Math.floor(+x?.[1]); if (p && !this.exclusive(p) && this.open(p) && n > 0 && !out.some((y) => y[0] === p.key)) out.push([p.key, Math.min(50, n)]); } this.w.mk.ln = out; return { n: out.length }; },
};
