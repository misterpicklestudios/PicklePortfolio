// The shared shop: one game that several people play at once. This file is the same here and on the server (rip/server/src/shop.js in the ChaseList repository).
// A game is written as a flat list of facts, "path -> value". Everybody sends only what changed, so two people can earn, buy and rip at the same moment
// without wiping out each other's work: amounts add up, and what can happen only once (an upgrade level, selling one slab) is refused the second time.
(function (root) {
  'use strict';
  // What a change to a fact means:
  // add: a number that goes up and down, never below nothing. sum: the same without a floor. once: from one value to the next, refused if it was not the first any more.
  // set: the last one wins. top: the highest wins (a number, or something with a value v). item: appears once, disappears once. card: copies of one card in three states, and its price
  const KIND = { cash: 'add', slv: 'add', stock: 'add', packs: 'add', fans: 'sum', st: 'sum', up: 'once', goal: 'once', gift: 'once', slabs: 'item', at: 'item', hypeU: 'top', c: 'card' }, MACH = { q: 'add', n: 'sum', sp: 'sum', got: 'sum', v: 'sum', nw: 'sum', l: 'once', b: 'top' };
  const kind = (p) => { const a = p.split('/'); if (a[0] === 'mach') return MACH[a[2]] || 'set'; if (a[0] === 'packs' && a[2] === 'pic') return 'set'; if (p === 'st/best') return 'top'; return KIND[a[0]] || 'set'; };
  const NOT = new Set(['run', 'runT', 'wish', 'cr', 'hype', 'seen', 'mailT', 'aim']), num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : 0), clean = (p) => typeof p === 'string' && p.length < 120 && !/__proto__|constructor|prototype/.test(p);
  const worth = (x) => (x && typeof x === 'object' ? num(x.v) : num(x)), same = (a, b) => a === b || (a && b && typeof a === 'object' && typeof b === 'object' && JSON.stringify(a) === JSON.stringify(b));
  // What a Japanese box put in each pack is kept as counts per kind of pack: "~" for one that is not decided yet
  const count = (n, h) => { const o = {}; if (!h) { if (n) o['~'] = n; return o; } for (let i = 0; i < n; i++) { const k = h[i] == null ? '~' : h[i]; o[k] = (o[k] || 0) + 1; } return o; };
  const uncount = (o) => { let n = 0, list = []; for (const k in o) for (let i = 0; i < o[k]; i++) { n++; list.push(k === '~' ? null : k); } if (list.every((x) => x == null)) list = null; else for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return [n, list]; };

  // The facts themselves. Cards lie apart, set by set, so a big binder costs nothing when only the cash moves
  class Facts {
    constructor(l = []) { this.small = new Map(); this.cards = new Map(); for (const [p, v] of l) this.set(p, v); }
    book(p) { return p.startsWith('c/') ? this.cards.get(p.split('/')[1]) : this.small; }
    get(p) { return this.book(p)?.get(p); }
    set(p, v) { if (p.startsWith('c/')) { const k = p.split('/')[1]; if (!this.cards.has(k)) this.cards.set(k, new Map()); this.cards.get(k).set(p, v); } else this.small.set(p, v); }
    delete(p) { const b = this.book(p); b?.delete(p); if (b && b !== this.small && !b.size) this.cards.delete(p.split('/')[1]); }
    get size() { let n = this.small.size; for (const b of this.cards.values()) n += b.size; return n; }
    * [Symbol.iterator]() { yield* this.small; for (const b of this.cards.values()) yield* b; }
    // The facts under one name, without that name in front
    under(g) { const l = []; for (const [p, v] of this.small) if (p.startsWith(g)) l.push([p.slice(g.length), v]); return l; }
  }

  // ---- a game as facts. now: the clock of the server. Everything but the cards; those go set by set
  function facts(s, now) {
    const o = new Map(), put = (p, v) => { if (v !== undefined && v !== null && v !== '') o.set(p, v); };
    for (const k in s) {
      const v = s[k]; if (NOT.has(k) || k === 'c' || v == null) continue;
      if (k === 'packs') { for (const q of v) { for (const [h, n] of Object.entries(count(q.n, q.h))) put(`packs/${q.k}/n/${h}`, n); if (q.pic) put(`packs/${q.k}/pic`, q.pic); } }
      else if (k === 'slabs') for (const x of v) put('slabs/' + x.sid, x);
      else if (k === 'at') for (const x of v) { x.i ||= Math.random().toString(36).slice(2, 12); x.u ||= Math.round(now + x.t * 1000); put('at/' + x.i, { k: x.k, id: x.id, v: x.v, n: x.n, i: x.i, u: x.u }); }
      else if (k === 'mach') v.forEach((m, i) => { for (const f in m) if (f === 'q') { for (const [h, n] of Object.entries(count(m.q, m.h))) put(`mach/${i}/q/${h}`, n); } else if (f !== 'h' && f !== 'a') put(`mach/${i}/${f}`, m[f]); });
      else if (k === 'st') { for (const f in v) if (f === 'by') { for (const b in v.by) for (const r in v.by[b]) put(`st/by/${b}/${r}`, v.by[b][r]); } else if (f === 'grades') { for (const g in v.grades) put('st/grades/' + g, v.grades[g]); } else put('st/' + f, v[f]); }
      else if (typeof v === 'object' && !Array.isArray(v)) for (const f in v) put(k + '/' + f, v[f]);
      else put(k, v);
    }
    if (s.hype > 0) put('hypeU', Math.round((now + s.hype * 1000) / 500) * 500); return o;
  }
  const cardFacts = (s, key) => { const o = new Map(), b = s.c[key]; for (const id in b) o.set(`c/${key}/${id}`, b[id]); return o; };
  const whole = (s, now) => { const o = new Facts(facts(s, now)); for (const k in s.c) for (const [p, v] of cardFacts(s, k)) o.set(p, v.slice()); return o; };

  // ---- from facts back to a game: one fact at a time, so a game that is running can be changed too
  function write(s, p, v, now) {
    const a = p.split('/'), gone = v === undefined || v === null, set = (o, k) => { if (gone) delete o[k]; else o[k] = v; }, deep = (o, k) => (o[k] ||= {});
    if (a[0] === 'c') { const b = deep(s.c, a[1]); if (gone || v[0] <= 0 && v[1] <= 0 && v[2] <= 0) { delete b[a[2]]; if (!Object.keys(b).length) delete s.c[a[1]]; } else b[a[2]] = [Math.max(0, v[0]), Math.max(0, v[1]), Math.max(0, v[2]), v[3]]; }
    else if (a[0] === 'slabs') { const i = s.slabs.findIndex((x) => String(x.sid) === a[1]); if (gone) { if (i >= 0) s.slabs.splice(i, 1); } else if (i < 0) s.slabs.push({ ...v }); }
    else if (a[0] === 'at') { const i = s.at.findIndex((x) => x.i === a[1]); if (gone) { if (i >= 0) s.at.splice(i, 1); } else if (i < 0) s.at.push({ ...v, t: Math.max(0, (v.u - now) / 1000) }); }
    else if (a[0] === 'stock') { if (v > 0) s.stock[a[1]] = v; else delete s.stock[a[1]]; }
    else if (a[0] === 'st') { if (a[1] === 'by') deep(s.st.by, a[2])[a[3]] = v || 0; else if (a[1] === 'grades') s.st.grades[a[2]] = v || 0; else set(s.st, a[1]); }
    else if (a[0] === 'hypeU') s.hype = Math.max(s.hype || 0, (v - now) / 1000);
    else if (a[0] === 'cash') s.cash = Math.max(0, v || 0); else if (a.length === 1) set(s, a[0]); else if (a.length === 2) set(deep(s, a[0]), a[1]);
  }
  // Piles of packs and hoppers of machines are made of several facts: write(…) leaves those to these two. get(prefix): their facts
  function writePile(s, key, get) { const o = {}; let pic; for (const [p, v] of get(`packs/${key}/`)) if (p === 'pic') pic = v; else if (v > 0) o[p.slice(2)] = v; const [n, h] = uncount(o), i = s.packs.findIndex((q) => q.k === key); if (!n) { if (i >= 0) s.packs.splice(i, 1); return; } const q = i < 0 ? { k: key } : s.packs[i]; q.n = n; if (h) q.h = h; else delete q.h; if (pic) q.pic = pic; if (i < 0) s.packs.push(q); }
  function writeMach(s, i, get) { const l = [...get(`mach/${i}/`)]; if (!l.length) { if (+i === s.mach.length - 1) s.mach.pop(); return; } if (+i > 40) return; while (s.mach.length <= +i) s.mach.push({ p: '', l: 1, on: 1, a: 0, q: 0, n: 0, sp: 0, got: 0, v: 0 }); const m = s.mach[i], o = {}; m.p = ''; m.st = ''; delete m.then; for (const [p, v] of l) if (p.startsWith('q/')) { if (v > 0) o[p.slice(2)] = v; } else m[p] = v; const [q, h] = uncount(o); m.q = q; if (h) m.h = h; else delete m.h; }
  function game(f, now) {
    const s = { cash: 0, c: {}, stock: {}, packs: [], slabs: [], at: [], mach: [], up: {}, st: { by: {}, grades: {} } }, piles = new Set(), machs = new Set(), group = new Map();
    for (const [p, v] of f) { const a = p.split('/'); if (a[0] === 'packs' || a[0] === 'mach') { (a[0] === 'packs' ? piles : machs).add(a[1]); const g = `${a[0]}/${a[1]}/`; if (!group.has(g)) group.set(g, []); group.get(g).push([p.slice(g.length), v]); } else write(s, p, v, now); }
    const get = (g) => group.get(g) || []; for (const k of piles) writePile(s, k, get); for (const i of [...machs].sort((a, b) => a - b)) writeMach(s, i, get); return s;
  }

  // ---- changes: [path, …]. diff: from the facts we knew (old) to the facts now
  function diff(old, now, out = []) {
    const step = (p, a, b) => {
      const k = kind(p); if (k === 'card') { const x = a || [0, 0, 0, 0], y = b || [0, 0, 0, x[3]], d = [0, 1, 2].map((i) => y[i] - Math.max(0, x[i])); if (d[0] || d[1] || d[2]) out.push([p, ...d, y[3]]); return; }
      if (k === 'add' || k === 'sum') { const d = num(b) - (k === 'add' ? Math.max(0, num(a)) : num(a)); if (Math.abs(d) > 1e-9) out.push([p, d]); return; }
      if (same(a, b)) return; if (k === 'once' && same(a ?? 0, b ?? 0)) return; if (k === 'item') { if (!a !== !b) out.push([p, b ?? null]); return; } if (k === 'once') out.push([p, a ?? 0, b ?? 0]); else if (k === 'top') { if (worth(b) > worth(a) + (typeof b === 'number' ? 2000 : 0)) out.push([p, b]); } else out.push([p, b ?? null]);
    };
    for (const [p, b] of now) step(p, old.get(p), b); for (const [p, a] of old) if (!now.has(p)) step(p, a, undefined); return out;
  }
  // Would this go through? Money and cards never go below nothing, and nothing is bought or sold twice
  function fits(f, ops) {
    for (const [p, x, y, z] of ops) {
      const k = kind(p), a = f.get(p); if (k === 'card') { const b = a || [0, 0, 0]; if ((x < 0 && b[0] + x < 0) || (y < 0 && b[1] + y < 0) || (z < 0 && b[2] + z < 0)) return p; }
      else if (k === 'add') { if (x < 0 && num(a) + x < (p === 'cash' ? -.006 : -1e-6)) return p; } else if (k === 'once') { if (!same(a ?? 0, x)) return p; } else if (k === 'item' && !!a === !!x) return p;
    } return '';
  }
  // Puts changes in the facts. Gives back what was there before, for restore
  function apply(f, ops) {
    const was = []; for (const op of ops) {
      const [p, x] = op, k = kind(p), a = f.get(p); was.push([p, a]); if (k === 'card') { const b = a || [0, 0, 0, 0], n = [b[0] + op[1], b[1] + op[2], b[2] + op[3], op[4] ?? b[3]]; if (n[0] || n[1] || n[2]) f.set(p, n); else f.delete(p); }
      else if (k === 'add' || k === 'sum') { let n = num(a) + x; if (p !== 'cash' && p !== 'fans' && Math.abs(n) < 1e-9) n = 0; if (n || p === 'cash' || k === 'sum') f.set(p, n); else f.delete(p); }
      else if (k === 'once') { if (op[2]) f.set(p, op[2]); else f.delete(p); }
      else if (k === 'top') { if (worth(x) > worth(a)) f.set(p, x); }
      else if (x == null) f.delete(p); else f.set(p, x);
    } return was;
  }
  const restore = (f, was) => { for (let i = was.length - 1; i >= 0; i--) { const [p, v] = was[i]; if (v === undefined) f.delete(p); else f.set(p, v); } };
  // Only what makes sense may come in from outside
  function good(ops) {
    if (!Array.isArray(ops) || ops.length > 2e4) return false; const n = (x) => typeof x === 'number' && Number.isFinite(x), whole = (x) => Number.isInteger(x) && Math.abs(x) < 1e7;
    return ops.every((o) => { if (!Array.isArray(o) || !clean(o[0])) return false; const k = kind(o[0]), a = o[0].split('/'); if (a.length > 4) return false; if (k === 'card') return a.length === 3 && whole(o[1]) && whole(o[2]) && whole(o[3]) && n(o[4]); if (k === 'add' || k === 'sum') return n(o[1]) && (a[0] !== 'packs' && a[0] !== 'stock' || whole(o[1])); if (k === 'once') return o.length === 3 && ['string', 'number'].includes(typeof o[1]) && ['string', 'number'].includes(typeof o[2]) && String(o[2]).length < 60; return JSON.stringify(o[1] ?? null).length < 400; });
  }
  // A whole fact, for the start of a shop
  const goodFact = (p, v) => { if (!clean(p)) return false; const k = kind(p); if (k === 'card') return p.split('/').length === 3 && Array.isArray(v) && v.length === 4 && v.every((x) => typeof x === 'number' && x >= 0); if (k === 'add') return typeof v === 'number' && Number.isFinite(v) && v >= -.01; return v != null && JSON.stringify(v).length < 400; };
  const O = { goodFact, Facts, restore, facts, cardFacts, whole, write, writePile, writeMach, game, diff, fits, apply, good, kind };
  root.Shop = O; if (typeof module !== 'undefined' && module.exports) module.exports = O;
})(globalThis);
