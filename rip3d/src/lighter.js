// The save as text, every ten seconds. Nearly all of it is the binders, and most of those did not change since the last time: their text is kept, and only what changed is made again (mark() says which).
// The outcome has to be, letter for letter, what JSON.stringify(world.s) gives. So at every save a tenth of the kept text is made again as well and compared, every time the next part, and when you close the game,
// hide the window or a spare copy is made, everything is. The first difference switches the short way off until the game starts again, and the whole text is saved
const J = JSON.stringify, PART = 10;
export class Lighter {
  constructor(w) { this.w = w; this.kept = new Map(); this.off = ''; this.next = 0; w.unsaved = new Set(); }
  wrong(why) { this.off = why; this.kept.clear(); console.warn('save: the short way is off,', why); return J(this.w.s); }
  // The save. whole: everything again, and see whether the short way would have been right
  text(whole) {
    const s = this.w.s, C = s.c, { kept } = this, dirty = this.w.unsaved; if (this.off || !C || typeof C !== 'object' || Array.isArray(C)) return J(s);
    const keys = Object.keys(C), part = []; for (const k of kept.keys()) if (!Object.hasOwn(C, k)) kept.delete(k);
    let len = 0; for (const x of kept.values()) len += x.t?.length || 0; for (let i = 0, n = 0; i < keys.length && n < len / PART; i++) { const k = keys[this.next++ % keys.length], x = kept.get(k); if (!x || x.b !== C[k] || dirty.has(k)) continue; n += x.t?.length || 0; if (J(C[k]) !== x.t) return this.wrong(`binder ${k} changed and nobody said so`); }
    for (const k of keys) { let x = kept.get(k); if (!x || x.b !== C[k] || dirty.has(k)) kept.set(k, x = { b: C[k], t: J(C[k]) }); if (x.t !== undefined) part.push(J(k) + ':' + x.t); } dirty.clear();
    const out = []; for (const k of Object.keys(s)) { const t = k === 'c' ? `{${part.join(',')}}` : J(s[k]); if (t !== undefined) out.push(J(k) + ':' + t); } const t = `{${out.join(',')}}`; if (!whole) return t; const full = J(s); return full === t ? full : this.wrong('the whole save is not the same');
  }
}
