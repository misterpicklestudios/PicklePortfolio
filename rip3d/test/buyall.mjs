// Max and "buy all sealed available" never go over the stock, your share, the delivery or your money, and get what they promise
import assert from 'node:assert'; import { make } from './load.mjs';
const rnd = ((a) => () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646)(77);
for (let q = 0; q < 60; q++) {
  const g = make(null, rnd), sets = g.sets.filter((s) => !s.promo), set = sets.find((s) => g.setOpen(s)); if (q % 3) for (const s of sets.slice(0, 5 + q)) g.s.open[s.key] = 1; if (q % 2) for (const u of ['quota', 'regular', 'case', 'box', 'etb', 'tins', 'blister']) g.s.up[u] = 1 + q % 4; g.w.min += 1440 * (q % 9); g.mtick(); g.s.cash = [3, 40, 400, 1e4, 1e8][q % 5];
  const p0 = g.shelf[set.i].filter((p) => g.open(p) && g.mleft(p)); if (q % 4 === 3 && p0.length) g.act('order', { items: [[p0[0].key, 1]] });
  for (const p of p0) { const n = g.mmax(p); assert(n <= g.mleft(p) && n * g.price(p) <= g.s.cash + .01); if (n) { const h = make(JSON.parse(JSON.stringify(g.s)), rnd); h.s.cash += 100; const r = h.act('order', { items: [[p.key, n]] }); assert(!r.no && !r.few, 'Max is really possible'); } }
  const cash = g.s.cash, ship = 0, a = g.mall(set, cash - ship); assert(a.l.length <= 40); assert(a.sum <= cash + .01); if (!a.l.length) continue; if (a.l.some(([k]) => g.prod.get(k).set === set)) assert.equal(g.prod.get(a.l[0][0]).set, set, 'this set first'); const was = g.w.mk.q, r = g.act('order', { items: a.l }); if (r.no === 'cash') continue; assert(!r.no && !r.few, 'everything it shows really comes'); assert.equal(g.w.mk.q - was, a.packs); assert(Math.abs(r.sum - a.sum) < 30); assert(g.s.cash >= 0);
  if (q % 5 === 4 && a.l.length < 40) assert.equal(g.mall(set, g.s.cash).l.length, 0, 'nothing left to get'); if (g.w.mk.q > g.mquota()) assert(a.l.length === 1 && a.l[0][1] === 1);
}
console.log('buyall ok');
