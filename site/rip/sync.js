// Keeps a running game and the shared shop on the server the same. What you do counts at once on your screen; the server has the last word.
// known: the facts of the server plus what we sent and it did not answer yet (waiting). When news of a friend comes in, ours is taken off, theirs goes on, and ours goes back on top
(function (root) {
  'use strict';
  const Shop = root.Shop || require('./shop.js');
  // Things that happen once get a message of their own, so a refusal only takes back that one thing
  const ONE = ['upgrade', 'buy', 'buySingle', 'buyMach', 'upMach', 'setMach', 'claim', 'sellSlab', 'sellSlabs', 'sellDoubles', 'sell', 'protect', 'takeGift', 'submit', 'unpack', 'job'], CARD = ['take', 'sell', 'protect', 'buySingle', 'submit'];
  function make(g, start, { send, now = () => Date.now(), heard = () => 0, refused = () => 0 }) {
    let known = start instanceof Shop.Facts ? new Shop.Facts([...start]) : new Shop.Facts(start), waiting = [], n = 0, open = false, held = false, mute = false; const dirty = new Set();
    for (const f of CARD) { const old = g[f].bind(g); g[f] = (set, ...a) => { dirty.add(set.key); return old(set, ...a); }; }
    { const old = g.sellDoubles.bind(g); g.sellDoubles = (max, only) => { if (only) dirty.add(only.key); else for (const k in g.s.c) dirty.add(k); return old(max, only); }; }
    let deep = 0; for (const f of ['keep', 'tick']) { const old = g[f].bind(g); g[f] = (...a) => { deep++; try { return old(...a); } finally { deep--; } }; }
    for (const f of ONE) { const old = g[f].bind(g); g[f] = (...a) => { if (!open && !deep) { flush(); open = true; queueMicrotask(() => { open = false; flush(); }); } return old(...a); }; }
    function flush() {
      if (held) return 0; const ops = Shop.diff(known.small, Shop.facts(g.s, now())); for (const k of dirty) Shop.diff(known.cards.get(k) || new Map(), Shop.cardFacts(g.s, k), ops); dirty.clear(); if (!ops.length) return 0;
      // A very long list goes in parts: what comes in first, what goes out last
      if (mute) { waiting.push({ n: ++n, ops, was: Shop.apply(known, ops) }); return ops.length; } const cut = ops.length > 4000 ? ops.sort((a, b) => (b[1] > 0) - (a[1] > 0)) : ops; for (let i = 0; i < cut.length; i += 4000) { const part = cut.slice(i, i + 4000); waiting.push({ n: ++n, ops: part, was: Shop.apply(known, part) }); send(part, n); } return ops.length;
    }
    // Take ours off, change something, put ours back
    const under = (change) => { for (let i = waiting.length - 1; i >= 0; i--) Shop.restore(known, waiting[i].was); change(); for (const w of waiting) w.was = Shop.apply(known, w.ops); };
    // The game takes over these facts
    function show(paths) {
      const piles = new Set(), machs = new Set(), sets = new Set(), t = now(); for (const p of paths) { const a = p.split('/'); if (a[0] === 'packs') piles.add(a[1]); else if (a[0] === 'mach') machs.add(a[1]); else { Shop.write(g.s, p, known.get(p), t); if (a[0] === 'c') sets.add(a[1]); else if (a[0] === 'slabs' || a[0] === 'at') sets.add('*'); } }
      const get = (x) => known.under(x); for (const k of piles) Shop.writePile(g.s, k, get); for (const i of [...machs].sort((a, b) => a - b)) Shop.writeMach(g.s, i, get);
      if (sets.has('*')) { g.tal = {}; g.done = {}; } for (const k of sets) { if (g.tal) delete g.tal[k]; if (g.done) delete g.done[k]; } if (sets.size) g.sum.v = null; g.dirty = true;
    }
    function hear(m) {
      if (m.ok) { waiting = waiting.filter((w) => w.n !== m.ok); return; }
      if (m.no) { flush(); const w = waiting.find((x) => x.n === m.no); if (!w) return; for (let i = waiting.length - 1; i >= 0; i--) Shop.restore(known, waiting[i].was); waiting = waiting.filter((x) => x !== w); for (const x of waiting) x.was = Shop.apply(known, x.ops); show(w.ops.map((o) => o[0])); refused(w.ops); return; }
      if (m.ops) { flush(); under(() => Shop.apply(known, m.ops)); show(m.ops.map((o) => o[0])); heard(m.ops, m.m); }
    }
    // After the line was gone: the shop as it is now, and what we did that it does not know yet. last: the last message of ours that it knows
    function renew(facts, last) {
      held = false; mute = true; flush(); mute = false; waiting = waiting.filter((w) => w.n > last); const was = new Set([...known].map((x) => x[0])); known = new Shop.Facts(facts); for (const [p] of known) was.add(p); for (const w of waiting) { w.was = Shop.apply(known, w.ops); } show(was); for (const w of waiting) send(w.ops, w.n);
    }
    return { flush, hear, renew, hold(x) { held = x; }, get waiting() { return waiting.length; }, get known() { return known; } };
  }
  const O = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = O; else root.Sync = O;
})(globalThis);
