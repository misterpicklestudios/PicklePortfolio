// Saves from when the game still had a factory (from 0.2.13 on, until the card shows came). Every block, every level and every upgrade that no longer exists is paid back, up to MOST dollars:
// more than that would buy the whole market at once. No card or pack is lost:
// and what lay on the belts comes to your room.
const COST = { belt: 4, xbelt: 14, split: 25, prio: 30, bridge: 20, tun: 45, store: 50, buy: 90, hatch: 120, dock: 180, open: 220, rip: 130, rip3: 950, cam: 420, sort: 190, sort3: 420, file: 300, slv: 210, grade: 750, crate: 25, bulk: 60, mix: 480, vend: 360, sell: 320, post: 250, bay: 260, gen: 150, reac: 1900, boost: 1100, show: 400, pot: 18 };
const UP = { fsplit: [220, 1], fhatch: [380, 1], fexp: [1400, 1], fbulk: [260, 1.8], fpow: [300, 1.9], fopen: [900, 1], fsort: [900, 1], ffile: [1600, 1], fslv: [1200, 1], fsell: [2200, 1], fgrade: [5000, 1], ftri: [2400, 1], fmix: [3200, 1], fvend: [1800, 1], fcam: [2600, 1], frip3: [5200, 1], feff: [900, 1.9], freac: [6500, 1], fspeed: [500, 1.85], fstack: [2000, 2.6], fmk: [4000, 2.8], hall2: [4500, 7], fshow: [1500, 1], fboost: [7000, 1], fbay: [700, 1], fplan: [3500, 1], fclerk: [12000, 1] };
export const MOST = 25000;
// A save from a newer version can hold furniture that this one does not know: what is in a parcel or not placed yet waits under "away" in the save, like a set that is gone (rules/away.js), until the game knows it.
// What already stands in a room stays there: this version only does not show it
export function unknown(g, known) {
  const { s, w } = g, a = s.away || {}, on = (k) => Object.hasOwn(known, k), parcels = a.parcels || [], loose = a.loose || {}; w.parcels.push(...parcels.filter((p) => on(p.furn))); a.parcels = parcels.filter((p) => !on(p.furn)); w.parcels = w.parcels.filter((p) => !p.furn || on(p.furn) || !a.parcels.push(p));
  a.loose = {}; for (const [k, n] of Object.entries(loose)) if (on(k)) w.loose[k] = (w.loose[k] || 0) + n; else a.loose[k] = n; for (const k of Object.keys(w.loose)) if (!on(k)) { a.loose[k] = (a.loose[k] || 0) + w.loose[k]; delete w.loose[k]; }
  if (!a.parcels.length) delete a.parcels; if (!Object.keys(a.loose).length) delete a.loose; if (Object.values(a).some((x) => Object.keys(x).length)) s.away = a; else delete s.away;
}
export function factoryBack(g) {
  const w = g.w, s = g.s; for (const p of w.parcels) if (p.at === 'room' && (p.z < -6.7 || p.x < -12 && !g.lv('work'))) { p.at = 'porch'; p.n = g.porch(); delete p.x; delete p.z; } // it lay in the part of the hall that is no longer there
  if (!w.fb) return 0; let x = 0; for (const b of w.fb) {
    const c = COST[b.t] || 0; x += c; for (let l = 1; l < (b.l || 1); l++) x += Math.round(c * 1.4 * 2.1 ** (l - 1)); if (b.bag?.[1] > 0) x += b.bag[1] * .3;
    for (const it of [...(b.it || []), ...(b.out || []), ...(b.o2 || []), ...(b.o3 || [])]) if (it.ty === 's' && g.prod.has(it.key)) s.stock[it.key] = (s.stock[it.key] || 0) + 1; else if (it.ty === 'p' && g.byKey.has(it.k) && (it.q ?? 1) > 0) g.addPacks(g.byKey.get(it.k), it.q ?? 1, it.h != null ? [].concat(it.h) : null, it.pic || 0); else if (it.ty === 'c' && g.byKey.has(it.k)) for (const [id, v] of it.l || []) w.pile.push([it.k, String(id), v]); }
  for (const k in UP) { for (let l = 0; l < (s.up[k] || 0); l++) x += Math.round(UP[k][0] * UP[k][1] ** l); delete s.up[k]; }
  for (const k of ['fb', 'fs', 'fn']) delete w[k]; x = Math.min(MOST, Math.round(x * 100) / 100); s.cash += x; return x;
}
