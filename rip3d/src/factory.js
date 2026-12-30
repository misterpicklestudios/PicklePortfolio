// The factory: blocks on a floor of squares that hand things to each other. Only rules here; plant.js draws it.
// Things that travel: { ty: 's' sealed (key) | 'p' a pack (k, h what a Japanese box put in it) | 'c' cards (k, l: [[id, value, sleeve]]) }, n: a number to follow it by, f: the side it came in, p: how far along
import Core from './rules/core.js';
const { RARE, COND } = Core, round = (x) => Math.round(x * 100) / 100;
export const FW = 14, FD = 12, HALL = { x: -26.3, z: -7, w: FW, d: FD, h: 4.2 }, DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // d 0 east, 1 south, 2 west, 3 north
// cost, needs (upgrade), draw (power), t (seconds for one job on level 1), low: you can step over it, takes: what goes in
export const BLOCK = {
  belt: { cost: 4, up: 'hall', low: 1, takes: 'spc', name: 'Conveyor belt', does: 'Carries everything the way it points.' },
  buy: { cost: 90, up: 'hall', draw: 2, t: 12, name: 'Buying robot', does: 'Buys the product you pick, over and over, and puts it on the belt.' },
  rip: { cost: 130, up: 'hall', draw: 3, t: 18, takes: 'p', name: 'Ripper', does: 'Opens packs. Out come the cards; viewers still pay, only less than when you do it.' },
  crate: { cost: 25, up: 'hall', takes: 'spc', name: 'Drop-off crate', does: 'Brings what arrives to your room: packs to your desk, sealed boxes to the rack, cards to the box of new cards.' },
  bulk: { cost: 60, up: 'hall', draw: 1, t: .8, takes: 'c', name: 'Bulk bin', does: 'Sells every card that falls in for 40% of its value, at once.' },
  split: { cost: 25, up: 'fsplit', takes: 'spc', name: 'Splitter', does: 'Deals out what comes in over the sides that are free.' },
  bridge: { cost: 20, up: 'fsplit', takes: 'spc', name: 'Crossing', does: 'Lets two belts cross without mixing.' },
  store: { cost: 50, up: 'fsplit', takes: 'spc', name: 'Buffer', does: 'Keeps things for later when the line ahead is full.' },
  open: { cost: 220, up: 'fopen', draw: 3, t: 6, takes: 's', name: 'Unboxing press', does: 'Takes boxes, tins and bundles apart, down to the packs.' },
  dock: { cost: 180, up: 'fopen', draw: 1, t: 2, name: 'Loading dock', does: 'Fetches the parcels at your front door and unpacks them onto the belt.' },
  sort: { cost: 190, up: 'fsort', draw: 1, t: .8, takes: 'spc', name: 'Sorter', does: 'What fits your rule goes straight on, the rest goes off to the right.' },
  file: { cost: 300, up: 'ffile', draw: 2, t: 1.2, takes: 'c', name: 'Binder robot', does: 'Puts the cards you miss in their binder. Doubles go on.' },
  slv: { cost: 210, up: 'fslv', draw: 1, t: 1, takes: 'c', name: 'Sleeving station', does: 'Sleeves for 2 cents, toploaders for 15 cents from $8: the cards sell for more.' },
  sell: { cost: 320, up: 'fsell', draw: 2, t: 2, takes: 'c', name: 'Listing robot', does: 'Puts every card that arrives up for sale, for a real buyer.' },
  post: { cost: 250, up: 'fsell', draw: 2, t: 20, name: 'Post tube', does: 'Shoots everything you sold to the mailbox. No belt needed.' },
  grade: { cost: 750, up: 'fgrade', draw: 2, t: 3, takes: 'c', name: 'Grading line', does: 'Sends in the cards that are worth grading. The rest goes on.' },
  bay: { cost: 260, up: 'fbay', draw: 1, t: .6, takes: 'spc', name: 'Shipping bay', does: 'Packs what your orders need and sends it off. The rest goes on.' },
  gen: { cost: 150, up: 'fpow', name: 'Pickle battery', does: 'Pickles conduct electricity. Really. Gives 8 power per level.' },
  boost: { cost: 1100, up: 'fboost', draw: 3, name: 'Overclocker', does: 'Machines right next to it work 40% faster.' },
  show: { cost: 400, up: 'fshow', draw: 1, name: 'Scoreboard', does: 'Shows how the factory does. Fans love numbers: 10% more of them from every pack.' },
};
export const PAYS = { hand: 1, mach: .5, fac: .6 }; // how much of the fans' money a pack brings in, by who rips it
export const RULES = [['new', 'Cards you miss'], ['hit', 'Hits'], ['req', 'Cards customers asked for'], ['ord', 'Cards your orders need'], ['v1', 'Worth $1 or more'], ['v5', 'Worth $5 or more'], ['v20', 'Worth $20 or more'], ['v50', 'Worth $50 or more'], ['c', 'Cards'], ['p', 'Packs'], ['s', 'Sealed boxes']];
export const MK = [1, 1.5, 2.1, 2.8, 3.6, 4.6, 5.8, 7.3, 9.2, 11.5], TOP = 5, STEP = .1;
export const STACK = [1, 2, 3, 4, 6, 8, 12, 16], ROOM = 8, FULL = FD + 2 * ROOM; // ROOM: rows that every extension adds at the back, with numbers below zero
const at = (i, j) => i + (j + 2 * ROOM) * FW, opp = (d) => (d + 2) % 4;

export const Factory = {
  // ---- looking around
  fgrid() { if (this._fg?.b !== this.w.fb || this._fg.n !== this.w.fb.length) { const m = new Map(); for (const b of this.w.fb) m.set(at(b.i, b.j), b); this._fg = { b: this.w.fb, n: this.w.fb.length, m }; } return this._fg.m; },
  fj0() { return -ROOM * this.lv('hall2'); },
  ftop() { return TOP + this.lv('fmk'); },
  fstk() { return STACK[this.lv('fstack')] || 1; },
  // Packs leave a machine in stacks
  fpile(o, n, h) { const q = this.fstk(), l = []; for (let i = 0; i < n; i += q) { const m = Math.min(q, n - i); l.push(this.fmake({ ...o, ...(m > 1 ? { q: m } : {}), ...(h ? { h: h.slice(i, i + m) } : {}) })); } return l; },
  fat(i, j) { return i < 0 || j < this.fj0() || i >= FW || j >= FD ? null : this.fgrid().get(at(i, j)) || null; },
  fnext(b, d = b.d) { return this.fat(b.i + DIR[d][0], b.j + DIR[d][1]); },
  fcost(b) { return Math.round(BLOCK[b.t].cost * 1.4 * 2.1 ** (b.l - 1)); }, // the next level
  fpaid(b) { let x = BLOCK[b.t].cost; for (let l = 1; l < b.l; l++) x += Math.round(BLOCK[b.t].cost * 1.4 * 2.1 ** (l - 1)); return x; },
  power() { let use = 0, has = 12 + 8 * this.lv('fpow'); for (const b of this.w.fb) { if (b.t === 'gen') has += 8 * b.l; else if (!b.off) use += BLOCK[b.t].draw || 0; } return { use, has, eff: use > has ? has / use : 1 }; },
  fspeed(b) { let x = MK[b.l - 1] * (1 + .12 * this.lv('fspeed')) * (this._eff ?? 1); for (const [a, c] of DIR) { const o = this.fat(b.i + a, b.j + c); if (o?.t === 'boost' && !o.off) x *= 1.4; } return x; },
  fbelt() { return 1.1 * (1 + .12 * this.lv('fspeed')); },
  frate() { const h = this.w.fs.h || []; if (!h.length) return null; const s = h.slice(-5).reduce((a, x) => [a[0] + x[0], a[1] + x[1], a[2] + x[2]], [0, 0, 0]), n = Math.min(5, h.length); return { in: s[0] / n, out: s[1] / n, packs: s[2] / n }; },

  // ---- moving
  // Can this block take that thing, coming from side `from` (as seen from the block)?
  ftake(b, it, from) {
    const B = BLOCK[b.t]; if (!B.takes?.includes(it.ty)) return false; if (b.t === 'belt') { if (from === b.d) return false; const l = b.it.at(-1); return !l || l.p >= .5; }
    if (b.t === 'bridge') return b.it.filter((x) => x.f === from).every((x) => x.p >= .5); if (b.t === 'crate') return !(it.ty === 'c' && this.w.pile.length >= 600); if (b.t === 'split') return b.it.length < 1 && from !== b.d; if (from === b.d && b.t !== 'bulk' && b.t !== 'sell') return false; if (b.off) return false; return b.it.length < (b.t === 'store' ? 20 * b.l : 3);
  },
  fgive(b, it, from) {
    it.f = from; it.p = 0; if (b.t === 'crate') { this.fhome(it); b.n = (b.n || 0) + 1; return; } b.it.push(it);
  },
  // Try to hand a thing on to the side d
  fpush(b, it, d) { const o = this.fnext(b, d); if (!o || !this.ftake(o, it, opp(d))) return false; this.fgive(o, it, opp(d)); return true; },
  // Back to the room
  fhome(it) { if (it.ty === 'p') (it.q ?? 1) > 0 && this.addPacks(this.byKey.get(it.k), it.q ?? 1, it.h != null ? [].concat(it.h) : null, it.pic || 0); else if (it.ty === 's') this.s.stock[it.key] = (this.s.stock[it.key] || 0) + 1; else for (const [id, v] of it.l) this.into(it.k, id, v); },
  fmake(o) { this.w.fn = (this.w.fn || 0) + 1; return { n: this.w.fn, p: 0, ...o }; },
  fearn(x) { this.w.fs.in += x; }, fspend(x) { this.w.fs.out += x; },

  // ---- one job of a machine. Gives false when there is nothing to do, or a word for why not
  fjob(b) {
    const w = this.w, s = this.s, it = b.it[0], out = (x) => b.out.push(x); switch (b.t) {
      case 'buy': { const p = b.key === 'auto' ? this.oplan(w.fb.filter((x) => x.t === 'buy' && x.key === 'auto').indexOf(b)) : this.prod.get(b.key); if (!p) return b.key === 'auto' ? 'wait' : 'pick'; if (!this.open(p)) return 'pick'; const c = this.price(p), q = p.kind === 'pack' ? Math.min(this.fstk(), Math.floor((s.cash - (b.keep || 0)) / c)) : s.cash - c < (b.keep || 0) ? 0 : 1; if (q < 1) return 'cash'; s.cash = round(s.cash - c * q); s.st.spent = round(s.st.spent + c * q); this.fspend(c * q); out(this.fmake(p.kind === 'pack' ? { ty: 'p', k: p.set.key, pic: p.id, ...(q > 1 ? { q } : {}) } : { ty: 's', key: p.key })); return true; }
      case 'dock': { const i = w.parcels.findIndex((p) => p.at === 'porch' && p.items && !p.by); if (i < 0) return false; const [p] = w.parcels.splice(i, 1); this.bump('open'); this.bump('grab'); for (const [k, n] of p.items) { const q = this.prod.get(k); if (q?.kind === 'pack') b.out.push(...this.fpile({ ty: 'p', k: q.set.key, pic: q.id }, n)); else if (q) for (let j = 0; j < n; j++) out(this.fmake({ ty: 's', key: k })); } for (const [k, id, v] of p.cards || []) this.into(k, id, v); return true; }
      case 'open': { if (!it) return false; const p = this.prod.get(it.key); b.it.shift(); if (!p) return true; if (p.inner) for (let j = 0; j < p.n; j++) out(this.fmake({ ty: 's', key: p.inner })); else { if (p.kind === 'etb') s.slv = (s.slv || 0) + 65; const h = p.set.lang !== 'en' && !p.set.tiers && p.kind === 'box' ? this.fillBox(p.set, p.n) : null; b.out.push(...this.fpile({ ty: 'p', k: p.set.key }, p.n, h)); } return true; }
      case 'rip': {
        if (!it) return false; const set = this.byKey.get(it.k); if (!set) { b.it.shift(); return true; } if (!this.cards(set)) return 'load'; b.it.shift(); const N = it.q ?? 1, hs = it.h != null ? [].concat(it.h) : null, m = { q: 0 }, all = []; let best = null, god = 0; if (N < 1) return true;
        for (let i = 0; i < N; i++) { const got = this.roll(set, hs?.[i] ?? null); this.sink = []; const r = this.keep(set, got, 0, m); for (const [, id, v] of this.sink) all.push([id, v, 0]); this.sink = null; const less = r.tip * (1 - PAYS.fac); s.cash -= less; s.st.tips -= less; this.fearn(r.tip - less); if (r.god) god = 1; for (const x of r.cards) if (!best || x.v > best.v) best = x; }
        out(this.fmake({ ty: 'c', k: it.k, l: all })); if (m.q) b.it.unshift(this.fmake({ ty: 'p', k: it.k, q: m.q })); w.fs.packs += N; this.bump('fac', N); b.b = [it.k, best.c.id + (best.r ? 'r' : ''), round(best.v)]; if (best.v >= 20 || god) this.say('mach', { k: it.k, id: b.b[1], v: best.v }); return true; }
      case 'bulk': { if (!it) return false; b.it.shift(); let v = 0; for (const [, x] of it.l) v += x * .4; v = round(v); s.cash = round(s.cash + v); s.st.sold = round(s.st.sold + v); this.fearn(v); return true; }
      case 'slv': { if (!it) return false; const c = it.l.find((x) => !x[2]); if (!c) { b.it.shift(); out(it); return true; } for (const x of it.l) if (!x[2]) { if (this.lv('top') && x[1] >= 8 && this.pay(.15)) { x[2] = 2; this.fspend(.15); } else if (x[1] >= .1 && ((s.slv || 0) > 0 ? s.slv-- : this.pay(.02) && (this.fspend(.02), 1))) x[2] = 1; } b.it.shift(); out(it); return true; }
      case 'file': { if (!it) return false; const set = this.byKey.get(it.k); if (!set || !this.cards(set)) return 'load'; let did = 0; for (let j = this.fstk(); j > 0; j--) { const i = it.l.findIndex(([id]) => !this.has(set, id)); if (i < 0) break; const [c] = it.l.splice(i, 1); this.putIn(it.k, c[0], c[1], c[2]); did = 1; } if (did) this.twins(); if (did) { if (!it.l.length) b.it.shift(); return true; } b.it.shift(); if (it.l.length) out(it); return true; }
      case 'sell': { if (!it) return false; if (w.list.length >= 380) return 'full'; b.it.shift(); let sum = 0; for (const [id, v, st] of it.l) { const x = round(Math.max(.01, v * COND[st || 0] * this.rate())); sum += x; w.list.push({ k: it.k, id, st: st || 0, raw: v, v: x, t: this.waits(v) }); } this.fearn(sum); return true; }
      case 'bay': { if (!it) return false; if (it.ty === 'c' && this.co.act.length && !this.cards(this.byKey.get(it.k))) return 'load'; b.it.shift(); const n = this.otake(it, !b.risk); if (n) b.n = (b.n || 0) + n; if (it.ty === 's' || (it.ty === 'p' ? (it.q ?? 1) > 0 : it.l.length)) out(it); return true; }
      case 'post': { if (!w.out.length) return false; ACT.ship.call(this); return true; }
      case 'grade': { if (!it) return false; const set = this.byKey.get(it.k); if (!set || !this.cards(set)) return 'load'; const i = this.s.at.length < this.slots() ? it.l.findIndex(([id, v]) => v >= 5 && this.worthIt(set, v, id) > 0 && s.cash >= this.fee(v, set, id)) : -1; if (i >= 0) { const [c] = it.l.splice(i, 1), fee = this.fee(c[1], set, c[0]); this.pay(fee); this.fspend(fee); s.at.push({ gid: this.id(), k: it.k, id: c[0], v: c[1], n: this.card(it.k, c[0])?.c.n || '', t: w.min + this.time() }); if (!it.l.length) b.it.shift(); return true; } b.it.shift(); out(it); return true; }
      case 'sort': { if (!it) return false; b.it.shift(); if ('spc'.includes(b.f)) { (it.ty === b.f ? b.out : b.o2).push(it); return true; } if (it.ty !== 'c') { b.o2.push(it); return true; } const set = this.byKey.get(it.k), seen = new Set(), ok = ([id, v, st]) => { if (b.f === 'new') { if (this.has(set, id) || seen.has(id)) return false; seen.add(id); return true; } if (b.f === 'req') return this.wanted(it.k, id); if (b.f === 'ord') return this.has(set, id) && !!this.ocard(it, id, v, st || 0); if (b.f === 'hit') { const c = this.card(it.k, id); return !!c && !c.r && RARE[c.c.k] >= 3; } return v >= +b.f.slice(1); }, a = [], r = []; for (const c of it.l) (ok(c) ? a : r).push(c); if (a.length) b.out.push(r.length ? this.fmake({ ty: 'c', k: it.k, l: a }) : it); if (r.length) b.o2.push(a.length ? this.fmake({ ty: 'c', k: it.k, l: r }) : it); return true; }
      default: return false; }
  },
  // Lines on a guest's screen keep moving between two messages of the host: dry does no jobs
  ftick(dt, dry) {
    const w = this.w; if (!w.fb.length) return; this._fa = Math.min(60, (this._fa || 0) + dt); while (this._fa >= STEP) { this._fa -= STEP; this.fstep(STEP, dry); }
    if (dry) return; const S = w.fs; S.t += dt; if (S.t >= 60) { S.t = 0; (S.h ||= []).push([round(S.in), round(S.out), S.packs]); if (S.h.length > 30) S.h.shift(); S.tot = round((S.tot || 0) + S.in - S.out); S.all = (S.all || 0) + S.packs; S.in = S.out = S.packs = 0; }
  },
  fstep(dt, dry) {
    this._eff = this.power().eff; const v = this.fbelt() * dt, l = this.w.fb; this._tick = (this._tick || 0) + 1;
    for (let q = 0; q < l.length; q++) { const b = l[(q + this._tick) % l.length]; // nobody is always first
      if (b.t === 'belt' || b.t === 'bridge') { const last = {}; for (let i = 0; i < b.it.length; i++) { const it = b.it[i], lane = b.t === 'belt' ? 0 : it.f, top = last[lane] == null ? 1 : last[lane] - .5; if (it.p < top) it.p = Math.min(top, it.p + v); if (it.p >= 1 && last[lane] == null && !dry && this.fpush(b, it, b.t === 'belt' ? b.d : opp(it.f))) { b.it.splice(i--, 1); continue; } last[lane] = it.p; } continue; }
      if (dry || b.t === 'crate') continue;
      if (b.t === 'split') { const it = b.it[0]; if (it) { it.p = Math.min(1, it.p + v * 2); if (it.p >= 1) for (let k = 1; k <= 4; k++) { const d = ((b.r || 0) + k) % 4; if (d === it.f || !this.fpush(b, it, d)) continue; b.r = d; b.it.shift(); break; } } continue; }
      if (b.t === 'store') { if (b.it.length && this.fpush(b, b.it[0], b.d)) b.it.shift(); continue; }
      if (!BLOCK[b.t].t) continue; if (b.out.length && this.fpush(b, b.out[0], b.d)) b.out.shift(); if (b.o2?.length && this.fpush(b, b.o2[0], (b.d + 1) % 4)) b.o2.shift();
      if (b.off) { b.s = 'off'; continue; } if (b.out.length || b.o2?.length) { b.s = this.fout(b); continue; }
      const T = BLOCK[b.t].t; if (b.a < T) b.a += dt * this.fspeed(b); const busy = b.t === 'buy' || b.t === 'dock' || b.t === 'post' || b.it.length; if (!busy) { b.a = Math.min(b.a, T * .15); b.s = 'idle'; continue; } b.s = this._eff < 1 ? 'low' : 'ok'; if (b.a >= T) { const r = this.fjob(b); if (r === true) b.a = 0; else b.s = r || 'idle'; } }
  },
  fout(b) { const o = b.out.length ? this.fnext(b) : this.fnext(b, (b.d + 1) % 4); return o ? 'full' : 'end'; },
  fnew(t, i, j, d) { const b = { id: this.id(), t, i, j, d, l: 1, it: [], n: 0 }; if (BLOCK[t].t) { b.a = 0; b.out = []; b.s = 'idle'; } if (t === 'sort') { b.o2 = []; b.f = 'new'; } if (t === 'buy') { b.key = ''; b.keep = 50; } return b; },
};
const cell = (x, n, m = 0) => { x = Math.floor(+x); if (!(x >= m && x < n)) throw new Error('cell'); return x; };
export const ACT = {
  fput({ t, i, j, d }) { const B = Object.hasOwn(BLOCK, t) && BLOCK[t]; if (!B || !this.lv('hall') || !this.lv(B.up)) return { no: 'none' }; i = cell(i, FW); j = cell(j, FD, this.fj0()); d = ((Math.floor(+d) || 0) % 4 + 4) % 4; const o = this.fat(i, j); if (o) { if (o.t === 'belt' && t === 'belt') { o.d = d; return { turn: 1 }; } return { no: 'taken' }; } if (i === FW - 1 && (j === 5 || j === 6)) return { no: 'door' }; if (!this.pay(B.cost)) return { no: 'cash' }; const b = this.fnew(t, i, j, d); this.w.fb.push(b); this.bump('fput'); return { id: b.id }; },
  fdel({ id }) { const l = this.w.fb, n = l.findIndex((b) => b.id === id); if (n < 0) return { no: 'gone' }; const [b] = l.splice(n, 1); this._fg = null; for (const it of [...b.it, ...(b.out || []), ...(b.o2 || [])]) this.fhome(it); const back = this.fpaid(b); this.s.cash = round(this.s.cash + back); return { back }; },
  frot({ id }) { const b = this.w.fb.find((x) => x.id === id); if (!b) return { no: 'gone' }; b.d = (b.d + 1) % 4; return {}; },
  fset({ id, key, keep, f, off, risk }) { const b = this.w.fb.find((x) => x.id === id); if (!b) return { no: 'gone' }; if (b.t === 'bay' && risk !== undefined) b.risk = risk ? 1 : 0; if (b.t === 'buy' && key === 'auto') { if (!this.lv('fplan')) return { no: 'none' }; b.key = key; } else if (b.t === 'buy' && key !== undefined) { const p = this.prod.get(key); if (!p || !this.open(p)) return { no: 'none' }; b.key = key; } if (b.t === 'buy' && keep !== undefined && +keep >= 0 && +keep < 1e9) b.keep = Math.floor(+keep); if (b.t === 'sort' && RULES.some((r) => r[0] === f)) b.f = f; if (off !== undefined) b.off = off ? 1 : 0; return {}; },
  fup({ id }) { const b = this.w.fb.find((x) => x.id === id), B = b && BLOCK[b.t]; if (!b || !(B.t || b.t === 'gen' || b.t === 'store')) return { no: 'none' }; if (b.l >= this.ftop()) return { no: 'full' }; if (!this.pay(this.fcost(b))) return { no: 'cash' }; b.l++; return { l: b.l }; },
  // A first line in one go: buy, rip, crate, on the first free row
  fstart() {
    if (!this.lv('hall')) return { no: 'none' }; const L = [['buy', 0], ['belt', 1], ['rip', 2], ['belt', 3], ['crate', 4]], cost = L.reduce((a, [t]) => a + BLOCK[t].cost, 0); if (this.s.cash < cost) return { no: 'cash' }; for (const j of [3, 1, 8, 10, 4, 2, 7, 9, 0, 11, 5, 6]) for (let i = 1; i < FW - 5; i++) { if (L.some(([, k]) => this.fat(i + k, j))) continue; let first = null; for (const [t, k] of L) { const r = ACT.fput.call(this, { t, i: i + k, j, d: 0 }); if (r.no) return r; first ||= r.id; }
      const p = this.sets.filter((s) => this.setOpen(s)).flatMap((s) => this.shelf[s.i]).filter((x) => x.kind === 'pack' && this.open(x)).sort((a, b) => (this.s.done[a.set.key] ? 1 : 0) - (this.s.done[b.set.key] ? 1 : 0) || a.price - b.price)[0]; if (p) ACT.fset.call(this, { id: first, key: p.key }); return { cost, key: p?.key }; } return { no: 'taken' };
  },
  // Everything back in the box: all the money, and what lay on the belts goes to the room
  fclear() { let back = 0; for (const b of [...this.w.fb]) back += ACT.fdel.call(this, { id: b.id }).back || 0; return { back: round(back) }; },
  ship() { return {}; }, // world.js puts the real one here
};
// For a guest's screen: what lies in a stack of cards is only a number and its best card
export const slim = (l) => l.map((b) => { const s = (a) => a.map((it) => it.ty === 'c' && it.l.length > 1 ? { ...it, l: [it.l.reduce((x, y) => y[1] > x[1] ? y : x)], m: it.l.length } : it); return { ...b, it: s(b.it), ...(b.out ? { out: s(b.out) } : {}), ...(b.o2 ? { o2: s(b.o2) } : {}) }; });
export const canUp = (b) => !!(BLOCK[b.t].t || b.t === 'gen' || b.t === 'store');
