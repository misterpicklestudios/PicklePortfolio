// The pull book: who pulled which hit. Saved with the room, and only the computer that runs the room writes in it, at the moment a pack opens.
// w.pb = { n: hits ever, w: [[id, name, hits, worth together]], l: [[id of who, set, card, value then, day, name of the card, kind]] }, the oldest first.
// Id 0 is the owner of the room, whatever name they use today; guests have nothing but the name they chose
import Core from './rules/core.js';
export const KEEP = 200, BEST = 10, PEOPLE = 16;
const { RARE } = Core, round = (x) => Math.round(x * 100) / 100, own = (by) => by === 'me' || by === 'host', fine = (x) => typeof x === 'number' && Number.isFinite(x) && x >= 0;
export const book0 = () => ({ n: 0, w: [], l: [] });
// The newest hits, and the best of everybody: those never leave
function trim(b) { if (b.l.length <= KEEP) return; const n = b.l.length - KEEP, on = new Set(), by = new Map(); b.l.forEach((x, i) => { if (!by.has(x[0])) by.set(x[0], []); by.get(x[0]).push(i); }); for (const l of by.values()) for (const i of l.sort((p, q) => b.l[q][3] - b.l[p][3] || p - q).slice(0, BEST)) on.add(i); b.l = b.l.filter((_, i) => i >= n || on.has(i)); }
// What comes out of a save: older ones have no book yet, and a line that makes no sense goes, not the whole book. Lines of a set that is no longer in the game stay
export function tidyBook(b) {
  const o = book0(), ids = new Set(); if (!b || typeof b !== 'object') return o; for (const x of Array.isArray(b.w) ? b.w : []) if (Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 0 && !ids.has(x[0]) && typeof x[1] === 'string' && o.w.length < PEOPLE) { ids.add(x[0]); o.w.push([x[0], x[1].slice(0, 16), fine(x[2]) ? x[2] : 0, fine(x[3]) ? x[3] : 0]); }
  for (const x of Array.isArray(b.l) ? b.l : []) if (Array.isArray(x) && ids.has(x[0]) && typeof x[1] === 'string' && typeof x[2] === 'string' && fine(x[3]) && fine(x[4])) o.l.push([x[0], x[1], x[2], x[3], x[4], String(x[5] ?? '').slice(0, 40), String(x[6] ?? '').slice(0, 8)]); o.n = Math.max(fine(b.n) ? b.n : 0, o.l.length); trim(o); return o;
}
export const Pulls = {
  // Who is this? The game fills it in with the names of the players in the room
  nameOf() { return ''; },
  // Every hit of one pack. What a machine or a helper opens does not come here: the book is about people
  bookIn(by, set, cards) {
    const l = cards.filter((x) => !x.r && RARE[x.c.k] >= 3); if (!l.length) return; const b = this.w.pb, name = String(this.nameOf(by) || 'Pickle').slice(0, 16); let p = b.w.find((x) => own(by) ? x[0] === 0 : x[0] && x[1] === name);
    if (!p) { if (b.w.length >= PEOPLE) { // Full: whoever pulled the least makes room, never the owner
      const out = b.w.filter((x) => x[0]).sort((x, y) => x[3] - y[3])[0]; b.w = b.w.filter((x) => x !== out); b.l = b.l.filter((x) => x[0] !== out[0]); this.bookAt = null; } p = [own(by) ? 0 : Math.max(0, ...b.w.map((x) => x[0])) + 1, name, 0, 0]; b.w.push(p); }
    p[1] = name; for (const { c, v } of l) { p[2]++; p[3] = round(p[3] + v); b.n++; b.l.push([p[0], set.key, String(c.id), round(v), this.day(), String(c.n).slice(0, 40), c.k]); } trim(b);
  },
  // For friends in the room: only the new lines, not the whole book again. After somebody had to make room it goes over whole
  bookSince(all) { const b = this.w.pb, n = b.n - (this.bookAt ?? -1), whole = this.bookAt == null || n < 0 || n > KEEP; if (!n && !whole) return {}; this.bookAt = b.n; if (all) return {}; if (whole) return { 'w.pb': b }; const l = b.l.slice(-n), who = new Set(l.map((x) => x[0])); return { 'pb+': { n: b.n, w: b.w.filter((x) => who.has(x[0])), l } }; },
  bookAdd(d) { const b = this.w.pb; for (const p of d.w) { const i = b.w.findIndex((x) => x[0] === p[0]); if (i < 0) b.w.push(p); else b.w[i] = p; } b.l.push(...d.l); b.n = d.n; trim(b); },
};
