// The really big hits. The computer that runs the room decides whether a pack held one, so a guest cannot make one up
import Core from './rules/core.js';
const { RARE } = Core, round = (x) => Math.round(x * 100) / 100;
// often: the dearest cards of a set that together come about once in 150 packs. least: worth at least this many dollars. common: a card that comes more often than this never counts, however dear
// rare: the few kinds that come less than once in 250 packs always count. promo: a promo out of a box counts from this many dollars
export const BIG = { often: 1 / 150, least: 15, common: 1 / 40, rare: 1 / 250, promo: 100, wait: 180 };
// The big hits of a set, with the chance per pack of each: { id: chance }. From the odds and prices the game already has, so it works for every age and language
export function bigs(w, set) {
  const f = w.files.get(set.id); if (!f) return null; f.bigs ||= {}; if (f.bigs[set.key]) return f.bigs[set.key];
  const l = [], out = {}; let sum = 0; for (const [k, x] of w.baseRates(set)) if (RARE[k] >= 2) for (const c of f.pool[k] || []) l.push({ id: String(c.id), k, x, p: x / f.pool[k].length, v: w.worth(set, c, 0) });
  l.sort((a, b) => b.v - a.v); for (const c of l) { if (c.v < BIG.least) break; if (c.p > BIG.common) continue; if (sum && sum + c.p > BIG.often) break; sum += c.p; out[c.id] = c.p; }
  for (const c of l) if (RARE[c.k] >= 8 && c.x < BIG.rare) out[c.id] = c.p; return f.bigs[set.key] = out;
}
export const isBig = (w, k, id) => { const s = w.byKey.get(k); return !!s && Object.hasOwn(bigs(w, s) || {}, String(id)); };
// One big hit in a pack at most: the dearest. A god pack always has one, its best card
export function bigIn(w, k, r) { const best = (l) => l.reduce((a, x) => (!a || x.v > a.v ? x : a), null), l = r.cards.filter((x) => !x.id.endsWith('r')); return best(r.god || r.demi ? l : l.filter((x) => isBig(w, k, x.id))); }
// Hangs the rule on the actions of the room. Friends hear of it when the card is turned over, not when the pack is torn: that would give it away
export function bigHits(World, ACTS) {
  const { rip, unpack, sit, left } = ACTS, { say, tick } = World.prototype;
  const tell = (w, by) => { const x = w.due?.get(by); if (!x) return false; w.due.delete(by); w.say('hit', x.o); return true; }, keep = (w, by, o) => { (w.due ||= new Map()).set(by, { at: w.w.min, o: { by, ...o, desk: w.seat.get(by) || '' } }); };
  ACTS.rip = function (a, by) { tell(this, by); const r = rip.call(this, a, by), x = !r.no && bigIn(this, a.k, r); if (x) { r.hit = x.id; keep(this, by, { k: a.k, id: x.id, v: x.v }); const e = this.events.findLast((q) => q.e === 'pull' && q.by === by); if (e) e.late = 1; } return r; };
  ACTS.unpack = function (a, by) { const r = unpack.call(this, a, by), set = this.prod.get(a.key)?.set, k = set?.key; let x = null; /* the price from the list of promos: the cards of the set may not be read yet */ for (const id of r.promos || []) { const c = (this.promo.sets[set.id] || []).find((q) => String(q[0]) === String(id)), v = c && round(this.worth(set, { p: c[4] }, 0)); if (v >= BIG.promo && (!x || v > x.v)) x = { k, id: String(id), v }; } if (x) { r.hit = x.id; keep(this, by, x); } return r; };
  ACTS.bighit = function (_, by) { return tell(this, by) ? {} : { no: 'none' }; };
  ACTS.sit = function (a, by) { if (a.id == null) tell(this, by); return sit.call(this, a, by); };
  ACTS.left = function (a, by) { this.due?.delete(by); /* the name is gone with the player */ return left.call(this, a, by); };
  World.prototype.say = function (e, o = {}) { return say.call(this, e, e === 'mach' && isBig(this, o.k, o.id) ? { ...o, hit: 1 } : o); };
  World.prototype.tick = function (dt, skip) { const r = tick.call(this, dt, skip); if (this.due?.size) for (const [by, x] of [...this.due]) if (this.w.min - x.at > BIG.wait) tell(this, by); return r; };
}
