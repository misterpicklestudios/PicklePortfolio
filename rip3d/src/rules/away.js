// The catalogue changes now and then. What you have of a set or product that is not in it waits, untouched, under "away" in the save:
// out of the game, where nothing can trip over it, and back in its place as soon as the set returns.
(function (root) {
  'use strict';
  // s: the save. set(key), prod(key): is it in the catalogue of today?
  function away(s, set, prod) {
    const a = s.away || {}, w = s.w || {}, book = (to, k, id, e) => { if (k === '__proto__' || id === '__proto__') return; const b = to[k] = to[k] || {}, had = b[id]; if (!had) b[id] = e; else for (let i = 0; i < 3; i++) had[i] += e[i]; };
    a.c = a.c || {}; a.stock = a.stock || {}; for (const l of ['packs', 'slabs', 'at', 'pile']) a[l] = a[l] || [];
    // Back into the game: what is in the catalogue again
    const back = (l, ok) => { const r = a[l].filter(ok); a[l] = a[l].filter((x) => !ok(x)); return r; };
    for (const k of Object.keys(a.c)) if (set(k)) { for (const id in a.c[k]) book(s.c, k, id, a.c[k][id]); delete a.c[k]; if (s.open) s.open[k] = 1; }
    for (const k of Object.keys(a.stock)) if (prod(k)) { s.stock[k] = (s.stock[k] || 0) + a.stock[k]; delete a.stock[k]; }
    for (const l of ['packs', 'slabs', 'at']) s[l].push(...back(l, (x) => set(x.k))); if (s.w) { const l = back('pile', (x) => set(x[0])); if (l.length) w.pile = [...(w.pile || []), ...l]; }
    // Aside: what is not in it now
    const take = (l, k) => (l || []).filter((x) => set(k(x)) || !a.pile.push(x)), box = (k, n) => { a.stock[k] = (a.stock[k] || 0) + n; };
    for (const k of Object.keys(s.stock)) if (!prod(k)) { box(k, s.stock[k]); delete s.stock[k]; }
    for (const k of Object.keys(s.c)) if (!set(k)) { for (const id in s.c[k]) book(a.c, k, id, s.c[k][id]); delete s.c[k]; }
    s.packs = s.packs.filter((q) => q.n > 0 && (set(q.k) || !a.packs.push(q))); s.slabs = s.slabs.filter((x) => set(x.k) || !a.slabs.push(x));
    // A card at the grader, in the mailbox or in the parcel back: that trip ends here, and it comes by post when the set is back
    const gone = new Set(); s.at = s.at.filter((x) => { if (set(x.k)) return true; gone.add(x.gid); delete x.way; if (x.t > 1e11) x.t = w.min || 0; a.at.push(x); return false; });
    for (const l of ['pile', 'twin']) if (w[l]) w[l] = take(w[l], (x) => x[0]); for (const b of w.bots || []) if (b.bag) b.bag = take(b.bag, (x) => x[0]);
    if (w.out) w.out = w.out.filter((x) => !x.gid || !gone.has(x.gid));
    // Not sold yet: no longer for sale, but still yours
    if (w.list) w.list = w.list.filter((x) => { if (set(x.k)) return true; if (x.slab) a.slabs.push(x.slab); else { const e = [0, 0, 0, x.raw]; e[x.st] = 1; book(a.c, x.k, x.id, e); } return false; });
    // Parcels: only what is not in the catalogue goes out. An empty one goes away
    if (w.parcels) w.parcels = w.parcels.filter((p) => {
      let n = 0; const keep = (l, ok) => { const r = p[l].filter(ok); n += p[l].length - r.length; if (r.length) p[l] = r; else delete p[l]; };
      if (p.items) keep('items', ([k, m]) => prod(k) || box(k, m)); if (p.cards) keep('cards', (x) => set(x[0]) || !a.pile.push(x)); if (p.grade) keep('grade', (g) => !gone.has(g)); return !n || p.items || p.cards || p.grade || p.furn; });
    // Sealed products and graded cards on show, and packs in a rip bot. A loose card on show is still counted in its binder, so it keeps its place
    for (const f of w.furn || []) { if (f.q > 0 && f.k && !set(f.k)) { a.packs.push({ k: f.k, n: f.q }); f.q = 0; } (f.s || []).forEach((x, i) => { if (x?.t === 'prod' && !prod(x.key)) box(x.key, 1); else if (x?.t === 'slab' && !set(x.k)) { const { t, ...slab } = x; void t; a.slabs.push(slab); } else return; f.s[i] = null; }); }
    // What lies on your stand at a show and in your store is yours too. What dealers and customers have of the set just goes
    const theirs = (x) => (x.ty === 's' ? prod(x.key) : set(x.k)); for (const S of [w.shop, w.sh && w.sh.st]) if (S && S.it) {
      S.it = S.it.filter((x) => { if (x.ty === 's') return prod(x.key) || box(x.key, 1); if (x.ty === 'g') return set(x.x.k) || !a.slabs.push(x.x); if (set(x.k)) return true; const e = [0, 0, 0, x.v]; e[x.st || 0] = 1; book(a.c, x.k, x.id, e); return false; });
      if (S.cu) S.cu = S.cu.filter((c) => (!c.it || theirs(c.it)) && (!c.i || S.it.some((x) => x.i === c.i))); }
    const B = w.back; if (B) { for (const k of Object.keys(B.s)) if (!prod(k)) { box(k, B.s[k]); delete B.s[k]; } B.g = B.g.filter((x) => set(x.k) || !a.slabs.push(x)); B.c = B.c.filter((x) => { if (set(x.k)) return true; const e = [0, 0, 0, x.v]; e[x.st || 0] = x.n; book(a.c, x.k, x.id, e); return false; }); }
    for (const t of (w.sh && w.sh.tables) || []) t.it = t.it.filter(theirs);
    if (Object.values(a).some((x) => Object.keys(x).length)) s.away = a; else delete s.away;
  }
  if (typeof module !== 'undefined') module.exports = away; else root.Away = away;
})(globalThis);
