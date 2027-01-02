// Card shows and your own store. At a show you walk past the tables and look for deals, while somebody sells at your stand; the store works the same, only every day.
// Only rules here. Things for sale at a table: { i: number, ty: 'c' card | 'g' graded | 's' sealed, v: worth now, p: asked, h: how haggling went, fl: a flash deal until then }
import Core from './rules/core.js';
import { space, liking } from './stock.js';
const { COND } = Core, round = (x) => Math.round(x * 100) / 100, DAY = 1440, H = 60;
export const SHOWS = [{ name: 'Town hall show', tables: 8, fee: 4, stand: 8, cap: 60, each: 6, gap: 7 }, { name: 'Regional expo', tables: 14, fee: 15, stand: 40, cap: 260, each: 6, gap: 5.5 }, { name: 'Grand convention', tables: 20, fee: 40, stand: 120, cap: 2500, each: 7, gap: 4.5 }];
export const DEALERS = ['Binder Bob', 'Aunt Foil', 'The Slab Lab', 'Dusty Attic', 'Two Dads Cards', 'Penny Sleeves', 'Mint Condition', 'Grandpa’s Garage', 'Holo Hanna', 'Bulk Barn', 'Rare Candy Stand', 'Corner Pocket', 'The Vault', 'Shiny Sunday', 'Card Uncle', 'Pack Rats', 'Lucky Topper', 'First Print Fred', 'Sealed Steve', 'The Brine Booth', 'Glitter Gulch', 'Trainer Tina'];
export const GOOD = .72; // below this part of its worth it is a very good deal: for the hint, the gold note and the goal
export const FAIR = [.85, .97, 1.12], WAIT = 45, HOURS = { show: [10, 18], shop: [9, 19] }; // how you price your own things; how many minutes a customer waits
export const Shows = {
  // ---- when and where
  isShow(d) { return d >= 2 && d % 2 === 0; },
  // Where none was set up an hour before the end, none comes that day
  nextShow() { let d = this.day(); if (!this.isShow(d) || this.hour() >= HOURS.show[1] - (this.w.sh?.d === d ? 0 : 1)) d += this.isShow(d) ? 2 : 1; return d; },
  tier() { return Math.min(2, this.lv('circuit')); },
  showOn() { const s = this.w.sh; return !!s && !s.over && this.w.min >= s.a && this.w.min < s.z; },
  shopOn() { const h = this.hour(); return !!this.w.shop && h >= HOURS.shop[0] && h < HOURS.shop[1]; },
  rent() { return 18 + 9 * this.lv('shelf'); },
  stof(at) { return at === 'show' ? this.w.sh?.st || null : at === 'shop' ? this.w.shop : null; },
  stcap(at) { return at === 'show' ? 12 + 6 * this.lv('cases') : this.w.shop?.un ? this.w.shop.un.reduce((a, x) => a + space(x.t), 0) : 40; },
  manned(at) { return [...this.man.values()].includes(at); },
  sellers(at) { return this.w.staff.filter((c) => c.job === at && this.sat(c) === at); },
  // ---- something for sale. want: rather cards you miss
  shitem(cap, how, sealed = .3) {
    const l = this.shsets; if (!l?.length) return null; const cheapest = 1; let it = null; if (this.rnd() < sealed) { for (let i = 0; i < 40 && !it; i++) { const s = l[Math.floor(this.rnd() * l.length)], q = this.shelf[s.i], p = q[Math.floor(this.rnd() * q.length)]; if (p && p.kind !== 'case' && p.price <= Math.max(cap, 25)) it = { ty: 's', key: p.key, v: this.price(p) }; } }
    for (let i = 0; i < 60 && !it; i++) { const s = l[Math.floor(this.rnd() * l.length)], cs = this.files.get(s.id)?.cards; if (!cs?.length) continue; const c = cs[Math.floor(this.rnd() * cs.length)], r = c.rev && this.rnd() < .25 ? 1 : 0, v = this.worth(s, c, r), id = c.id + (r ? 'r' : ''); if (v < cheapest || v > cap) continue; if (i < 25 && (v < 3 && this.rnd() < .7 || this.has(s, id) && this.rnd() < .45)) continue; if (v >= 12 && this.rnd() < .22) { const g = 7 + Math.floor(this.rnd() ** .8 * 4), gv = this.slab(s, v, Math.min(10, g), id); if (gv <= cap * 1.6) { it = { ty: 'g', k: s.key, id, g: Math.min(10, g), raw: round(v), v: round(gv) }; continue; } } it = { ty: 'c', k: s.key, id, v: round(v) }; }
    if (!it) return null; it.i = this.id(); it.p = this.shtag(it.v * how); return it;
  },
  shtag(x) { return x >= 200 ? Math.round(x / 5) * 5 : x >= 20 ? Math.round(x) : Math.max(.5, Math.round(x * 2) / 2); },
  // What a dealer asks, as a part of what it is worth. Most ask about the normal price; now and then somebody has no idea
  shask(s) { const x = this.rnd() - .012 * this.lv('nose'); return s ? (x < .05 ? .55 + .12 * this.rnd() : x < .22 ? .75 + .1 * this.rnd() : x < .8 ? .9 + .15 * this.rnd() : 1.08 + .25 * this.rnd()) : x < .035 ? .3 + .18 * this.rnd() : x < .1 ? .5 + .15 * this.rnd() : x < .3 ? .7 + .15 * this.rnd() : x < .78 ? .88 + .18 * this.rnd() : 1.1 + .35 * this.rnd(); },
  shone(cap, f, sealed) { const s = this.rnd() < sealed, it = this.shitem(cap, 1, s ? 1 : 0); if (it) it.p = this.shtag(it.v * (f || this.shask(it.ty === 's'))); return it; },
  shnew() {
    const T = SHOWS[this.tier()], day = this.day(), used = DEALERS.map((_, i) => i), tables = []; for (let t = 0; t < T.tables; t++) { const n = used.splice(Math.floor(this.rnd() * used.length), 1)[0], kind = this.rnd() < .22 ? 's' : this.rnd() < .2 ? 'b' : ''; const it = []; for (let i = 0; i < T.each; i++) { const x = this.shone(kind === 'b' ? Math.min(12, T.cap) : T.cap, 0, kind === 's' ? 1 : .22); if (x) it.push(x); } if (this.rnd() < .2) for (const x of it) x.p = this.shtag(x.p * .87); tables.push({ n, ink: Math.floor(this.rnd() * 8), hat: Math.floor(this.rnd() * 6), kind, it }); }
    return { d: day, tier: this.tier(), a: (day - 1) * DAY + HOURS.show[0] * H, z: (day - 1) * DAY + HOURS.show[1] * H, tables, paid: 0, st: null, fl: 0, sn: 0 };
  },
  // The cards of a few sets have to be read before there can be dealers
  shready() { const open = this.sets.filter((s) => !s.promo && this.setOpen(s) && this.shelf[s.i].length), have = open.filter((s) => this.files.has(s.id)); if (have.length >= Math.min(8, open.length) || (this.shtry = (this.shtry || 0) + 1) > 40) { this.shsets = have; return have.length > 0; } if (this.shtry % 5 === 1) for (let i = 0; i < 3; i++) { const l = open.filter((s) => !this.files.has(s.id)); if (l.length) this.cards(l[Math.floor(this.rnd() * l.length)]); } return false; },
  shtick() {
    const w = this.w, m = w.min, d = this.day(), h = this.hour(); if (w.sh && !w.sh.over && m >= w.sh.z) this.shend(); if (this.isShow(d) && w.sh?.d !== d && h >= 8 && h < HOURS.show[1] - 1 && this.s.st.packs > 0 && this.shready()) { w.sh = this.shnew(); this.shtry = 0; this.say('show', { t: w.sh.tier }); } if (!this.shsets && (w.shop || w.sh && !w.sh.over) && this.shready()) this.shtry = 0;
    if (this.showOn()) {
      const S = w.sh, T = SHOWS[S.tier]; if (!S.on) { S.on = 1; S.fl = m + 40 + this.rnd() * 40; S.sn = m + 30; } if (m >= S.sn) { // somebody else buys something, and rather a good deal
        S.sn = m + (14 + this.rnd() * 16) * (1 + .1 * this.lv('nose')); let b = null; for (let i = 0; i < 4; i++) { const t = S.tables[Math.floor(this.rnd() * S.tables.length)], x = t.it[Math.floor(this.rnd() * t.it.length)]; if (x && !x.fl && (!b || x.p / x.v < b[1].p / b[1].v)) b = [t, x]; } if (b) b[0].it.splice(b[0].it.indexOf(b[1]), 1); }
      for (const t of S.tables) for (let i = t.it.length - 1; i >= 0; i--) if (t.it[i].fl && t.it[i].fl <= m) t.it.splice(i, 1);
      if (m >= S.fl) { S.fl = m + (60 + this.rnd() * 60) * .92 ** this.lv('nose'); const t = Math.floor(this.rnd() * S.tables.length), x = this.shone(T.cap, .42 + this.rnd() * .24, .35); if (x && S.tables[t].it.length < T.each + 1) { x.fl = m + 75 + 10 * this.lv('nose'); S.tables[t].it.push(x); this.say('flash', { t, x: { ...x } }); } }
      this.stsell('show');
    } if (w.shop) { const t = this.mday(); /* the doubles of the morning */ if (w.shop.fd !== t) { if (w.shop.au && w.shop.fd != null) this.stfill('shop', 'd'); w.shop.fd = t; } this.shstock(); this.stsell('shop'); }
  },
  shend() { const w = this.w, S = w.sh, st = S.st; if (st) this.sthomes(st.it); this.say('shend', { x: st ? round(st.got) : 0, n: st ? st.n : 0, st: st ? 1 : 0 }); w.sh = { d: S.d, over: 1, tier: S.tier }; for (const [k, v] of this.man) if (v === 'show') this.man.delete(k); },
  // ---- your own table or counter
  stval(x) { return x.ty === 's' ? this.price(this.prod.get(x.key)) : x.ty === 'g' ? round(x.x.v * this.cheat(this.byKey.get(x.x.k))) : round(this.worthAt(x) * COND[x.st || 0] * this.cheat(this.byKey.get(x.k))); },
  worthAt(x) { const c = this.card(x.k, x.id); return c ? this.worth(c.set, c.c, c.r) : x.v; },
  stok(x) { return x.ty === 's' ? this.prod.has(x.key) : this.byKey.has(x.ty === 'g' ? x.x.k : x.k); },
  // l: many at once; what has to be counted again afterwards is done once for every set
  sthomes(l) { const sets = new Set(); for (const x of l) { const k = this.stback(x); if (k) sets.add(k); } this.sum.v = null; this.twins(); for (const k of sets) { const s = this.byKey.get(k); if (!s) continue; this.mark(s); this.check(s); this.levels(s); } },
  sthome(x) { this.sthomes([x]); },
  // Puts it back, and gives the set of a card or slab
  stback(x) { if (x.ty === 's') { const p = this.prod.get(x.key); if (!p) return; if (p.kind === 'pack') this.addPacks(p.set, 1, null, p.id); else this.s.stock[x.key] = (this.s.stock[x.key] || 0) + 1; } else if (x.ty === 'g') { this.s.slabs.push(x.x); return x.x.k; } else { const b = this.s.c[x.k] = this.s.c[x.k] || {}, e = b[x.id] || (b[x.id] = [0, 0, 0, x.v]); e[x.st || 0]++; return x.k; } return ''; },
  // What you bought from somebody goes straight home
  shhome(x) { if (x.ty === 's') { const p = this.prod.get(x.key); if (p.kind === 'pack') this.addPacks(p.set, 1, null, p.id); else this.s.stock[x.key] = (this.s.stock[x.key] || 0) + 1; } else if (x.ty === 'g') { const c = this.card(x.k, x.id), set = this.byKey.get(x.k); this.s.slabs.push({ sid: this.s.sid++, k: x.k, id: x.id, n: c?.c.n || '', g: x.g, v: x.v, raw: x.raw }); this.mark(set); this.sum.v = null; } else this.gain(x.k, x.id, x.v); this.twins(); if (x.ty === 'g') { const s = this.byKey.get(x.k); this.check(s); this.levels(s); } },
  stnew() { return { it: [], pr: 1, cu: [], nx: 0, got: 0, n: 0, bi: 1 }; },
  stgap(at) { const s = at === 'show' ? SHOWS[this.w.sh.tier].gap : 24 / (1 + .14 * this.lv('front') + this.charm() + .16 * Math.log10(1 + this.s.fans / 100)); return s * 1.5 * (.6 + .8 * this.rnd()); },
  stcome(at, S) {
    const c = { c: this.id(), ink: Math.floor(this.rnd() * 8), hat: Math.floor(this.rnd() * 6), at: this.w.min, sp: [0, 1, 2, 3].find((n) => !S.cu.some((x) => x.sp === n)) }, busy = new Set(S.cu.map((x) => x.i)), l = S.it.filter((x) => !busy.has(x.i) && this.stok(x));
    if ((this.rnd() < .14 || !l.length && this.rnd() < .3) && S.bi) { const x = this.shsets?.length ? this.shitem(Math.min(SHOWS[at === 'show' ? this.w.sh.tier : Math.max(1, this.tier())].cap, Math.max(10, this.s.cash)), 1, .15) : null; if (x) { x.p = this.shtag(x.v * (.45 + .3 * this.rnd())); return { ...c, kd: 's', it: x, p: x.p }; } }
    if (!l.length) return { ...c, kd: 'l' }; const x = l[Math.floor(this.rnd() * l.length)], v = this.stval(x), q = this.askOf(S, x), ask = round(v * q), ey = Math.max(0, ...this.sellers(at).map((q) => q.ey)), yes = (liking(q) + .025 * ey) * (v > 100 ? .6 : 1), u = this.rnd(); if (u < yes) return { ...c, kd: 'b', i: x.i, p: Math.max(.05, ask) }; if (u < yes + .34) return { ...c, kd: 'o', i: x.i, p: Math.max(.05, round(Math.min(ask * .97, v * (.62 + .32 * this.rnd())))) }; return { ...c, kd: 'l', i: x.i };
  },
  stsold(at, S, c, p) { const j = S.it.findIndex((x) => x.i === c.i); if (j < 0) return false; const q = this.sellers(at)[0], [x] = S.it.splice(j, 1); this.s.cash = round(this.s.cash + p); this.s.st.sold = round(this.s.st.sold + p); this.s.fans += 1 + Math.min(20, p * .1); S.got = round(S.got + p); S.n++; if (at === 'shop') this.shsale(x, p); this.bump('vend'); this.say('vend', { at, p, ty: x.ty, k: x.k || x.x?.k || '', id: x.id || x.x?.id || '', key: x.key || '' }); if (q) { q.sd = (q.sd || 0) + 1; this.sxp(q, 2); } return true; },
  stbuy(at, S, c, p) { if (!this.pay(p)) return false; this.shhome(c.it); this.bump('bought'); this.say('buyin', { at, p, v: c.it.v, k: c.it.k || '', id: c.it.id || '', key: c.it.key || '' }); return true; },
  // In the store people look at the shelf first, and then come to the counter
  stlate(at, S, c) { const x = at === 'shop' && c.i && S.it.find((q) => q.i === c.i); if (x && x.u >= 0) c.at += 9; return c; },
  stgo(S, c) { S.cu.splice(S.cu.indexOf(c), 1); },
  stsell(at) {
    const S = this.stof(at), m = this.w.min; if (!S) return; const open = at === 'show' ? this.showOn() : this.shopOn(), me = open && this.manned(at), cr = open ? this.sellers(at) : []; if (!me && !cr.length) { if (S.cu.length) S.cu = []; if (S.nx) S.nx = 0; return; } if (!S.nx) S.nx = m + this.stgap(at) * .5; else if (m >= S.nx) { S.nx = m + this.stgap(at); if (S.cu.length < 4) { const c = this.stcome(at, S); if (c) S.cu.push(this.stlate(at, S, c)); } }
    const ey = Math.max(0, ...cr.map((q) => q.ey)); for (const c of [...S.cu]) {
      const age = m - c.at, x = c.i && S.it.find((q) => q.i === c.i); if (c.kd === 'l') { if (age > 13) this.stgo(S, c); continue; } if (c.kd === 'b') { if (!x) this.stgo(S, c); else if (age > 5) { this.stgo(S, c); this.stsold(at, S, c, c.p); } continue; } if (c.kd === 'o' && !x) { this.stgo(S, c); continue; }
      if (cr.length && age > (me ? 24 : 7)) { this.stgo(S, c); if (c.kd === 'o') { const v = this.stval(x); if (c.p >= v * (.9 - .03 * ey)) this.stsold(at, S, c, c.p); else if (this.rnd() < .12 + .12 * ey) this.stsold(at, S, c, round((c.p + v * Math.min(FAIR[2], this.askOf(S, x))) / 2)); } else if (c.p <= c.it.v * (.52 + .025 * ey) && this.s.cash > c.p * 3) this.stbuy(at, S, c, c.p); continue; } if (age > WAIT) this.stgo(S, c);
    }
  },
  // Doubles, sealed things or slabs from home, the best first. One of every card stays in its binder
  stfill(at, what) {
    if (at === 'shop') { /* every kind on a shelf that is meant for it */ this.shfix(); const S = this.w.shop; let n = 0; const go = (r) => { const [ty, a] = r.split('|'), x = ty === 's' ? { ty, key: a } : ty === 'c' ? { ty, k: a } : { ty, x: this.s.slabs.find((q) => q.sid === +a) }, u = this.spotFor(x), y = u < 0 ? null : this.fromHome(r); if (!y) return false; S.it.push({ i: this.id(), ...y, u }); n++; return true; }; if (what === 'd') for (const x of this.dupes(.25)) for (let i = 0; i < Math.min(3, x.n) && go(`c|${x.k}|${x.id}`); i++); if (what === 's') for (const k of Object.keys(this.s.stock)) while (this.s.stock[k] > 0 && go('s|' + k)); if (what === 'g') for (const x of [...this.s.slabs].sort((a, b) => b.v - a.v)) go('g|' + x.sid); return n; }
    const S = this.stof(at), room = () => this.stcap(at) - S.it.length; let n = 0; if (what === 'd') { const l = this.dupes(.25); for (const x of l) for (let i = 0; i < Math.min(3, x.n) && room() > 0; i++) { this.stput(S, x); n++; } } if (what === 's') for (const k of Object.keys(this.s.stock)) while (this.s.stock[k] > 0 && room() > 0) { if (!--this.s.stock[k]) delete this.s.stock[k]; S.it.push({ i: this.id(), ty: 's', key: k }); n++; } if (what === 'g') for (const x of [...this.s.slabs].sort((a, b) => b.v - a.v)) { if (room() < 1) break; this.s.slabs.splice(this.s.slabs.indexOf(x), 1); this.mark(this.byKey.get(x.k)); this.sum.v = null; S.it.push({ i: this.id(), ty: 'g', x }); n++; } return n; },
  stput(S, { k, id }) { const st = this.best(k, id), v = this.worthCard(k, id); this.drop1(k, id, st); S.it.push({ i: this.id(), ty: 'c', k, id, st, v }); },
};
const where = (at) => at === 'show' || at === 'shop';
export const HACT = {
  // Through the door: one ticket for everybody of your room
  enter() { const S = this.w.sh; if (!this.showOn()) return { no: 'shut' }; if (!S.paid) { if (!this.pay(SHOWS[S.tier].fee)) return { no: 'cash' }; S.paid = 1; this.bump('show1'); } return {}; },
  man({ at }, by) { if (where(at) && this.stof(at)) this.man.set(by, at); else this.man.delete(by); return {}; },
  dbuy({ t, i }) { const S = this.w.sh, T = this.showOn() && S.paid && Number.isInteger(t) && S.tables[t], j = T ? T.it.findIndex((x) => x.i === i) : -1; if (j < 0) return { no: 'gone' }; const x = T.it[j]; if (!this.stok(x.ty === 'g' ? { ty: 'g', x } : x)) return { no: 'gone' }; if (!this.pay(x.p)) return { no: 'cash' }; T.it.splice(j, 1); this.s.st.spent = round(this.s.st.spent + x.p); this.shhome(x); this.bump('deal1'); if (x.p < x.v * GOOD) this.bump('steal'); return { x }; },
  // Once for every thing: it gets cheaper, or the dealer is a little offended
  haggle({ t, i }) { const S = this.w.sh, T = this.showOn() && S.paid && Number.isInteger(t) && S.tables[t], x = T && T.it.find((q) => q.i === i); if (!x) return { no: 'gone' }; if (x.h) return { no: 'did' }; if (this.rnd() < .42 + .08 * this.lv('hag')) { x.p = Math.min(x.p, this.shtag(x.p * (.78 + .12 * this.rnd()))); x.h = 1; return { ok: 1, p: x.p }; } x.h = 2; if (this.rnd() < .25) x.p = this.shtag(x.p * 1.08); return { ok: 0, p: x.p }; },
  stand() { const S = this.w.sh; if (!this.lv('stand')) return { no: 'none' }; if (!S || S.over || this.w.min >= S.z || S.st) return { no: 'gone' }; if (!this.pay(SHOWS[S.tier].stand)) return { no: 'cash' }; S.st = this.stnew(); this.bump('stand'); return {}; },
  lease() { if (!this.lv('shopf') || this.w.shop) return { no: 'none' }; if (!this.pay(this.rent())) return { no: 'cash' }; this.w.shop = { ...this.stnew(), au: 1, rf: 1, pd: this.rfirst() }; this.shfix(); this.bump('shop'); return {}; },
  goods({ at, l, all }) { const S = where(at) && this.stof(at); if (!S) return { no: 'gone' }; if (at === 'shop') this.shfix(); if (S.it.length >= this.stcap(at)) return { no: 'full' }; if (all) { if (!'dsg'.includes(all) || String(all).length !== 1) return { no: 'none' }; const n = this.stfill(at, all); return n ? { n } : { no: 'none' }; } let n = 0; for (const x of (Array.isArray(l) ? l : []).slice(0, 100)) { if (!x || S.it.length >= this.stcap(at)) break; if (x.key && this.s.stock[x.key] > 0 && this.prod.has(x.key)) { if (!--this.s.stock[x.key]) delete this.s.stock[x.key]; S.it.push({ i: this.id(), ty: 's', key: x.key }); n++; } else if (x.sid) { const j = this.s.slabs.findIndex((q) => q.sid === x.sid); if (j < 0) continue; const [y] = this.s.slabs.splice(j, 1); this.mark(this.byKey.get(y.k)); this.sum.v = null; S.it.push({ i: this.id(), ty: 'g', x: y }); n++; } else if (this.card(x.k, String(x.id)) && this.free(x.k, String(x.id)) > 0) { this.stput(S, { k: x.k, id: String(x.id) }); n++; } } if (at === 'shop') this.shfix(); return n ? { n } : { no: 'none' }; },
  goback({ at, i, all }) { const S = where(at) && this.stof(at); if (!S) return { no: 'gone' }; const l = S.it.filter((x) => (all || x.i === i) && this.stok(x)); if (!l.length) return { no: 'gone' }; S.it = S.it.filter((x) => !l.includes(x)); this.sthomes(l); return { n: l.length }; },
  stset({ at, pr, bi, au, rf }) { const S = where(at) && this.stof(at); if (!S) return { no: 'gone' }; if (pr !== undefined) { if (![0, 1, 2].includes(pr)) return { no: 'none' }; S.pr = pr; } if (bi !== undefined) S.bi = bi ? 1 : 0; if (au !== undefined) S.au = au ? 1 : 0; if (rf !== undefined) S.rf = rf ? 1 : 0; return {}; },
  // Answer a customer. how: 'y' yes, 'n' no, 'c' ask for something in between
  answer({ at, c, how }) {
    const S = where(at) && this.stof(at), q = S && S.cu.find((x) => x.c === c); if (!q || !'os'.includes(q.kd)) return { no: 'gone' }; if (how === 'n') { this.stgo(S, q); return { p: 0 }; } if (how !== 'y' && how !== 'c') return { no: 'none' }; let p = q.p; if (how === 'c') { const x = q.kd === 'o' && S.it.find((y) => y.i === q.i); if (q.kd === 'o' && !x) return { no: 'gone' }; p = q.kd === 'o' ? round((q.p + this.stval(x) * Math.min(FAIR[2], Math.max(1, this.askOf(S, x)))) / 2) : this.shtag(q.p * .84); if (this.rnd() > .5 + .07 * this.lv('hag')) { this.stgo(S, q); return { off: 1 }; } }
    if (q.kd === 's' && this.s.cash < p) return { no: 'cash' }; this.stgo(S, q); return (q.kd === 'o' ? this.stsold(at, S, q, p) : this.stbuy(at, S, q, p)) ? { p } : { no: 'gone' };
  },
};
