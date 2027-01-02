// The rules of the room: Rip Room's real products, odds and prices, with parcels, a mailbox, days and furniture on top.
// Nothing here draws. Every change goes through act(), so in a shared room the host can do it for everybody.
import { RACT } from './music.js';
import Core from './rules/core.js';
import Tree from './rules/tree.js';
import { Market, MACT, mk0 } from './market.js';
import { Staff, SACT, WORK } from './staff.js';
import { Shows, HACT } from './shows.js';
import { Stock, KACT } from './stock.js';
import { factoryBack, unknown } from './old.js';
import { Bots, BACT } from './bots.js';
import { Orders, OACT, co0 } from './orders.js';
import { Pulls, book0, tidyBook } from './pulls.js';
import { bigHits } from './bighit.js';
const { Game, RARE, COND } = Core, round = (x) => Math.round(x * 100) / 100, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const HOUR = 60, DAY = 1440, PACE = 1.5; // minutes in the game per second
export const PAYS = { hand: 1, mach: .5, staff: .15 }; // how much of the fans' money a pack brings in, by who rips it
// Things for the room: price, what it stands on, size (w, h, d) in metres, places to show something
export const FURN = {
  shelf: { cost: 22, on: 'wall', size: [1, .3, .22], slots: 4, name: ['Wall shelf', 'Wandplank'] },
  frame: { cost: 14, on: 'wall', size: [.3, .4, .05], slots: 1, name: ['Card frame', 'Kaderje voor een kaart'] },
  nine: { cost: 85, on: 'wall', size: [.86, 1.12, .06], slots: 9, name: ['Frame for nine cards', 'Kader voor negen kaarten'] },
  cabinet: { cost: 180, on: 'floor', size: [1, 1.9, .42], slots: 16, name: ['Glass cabinet', 'Glazen vitrinekast'] },
  plinth: { cost: 65, on: 'floor', size: [.42, 1.25, .42], slots: 1, name: ['Showpiece stand', 'Zuil voor je pronkstuk'] },
  table: { cost: 48, on: 'floor', size: [1.1, .48, .6], slots: 3, name: ['Low table', 'Salontafel'] },
  sofa: { cost: 140, on: 'floor', size: [1.9, .8, .85], name: ['Sofa', 'Zetel'] },
  bean: { cost: 38, on: 'floor', size: [.8, .6, .8], name: ['Beanbag', 'Zitzak'] },
  plant: { cost: 18, on: 'floor', size: [.45, 1.1, .45], name: ['Plant', 'Plant'] },
  lamp: { cost: 32, on: 'floor', size: [.4, 1.6, .4], name: ['Floor lamp', 'Staande lamp'] },
  rug: { cost: 45, on: 'floor', size: [2.2, .02, 1.5], flat: 1, name: ['Rug', 'Tapijt'] },
  poster: { cost: 45, on: 'wall', size: [.72, 1, .04], slots: 1, name: ['Card as a poster', 'Kaart als poster'] },
  wall18: { cost: 160, on: 'wall', size: [1.55, 1.12, .06], slots: 18, name: ['Frame for a double page', 'Kader voor een dubbele bladzijde'] },
  slabs: { cost: 110, on: 'wall', size: [1.05, .72, .08], slots: 8, name: ['Rack for graded cards', 'Rek voor gegradeerde kaarten'] },
  stand: { cost: 70, on: 'floor', size: [.8, 1.2, .55], slots: 1, book: 1, name: ['Stand for an open binder', 'Staander voor een open map'] },
  counter: { cost: 210, on: 'floor', size: [1.35, .98, .55], slots: 12, name: ['Shop counter with glass', 'Toonbank met glas'] },
  stairs: { cost: 130, on: 'floor', size: [1.1, .95, .6], slots: 15, name: ['Card stairs', 'Trap voor kaarten'] },
  spin: { cost: 150, on: 'floor', size: [.46, 1.3, .46], slots: 1, name: ['Turning showpiece', 'Draaiend pronkstuk'] },
  neon: { cost: 95, on: 'wall', size: [1.2, .45, .06], name: ['Neon sign RIP', 'Neonbord RIP'] },
  strip: { cost: 40, on: 'wall', size: [1.8, .06, .05], name: ['LED strip', 'Ledstrip'] },
  jar: { cost: 30, on: 'floor', size: [.4, .75, .4], name: ['Giant pickle jar', 'Reuzenpot augurken'] },
  mach: { cost: 380, on: 'floor', size: [1.1, 1.4, .8], up: 'arip', name: ['Rip bot', 'Ripbot'] },
  bench: { cost: 260, on: 'floor', size: [1.7, .8, .8], name: ['Extra ripping desk', 'Extra ripbureau'] },
  posters: { cost: 26, on: 'wall', size: [1.5, .62, .03], name: ['Three posters', 'Drie posters'] },
  clock: { cost: 20, on: 'wall', size: [.42, .42, .06], name: ['Wall clock', 'Wandklok'] },
  pennant: { cost: 16, on: 'wall', size: [2, .42, .03], name: ['Bunting', 'Slingers'] },
  chair: { cost: 60, on: 'floor', size: [.85, .95, .85], name: ['Armchair', 'Fauteuil'] },
  radio: { cost: 55, on: 'floor', size: [.72, .8, .38], name: ['Radio', 'Radio'] },
  fridge: { cost: 220, on: 'floor', size: [.62, 1.25, .6], name: ['Pickle fridge', 'Augurkenkoelkast'] },
  arcade: { cost: 480, on: 'floor', size: [.7, 1.75, .75], name: ['Arcade cabinet', 'Arcadekast'] },
  wall4: { cost: 150, on: 'wall', size: [1.6, .95, .22], slots: 10, name: ['Double display shelf', 'Dubbele toonplank'] },
};
// Older saves count in this order
export const QUESTS = [['order', 0], ['fetch', 0], ['unbox', 0], ['rip1', 5], ['file', 5], ['show', 8], ['rip10', 10], ['ship', 12], ['trade1', 25], ['cam', 10], ['next1', 20], ['promo', 10], ['tins', 20], ['show1', 15], ['deal1', 15], ['drop1', 25], ['set25', 30], ['decor', 25], ['hit25', 30], ['etb', 40], ['rip100', 50], ['era', 60], ['bot1', 60], ['ten', 75], ['box', 80], ['full', 100], ['set50', 100], ['trade10', 150], ['room', 150], ['hall', 100], ['hire1', 60], ['grade', 100], ['hit100', 150], ['rip500', 200], ['staff100', 300], ['stand1', 100], ['vend25', 200], ['steal5', 250], ['rank5', 400], ['master', 500], ['sets25', 750], ['shop1', 800], ['staff1000', 1500], ['vend500', 1500], ['rank10', 2000], ['rank20', 10000], ['hit500', 1000], ['grand', 1500], ['wotc', 2500], ['rank35', 50000], ['rank60', 500000]];
// The order of version 0.1, for saves from then
const OLDQ = 'order fetch unbox rip1 file show rip10 ship cam next1 tins set25 decor hit25 etb rip100 era ten box set50 room grade hit100 rip500 master sets25 hit500 wotc'.split(' ');
export const LEVELS = ['set', 'master', 'grand'];
// Puts the promos next to the sets: extra cards per set, and promo series as sets of their own without packs
export function join(data, P) { if (data.promo) return data; data.promo = P; for (const s of P.series) data.sets.push({ id: s.id, lang: s.lang, code: 'PROMO', name: s.name, on: s.on || '1999-01-01', era: s.era, promo: 1, n: s.cards.length, m: s.cards.length, pic: 0, top: Math.max(...s.cards.map((c) => c[4])) }); return data; }
const promoCard = ([id, n, num, mark, p, base, est]) => ({ id, n, num, k: 'promo', p, rev: 0, pic: typeof id === 'string' ? base : id, base, mark, est, promo: 1 });
const HAD = ['shelf', 'rug', 'plant']; // the furniture that is there when you start
const START = () => ({ min: 9 * HOUR, nid: 1, parcels: [], pile: [], furn: [{ id: 'a', t: 'shelf', x: -2.6, y: 1.55, z: 3.9, r: Math.PI, s: [] }, { id: 'b', t: 'rug', x: .4, y: 0, z: .4, r: 0, s: [] }, { id: 'c', t: 'plant', x: -4.55, y: 0, z: 3.5, r: 0, s: [] }], loose: {}, list: [], out: [], qd: {}, goal: {}, lvl: {}, n: {}, wall: 0, lamp: 1, name: '', bots: [], st: [], req: [], co: co0(), twin: [], pb: book0(), mk: mk0(), staff: [], cv: [], skeep: 0, sauto: 1, sh: null, shop: null });

export class World extends Game {
  constructor(data, opt = {}) {
    super(join(data, data.promo || { sets: {}, products: {}, series: [] }), opt); this.w = this.s.w = { ...START(), ...this.s.w }; this.seat = new Map(); this.man = new Map(); this.sink = null; if (!opt.state) this.s.cash = 25; this.crew = 0; this.touched = new Set(); this.events = []; this.players = 1; this.beds = new Set(); this.faces = data.faces || {}; this.bare = new Set(data.bare || []); this.last = {}; for (const p of this.w.parcels) delete p.by; this.noFiler(); if (opt.saved) this.rest();
    this.w.pb = tidyBook(this.w.pb); unknown(this, FURN);
    if (typeof this.w.q === 'number') { for (const id of OLDQ.slice(0, this.w.q)) this.w.qd[id] = 1; delete this.w.q; delete this.w.bag; } this.promo = data.promo; for (const s of this.promo.series) this.addFile(s.id, []); this.openPromos(); this.news.length = 0; { const x = factoryBack(this); if (x) this.say('factory', { x }); } { const l = this.w.pile; this.w.pile = []; for (const x of l) this.into(...x); if (this.w.pile.length < l.length) this.twins(); } }
  // ---- set, master set, grandmaster set
  // Set: every number once, as it comes from a pack. Master: also reverse holos and ball patterns. Grandmaster: also every promo, stamp, special foil and first print of these cards
  addFile(id, list) {
    super.addFile(id, list); const f = this.files.get(id), P = this.promo || {}, ser = P.series?.find((s) => s.id === id), extra = (ser ? ser.cards : P.sets?.[id] || []).map(promoCard); for (const c of extra) f.by.set(String(c.id), c); f.extra = extra; const seen = new Set(), set = [], master = [];
    if (ser) for (const c of extra) { set.push(String(c.id)); master.push(String(c.id)); } else for (const c of f.cards) { const key = c.num + '|' + c.n.replace(/ [([].*$/, ''), plain = !['ball', 'master', 'mir'].includes(c.k) && !seen.has(key); if (plain) { seen.add(key); set.push(String(c.id)); } master.push(String(c.id)); if (c.rev) master.push(c.id + 'r'); }
    f.lists = { set, master, grand: ser ? master : [...master, ...extra.map((c) => String(c.id))] }; f.isSet = new Set(set); f.master = master.length; this.lc = {}; this.bulkC = {}; /* prices may have changed */ this.done = {}; if (extra.length) this.reprice(id); }
  // Graded cards on show, in your store and on your stand follow the price of today too
  reprice(id) { super.reprice(id); const w = this.w || {}, l = (w.furn || []).flatMap((f) => (f.s || []).filter((x) => x?.t === 'slab')); for (const S of [w.shop, w.sh?.st]) for (const x of S?.it || []) if (x.ty === 'g') l.push(x.x); l.push(...(w.back?.g || [])); for (const x of l) if (this.byKey.get(x.k)?.id === id) { const c = this.card(x.k, x.id); if (!c) continue; x.raw = round(this.worth(c.set, c.c, c.r)); x.v = this.slab(c.set, x.raw, x.g, x.id); } }
  mine(set) { const o = new Set(Object.keys(this.s.c[set.key] || {})); for (const x of this.s.slabs) if (x.k === set.key) o.add(x.id); for (const x of this.s.at) if (x.k === set.key) o.add(x.id); for (const f of this.w?.furn || []) for (const x of f.s || []) if (x?.t === 'slab' && x.k === set.key) o.add(x.id); return o; }
  // How far: { set: [have, of], master: ..., grand: ... }; null while the cards are not read yet
  counts(set) { const f = this.files.get(set.id); if (!f?.lists) return null; this.lc ||= {}; return this.lc[set.key] ||= (() => { const o = this.mine(set), r = {}; for (const l of LEVELS) { let n = 0; for (const id of f.lists[l]) if (o.has(id)) n++; r[l] = [n, f.lists[l].length]; } return r; })(); }
  owned(set) { return this.counts(set)?.master[0] ?? Object.keys(this.s.c[set.key] || {}).length; }
  size(set) { return this.files.get(set.id)?.master || set.m || set.n; }
  has(set, id) { return super.has(set, id) || this.w.furn.some((f) => f.s?.some((x) => x?.t === 'slab' && x.k === set.key && x.id === id)); }
  // In the binder, or waiting in the box of new cards: one more of it is a double
  got(set, id) { return this.has(set, id) || this.w.pile.some((x) => x[0] === set.key && x[1] === id); }
  goalOf(set) { return set.promo ? 'grand' : this.w.goal[set.key] || 'master'; }
  extras(set) { return this.files.get(set.id)?.extra || []; }
  // A promo binder joins the shelf when you finish the goals of a first set from its years
  openPromos() { for (const s of this.sets) if (s.promo && !this.s.open[s.key] && this.sets.some((x) => !x.promo && x.lang === s.lang && x.era === s.era && this.s.done[x.key])) { this.s.open[s.key] = 1; this.news.push(['open', s]); } }
  aims(s) { return s.promo ? null : super.aims(s); }
  check(s) { super.check(s); if (this.w) this.openPromos(); }
  levels(set) { const c = this.counts(set), d = this.w.lvl[set.key] ||= {}, f = this.files.get(set.id); if (!c) return; for (const l of LEVELS) { if (d[l] || c[l][0] < c[l][1] || (l !== 'grand' && set.promo) || (l === 'grand' && !f.extra.length)) continue; d[l] = 1; if (l === 'master') { this.finish(set); continue; } let v = 0; for (const id of f.lists[l]) { const x = this.card(set.key, id); v += this.worth(set, x.c, x.r); } const x = round(Math.max(l === 'set' ? 12 : 60, v * (l === 'set' ? .05 : .06))); this.s.cash += x; this.s.fans += l === 'set' ? 100 : 500; this.say('level', { k: set.key, l, x }); } }
  // Up to version 0.2.36 a bot could file your cards. It is gone: what it carried waits for you again, and you get back what you paid for it
  noFiler() { const w = this.w, b = w.bots.find((x) => x.k === 'file'); let x = 0; if (b) { w.pile.push(...(b.bag || [])); w.bots = w.bots.filter((q) => q !== b); x += 240; } if (this.s.up?.bfile) { delete this.s.up.bfile; x += 220; } this.s.cash = round(this.s.cash + x); }
  say(e, o = {}) { this.events.push({ e, ...o }); }
  mark(set) { this.touched?.add(set.key); this.unsaved?.add(set.key); /* lighter.js */ if (this.lc) delete this.lc[set.key]; if (this.bulkC) delete this.bulkC[set.key]; super.mark(set); }
  id() { return (this.w.nid++).toString(36) + 'n'; }

  // ---- the clock
  day() { return Math.floor(this.w.min / DAY) + 1; } hour() { return this.w.min % DAY / HOUR; }
  wage() { return 40 + 12 * this.lv('work'); }
  // ---- what viewers pay: a share of the pack, never more than its price at first
  appeal() { let a = 0; for (const f of this.w.furn) { a += f.t === 'rug' || f.t === 'strip' ? .15 : .3; for (const x of f.s || []) if (x) a += Math.min(3, .35 * Math.log2(1 + this.valueOf1(x))); } return Math.min(.5, a * .01); }
  tip(set) { const p = set.pack <= 10 ? set.pack : 10 * (set.pack / 10) ** .85, share = .9 + .04 * (this.lv('light') + this.lv('mic')); return p * share * (1 + .14 * Math.log10(1 + this.s.fans / 40)) * (1 + this.bonus()) * (1 + this.appeal()) + .15; }
  fanUp() { return (1 + .15 * this.lv('cam')) * (1); }
  rate() { return .78 + .02 * this.lv('store'); }
  perSec() { return 0; }
  slots() { return 5 + 5 * this.lv('gslot'); }
  time() { return 2.5 * DAY * .75 ** this.lv('gfast'); }

  // ---- cards: what you pull waits in the box of new cards until someone puts it in its binder
  take(set, c, r, v) { const id = c.id + (r ? 'r' : ''), isNew = !this.has(set, id) && !this.w.pile.some((x) => x[0] === set.key && x[1] === id); if (this.sink) this.sink.push([set.key, id, round(v)]); else this.into(set.key, id, round(v)); return { isNew, sold: 0, st: 0 }; }
  card(k, id) { const s = this.byKey.get(k), r = id.endsWith('r') ? 1 : 0, c = s && this.files.get(s.id)?.by.get(r ? id.slice(0, -1) : id); return c ? { set: s, c, r, id } : null; }
  // Only for a real card: from another computer anything can come in, also a list, or a name every object has
  count(k, id) { const e = typeof k === 'string' && typeof id === 'string' && this.s.c[k]?.[id]; return Array.isArray(e) ? e[0] + e[1] + e[2] : 0; }
  shown(k, id) { let n = 0; for (const f of this.w.furn) for (const x of f.s || []) if (x?.t === 'card' && x.k === k && x.id === id) n++; return n; }
  free(k, id) { return this.count(k, id) - this.shown(k, id); }
  // How many can go without emptying the pocket
  spare(k, id) { return Math.max(0, this.count(k, id) - Math.max(1, this.shown(k, id))); }
  worthCard(k, id) { return this.s.c[k]?.[id]?.[3] || 0; }
  valueOf1(x) { return x.t === 'book' ? 20 : x.t === 'card' ? this.worthCard(x.k, x.id) : x.t === 'slab' ? x.v : this.prod.get(x.key)?.price || 0; }
  value() { let v = super.value(); for (const x of [...this.w.pile, ...this.w.twin]) v += x[2] * COND[0]; for (const f of this.w.furn) for (const x of f.s || []) if (x?.t === 'slab') v += x.v; return v; }
  best(k, id) { const e = this.s.c[k]?.[id]; return e ? (e[2] ? 2 : e[1] ? 1 : 0) : 0; }
  drop1(k, id, st = this.best(k, id)) { const set = this.byKey.get(k), e = this.s.c[k][id]; e[st]--; if (!(e[0] + e[1] + e[2])) this.gone(set, id); else { this.mark(set); this.sum.v = null; } }
  // What fans pay for one pack of this set. how: 'hand', 'mach' (the machine in your room) or 'staff'. A big tipper comes on top of it, by luck
  fanPay(set, how = 'hand') { return this.tip(set) * (how === 'staff' ? this.staffPay() : PAYS[how]); }
  staffPay() { return PAYS.staff + .04 * this.lv('cams'); }
  perPack(p) { return this.price(p) / Math.max(1, this.packsIn(p)); }
  // A finished master set: once, a share of what it is worth, and a crowd of fans
  pays(set) { const f = this.files.get(set.id); if (!f) return 0; let v = 0; for (const c of f.cards) v += this.worth(set, c, 0) + (c.rev ? this.worth(set, c, 1) : 0); return round(Math.max(25, v * .08)); }
  finish(set) { const s = this.s; if (set.promo || !this.files.get(set.id) || s.full[set.key] || this.owned(set) < this.size(set)) return 0; s.full[set.key] = 1; this.dirty = true; const x = this.pays(set); s.cash += x; s.fans += 250; this.say('full', { k: set.key, x }); return x; }
  // The same as spare() for every card you have, but the furniture is only looked through once: a big collection has tens of thousands of cards
  dupes(min = 0, max = Infinity) { const l = [], on = new Map(), C = this.s.c; for (const f of this.w.furn) for (const x of f.s || []) if (x?.t === 'card' && typeof x.id === 'string') { const q = x.k + ' ' + x.id; on.set(q, (on.get(q) || 0) + 1); } for (const k in C) { const b = C[k]; for (const id in b) { const e = b[id], m = e ? e[0] + e[1] + e[2] : 0; if (m <= 1) continue; /* one always stays */ const n = m - Math.max(1, on.get(k + ' ' + id) || 0), v = e[3] || 0; if (n > 0 && v >= min && v < max) l.push({ k, id, n, v }); } } return l.sort((a, b) => b.v - a.v); }

  // ---- everything a player can do
  act(name, a = {}, by = 'me') { const f = Object.hasOwn(ACTS, name) && ACTS[name]; if (!f) return { no: 'what' }; this.fast = 0; if (ODD.test(JSON.stringify(a) || '')) return { no: 'what' }; try { return f.call(this, a || {}, by) ?? {}; } catch (e) { console.warn(name, e); return { no: 'oops' }; } }
  pay(x) { if (this.s.cash < x - 1e-9) return false; this.s.cash = round(this.s.cash - x); return true; }
  eta(minutes) { // Couriers drive from eight to eight
    let t = this.w.min + minutes; const h = t % DAY / HOUR; if (h >= 20) t += (32 - h) * HOUR + 20 + this.rnd() * 60; else if (h < 8) t += (8 - h) * HOUR + 20 + this.rnd() * 60; return t; }
  parcel(o, minutes) { const p = { id: this.id(), at: 'way', t: this.eta(minutes), ...o }; this.w.parcels.push(p); return p; }
  cardPrice(c) { return c.c.promo ? round(Math.max(.5, this.worth(c.set, c.c, 0) * 1.1)) : this.buyPrice(c.set, c.c, c.r); }
  // ---- a card comes into the room. Only a card you miss waits for its pocket; a double goes to the bulk box by itself
  into(k, id, v) {
    const w = this.w, set = this.byKey.get(k); if (!set) return; id = String(id); if (!this.has(set, id)) { (w.pile.some((x) => x[0] === k && x[1] === id) ? w.twin : w.pile).push([k, id, v]); return; }
    const book = this.s.c[k] = this.s.c[k] || {}, e = book[id] || (book[id] = [0, 0, 0, 0]); let st = 0; if (this.lv('top') && v >= 8 && this.pay(.15)) st = 2; else if (this.lv('slv') && ((this.s.slv || 0) > 0 ? this.s.slv-- : this.pay(.02))) st = 1; e[st]++; e[3] = v; this.mark(set); this.sum.v = null; this.bump('box');
  }
  // Doubles of a card that was still waiting follow as soon as that card is in its pocket
  twins() { const w = this.w, l = w.twin, d = (x) => { const s = this.byKey.get(x[0]); return s && this.has(s, x[1]); }; if (w.pile.some(d)) { l.push(...w.pile.filter(d)); w.pile = w.pile.filter((x) => !d(x)); } if (!l.length) return; w.twin = []; for (const [k, id, v] of l) this.into(k, id, v); }
  // The bulk box: how many doubles there are and what they are worth
  // Counted per set and kept until that set changes. Only a card that is on show twice or more needs a second look
  bulkN() {
    const C = this.bulkC ||= {}; let n = this.w.twin.length, v = this.w.twin.reduce((a, x) => a + x[2], 0); for (const k in this.s.c) { const q = C[k] ||= this.bulkOf(this.s.c[k]); n += q.n; v += q.v; }
    const on = new Map(); for (const f of this.w.furn) for (const x of f.s || []) if (x?.t === 'card') { const q = x.k + ' ' + x.id, h = on.get(q); if (h) h.n++; else on.set(q, { k: x.k, id: x.id, n: 1 }); } for (const h of on.values()) if (h.n > 1) { const m = this.spare(h.k, h.id) - Math.max(0, this.count(h.k, h.id) - 1); n += m; v += m * this.worthCard(h.k, h.id); } return { n, v };
  }
  // The price of your dearest double, without looking through all your cards again
  bulkTop() { this.bulkN(); let m = 0; for (const k in this.s.c) m = Math.max(m, this.bulkC[k].top); return m; }
  bulkOf(b) { let n = 0, v = 0, top = 0; for (const id in b) { const e = b[id], m = e ? e[0] + e[1] + e[2] - 1 : 0; if (m > 0) { n += m; v += m * (e[3] || 0); top = Math.max(top, e[3] || 0); } } return { n, v, top }; }
  gain(k, id, v) { this.into(k, id, v); if (this.card(k, String(id))?.c.promo) this.bump('promo'); }
  // The promo that comes with a tin, a blister or an Elite Trainer Box
  promosIn(p) { const l = !p.inner && p.set.lang === 'en' && this.promo.products[p.id]; return l ? { any: !!l[0], ids: l.slice(1).map(String) } : null; }
  bump(k, n = 1) { this.w.n[k] = (this.w.n[k] || 0) + n; }

  // ---- time
  tick(dt, skip = 0) {
    // Everybody who is still here lies in bed, because the one who was awake went home
    if (!skip && this.beds.size && this.beds.size >= this.players && this.canSleep()) return this.sleep();
    const w = this.w, before = w.min; w.min += dt * PACE + skip; const now = w.min; this.s.hype = 0; if (this.s.run && (this.s.runT -= dt) <= 0) this.s.run = 0;
    for (let d = Math.floor((before - 8 * HOUR) / DAY) + 1; d <= Math.floor((now - 8 * HOUR) / DAY); d++) { const x = this.wage(); if (this.lazy) this.say('lazy'); else { this.s.cash += x; this.say('wage', { x }); } this.ask1(); for (const k in this.s.c) if (this.byKey.has(k)) this.levels(this.byKey.get(k)); }
    for (const p of w.parcels) if (p.at === 'way' && p.t <= now && !p.shop) { p.at = 'porch'; delete p.t; p.n = this.porch(); this.say('van', { id: p.id }); }
    for (const p of w.parcels.filter((x) => x.shop && x.at === 'way' && x.t <= now)) { w.parcels.splice(w.parcels.indexOf(p), 1); this.arrive(p); }
    for (let i = w.list.length - 1; i >= 0; i--) if (w.list[i].t <= now) { const [x] = w.list.splice(i, 1); w.out.push({ ...x, t: undefined }); this.say('sold', { k: x.k, id: x.id, g: x.g, v: x.v }); }
    const back = this.s.at.filter((x) => x.t <= now && !x.way); if (back.length) { for (const x of back) x.way = 1; this.parcel({ grade: back.map((x) => x.gid) }, 1); }
    for (const f of w.furn) if (f.t === 'mach' && f.q > 0) { f.a = (f.a || 0) + dt + skip / PACE * .25; let n = 0; while (f.a >= 30 && f.q > 0 && n++ < 40) { f.a -= 30; const set = this.byKey.get(f.k); if (!set || !this.cards(set)) { f.a = 0; break; } const got = this.roll(set, null); if (!got) break; f.q--; const r = this.keep(set, got, 0, null); this.s.cash -= r.tip * (1 - PAYS.mach); const b = r.cards.reduce((a, x) => x.v > a.v ? x : a); if (b.v >= 5) this.say('mach', { k: set.key, id: b.c.id + (b.r ? 'r' : ''), v: b.v }); } if (f.a > 30) f.a = 30; }
    if (skip) this.btick(Math.min(480, skip / PACE) * .5); else this.btick(dt);
    this.mtick(); this.stick(dt); this.shtick(); this.otick(); this.quests();
  }
  porch() { const used = new Set(this.w.parcels.filter((p) => p.at === 'porch').map((p) => p.n)); let n = 0; while (used.has(n)) n++; return n; }
  // What was still in somebody's hands goes back to the door: when a save opens, and when you go to a friend. Not in the copy a guest gets, because there the host really holds it
  rest() { this.seat.clear(); this.man.clear(); for (const p of this.w.parcels) if (p.at === 'hand') { delete p.by; p.at = 'porch'; p.n = this.porch(); } }
  // Opening your room gives you another name in it: what you carry, the chair you sit on and the counter you stand behind stay yours
  rename(was, now) { for (const p of this.w.parcels) if (p.by === was) p.by = now; if (was !== now) for (const m of [this.seat, this.man]) if (m.has(was)) { m.set(now, m.get(was)); m.delete(was); } }
  // The bed, at any hour: first the rest of the working day goes by in steps of half an hour, so your crew, the store and payday go on as always, and then the night in one go.
  // Back to bed within two hours after eight: a new day, but no money for it. Otherwise lying down again and again would be the best job there is
  sleep() {
    const h0 = this.hour(); this.lazy = h0 >= 8 && h0 < 10 && !this.poor(); this.beds.clear(); while (this.hour() >= 8 && this.hour() < Math.max(20, WORK[1])) this.tick(HOUR / 2 / PACE);
    const left = ((32 - this.hour()) % 24 || 24) * HOUR + 1; this.tick(0, left); this.lazy = false; this.say('morning');
  }
  poor() { const s = this.s, w = this.w; return !s.packs.length && !Object.keys(s.stock).length && !w.parcels.length && !w.list.length && !w.out.length && this.broke(); }
  canSleep() { return true; }

  // ---- aims, one after the other
  // How far your furthest master set is. Promos have none
  most() { let m = 0; for (const k in this.s.c) { const s = this.byKey.get(k); if (s && !s.promo) m = Math.max(m, this.progress(s)); } return m; }
  quest() { const x = QUESTS.find((q) => !this.w.qd[q[0]]); return x ? { id: x[0], pay: x[1] } : null; }
  met(id) { const n = this.w.n, s = this.s, st = s.st; switch (id) { case 'order': return n.order; case 'fetch': return n.grab || n.open; case 'unbox': return n.open; case 'rip1': return st.packs >= 1; case 'file': return n.file >= 5; case 'show': return n.show; case 'promo': return n.promo; case 'full': case 'grand': return Object.values(this.w.lvl).some((x) => x[id === 'full' ? 'set' : 'grand']); case 'rip10': return st.packs >= 10; case 'ship': return n.ship; case 'decor': return n.furn >= 1 && this.w.furn.some((f, i, l) => l.filter((y) => y.t === f.t).length > HAD.filter((t) => t === f.t).length); case 'next1': return this.doneN() >= 1; case 'set25': return this.most() >= .25; case 'set50': return this.most() >= .5; case 'hit25': return st.best?.v >= 25; case 'hit100': return st.best?.v >= 100; case 'hit500': return st.best?.v >= 500; case 'rip100': return st.packs >= 100; case 'rip500': return st.packs >= 500; case 'era': return this.lv('swsh') || this.lv('ja'); case 'ten': return this.doneN() >= 10; case 'sets25': return this.doneN() >= 25; case 'master': return Object.keys(s.full).length; case 'bot1': return n.bot >= 1 || this.lv('arip'); case 'trade1': return n.trade >= 1; case 'trade10': return n.trade >= 10; case 'hire1': return n.hire >= 1; case 'staff100': return n.staff >= 100; case 'staff1000': return n.staff >= 1000; case 'drop1': return n.drop >= 1; case 'show1': return n.show1 >= 1; case 'deal1': return n.deal1 >= 1; case 'steal5': return n.steal >= 5; case 'stand1': return n.stand >= 1; case 'vend25': return n.vend >= 25; case 'vend500': return n.vend >= 500; case 'shop1': return n.shop >= 1; case 'rank5': case 'rank10': case 'rank20': case 'rank35': case 'rank60': return this.co.r >= +id.slice(4); default: return this.lv(id); } }
  quests() { const x = this.quest(); if (x && this.met(x.id)) { this.w.qd[x.id] = 1; this.s.cash = round(this.s.cash + x.pay); this.say('quest', { id: x.id, x: x.pay }); } while (this.news.length) { const [e, set] = this.news.shift(); if (e === 'open' || e === 'done') this.say(e, { k: set.key }); } }

  // Every morning a few people ask for one card in particular, and pay well over its price. They wait three days
  ask1() {
    const w = this.w, day = this.day(); w.req = w.req.filter((r) => r.till > day); const l = this.sets.filter((s) => !s.promo && this.files.has(s.id) && this.setOpen(s) && (this.s.c[s.key] || this.s.packs.some((p) => p.k === s.key))), n0 = w.req.length; if (!l.length) return;
    for (let i = 0; i < 30 && w.req.length < 4 && w.req.length < n0 + 2; i++) { const s = l[Math.floor(this.rnd() * l.length)], cs = this.files.get(s.id).cards, c = cs[Math.floor(this.rnd() * cs.length)], v = this.worth(s, c, 0); if (!(v >= .25 && v <= 60) || w.req.some((r) => r.k === s.key && r.id === String(c.id))) continue; w.req.push({ rid: this.id(), k: s.key, id: String(c.id), v: round(Math.max(1, v * (1.5 + this.rnd() * .7))), till: day + 3, who: Math.floor(this.rnd() * 12) }); } if (w.req.length > n0) this.say('ask', { n: w.req.length - n0 });
  }
  wanted(k, id) { return this.w.req.some((r) => r.k === k && r.id === String(id)); }
  // How long until somebody buys a card
  waits(v) { return this.w.min + (25 + -Math.log(1 - this.rnd() * .97) * 110 * (v > 50 ? 1.7 : 1)) / (1 + .3 * this.lv('ads')); }
  // A card in its binder, from the pile, a bot or the factory. st0: the sleeve it already has
  putIn(k, id, v, st0 = 0) {
    const set = this.byKey.get(k), book = this.s.c[k] = this.s.c[k] || {}, had = !!book[id]; let st = st0; if (!st && this.lv('top') && v >= 8 && this.pay(.15)) st = 2; else if (!st && this.lv('slv') && ((this.s.slv || 0) > 0 ? this.s.slv-- : this.pay(.02))) st = 1;
    const before = this.progress(set), e = book[id] || (book[id] = [0, 0, 0, 0]); e[st]++; e[3] = v; this.mark(set); this.sum.v = null; this.bump('file'); this.check(set); const full = had ? 0 : this.finish(set); if (!had) this.levels(set); const now = this.progress(set); if (!set.promo) for (const at of [.25, .5, .75]) if (before < at && now >= at) this.say('part', { k, n: at * 100 }); return { nw: !had, full };
  }
  // ---- one pile of packs for the whole room: every desk shows it and opens from it. (Version 0.2.19 and 0.2.20 gave each desk its own; tidy() puts those together again when a save opens)
  packsAt() { return this.s.packs; }
  packN(k) { return this.s.packs.reduce((a, q) => a + (q.k === k ? q.n : 0), 0); }
  usePacks(k, n) { for (const q of [...this.s.packs]) { if (q.k !== k || n < 1) continue; const m = Math.min(q.n, n); n -= m; q.n -= m; if (q.h) { q.h.splice(0, m); if (!q.h.length) delete q.h; } if (q.n <= 0) this.s.packs.splice(this.s.packs.indexOf(q), 1); } }
  // ---- extra desks: one for every friend who comes in, on a free piece of floor, and the ones you bought
  desks() { return [{ id: '', ...DESK0 }, ...this.w.st, ...this.w.furn.filter((f) => f.t === 'bench').map((f) => ({ id: f.id, x: f.x, z: f.z, r: f.r }))]; }
  spot() {
    const busy = [...FIXED, ...this.w.furn.filter((f) => FURN[f.t] && FURN[f.t].on === 'floor' && !FURN[f.t].flat).map((f) => rect(f.x, f.z, f.r, FURN[f.t].size[0], FURN[f.t].size[2])), ...this.w.st.map((s) => rect(s.x, s.z, s.r, 1.7, 1.9))];
    const rooms = [[-4.6, 4.6, -3.2, 3.4], ...(this.lv('room') ? [[-11.6, -5.6, -3.6, 3.6]] : [])]; let best = null; for (const [x0, x1, z0, z1] of rooms) { for (let x = x0 + .85; x <= x1 - .85; x += .2) for (let z = z0 + 1; z <= z1 - 1; z += .2) for (const r of [0, Math.PI]) { const a = rect(x, z + (r ? -.45 : .45), 0, 1.8, 1.8); if (a[0] < x0 || a[1] > x1 || a[2] < z0 || a[3] > z1 || busy.some((b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2])) continue; const d = Math.hypot(x - 2.6, z + .6); if (!best || d < best.d) best = { d, x: round(x), z: round(z), r }; } if (best) break; } return best;
  }
  crowd(n) { const want = Math.max(0, Math.min(3, n - 1)); while (this.w.st.length > want) { const used = new Set(this.seat.values()), i = this.w.st.findIndex((s) => !used.has(s.id)); this.w.st.splice(i < 0 ? this.w.st.length - 1 : i, 1); } while (this.w.st.length < want) { const s = this.spot(); if (!s) break; this.w.st.push({ id: 's' + this.id(), x: s.x, z: s.z, r: s.r }); } }

  // ---- what changed since the last look, for the others in a shared room
  pack() { return JSON.parse(JSON.stringify(this.s)); }
  since(all) {
    const d = {}, put = (path, v) => { const j = JSON.stringify(v) ?? 'null'; if (this.last[path] !== j) { this.last[path] = j; if (!all) d[path] = v ?? null; } };
    for (const k in this.s) if (k !== 'c' && k !== 'w') put(k, this.s[k]); const fast = all || !this.fast || performance.now() - this.fast > 400; if (fast) this.fast = performance.now(); for (const k in this.w) if (k !== 'pb' && (fast || !['bots', 'staff', 'co', 'n'].includes(k))) put('w.' + k, this.w[k]); for (const k of this.touched) if (!all) d['c.' + k] = this.s.c[k] || null; this.touched.clear(); return Object.assign(d, this.bookSince(all));
  }
  apply(d) { for (const path in d) { const v = d[path]; if (path === 'pb+') this.bookAdd(v); else if (path.startsWith('w.')) this.w[path.slice(2)] = v; else if (path.startsWith('c.')) { const k = path.slice(2); if (v) this.s.c[k] = v; else delete this.s.c[k]; const set = this.byKey.get(k); if (set) this.mark(set); this.sum.v = null; } else this.s[path] = v; } if (onlyClock(d)) return; /* comes twice a second and changes nothing else: what was counted stays right */ this.dirty = true; this.sum.v = null; this.tal = {}; this.done = {}; this.lc = {}; }
}

// A message from the host that only says what time it is
export const onlyClock = (d) => { for (const k in d) if (k !== 'w.min') return false; return true; };
// Names that every object has of its own: nobody needs them, and they could damage a save
const ODD = /"(__proto__|constructor|prototype|toString|valueOf|hasOwnProperty|__define[GS]etter__)"/;
const num = (x, a, b) => { x = +x; if (!Number.isFinite(x)) throw new Error('number'); return clamp(x, a, b); };
export const shipping = (g, fast) => fast ? 4.99 : 0;
// Where the furniture of the house itself stands, with room to walk: x0, x1, z0, z1
const rect = (x, z, r, w, d) => { const q = Math.abs(Math.sin(r)) > .7, a = (q ? d : w) / 2, c = (q ? w : d) / 2; return [x - a, x + a, z - c, z + c]; }, DESK0 = { x: 4.55, z: -1.55, r: -Math.PI / 2 };
const FIXED = [[-5, .75, -4, -2.75], [2, 4.7, -4, -2.9], [3.3, 5, -2.7, -.4], [3.3, 5, .2, 2.1], [-5, -2.7, 1, 2.8], [1.7, 3.7, 2.2, 4], [-5, -4, -2.4, -.8], [3.9, 5, 2.1, 4], [4.3, 5, -.6, .3]];
Object.assign(World.prototype, Pulls, Market, Staff, Shows, Stock, Bots); Object.defineProperties(World.prototype, Object.getOwnPropertyDescriptors(Orders));
const ACTS = {
  ...MACT, ...SACT, ...HACT, ...KACT, ...BACT, ...OACT,
  // Who sits where: two people cannot share a chair
  sit({ id }, by) { if (id == null) { this.seat.delete(by); return {}; } for (const [who, d] of this.seat) if (d === id && who !== by) return { no: 'seat' }; if (!this.desks().some((d) => d.id === id) && id !== 'pc') return { no: 'gone' }; this.seat.set(by, id); return {}; },
  // items: [[product key, how many]], fast: today, for a price
  order({ items, cards, fast, to }) {
    const l = [], w = this.w, cs = []; let sum = 0, big = 0; let few = 0; for (const [k, id] of (cards || []).slice(0, 200)) { if (w.mk.c + cs.length >= this.mcards()) { few = 1; break; } const c = this.card(k, String(id)); if (!c || !this.setOpen(c.set) || (!c.c.promo && !this.lv('single'))) continue; sum += this.cardPrice(c); cs.push([k, c.id, round(this.worth(c.set, c.c, c.r))]); } for (const [k, n0] of (items || []).slice(0, 400)) { const p = this.prod.get(k), n1 = Math.floor(num(n0, 0, 200)); if (!p || !n1 || !this.open(p) || l.some((x) => x[0] === k)) continue; const at = l.reduce((a, [q, m]) => a + m * this.packsIn(this.prod.get(q)), 0), x = this.packsIn(p), free = this.mroom() - at, one = !w.mk.q && !at && x > free ? 1 : Math.max(0, Math.floor(free / x)), n = Math.min(n1, this.mleft(p), one); if (n < n1) few = 1; if (!n) continue; l.push([k, n]); sum += n * this.price(p); big = Math.max(big, p.kind === 'case' || p.kind === 'display' ? 3 : p.kind === 'box' ? 2 : 1); } if (!l.length && !cs.length) return { no: few ? 'sold' : 'none' }; const ship = shipping(this, fast); sum = round(sum + ship); if (!this.pay(sum)) return { no: 'cash' };
    for (const [k, n] of l) this.mtook(this.prod.get(k), n); w.mk.c += cs.length; this.s.st.spent = round(this.s.st.spent + sum); this.bump('order'); const base = [150, 150, 270, 600][big] * (.85 + this.rnd() * .3) * .8 ** this.lv('ship'), first = w.n.order === 1; const p = this.parcel({ ...(l.length && { items: l }), ...(cs.length && { cards: cs }), ...(to === 'shop' && w.shop && { shop: 1 }), big }, first ? 35 : fast ? base * .3 : base); return { sum, t: p.t, few };
  },
  furn({ t }) { const f = typeof t === 'string' && Object.hasOwn(FURN, t) && FURN[t]; if (!f || (f.up && !this.lv(f.up))) return { no: 'none' }; if (!this.pay(f.cost)) return { no: 'cash' }; const p = this.parcel({ furn: t, big: f.size[1] > .9 || f.size[0] > 1.2 ? 3 : 2 }, 180 * .8 ** this.lv('ship')); return { t: p.t }; },
  // ---- parcels
  grab({ id }, by) { const p = this.w.parcels.find((x) => x.id === id); if (!p || p.at === 'way' || p.by && p.by !== by) return { no: 'gone' }; for (const q of this.w.parcels) if (q !== p && q.by === by) { delete q.by; q.at = 'porch'; q.n = this.porch(); } /* you carry one at a time */ p.by = by; p.at = 'hand'; delete p.n; this.bump('grab'); return { p }; },
  put({ id, x, z }, by) { const p = this.w.parcels.find((q) => q.id === id && q.by === by); if (!p) return { no: 'gone' }; const at = { x: round(num(x, -26, 6)), z: round(num(z, -6.7, 9)) }; delete p.by; p.at = 'room'; Object.assign(p, at); return {}; },
  // Whoever leaves puts down what they carried
  left(_, by) { for (const p of this.w.parcels) if (p.by === by) { delete p.by; p.at = 'porch'; p.n = this.porch(); } this.beds.delete(by); this.seat.delete(by); this.man.delete(by); return {}; },
  open({ id }, by) {
    const w = this.w, i = w.parcels.findIndex((q) => q.id === id && (!q.by || q.by === by) && q.at !== 'way'); if (i < 0) return { no: 'gone' }; const [p] = w.parcels.splice(i, 1); this.bump('open');
    if (p.furn) { w.loose[p.furn] = (w.loose[p.furn] || 0) + 1; return { furn: p.furn }; }
    if (p.grade) { const out = []; for (const gid of p.grade) { const j = this.s.at.findIndex((x) => x.gid === gid); if (j >= 0) out.push(this.back(this.s.at.splice(j, 1)[0])); } return { slabs: out }; }
    if (p.cards) for (const [k, cid, v] of p.cards) this.gain(k, cid, v);
    for (const [k, n] of p.items || []) { const q = this.prod.get(k); if (!q) continue; if (q.kind === 'pack') this.addPacks(q.set, n, null, q.id); else this.s.stock[k] = (this.s.stock[k] || 0) + n; } return { items: p.items, cards: p.cards };
  },
  // ---- the desk
  unpack({ key }) { const p = this.prod.get(key), r = p && this.unpack(key); if (!r) return { no: 'gone' }; if (!p.inner) this.front(p.set.key); const e = this.promosIn(p), got = !e ? [] : e.any ? [e.ids[Math.floor(this.rnd() * e.ids.length)]] : e.ids; this.cards(p.set); for (const id of got) { const c = (this.promo.sets[p.set.id] || []).find((x) => String(x[0]) === id); if (c) this.gain(p.set.key, id, c[4]); } return { inner: r.inner?.key || '', n: r.n, promos: got }; },
  // Many sealed products at once, all the way down to loose packs: a case gives boxes, and those are opened too. l: [[product, how many], ...]
  crack({ l }, by) {
    let n = 0, packs = 0, ops = 0, more = false; const promos = [], one = (key) => { const p = this.prod.get(key), r = this.act('unpack', { key }, by); ops++; if (r.no) return false; for (const id of r.promos) promos.push([p.set.key, String(id)]); if (r.hit) this.act('bighit', {}, by); const q = r.inner && this.prod.get(r.inner); if (q && q.kind !== 'pack') for (let i = 0; i < r.n; i++) one(r.inner); else packs += r.n; return true; };
    for (const e of (Array.isArray(l) ? l : []).slice(0, 400)) { const key = e?.[0], p = typeof key === 'string' && this.prod.get(key); if (!p || !Object.hasOwn(this.s.stock, key)) continue; for (let i = Math.floor(num(e[1], 0, 999)); i > 0; i--) { if (ops >= 1500) { more = true; break; } if (!one(key)) break; n++; } } return n ? { n, packs, promos, more } : { no: 'gone' };
  },
  rip({ k }, by) {
    const set = this.byKey.get(k); if (!set || !this.s.packs.some((q) => q.k === k)) return { no: 'gone' }; if (!this.cards(set)) return { no: 'wait' }; this.front(k); const r = this.rip(); if (!r) return { no: 'wait' };
    this.bookIn(by, set, r.cards);
    const cards = r.cards.map((x) => ({ id: x.c.id + (x.r ? 'r' : ''), v: round(x.v), nw: x.isNew })), b = cards.reduce((a, x) => x.v > a.v ? x : a); this.say('pull', { by, k, id: b.id, v: b.v, god: r.god || r.demi, rare: Math.max(...r.cards.map((x) => x.r ? 0 : RARE[x.c.k])) }); return { cards, tip: round(r.tip), big: r.big, more: r.more, god: r.god, demi: r.demi, value: round(r.value) };
  },
  // ---- binders
  file({ k, id }) { const w = this.w, i = w.pile.findIndex((x) => x[0] === k && x[1] === id); if (i < 0 || !this.byKey.get(k)) return { no: 'gone' }; const [, , v] = w.pile.splice(i, 1)[0]; const r = this.putIn(k, id, v); this.twins(); return r; },
  // ---- selling
  sell({ l }) {
    let n = 0; const w = this.w; for (const { k, id, sid, n: many = 1 } of (Array.isArray(l) ? l : []).filter(Boolean).slice(0, 500)) {
      if (w.list.length >= 400) break; const wait = (v) => this.waits(v);
      if (sid) { const i = this.s.slabs.findIndex((x) => x.sid === sid); if (i < 0) continue; const [x] = this.s.slabs.splice(i, 1); this.mark(this.byKey.get(x.k)); this.sum.v = null; w.list.push({ k: x.k, id: x.id, g: x.g, v: round(x.v * this.rate()), slab: x, t: wait(x.v) }); n++; continue; }
      for (let j = Math.floor(num(many, 0, 99)); j > 0 && this.spare(k, id) > 0; j--) { const st = this.best(k, id), v = this.worthCard(k, id); this.drop1(k, id, st); w.list.push({ k, id, st, raw: v, v: round(Math.max(.01, v * COND[st] * this.rate() * this.cheat(this.byKey.get(k)))), t: wait(v) }); n++; }
    } return { n };
  },
  // The card somebody asked for goes to the post at once. The last one may go too: you choose
  deal({ rid }) { const w = this.w, i = w.req.findIndex((r) => r.rid === rid), r = w.req[i]; if (!r || !this.byKey.get(r.k)) return { no: 'gone' }; if (this.free(r.k, r.id) < 1) return { no: 'none' }; this.drop1(r.k, r.id); w.req.splice(i, 1); w.out.push({ k: r.k, id: r.id, v: r.v }); this.s.fans += 15; this.bump('deal'); return { v: r.v }; },
  unlist({ i, k, id }) { const w = this.w, x = Number.isInteger(i) && w.list[i]; if (!x || x.k !== k || x.id !== id) return { no: 'gone' }; w.list.splice(i, 1); if (x.slab) { this.s.slabs.push(x.slab); this.mark(this.byKey.get(k)); } else { const b = this.s.c[k] = this.s.c[k] || {}, e = b[id] || (b[id] = [0, 0, 0, x.raw]); e[x.st]++; this.mark(this.byKey.get(k)); } this.sum.v = null; const set = this.byKey.get(k); this.check(set); this.levels(set); return {}; },
  // Cheap doubles go to the card shop in one box
  bulk({ max }) { const l = this.dupes(0, num(max, 0, 2)); let n = 0, v = 0; for (const x of l) for (let i = 0; i < x.n; i++) { v += x.v * .45; n++; this.drop1(x.k, x.id); } if (!n) return { no: 'none' }; this.w.out.push({ bulk: n, v: round(Math.max(.01, v)) }); return { n, v: round(v) }; },
  // Everything that is ready to go, into the mailbox
  ship() { const w = this.w; let v = 0, n = 0; for (const x of w.out.splice(0)) { n++; if (x.gid) { const y = this.s.at.find((q) => q.gid === x.gid); if (y) y.t = w.min + this.time() * (.9 + .2 * this.rnd()); } else v += x.v; } if (!n) return { no: 'none' }; this.s.cash = round(this.s.cash + v); this.s.st.sold = round(this.s.st.sold + v); this.bump('ship'); return { v: round(v), n }; },
  grade({ k, id }) { const set = this.byKey.get(k); if (!set || !this.lv('grade') || this.free(k, id) < 1) return { no: 'none' }; const v = this.worthCard(k, id); if (this.s.at.length >= this.slots()) return { no: 'full' }; const fee = this.fee(v, set, id); if (!this.pay(fee)) return { no: 'cash' }; const c = this.card(k, id); this.drop1(k, id); const gid = this.id(); this.s.at.push({ gid, k, id, v, n: c?.c.n || '', t: 1e12 }); this.w.out.push({ gid, k, id, v: 0 }); return { fee }; },
  aim({ k, l }) { if (!this.byKey.has(k) || !LEVELS.includes(l)) return { no: 'none' }; this.w.goal[k] = l; return {}; },
  // ---- the room
  ...RACT,
  place({ t, x, y, z, r }) { const w = this.w; if (typeof t !== 'string' || !Object.hasOwn(FURN, t) || !Object.hasOwn(w.loose, t) || !w.loose[t]) return { no: 'none' }; const f = { id: '', t, x: round(num(x, -13, 5)), y: round(num(y, 0, 3)), z: round(num(z, -4, 4)), r: num(r, -99, 99), s: [] }; f.id = this.id(); if (!--w.loose[t]) delete w.loose[t]; w.furn.push(f); this.bump('furn'); return { id: f.id }; },
  store({ id }) { const w = this.w, i = w.furn.findIndex((f) => f.id === id); if (i < 0) return { no: 'gone' }; const f = w.furn[i]; (f.s || []).forEach((x, n) => x && ACTS.unshow.call(this, { id, n })); if (f.q) this.addPacks(this.byKey.get(f.k), f.q); w.furn.splice(i, 1); w.loose[f.t] = (w.loose[f.t] || 0) + 1; return { t: f.t }; },
  // A binder lies open on a stand: which set, and at which page
  page({ id, p, l }) { const x = this.w.furn.find((q) => q.id === id)?.s[0]; if (x?.t !== 'book') return { no: 'gone' }; x.p = Math.floor(num(p, 0, 999)); if (LEVELS.includes(l)) x.l = l; return {}; },
  fill({ id, k }) { const f = this.w.furn.find((q) => q.id === id), d = f && FURN[f.t]; if (!d?.slots || d.book) return { no: 'none' }; const on = new Set(); for (const q of this.w.furn) for (const x of q.s || []) if (x) on.add(x.k + x.id); const l = []; if (f.t === 'slabs') for (const x of this.s.slabs) { if (!k || x.k === k) l.push([x.v, { sid: x.sid }]); } else for (const kk in this.s.c) if (!k || kk === k) for (const cid in this.s.c[kk]) if (!on.has(kk + cid) && this.free(kk, cid) > 0) l.push([this.worthCard(kk, cid), { k: kk, cid }]); l.sort((a, b) => b[0] - a[0]); let c = 0; for (let n = 0; n < d.slots && l.length; n++) if (!f.s[n]) { if (!ACTS.show.call(this, { id, n, ...l.shift()[1] }).no) c++; } return c ? { n: c } : { no: 'none' }; },
  show({ id, n, k, cid, sid, key, book }) {
    const f = this.w.furn.find((q) => q.id === id), d = f && FURN[f.t]; n = Math.floor(num(n, 0, 99)); if (!d?.slots || n >= d.slots || f.s[n] || !!d.book !== !!book) return { no: 'full' }; let x; if (book) { if (!this.byKey.has(book) || !this.s.open[book] || this.w.furn.some((q) => q.s?.some((y) => y?.t === 'book' && y.k === book))) return { no: 'gone' }; x = { t: 'book', k: book, p: 0 }; } else if (key) { if (!this.prod.has(key) || !this.s.stock[key]) return { no: 'gone' }; if (!--this.s.stock[key]) delete this.s.stock[key]; x = { t: 'prod', key }; } else if (sid) { const i = this.s.slabs.findIndex((q) => q.sid === sid); if (i < 0) return { no: 'gone' }; x = { ...this.s.slabs.splice(i, 1)[0], t: 'slab' }; this.sum.v = null; } else { if (this.free(k, cid) < 1) return { no: 'gone' }; x = { t: 'card', k, id: cid }; }
    while (f.s.length < n) f.s.push(null); f.s[n] = x; this.bump('show'); return {};
  },
  unshow({ id, n }) { const f = this.w.furn.find((q) => q.id === id), x = Number.isInteger(n) && f?.s[n]; if (!x) return { no: 'gone' }; f.s[n] = null; if (x.t === 'prod') this.s.stock[x.key] = (this.s.stock[x.key] || 0) + 1; else if (x.t === 'slab') { const { t, ...slab } = x; void t; this.s.slabs.push(slab); this.sum.v = null; } return {}; },
  feed({ id, k }) { const f = this.w.furn.find((q) => q.id === id && q.t === 'mach'), q = { n: this.packN(k) }; if (!f || !q.n) return { no: 'none' }; if (f.q && f.k !== k) return { no: 'other' }; const n = Math.min(q.n, 36 - (f.q || 0)); if (n < 1) return { no: 'full' }; f.k = k; f.q = (f.q || 0) + n; this.usePacks(k, n); return { n }; },
  paint({ wall }) { this.w.wall = Math.floor(num(wall, 0, 7)); return {}; },
  lamp() { this.w.lamp = this.w.lamp ? 0 : 1; return {}; },
  up({ id }) { return Object.hasOwn(Tree.by, id) && this.upgrade(id) ? {} : { no: 'cash' }; },
  bed({ on }, by) { if (!on) { this.beds.delete(by); return {}; } if (!this.canSleep()) return { no: 'early' }; this.beds.add(by); if (this.beds.size >= this.players) { this.sleep(); return { slept: 1 }; } return { wait: this.players - this.beds.size }; },
};
bigHits(World, ACTS);
