// Your store from the inside: shelf units that are each meant for one kind of thing, a backroom with everything that does not stand out front yet, and a price and a target for every single product. Only rules here.
// On a shelf: w.shop.it, one entry for every piece, with the number of its unit in u. In the backroom: w.back = { s: { product: n }, g: [slabs], c: [{ k, id, st, n }] }
// A ref says which product: "s|product", "g|number of the slab" or "c|set|card"
const round = (x) => Math.round(x * 100) / 100, int = (x, a, b) => { x = Math.floor(+x); return x >= a && x <= b ? x : null; };
export const KINDS = ['pack', 'blister', 'tin', 'box', 'slab', 'card', 'mix'];
// rows, places next to each other, pieces behind each other
export const ROOM = { pack: [3, 7, 2], blister: [3, 5, 2], tin: [3, 4, 2], box: [3, 3, 2], slab: [3, 6, 1], card: [3, 7, 1], mix: [3, 5, 1] };
export const FIRST = ['pack', 'tin', 'box', 'slab', 'card', 'mix', 'blister', 'pack', 'card', 'card', 'tin'], PCT = [.6, 1.5];
const OF = { pack: 'pack', blister: 'blister', tin: 'tin', bundle: 'tin', collection: 'tin', etb: 'tin', box: 'box', display: 'box', case: 'box' };
export const space = (t) => ROOM[t][0] * ROOM[t][1] * ROOM[t][2];
export const ref = (x) => x.ty === 's' ? 's|' + x.key : x.ty === 'g' ? 'g|' + x.x.sid : `c|${x.k}|${x.id}`;
export const back0 = () => ({ s: {}, g: [], c: [] });
// How likely somebody takes it at this part of the worth. Between the three old prices it goes in a straight line, and far above them nobody does
export const liking = (q) => { const L = [[.6, .9], [.85, .74], [.97, .52], [1.12, .27], [1.35, .05], [1.5, .01]]; if (q <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (q <= L[i][0]) { const [a, b] = L[i - 1], [c, d] = L[i]; return b + (d - b) * (q - a) / (c - a); } return .01; };
export const Stock = {
  broom() { return this.w.back || back0(); },
  shunits() { return 6 + this.lv('shelf'); },
  unit(u) { return this.w.shop?.un?.[u] || null; },
  backcap() { return 150 + 90 * this.lv('shelf'); },
  backn() { const b = this.broom(); return Object.values(b.s).reduce((a, n) => a + n, 0) + b.g.length + b.c.reduce((a, x) => a + x.n, 0); },
  kindOf(x) { return x.ty === 'g' ? 'slab' : x.ty === 'c' ? 'card' : OF[this.prod.get(x.key)?.kind] || ''; },
  setOf(x) { return x.ty === 's' ? this.prod.get(x.key)?.set.key : x.ty === 'g' ? x.x.k : x.k; },
  // May this stand there? A unit can also be for one set only
  fits(un, x) { const k = this.kindOf(x); return !!k && (un.t === 'mix' || un.t === k) && (!un.k || un.k === this.setOf(x)); },
  onUnit(u) { return this.w.shop.it.filter((x) => x.u === u); },
  unitRoom(u) { const un = this.unit(u); return un ? space(un.t) - this.onUnit(u).length : 0; },
  // The best place for something: a shelf meant for it and its set, then for its kind, then a mixed one
  spotFor(x) { let b = -1, s = 0; (this.w.shop.un || []).forEach((un, u) => { if (!this.fits(un, x)) return; const v = (un.t === 'mix' ? 1 : 3) + (un.k ? 1 : 0); if (v > s && this.unitRoom(u) > 0) { s = v; b = u; } }); return b; },
  // All units there should be; what has no place yet (a save from before, or a unit that changed) gets one, and otherwise waits in the backroom. Nothing gets lost
  shfix() {
    const S = this.w.shop; if (!S) return; if (!this.w.back) this.w.back = back0(); const un = S.un ||= []; while (un.length < this.shunits()) un.push({ t: FIRST[un.length] || 'mix', k: '' }); if (!S.it.some((x) => !(x.u >= 0))) return;
    for (const x of S.it.filter((y) => !(y.u >= 0))) { if (!this.stok(x)) { x.u = 0; continue; } const u = this.spotFor(x); if (u >= 0) x.u = u; else if (!S.cu.some((c) => c.i === x.i)) this.toBack(S.it.splice(S.it.indexOf(x), 1)[0]); }
  },
  toBack(x) { const b = this.w.back ||= back0(); if (x.ty === 's') b.s[x.key] = (b.s[x.key] || 0) + 1; else if (x.ty === 'g') b.g.push(x.x); else { const e = b.c.find((y) => y.k === x.k && y.id === x.id && y.st === (x.st || 0)); if (e) e.n++; else b.c.push({ k: x.k, id: x.id, st: x.st || 0, v: x.v, n: 1 }); } },
  // One piece of a product out of the backroom, as a thing to put down
  fromBack(r) {
    const b = this.broom(), [ty, a, c] = r.split('|'); if (ty === 's') { if (!(Object.hasOwn(b.s, a) && b.s[a] > 0) || !this.prod.has(a)) return null; if (!--b.s[a]) delete b.s[a]; return { ty, key: a }; }
    if (ty === 'g') { const i = b.g.findIndex((x) => x.sid === +a); return i < 0 || !this.byKey.has(b.g[i].k) ? null : { ty, x: b.g.splice(i, 1)[0] }; } const l = b.c.filter((x) => x.k === a && x.id === c).sort((x, y) => y.st - x.st)[0]; if (!l || !this.byKey.has(a)) return null; if (!--l.n) b.c.splice(b.c.indexOf(l), 1); return { ty, k: a, id: c, st: l.st, v: l.v };
  },
  // Loose packs at home lie in piles. Of a pile that knows what is in it, nothing can be sold
  packKey(q) { const s = this.byKey.get(q.k), l = s ? this.shelf[s.i].filter((p) => p.kind === 'pack') : []; return q.h || !l.length ? '' : (l.find((p) => p.id === q.pic) || l[0]).key; },
  fromHome(r) {
    const s = this.s, [ty, a, c] = r.split('|'); if (ty === 's') { const p = this.prod.get(a); if (!p) return null; if (p.kind === 'pack') { const q = s.packs.find((y) => y.n > 0 && this.packKey(y) === a); if (!q) return null; if (!--q.n) s.packs.splice(s.packs.indexOf(q), 1); return { ty, key: a }; } if (!(Object.hasOwn(s.stock, a) && s.stock[a] > 0)) return null; if (!--s.stock[a]) delete s.stock[a]; return { ty, key: a }; }
    if (ty === 'g') { const i = s.slabs.findIndex((x) => x.sid === +a); if (i < 0) return null; const [x] = s.slabs.splice(i, 1); this.mark(this.byKey.get(x.k)); this.sum.v = null; return { ty, x }; } if (!this.card(a, String(c)) || this.spare(a, c) < 1) return null; const st = this.best(a, c), v = this.worthCard(a, c); this.drop1(a, c, st); return { ty, k: a, id: c, st, v };
  },
  fromUnit(u, r) { const S = this.w.shop, busy = new Set(S.cu.map((c) => c.i)), l = S.it.filter((x) => x.u === u && ref(x) === r), x = l.find((y) => !busy.has(y.i)) || l[0]; if (!x) return null; S.it.splice(S.it.indexOf(x), 1); return x; },
  // Everything you could sell, one line per product: how many at home, in the backroom and on the shelves
  inventory() {
    const M = new Map(), S = this.w.shop, b = this.broom(), at = (r, x) => { let e = M.get(r); if (!e) M.set(r, e = { r, x, h: 0, b: 0, s: 0, on: {} }); return e; }; for (const k in this.s.stock) if (this.prod.has(k)) at('s|' + k, { ty: 's', key: k }).h += this.s.stock[k]; for (const q of this.s.packs) { const k = this.packKey(q); if (k) at('s|' + k, { ty: 's', key: k }).h += q.n; } for (const x of this.s.slabs) if (this.byKey.has(x.k)) at('g|' + x.sid, { ty: 'g', x }).h++; for (const x of this.dupes(.05)) at(`c|${x.k}|${x.id}`, { ty: 'c', k: x.k, id: x.id, st: this.best(x.k, x.id), v: x.v }).h += x.n;
    for (const k in b.s) if (this.prod.has(k)) at('s|' + k, { ty: 's', key: k }).b += b.s[k]; for (const x of b.g) if (this.byKey.has(x.k)) at('g|' + x.sid, { ty: 'g', x }).b++; for (const x of b.c) if (this.byKey.has(x.k)) at(`c|${x.k}|${x.id}`, { ty: 'c', k: x.k, id: x.id, st: x.st, v: x.v }).b += x.n; for (const x of S?.it || []) if (this.stok(x)) { const e = at(ref(x), x); e.s++; e.on[x.u] = (e.on[x.u] || 0) + 1; } return [...M.values()];
  },
  // ---- what was sold: per product [pieces, dollars, last day], and per day for two weeks
  shsale(x, p) { const S = this.w.shop, d = this.day(), sl = S.sl ||= {}, r = ref(x), e = sl[r] ||= [0, 0, 0]; e[0]++; e[1] = round(e[1] + p); e[2] = d; const l = Object.keys(sl); if (l.length > 400) delete sl[l.reduce((a, k) => sl[k][2] < sl[a][2] || sl[k][2] === sl[a][2] && sl[k][1] < sl[a][1] ? k : a)]; const dy = S.dy ||= []; if (dy.at(-1)?.[0] !== d) dy.push([d, 0, 0]); const t = dy.at(-1); t[1] = round(t[1] + p); t[2]++; if (dy.length > 14) dy.shift(); },
  // ---- prices: of the product itself, or else of the shelf it stands on, or else of the whole store
  askOf(S, x) { if (S !== this.w.shop) return [.85, .97, 1.12][S.pr]; const a = S.px?.[ref(x)]; if (a) return a; const p = S.un?.[x.u]?.pr; return [.85, .97, 1.12][p >= 0 ? p : S.pr]; },
  // ---- a shelf that is meant for something and is half full looks good, and that brings people in
  neat() { const S = this.w.shop; return (S?.un || []).filter((un, u) => un.t !== 'mix' && this.onUnit(u).length >= space(un.t) / 2).length; },
  charm() { return .03 * this.neat(); },
  // ---- filling up from the backroom: first what you want to keep there, then what fits, a little of everything
  fillUnit(u) {
    const S = this.w.shop, un = this.unit(u); if (!un) return 0; let n = 0, room = this.unitRoom(u); const put = (r) => { const x = this.fromBack(r); if (!x) return false; S.it.push({ i: this.id(), ...x, u }); room--; n++; return true; }, have = new Map(); for (const x of this.onUnit(u)) have.set(ref(x), (have.get(ref(x)) || 0) + 1);
    for (const r in un.pl || {}) while (room > 0 && (have.get(r) || 0) < un.pl[r] && put(r)) have.set(r, (have.get(r) || 0) + 1); if (un.only) return n;
    const b = this.broom(), l = [...Object.keys(b.s).map((k) => ({ ty: 's', key: k, n: b.s[k] })), ...b.g.map((x) => ({ ty: 'g', x, n: 1 })), ...b.c.map((x) => ({ ty: 'c', ...x }))].filter((x) => this.fits(un, x) && !(ref(x) in (un.pl || {}))); let any = true; while (room > 0 && any) { any = false; for (const x of l.sort((p, q) => (have.get(ref(p)) || 0) - (have.get(ref(q)) || 0))) { if (room < 1) break; if (x.n > 0 && put(ref(x))) { x.n--; have.set(ref(x), (have.get(ref(x)) || 0) + 1); any = true; } } } return n;
  },
  fillAll() { let n = 0; const un = this.w.shop?.un || []; for (const mix of [false, true]) un.forEach((x, u) => { if ((x.t === 'mix') === mix) n += this.fillUnit(u); }); return n; },
  // In the morning, and now and then while an employee works there
  shstock() {
    const S = this.w.shop; if (!S) return; this.shfix(); const d = this.mday(); if (S.rd === undefined) S.rd = d; if (S.rd !== d) { S.rd = d; this.reorder(); if (S.rf !== 0) this.fillAll(); S.rt = this.w.min + 20; } if (S.rf !== 0 && this.w.min >= (S.rt || 0) && this.sellers('shop').length) { S.rt = this.w.min + 20; this.fillAll(); }
  },
  // Below the number you chose? Then that is ordered again, straight to the backroom, as far as stock, today's delivery and money go
  reorder() { const S = this.w.shop, want = Object.entries(S.ro || {}); if (!want.length || !this.lv('order')) return; const way = {}; for (const p of this.w.parcels) if (p.shop && p.at === 'way') for (const [k, n] of p.items || []) way[k] = (way[k] || 0) + n; const inv = new Map(this.inventory().map((e) => [e.r, e.b + e.s])); let cash = this.s.cash - 20; const items = []; for (const [k, n] of want) { const p = this.prod.get(k); if (!p || !this.open(p)) continue; const m = Math.min(n - (inv.get('s|' + k) || 0) - (way[k] || 0), this.mleft(p), Math.floor(cash / this.price(p))); if (m > 0) { items.push([k, m]); cash -= m * this.price(p); } } if (!items.length) return; const r = this.act('order', { items, to: 'shop' }, 'list'); if (!r.no) this.say('listed', { x: r.sum, n: this.w.parcels.at(-1).items.reduce((a, x) => a + x[1], 0) }); },
  // A delivery for the store: into the backroom, also when it is full. Loose cards still come to your room
  arrive(p) { const b = this.w.back ||= back0(); let n = 0; for (const [k, m] of p.items || []) { b.s[k] = (b.s[k] || 0) + m; n += m; } for (const [k, id, v] of p.cards || []) this.gain(k, id, v); this.say('storeIn', { n }); },
  // Gives every unit a job, going by what you have for the store, and fills them
  arrange() {
    const S = this.w.shop, have = Object.fromEntries(KINDS.map((k) => [k, 0])), b = this.broom(); for (const x of S.it) have[this.kindOf(x)]++; for (const k in b.s) have[this.kindOf({ ty: 's', key: k })] += b.s[k]; have.slab += b.g.length; have.card += b.c.reduce((a, x) => a + x.n, 0); delete have['']; delete have.mix; const all = Object.keys(have).filter((k) => have[k] > 0); if (!all.length) return 0;
    const got = Object.fromEntries(all.map((k) => [k, 0])); S.un.forEach((un) => { const k = all.reduce((a, q) => have[q] / space(q) / (got[q] + .5) > have[a] / space(a) / (got[a] + .5) ? q : a); got[k]++; un.t = k; un.k = ''; delete un.pl; delete un.only; }); S.un.sort((x, y) => KINDS.indexOf(x.t) - KINDS.indexOf(y.t)); const l = S.it; S.it = []; for (const x of l) { const u = this.spotFor(x); if (u >= 0) { x.u = u; S.it.push(x); } else this.toBack(x); } this.fillAll(); S.cu = S.cu.filter((c) => c.kd === 's' || S.it.some((x) => x.i === c.i)); return S.un.length;
  },
};
const good = (r) => typeof r === 'string' && r.length < 200 && /^[sgc]\|./.test(r) && !r.includes('__proto__');
export const KACT = {
  // l: [[ref, how many], ...], from and to: 'home', 'back' or the number of a unit
  shmove({ l, from, to }) {
    const S = this.w.shop, pl = (x) => x === 'home' || x === 'back' || Number.isInteger(x) && !!S.un[x]; if (!S) return { no: 'gone' }; this.shfix(); if (!pl(from) || !pl(to) || from === to || !Array.isArray(l)) return { no: 'none' }; let n = 0, full = false, bad = false; const home = []; let room = to === 'home' ? Infinity : to === 'back' ? this.backcap() - this.backn() : this.unitRoom(to); const un = this.unit(to);
    for (const e of l.slice(0, 2000)) { const r = e?.[0], m = int(e?.[1], 1, 999); if (!good(r) || !m) continue; for (let i = 0; i < m; i++) { if (room < 1) { full = true; break; } if (un) { const [ty, a] = r.split('|'), x = ty === 's' ? { ty, key: a } : ty === 'c' ? { ty, k: a } : { ty, x: [...this.s.slabs, ...this.broom().g, ...S.it.filter((q) => q.ty === 'g').map((q) => q.x)].find((q) => q.sid === +a) || {} }; if (!this.fits(un, x)) { bad = true; break; } }
      const x = from === 'home' ? this.fromHome(r) : from === 'back' ? this.fromBack(r) : this.fromUnit(from, r); if (!x) break; if (to === 'home') home.push(x); else if (to === 'back') this.toBack(x); else S.it.push({ ...x, i: x.i || this.id(), u: to }); room--; n++; } if (full) break; } if (home.length) this.sthomes(home);
    return n ? { n, full } : { no: full ? 'full' : bad ? 'kind' : 'none' };
  },
  // All packs, other sealed products, slabs or doubles from home to the backroom
  shbring({ what }) { if (!this.w.shop || !['pack', 'sealed', 'slab', 'card'].includes(what)) return { no: 'none' }; const l = this.inventory().filter((e) => e.h > 0 && (what === 'sealed' ? e.x.ty === 's' && this.kindOf(e.x) !== 'pack' : this.kindOf(e.x) === what)).map((e) => [e.r, Math.min(999, e.h)]); return KACT.shmove.call(this, { l, from: 'home', to: 'back' }); },
  // What a unit is for. What no longer fits goes to the backroom
  shset({ u, t, k, pr, only }) {
    const S = this.w.shop; if (!S) return { no: 'gone' }; this.shfix(); const un = Number.isInteger(u) && S.un[u]; if (!un || t !== undefined && !KINDS.includes(t) || k !== undefined && k !== '' && !this.byKey.has(k) || pr !== undefined && ![-1, 0, 1, 2].includes(pr)) return { no: 'none' }; if (pr !== undefined) { if (pr < 0) delete un.pr; else un.pr = pr; } if (only !== undefined) { if (only) un.only = 1; else delete un.only; } if (t === undefined && k === undefined) return {}; if (t !== undefined && t !== un.t) { un.t = t; delete un.pl; } if (k !== undefined && k !== un.k) { un.k = k; delete un.pl; }
    let n = 0, room = space(un.t); for (const x of this.onUnit(u)) if (this.stok(x) && (!this.fits(un, x) || --room < 0)) { S.it.splice(S.it.indexOf(x), 1); this.toBack(x); n++; } return { n };
  },
  shfill({ u }) { const S = this.w.shop; if (!S) return { no: 'gone' }; this.shfix(); const n = u === undefined ? this.fillAll() : Number.isInteger(u) ? this.fillUnit(u) : 0; return n ? { n } : { no: 'none' }; },
  shclear({ u }) { const S = this.w.shop; if (!S) return { no: 'gone' }; this.shfix(); const l = S.it.filter((x) => (u === undefined || x.u === u) && this.stok(x)); if (!l.length) return { no: 'none' }; S.it = S.it.filter((x) => !l.includes(x)); for (const x of l) this.toBack(x); return { n: l.length }; },
  arrange() { if (!this.w.shop) return { no: 'gone' }; this.shfix(); const n = this.arrange(); return n ? { n } : { no: 'none' }; },
  // Keep so many of a product on this shelf. 0: no longer
  shkeep({ u, r, n }) { const S = this.w.shop, un = S && Number.isInteger(u) && S.un?.[u]; n = int(n, 0, 99); if (!un || !good(r) || n === null) return { no: 'none' }; const pl = un.pl ||= {}; if (!n) delete pl[r]; else if (Object.keys(pl).length < 60) pl[r] = n; if (!Object.keys(pl).length) delete un.pl; return {}; },
  // A price of its own, as a part of what it is worth. 0: like the rest
  shprice({ r, p }) { const S = this.w.shop; if (!S || !good(r)) return { no: 'none' }; const px = S.px ||= {}; if (!p) delete px[r]; else { p = round(+p); if (!(p >= PCT[0] && p <= PCT[1]) || Object.keys(px).length >= 500 && !px[r]) return { no: 'none' }; px[r] = p; } return {}; },
  shorder({ key, n }) { const S = this.w.shop; n = int(n, 0, 99); if (!S || typeof key !== 'string' || !this.prod.has(key) || n === null) return { no: 'none' }; if (!this.lv('order')) return { no: 'up' }; const ro = S.ro ||= {}; if (!n) delete ro[key]; else if (Object.keys(ro).length < 60 || ro[key]) ro[key] = n; return {}; },
};
