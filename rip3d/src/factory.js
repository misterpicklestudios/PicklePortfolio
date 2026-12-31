// The factory: blocks on a floor of squares that hand things to each other. Only rules here; plant.js draws it.
// Things that travel: { ty: 's' sealed (key) | 'p' a pack (k, h what a Japanese box put in it) | 'c' cards (k, l: [[id, value, sleeve]]) }, n: a number to follow it by, f: the side it came in, p: how far along
import Core from './rules/core.js';
const { RARE, COND } = Core, round = (x) => Math.round(x * 100) / 100;
export const FW = 14, FD = 12, HALL = { x: -26.3, z: -7, w: FW, d: FD, h: 4.2 }, DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // d 0 east, 1 south, 2 west, 3 north
// cost, needs (upgrade), draw (power), t (seconds for one job on level 1), low: you can step over it, takes: what goes in
export const CATS = [['belt', 'Belts'], ['make', 'Buy and open'], ['card', 'Cards'], ['cash', 'Sell'], ['pow', 'Power and extras']];
export const BLOCK = {
  belt: { c: 'belt', cost: 4, up: 'hall', low: 1, takes: 'spc', name: 'Conveyor belt', does: 'Carries everything the way it points. Bends by itself, and belts can join from the side.' },
  xbelt: { c: 'belt', cost: 14, up: 'fexp', low: 1, takes: 'spc', name: 'Express belt', does: 'Twice as fast. Drag it over an old belt to replace that.' },
  split: { c: 'belt', cost: 25, up: 'fsplit', low: 1, takes: 'spc', name: 'Splitter', does: 'Deals out what comes in, turn by turn, over the sides that are free.' },
  prio: { c: 'belt', cost: 30, up: 'fsplit', low: 1, takes: 'spc', name: 'Overflow gate', does: 'Straight on first. Only when that is full, things go left and right.' },
  bridge: { c: 'belt', cost: 20, up: 'fsplit', low: 1, takes: 'spc', name: 'Crossing', does: 'Two belts cross without mixing. Drag a belt straight over another one and it comes by itself.' },
  tun: { c: 'belt', cost: 45, up: 'fsplit', takes: 'spc', name: 'Tunnel', does: 'Goes under everything. Place one to go in and one further on, at most 5 away, to come out.' },
  store: { c: 'belt', cost: 50, up: 'fsplit', takes: 'spc', name: 'Buffer', does: 'Keeps things for later when the line ahead is full.' },
  buy: { c: 'make', cost: 90, up: 'hall', draw: 2, t: 8, name: 'Buying robot', does: 'Buys the product you pick, over and over, and puts it on the belt.' },
  hatch: { c: 'make', cost: 120, up: 'fhatch', draw: 1, t: 2.5, name: 'Supply hatch', does: 'Brings things from your room to the belt: your packs, sealed boxes or your doubles.' },
  dock: { c: 'make', cost: 180, up: 'fopen', draw: 1, t: 2, name: 'Loading dock', does: 'Fetches the parcels at your front door and unpacks them onto the belt.' },
  open: { c: 'make', cost: 220, up: 'fopen', draw: 3, t: 5, takes: 's', name: 'Unboxing press', does: 'Takes boxes, tins and bundles apart, down to the packs.' },
  rip: { c: 'make', cost: 130, up: 'hall', draw: 3, t: 12, takes: 'p', name: 'Ripper', does: 'Opens packs. Out come the cards; viewers still pay, only less than when you do it.' },
  rip3: { c: 'make', cost: 950, up: 'frip3', draw: 7, t: 12, takes: 'p', name: 'Triple ripper', does: 'Rips three packs, or three stacks of packs, in one go.' },
  cam: { c: 'make', cost: 420, up: 'fcam', draw: 2, name: 'Studio camera', does: 'Films the rippers up to 2 places away: fans pay 10% more of the full price for those packs. Every level adds 10%.' },
  sort: { c: 'card', cost: 190, up: 'fsort', draw: 1, t: .5, takes: 'spc', name: 'Sorter', does: 'What fits your rule goes straight on, the rest goes off to the right.' },
  sort3: { c: 'card', cost: 420, up: 'ftri', draw: 2, t: .5, takes: 'spc', name: 'Three-way sorter', does: 'Two rules in one: the first goes straight on, the second to the left, the rest to the right.' },
  file: { c: 'card', cost: 300, up: 'ffile', draw: 2, t: .8, takes: 'c', name: 'Card catcher', does: 'Takes the cards you miss off the belt and brings them to your box of new cards. You put them in the binder yourself. Doubles go on.' },
  slv: { c: 'card', cost: 210, up: 'fslv', draw: 1, t: 1, takes: 'c', name: 'Sleeving station', does: 'Sleeves for 2 cents, toploaders for 15 cents from $8: the cards sell for more.' },
  grade: { c: 'card', cost: 750, up: 'fgrade', draw: 2, t: 3, takes: 'c', name: 'Grading line', does: 'Sends in the cards that are worth grading. The rest goes on.' },
  crate: { c: 'card', cost: 25, up: 'hall', takes: 'spc', name: 'Drop-off crate', does: 'Brings what arrives to your room: packs to your desk, sealed boxes to the rack, cards to the box of new cards.' },
  bulk: { c: 'cash', cost: 60, up: 'hall', draw: 1, t: .8, takes: 'c', name: 'Bulk bin', does: 'Sells every card that falls in for a part of its value, at once.' },
  mix: { c: 'cash', cost: 480, up: 'fmix', draw: 2, t: 5, takes: 'c', name: 'Mystery packer', does: 'Wraps ten cards at a time in a mystery pack. That sells for half as much again as the bulk bin.' },
  vend: { c: 'cash', cost: 360, up: 'fvend', draw: 1, t: 6, takes: 'ps', name: 'Vending machine', does: 'Sells packs and boxes unopened, a bit above what they cost. More fans, more customers.' },
  sell: { c: 'cash', cost: 320, up: 'fsell', draw: 2, t: 1.5, takes: 'c', name: 'Listing robot', does: 'Puts every card that arrives up for sale, for a real buyer.' },
  post: { c: 'cash', cost: 250, up: 'fsell', draw: 2, t: 20, name: 'Post tube', does: 'Shoots everything you sold to the mailbox. No belt needed.' },
  bay: { c: 'cash', cost: 260, up: 'fbay', draw: 1, t: .6, takes: 'spc', name: 'Shipping bay', does: 'Packs what your orders need and sends it off. The rest goes on.' },
  gen: { c: 'pow', cost: 150, up: 'fpow', name: 'Pickle battery', does: 'Pickles conduct electricity. Really. Gives 8 power per level.' },
  reac: { c: 'pow', cost: 1900, up: 'freac', name: 'Brine reactor', does: 'Bubbling, glowing and perfectly safe. Gives 40 power per level.' },
  boost: { c: 'pow', cost: 1100, up: 'fboost', draw: 3, name: 'Overclocker', does: 'Machines right next to it work 40% faster.' },
  show: { c: 'pow', cost: 400, up: 'fshow', draw: 1, name: 'Scoreboard', does: 'Shows how the factory does. Fans love numbers: 10% more of them from every pack.' },
  pot: { c: 'pow', cost: 18, up: 'hall', name: 'Potted plant', does: 'Does nothing at all, and does it beautifully.' },
};
export const LANE = { belt: 1, xbelt: 1, split: 1, prio: 1, bridge: 1 }, isBelt = (t) => t === 'belt' || t === 'xbelt', GAP = .34, TUN = 5;
// Lines that are ready to place: [block, places ahead, places to the right, turn, settings]
export const KITS = {
  k1: { name: 'First line', does: 'Buys packs, rips them and brings the cards to your room.', l: [['buy', 0, 0, 0, { key: '*' }], ['belt', 1, 0, 0], ['rip', 2, 0, 0], ['belt', 3, 0, 0], ['crate', 4, 0, 0]] },
  k2: { name: 'Collector line', does: 'Brings the cards you miss to your room and sells the doubles in bulk.', l: [['buy', 0, 0, 0, { key: '*' }], ['belt', 1, 0, 0], ['rip', 2, 0, 0], ['belt', 3, 0, 0], ['file', 4, 0, 0], ['belt', 5, 0, 0], ['bulk', 6, 0, 0]] },
  k3: { name: 'Box line', does: 'Buys booster boxes, takes them apart and lets two rippers work side by side.', l: [['buy', 0, 1, 0, { key: '#' }], ['open', 1, 1, 0], ['belt', 2, 1, 0], ['split', 3, 1, 0], ['belt', 3, 0, 0], ['rip', 4, 0, 0], ['belt', 5, 0, 1], ['belt', 3, 2, 0], ['rip', 4, 2, 0], ['belt', 5, 2, 3], ['belt', 4, 1, 0], ['belt', 5, 1, 0], ['sort', 6, 1, 0, { f: 'c' }], ['bulk', 7, 1, 0], ['belt', 6, 2, 1], ['crate', 6, 3, 1]] },
  k4: { name: 'Mail order line', does: 'Brings what you miss to your room, sleeves the rest worth $1 or more, lists it and posts it. Small stuff goes to bulk.', l: [['buy', 0, 0, 0, { key: '*' }], ['rip', 1, 0, 0], ['belt', 2, 0, 0], ['file', 3, 0, 0], ['belt', 4, 0, 0], ['sort', 5, 0, 0, { f: 'v1' }], ['slv', 6, 0, 0], ['sell', 7, 0, 0], ['belt', 5, 1, 2], ['belt', 4, 1, 2], ['bulk', 3, 1, 2], ['post', 7, 1, 0]] },
};
export const PAYS = { hand: 1, mach: .5, fac: .6 }; // how much of the fans' money a pack brings in, by who rips it
export const RULES = [['new', 'Cards you miss'], ['hit', 'Hits'], ['req', 'Cards customers asked for'], ['ord', 'Cards your orders need'], ['v1', 'Worth $1 or more'], ['v5', 'Worth $5 or more'], ['v20', 'Worth $20 or more'], ['v50', 'Worth $50 or more'], ['c', 'Cards'], ['rev', 'Reverse holos'], ['p', 'Packs'], ['s', 'Sealed boxes']], HATCH = [['p', 'Packs'], ['s', 'Sealed boxes'], ['a', 'Both'], ['d', 'Doubles']];
export const MK = [1, 1.5, 2.1, 2.8, 3.6, 4.6, 5.8, 7.3, 9.2, 11.5], TOP = 5, STEP = .1;
export const STACK = [1, 2, 3, 4, 6, 8, 12, 16], ROOM = 8, FULL = FD + 2 * ROOM; // ROOM: rows that every extension adds at the back, with numbers below zero
const MANY = 460; export const UPS = { gen: 1, reac: 1, store: 1, cam: 1 };
const NOIN = { buy: 1, dock: 1, post: 1, hatch: 1 }, SINK = { bulk: 1, sell: 1, mix: 1, vend: 1 }, at = (i, j) => i + (j + 2 * ROOM) * FW, opp = (d) => (d + 2) % 4;

export const Factory = {
  // ---- looking around
  fgrid() { if (this._fg?.b !== this.w.fb || this._fg.n !== this.w.fb.length) { const m = new Map(); for (const b of this.w.fb) m.set(at(b.i, b.j), b); this._fg = { b: this.w.fb, n: this.w.fb.length, m, s: new Map(), pair: this.fpairs(this.w.fb) }; } return this._fg.m; },
  // Tunnels: going along a line, one that has nobody before it goes in, the next one comes out
  fpairs(l) { const P = new Map(), by = new Map(); for (const b of l) if (b.t === 'tun') { const k = b.d + ':' + (b.d % 2 ? b.i : b.j); if (!by.has(k)) by.set(k, []); by.get(k).push(b); } for (const q of by.values()) { const s = (b) => (b.d % 2 ? b.j : b.i) * (b.d < 2 ? 1 : -1); q.sort((a, b) => s(a) - s(b)); let open = null; for (const b of q) { const n = open ? s(b) - s(open) : 99; if (n <= TUN) { P.set(open.id, { in: 1, o: b, n }); P.set(b.id, { in: 0, o: open, n }); open = null; } else open = b; } } return P; },
  fpair(b) { this.fgrid(); return this._fg.pair.get(b.id); },
  // The sides where things can come out
  fouts(b) { switch (b.t) { case 'split': case 'bridge': return [0, 1, 2, 3]; case 'prio': return [b.d, (b.d + 1) % 4, (b.d + 3) % 4]; case 'sort': return [b.d, (b.d + 1) % 4]; case 'sort3': return [b.d, (b.d + 1) % 4, (b.d + 3) % 4]; case 'tun': return this.fpair(b)?.in === 0 ? [b.d] : []; case 'crate': case 'bulk': case 'mix': case 'vend': case 'sell': case 'post': case 'gen': case 'reac': case 'boost': case 'show': case 'cam': case 'pot': return []; default: return [b.d]; } },
  // How a belt lies: c 0 straight, 1 it comes from the right, 3 from the left; l and r: something joins from that side
  fshape(b) { this.fgrid(); const S = this._fg.s; let x = S.get(b.id); if (x) return x; const from = (k) => { const d = (b.d + k) % 4, o = this.fnext(b, d); return !!o && this.fouts(o).includes(opp(d)); }, back = from(2), r = from(1), l = from(3); x = { c: back || r === l ? 0 : r ? 1 : 3, l, r }; S.set(b.id, x); return x; },
  fj0() { return -ROOM * this.lv('hall2'); },
  ftop() { return TOP + this.lv('fmk'); },
  fstk() { return STACK[this.lv('fstack')] || 1; },
  // Packs leave a machine in stacks
  fpile(o, n, h) { const q = this.fstk(), l = []; for (let i = 0; i < n; i += q) { const m = Math.min(q, n - i); l.push(this.fmake({ ...o, ...(m > 1 ? { q: m } : {}), ...(h ? { h: h.slice(i, i + m) } : {}) })); } return l; },
  fat(i, j) { return i < 0 || j < this.fj0() || i >= FW || j >= FD ? null : this.fgrid().get(at(i, j)) || null; },
  fnext(b, d = b.d) { return this.fat(b.i + DIR[d][0], b.j + DIR[d][1]); },
  fcost(b) { return Math.round(BLOCK[b.t].cost * 1.4 * 2.1 ** (b.l - 1)); }, // the next level
  fpaid(b) { let x = BLOCK[b.t].cost; for (let l = 1; l < b.l; l++) x += Math.round(BLOCK[b.t].cost * 1.4 * 2.1 ** (l - 1)); return x; },
  power() { let use = 0, has = 12 + 8 * this.lv('fpow'); for (const b of this.w.fb) { if (b.t === 'gen') has += 8 * b.l; else if (b.t === 'reac') has += 40 * b.l; else if (!b.off) use += BLOCK[b.t].draw || 0; } use = Math.ceil(use * (1 - .06 * this.lv('feff'))); return { use, has, eff: use > has ? has / use : 1 }; },
  fspeed(b) { let x = MK[b.l - 1] * (1 + .12 * this.lv('fspeed')) * (this._eff ?? 1); for (const [a, c] of DIR) { const o = this.fat(b.i + a, b.j + c); if (o?.t === 'boost' && !o.off) x *= 1.4; } return x; },
  fbelt() { return 1.5 * (1 + .12 * this.lv('fspeed')); },
  // The share of the fans' money for a pack from this ripper, with the cameras around it
  fpay(b) { let x = PAYS.fac; for (const o of this.w.fb) if (o.t === 'cam' && !o.off && Math.max(Math.abs(o.i - b.i), Math.abs(o.j - b.j)) <= 2) x += .1 * o.l; return Math.min(1, x); },
  fpick(ids, t) { const S = Array.isArray(ids) ? new Set(ids) : null; return this.w.fb.filter((b) => (!S || S.has(b.id)) && (!t || b.t === t)); },
  // What one more level on all of these costs
  fupcost(l) { const top = this.ftop(); return l.reduce((a, b) => a + ((BLOCK[b.t].t || UPS[b.t]) && b.l < top ? this.fcost(b) : 0), 0); },
  fbulk() { return .4 + .03 * this.lv('fbulk'); },
  frate() { const h = this.w.fs.h || []; if (!h.length) return null; const s = h.slice(-5).reduce((a, x) => [a[0] + x[0], a[1] + x[1], a[2] + x[2]], [0, 0, 0]), n = Math.min(5, h.length); return { in: s[0] / n, out: s[1] / n, packs: s[2] / n }; },

  // ---- moving
  // Can this block take that thing, coming from side `from` (as seen from the block)?
  ftake(b, it, from) {
    const B = BLOCK[b.t]; if (!B.takes?.includes(it.ty)) return false; if (isBelt(b.t)) { if (from === b.d) return false; const l = b.it.at(-1); return !l || l.p >= GAP; }
    if (b.t === 'tun') { if (from !== opp(b.d) || !this.fpair(b)?.in) return false; const l = b.it.at(-1); return !l || l.p >= GAP; }
    if (b.t === 'bridge') return b.it.filter((x) => x.f === from).every((x) => x.p >= GAP); if (b.t === 'crate') return !(it.ty === 'c' && this.w.pile.length >= 600); if (b.t === 'split') return b.it.length < 1; if (b.t === 'prio') return b.it.length < 1 && from !== b.d; if (from === b.d && !SINK[b.t]) return false; if (b.off) return false; return b.it.length < (b.t === 'store' ? 20 * b.l : b.t === 'rip3' ? 6 : 3);
  },
  fgive(b, it, from) {
    it.f = from; it.p = 0; if (b.t === 'crate') { this.fhome(it); b.n = (b.n || 0) + 1; return; } b.it.push(it);
  },
  // Try to hand a thing on to the side d
  fpush(b, it, d) { const o = this.fnext(b, d); if (!o || !this.ftake(o, it, opp(d))) return false; this.fgive(o, it, opp(d)); return true; },
  // Back to the room
  fhome(it) { if (it.ty === 'p') (it.q ?? 1) > 0 && this.addPacks(this.byKey.get(it.k), it.q ?? 1, it.h != null ? [].concat(it.h) : null, it.pic || 0); else if (it.ty === 's') this.s.stock[it.key] = (this.s.stock[it.key] || 0) + 1; else for (const [id, v] of it.l) this.into(it.k, id, v); },
  fmake(o) { this.w.fn = (this.w.fn || 0) + 1; return { n: this.w.fn, p: 0, ...o }; },
  fearn(x, b) { this.w.fs.in += x; if (b) b.got = round((b.got || 0) + x); }, fspend(x) { this.w.fs.out += x; },
  // What a new line starts with: the cheapest pack, or box, of a set that is not finished
  fbest(boxes) { return this.sets.filter((s) => this.setOpen(s)).flatMap((s) => this.shelf[s.i]).filter((x) => (boxes ? x.kind === 'box' && !x.inner : x.kind === 'pack') && this.open(x)).sort((a, b) => (this.s.done[a.set.key] ? 1 : 0) - (this.s.done[b.set.key] ? 1 : 0) || a.price - b.price)[0]; },

  // ---- one job of a machine. Gives false when there is nothing to do, or a word for why not
  fjob(b) {
    const w = this.w, s = this.s, it = b.it[0], out = (x) => b.out.push(x); switch (b.t) {
      case 'buy': { const p = b.key === 'auto' ? this.oplan(w.fb.filter((x) => x.t === 'buy' && x.key === 'auto').indexOf(b)) : this.prod.get(b.key); if (!p) return b.key === 'auto' ? 'wait' : 'pick'; if (!this.open(p)) return 'pick'; const c = this.price(p), q = p.kind === 'pack' ? Math.min(this.fstk(), Math.floor((s.cash - (b.keep || 0)) / c)) : s.cash - c < (b.keep || 0) ? 0 : 1; if (q < 1) return 'cash'; s.cash = round(s.cash - c * q); s.st.spent = round(s.st.spent + c * q); this.fspend(c * q); out(this.fmake(p.kind === 'pack' ? { ty: 'p', k: p.set.key, pic: p.id, ...(q > 1 ? { q } : {}) } : { ty: 's', key: p.key })); return true; }
      case 'dock': { const i = w.parcels.findIndex((p) => p.at === 'porch' && p.items && !p.by); if (i < 0) return false; const [p] = w.parcels.splice(i, 1); this.bump('open'); this.bump('grab'); for (const [k, n] of p.items) { const q = this.prod.get(k); if (q?.kind === 'pack') b.out.push(...this.fpile({ ty: 'p', k: q.set.key, pic: q.id }, n)); else if (q) for (let j = 0; j < n; j++) out(this.fmake({ ty: 's', key: k })); } for (const [k, id, v] of p.cards || []) this.into(k, id, v); return true; }
      case 'open': { if (!it) return false; const p = this.prod.get(it.key); b.it.shift(); if (!p) return true; if (p.inner) for (let j = 0; j < p.n; j++) out(this.fmake({ ty: 's', key: p.inner })); else { if (p.kind === 'etb') s.slv = (s.slv || 0) + 65; const h = p.set.lang !== 'en' && !p.set.tiers && p.kind === 'box' ? this.fillBox(p.set, p.n) : null; b.out.push(...this.fpile({ ty: 'p', k: p.set.key }, p.n, h)); } return true; }
      case 'rip': case 'rip3': {
        if (!it) return false; let did = 0; for (let z = b.t === 'rip3' ? 3 : 1; z > 0 && b.it.length && b.out.length < 3; z--) { const r = this.frip(b); if (r === 'load') return did ? true : r; did = 1; } return true; }
      case 'hatch': {
        const f = b.f || 'p'; if (f !== 's' && f !== 'd' && s.packs.length) { const q = s.packs[0], m = Math.min(q.n, this.fstk()), h = q.h ? q.h.slice(0, m) : null, o = { ty: 'p', k: q.k, ...(q.pic ? { pic: q.pic } : {}), ...(m > 1 ? { q: m } : {}), ...(h ? { h } : {}) }; this.usePacks(q.k, m); out(this.fmake(o)); return true; }
        if (f !== 'p' && f !== 'd') { const k = Object.keys(s.stock).find((x) => s.stock[x] > 0 && this.prod.has(x)); if (k) { if (!--s.stock[k]) delete s.stock[k]; out(this.fmake({ ty: 's', key: k })); return true; } }
        if (f === 'd') { const l = this.dupes(0); if (l.length) { const k = l[0].k, a = []; for (const x of l) { if (x.k !== k) continue; for (let n = x.n; n > 0 && a.length < 10 * this.fstk(); n--) { this.drop1(k, x.id); a.push([x.id, x.v, 0]); } if (a.length >= 10 * this.fstk()) break; } out(this.fmake({ ty: 'c', k, l: a })); return true; } } return 'none'; }
      case 'mix': { if (!it) return false; const B = b.bag ||= [0, 0]; while (b.it.length) { const x = b.it.shift(); for (const [, v] of x.l) { B[0]++; B[1] += v; } } const n = Math.min(this.fstk(), Math.floor(B[0] / 10)); if (!n) return true; const q = B[1] * (n * 10) / B[0], v = round(q * this.fbulk() * 1.5); B[0] -= n * 10; B[1] = B[0] ? B[1] - q : 0; b.n = (b.n || 0) + n; s.cash = round(s.cash + v); s.st.sold = round(s.st.sold + v); this.fearn(v, b); return true; }
      case 'vend': { if (!it) return false; if ((w.fs.vd || 0) < 1) return 'quiet'; w.fs.vd--; let c; if (it.ty === 'p') { c = this.byKey.get(it.k)?.pack || 0; if (it.h != null) { const h = [].concat(it.h); h.shift(); it.h = h; if (!h.length) delete it.h; } if ((it.q ?? 1) > 1) it.q--; else b.it.shift(); } else { const p = this.prod.get(it.key); c = p ? this.price(p) : 0; b.it.shift(); } const v = round(c * (1 + .12 * (c <= 10 ? 1 : (c / 10) ** -.4))); b.n = (b.n || 0) + 1; s.cash = round(s.cash + v); s.st.sold = round(s.st.sold + v); this.fearn(v, b); return true; }
      case 'bulk': { if (!it) return false; b.it.shift(); let v = 0; for (const [, x] of it.l) v += x * this.fbulk(); v = round(v); s.cash = round(s.cash + v); s.st.sold = round(s.st.sold + v); this.fearn(v, b); return true; }
      case 'slv': { if (!it) return false; const c = it.l.find((x) => !x[2]); if (!c) { b.it.shift(); out(it); return true; } for (const x of it.l) if (!x[2]) { if (this.lv('top') && x[1] >= 8 && this.pay(.15)) { x[2] = 2; this.fspend(.15); } else if (x[1] >= .1 && ((s.slv || 0) > 0 ? s.slv-- : this.pay(.02) && (this.fspend(.02), 1))) x[2] = 1; } b.it.shift(); out(it); return true; }
      case 'file': { if (!it) return false; const set = this.byKey.get(it.k); if (!set || !this.cards(set)) return 'load'; let did = 0; for (let j = this.fstk(); j > 0; j--) { const i = it.l.findIndex(([id]) => !this.got(set, id)); if (i < 0) break; const [c] = it.l.splice(i, 1); this.into(it.k, c[0], c[1]); did = 1; } if (did) { if (!it.l.length) b.it.shift(); return true; } b.it.shift(); if (it.l.length) out(it); return true; }
      case 'sell': { if (!it) return false; if (w.list.length >= 380) return 'full'; b.it.shift(); let sum = 0; for (const [id, v, st] of it.l) { const x = round(Math.max(.01, v * COND[st || 0] * this.rate())); sum += x; w.list.push({ k: it.k, id, st: st || 0, raw: v, v: x, t: this.waits(v) }); } this.fearn(sum, b); return true; }
      case 'bay': { if (!it) return false; if (it.ty === 'c' && this.co.act.length && !this.cards(this.byKey.get(it.k))) return 'load'; b.it.shift(); const n = this.otake(it, !b.risk); if (n) b.n = (b.n || 0) + n; if (it.ty === 's' || (it.ty === 'p' ? (it.q ?? 1) > 0 : it.l.length)) out(it); return true; }
      case 'post': { if (!w.out.length) return false; ACT.ship.call(this); return true; }
      case 'grade': { if (!it) return false; const set = this.byKey.get(it.k); if (!set || !this.cards(set)) return 'load'; const i = this.s.at.length < this.slots() ? it.l.findIndex(([id, v]) => v >= 5 && this.worthIt(set, v, id) > 0 && s.cash >= this.fee(v, set, id)) : -1; if (i >= 0) { const [c] = it.l.splice(i, 1), fee = this.fee(c[1], set, c[0]); this.pay(fee); this.fspend(fee); s.at.push({ gid: this.id(), k: it.k, id: c[0], v: c[1], n: this.card(it.k, c[0])?.c.n || '', t: w.min + this.time() }); if (!it.l.length) b.it.shift(); return true; } b.it.shift(); out(it); return true; }
      case 'sort': case 'sort3': {
        if (!it) return false; b.it.shift(); const F = b.t === 'sort' ? [[b.f, b.out]] : [[b.f, b.out], [b.g, b.o3]]; if (it.ty !== 'c') { (F.find(([f]) => f === it.ty)?.[1] || b.o2).push(it); return true; }
        const set = this.byKey.get(it.k), seen = new Set(), ok = (f, [id, v, st]) => { if (f === 'c') return true; if (f === 'p' || f === 's') return false; if (f === 'new') { if (this.has(set, id) || seen.has(id)) return false; seen.add(id); return true; } if (f === 'req') return this.wanted(it.k, id); if (f === 'ord') return this.got(set, id) && !!this.ocard(it, id, v, st || 0); if (f === 'hit') { const c = this.card(it.k, id); return !!c && !c.r && RARE[c.c.k] >= 3; } if (f === 'rev') return id.endsWith('r'); return v >= +f.slice(1); };
        const to = new Map(); for (const c of it.l) { const o = F.find(([f]) => ok(f, c))?.[1] || b.o2; if (!to.has(o)) to.set(o, []); to.get(o).push(c); } for (const [o, l] of to) o.push(to.size > 1 ? this.fmake({ ty: 'c', k: it.k, l }) : it); return true; }
      default: return false; }
  },
  // One pack, or one stack, in a ripper
  frip(b) {
    const w = this.w, s = this.s, it = b.it[0], set = this.byKey.get(it.k); if (!set) { b.it.shift(); return true; } if (!this.cards(set)) return 'load'; b.it.shift(); const N = it.q ?? 1, hs = it.h != null ? [].concat(it.h) : null, m = { q: 0 }, all = [], pay = this.fpay(b); let best = null, god = 0, got = 0; if (N < 1) return true;
    for (let i = 0; i < N; i++) { const g = this.roll(set, hs?.[i] ?? null); this.sink = []; const r = this.keep(set, g, 0, m); for (const [, id, v] of this.sink) all.push([id, v, 0]); this.sink = null; const less = r.tip * (1 - pay); s.cash -= less; s.st.tips -= less; got += r.tip - less; if (r.god) god = 1; for (const x of r.cards) if (!best || x.v > best.v) best = x; } this.fearn(got, b);
    b.out.push(this.fmake({ ty: 'c', k: it.k, l: all })); if (m.q) b.it.unshift(this.fmake({ ty: 'p', k: it.k, q: m.q })); w.fs.packs += N; b.n = (b.n || 0) + N; this.bump('fac', N); b.b = [it.k, best.c.id + (best.r ? 'r' : ''), round(best.v)]; if (best.v >= 20 || god) this.say('mach', { k: it.k, id: b.b[1], v: best.v }); return true;
  },
  // Lines on a guest's screen keep moving between two messages of the host: dry does no jobs
  ftick(dt, dry) {
    const w = this.w; if (!w.fb.length) return; this._fa = Math.min(60, (this._fa || 0) + dt); while (this._fa >= STEP) { this._fa -= STEP; this.fstep(STEP, dry); }
    if (dry) return; const S = w.fs; S.vd = Math.min(30, (S.vd || 0) + dt / 60 * (4 + .3 * Math.sqrt(this.s.fans))); S.t += dt; if (S.t >= 60) { S.t = 0; (S.h ||= []).push([round(S.in), round(S.out), S.packs]); if (S.h.length > 30) S.h.shift(); S.tot = round((S.tot || 0) + S.in - S.out); S.all = (S.all || 0) + S.packs; S.in = S.out = S.packs = 0; }
  },
  fstep(dt, dry) {
    this._eff = this.power().eff; const v = this.fbelt() * dt, l = this.w.fb; this._tick = (this._tick || 0) + 1;
    for (let q = 0; q < l.length; q++) { const b = l[(q + this._tick) % l.length]; // nobody is always first
      if (isBelt(b.t) || b.t === 'bridge' || b.t === 'tun') {
        const last = {}, P = b.t === 'tun' ? this.fpair(b) : null, end = P?.in ? P.n + 1 : 1, step = b.t === 'xbelt' || b.t === 'tun' ? v * 2 : v; for (let i = 0; i < b.it.length; i++) { const it = b.it[i], lane = b.t === 'bridge' ? it.f : 0, top = last[lane] == null ? end : last[lane] - GAP; if (it.p < top) it.p = Math.min(top, it.p + step); if (it.p >= end && last[lane] == null && !dry && (P ? P.in && this.fpush(P.o, it, b.d) : b.t !== 'tun' && this.fpush(b, it, b.t === 'bridge' ? opp(it.f) : b.d))) { b.it.splice(i--, 1); continue; } last[lane] = it.p; } continue; }
      if (dry || b.t === 'crate') continue;
      if (b.t === 'split') { const it = b.it[0]; if (it) { it.p = Math.min(1, it.p + v * 2); if (it.p >= 1) for (let k = 1; k <= 4; k++) { const d = ((b.r || 0) + k) % 4; if (d === it.f || !this.fpush(b, it, d)) continue; b.r = d; b.it.shift(); break; } } continue; }
      if (b.t === 'prio') { const it = b.it[0]; if (it) { it.p = Math.min(1, it.p + v * 2); if (it.p >= 1) { const a = b.r ? 1 : 3; for (const d of [b.d, (b.d + a) % 4, (b.d + 4 - a) % 4]) { if (d === it.f || !this.fpush(b, it, d)) continue; if (d !== b.d) b.r = b.r ? 0 : 1; b.it.shift(); break; } } } continue; }
      if (b.t === 'store') { if (b.it.length && this.fpush(b, b.it[0], b.d)) b.it.shift(); continue; }
      if (!BLOCK[b.t].t) continue; if (b.out.length && this.fpush(b, b.out[0], b.d)) b.out.shift(); if (b.o2?.length && this.fpush(b, b.o2[0], (b.d + 1) % 4)) b.o2.shift(); if (b.o3?.length && this.fpush(b, b.o3[0], (b.d + 3) % 4)) b.o3.shift();
      if (b.off) { b.s = 'off'; continue; } if (b.out.length || b.o2?.length || b.o3?.length) { b.w = (b.w || 0) + dt; const x = this.fout(b); b.s = x === 'full' && b.w < 25 ? 'next' : x; continue; } b.w = 0;
      const T = BLOCK[b.t].t; if (b.a < T) b.a += dt * this.fspeed(b); const busy = NOIN[b.t] || b.it.length; if (!busy) { b.a = Math.min(b.a, T * .15); b.s = 'idle'; continue; } b.s = this._eff < 1 ? 'low' : 'ok'; if (b.a >= T) { const r = this.fjob(b); if (r === true) b.a = 0; else b.s = r || 'idle'; } }
  },
  fout(b) { const o = this.fnext(b, b.out.length ? b.d : b.o2?.length ? (b.d + 1) % 4 : (b.d + 3) % 4); return o ? 'full' : 'end'; },
  fnew(t, i, j, d) { const b = { id: this.id(), t, i, j, d, l: 1, it: [], n: 0 }; if (BLOCK[t].t) { b.a = 0; b.out = []; b.s = 'idle'; } if (t === 'sort' || t === 'sort3') { b.o2 = []; b.f = 'new'; } if (t === 'sort3') { b.o3 = []; b.g = 'v1'; } if (t === 'hatch') b.f = 'p'; if (t === 'buy') { b.key = ''; b.keep = 50; } return b; },
};
const turn = (d) => ((Math.floor(+d) || 0) % 4 + 4) % 4, cell = (x, n, m = 0) => { x = Math.floor(+x); if (!(x >= m && x < n)) throw new Error('cell'); return x; };
export const kitCost = (k) => KITS[k].l.reduce((a, [t]) => a + BLOCK[t].cost, 0), kitNeeds = (k) => [...new Set(KITS[k].l.map(([t]) => BLOCK[t].up))];
export const ACT = {
  fput({ t, i, j, d }) {
    const B = Object.hasOwn(BLOCK, t) && BLOCK[t]; if (!B || !this.lv('hall') || !this.lv(B.up)) return { no: 'none' }; i = cell(i, FW); j = cell(j, FD, this.fj0()); d = turn(d); const o = this.fat(i, j);
    // One piece of belt in place of another: what lies on it stays, or goes to the room
    if (o) { if (!LANE[o.t] || !LANE[t]) return { no: 'taken' }; if (o.t === t) { o.d = d; this._fg = null; return { turn: 1, id: o.id }; } if (this.s.cash + BLOCK[o.t].cost < B.cost) return { no: 'cash' }; this.s.cash = round(this.s.cash + BLOCK[o.t].cost); this.pay(B.cost); if (!isBelt(o.t) || !isBelt(t)) { for (const it of o.it) this.fhome(it); o.it = []; } o.t = t; o.d = d; o.r = 0; this._fg = null; return { turn: 1, id: o.id }; }
    if (i === FW - 1 && (j === 5 || j === 6)) return { no: 'door' }; if (!this.pay(B.cost)) return { no: 'cash' }; const b = this.fnew(t, i, j, d); this.w.fb.push(b); this._fg = null; this.bump('fput'); return { id: b.id };
  },
  // Many at once: a dragged belt, or a line that was ready
  fmany({ l }) {
    if (!Array.isArray(l) || !l.length || l.length > MANY) return { no: 'what' }; const ids = []; let no = ''; for (const x of l) { const r = ACT.fput.call(this, x || {}); if (r.no) { no ||= r.no; if (r.no === 'cash') break; continue; } if (!r.turn) ids.push(r.id); if (x.o && typeof x.o === 'object') { const o = { ...x.o, id: r.id }; if (o.key === '*' || o.key === '#') { const p = this.fbest(o.key === '#'); if (p) o.key = p.key; else delete o.key; } ACT.fset.call(this, o); } } return ids.length || !no ? { ids, ...(no ? { part: no } : {}) } : { no };
  },
  // One block or a whole group at once: all of them find a free place, or nothing moves
  fmove({ l }) {
    if (!Array.isArray(l) || !l.length || l.length > MANY) return { no: 'what' }; const go = [], own = new Set(), to = new Set(); for (const x of l) { const b = this.w.fb.find((q) => q.id === x?.id); if (!b || own.has(b)) return { no: 'gone' }; own.add(b); go.push([b, cell(x.i, FW), cell(x.j, FD, this.fj0()), turn(x.d ?? b.d)]); }
    for (const [, i, j] of go) { const o = this.fat(i, j), k = at(i, j); if ((o && !own.has(o)) || to.has(k)) return { no: 'taken' }; if (i === FW - 1 && (j === 5 || j === 6)) return { no: 'door' }; to.add(k); } for (const [b, i, j, d] of go) { b.i = i; b.j = j; b.d = d; } this._fg = null; return { n: go.length };
  },
  // Upgrade many: the cheapest step first, until the money is gone. ids: these blocks, t: one kind, once: at most one level each
  fupall({ ids, t, once }) { const top = this.ftop(), l = this.fpick(ids, t).filter((b) => (BLOCK[b.t].t || UPS[b.t]) && b.l < top); if (!l.length) return { no: 'full' }; let n = 0, x = 0; const did = new Set(); for (;;) { let b = null; for (const q of l) if (q.l < top && !(once && did.has(q)) && (!b || this.fcost(q) < this.fcost(b))) b = q; if (!b) break; const c = this.fcost(b); if (!this.pay(c)) break; b.l++; n++; x += c; did.add(b); } return n ? { n, x } : { no: 'cash' }; },
  // The same setting on many machines. from: only the robots that buy this now
  fsetall({ ids, t, from, ...o }) { let n = 0; for (const b of this.fpick(ids, t)) { if (from !== undefined && b.key !== from) continue; const r = ACT.fset.call(this, { ...o, id: b.id }); if (!r.no) n++; else if (r.no === 'none') return r; } return n ? { n } : { no: 'gone' }; },
  fdels({ ids }) { if (!Array.isArray(ids)) return { no: 'what' }; let back = 0; for (const id of ids.slice(0, MANY)) back += ACT.fdel.call(this, { id }).back || 0; return { back: round(back) }; },
  fdel({ id }) { const l = this.w.fb, n = l.findIndex((b) => b.id === id); if (n < 0) return { no: 'gone' }; const [b] = l.splice(n, 1); this._fg = null; for (const it of [...b.it, ...(b.out || []), ...(b.o2 || []), ...(b.o3 || [])]) this.fhome(it); if (b.bag?.[0]) this.s.cash = round(this.s.cash + b.bag[1] * this.fbulk()); const back = this.fpaid(b); this.s.cash = round(this.s.cash + back); return { back }; },
  frot({ id, d }) { const b = this.w.fb.find((x) => x.id === id); if (!b) return { no: 'gone' }; b.d = turn(d ?? b.d + 1); this._fg = null; return {}; },
  fset({ id, key, keep, f, g, off, risk }) { const b = this.w.fb.find((x) => x.id === id); if (!b) return { no: 'gone' }; if (b.t === 'bay' && risk !== undefined) b.risk = risk ? 1 : 0; if (b.t === 'buy' && key === 'auto') { if (!this.lv('fplan')) return { no: 'none' }; b.key = key; } else if (b.t === 'buy' && key !== undefined) { const p = this.prod.get(key); if (!p || !this.open(p)) return { no: 'none' }; b.key = key; } if (b.t === 'buy' && keep !== undefined && +keep >= 0 && +keep < 1e9) b.keep = Math.floor(+keep); if ((b.t === 'sort' || b.t === 'sort3') && RULES.some((r) => r[0] === f)) b.f = f; if (b.t === 'sort3' && RULES.some((r) => r[0] === g)) b.g = g; if (b.t === 'hatch' && HATCH.some((r) => r[0] === f)) b.f = f; if (off !== undefined) b.off = off ? 1 : 0; return {}; },
  fup({ id }) { const b = this.w.fb.find((x) => x.id === id), B = b && BLOCK[b.t]; if (!b || !(B.t || UPS[b.t])) return { no: 'none' }; if (b.l >= this.ftop()) return { no: 'full' }; if (!this.pay(this.fcost(b))) return { no: 'cash' }; b.l++; return { l: b.l }; },
  // A first line in one go: buy, rip, crate, on the first free row
  fstart() {
    if (!this.lv('hall')) return { no: 'none' }; const L = KITS.k1.l, cost = kitCost('k1'); if (this.s.cash < cost) return { no: 'cash' }; for (const j of [3, 1, 8, 10, 4, 2, 7, 9, 0, 11, 5, 6]) for (let i = 1; i < FW - 5; i++) { if (L.some(([, k]) => this.fat(i + k, j))) continue; const r = ACT.fmany.call(this, { l: L.map(([t, k, , d, o]) => ({ t, i: i + k, j, d, o })) }); return r.no ? r : { cost, key: this.fbest()?.key }; } return { no: 'taken' };
  },
  // Everything back in the box: all the money, and what lay on the belts goes to the room
  fclear() { let back = 0; for (const b of [...this.w.fb]) back += ACT.fdel.call(this, { id: b.id }).back || 0; return { back: round(back) }; },
  ship() { return {}; }, // world.js puts the real one here
};
// For a guest's screen: what lies in a stack of cards is only a number and its best card
export const slim = (l) => l.map((b) => { const s = (a) => a.map((it) => it.ty === 'c' && it.l.length > 1 ? { ...it, l: [it.l.reduce((x, y) => y[1] > x[1] ? y : x)], m: it.l.length } : it); return { ...b, it: s(b.it), ...(b.out ? { out: s(b.out) } : {}), ...(b.o2 ? { o2: s(b.o2) } : {}), ...(b.o3 ? { o3: s(b.o3) } : {}) }; });
export const canUp = (b) => !!(BLOCK[b.t].t || UPS[b.t]);
