// Wages and rent: the first day is paid once, the rent is due without employees too, and you hear about it when there is not enough cash
import assert from 'node:assert'; import { make } from './load.mjs';
let q = 5; const rnd = () => { q = (q * 1664525 + 1013904223) % 4294967296; return q / 4294967296; }, copy = (x) => JSON.parse(JSON.stringify(x)), till = (g, h) => { for (let i = 0; i < 9000; i++) { g.tick(1); const x = g.hour(); if (x >= h && x < h + .1) return; } throw new Error('hour ' + h); };
const ev = (g, ...k) => g.events.splice(0).filter((e) => k.includes(e.e)), R = ['rent', 'rowe'], start = (up) => { const g = make(null, rnd); Object.assign(g.s.up, up); g.s.cash = 5000; return g; };
{ // a store without the Workroom
  const g = start({ shopf: 1 }); till(g, 10); const c = g.s.cash; assert(!g.act('lease').no); assert.equal(g.s.cash, c - g.rent()); g.events.length = 0; till(g, 18); assert.equal(ev(g, ...R).length, 0, 'the first day was paid when signing'); till(g, 16.8); assert.equal(ev(g, ...R).length, 0);
  till(g, 17.1); let l = ev(g, ...R); assert.equal(l.length, 1); assert.deepEqual([l[0].e, l[0].x], ['rent', g.rent()]); till(g, 23); assert.equal(ev(g, ...R).length, 0, 'once a day');
  till(g, 16.8); g.s.cash = 3; till(g, 17.1); l = ev(g, ...R); assert.deepEqual(l.map((e) => e.e), ['rowe'], 'you hear about it'); assert(g.s.cash >= 3 && g.w.shop, 'nothing taken, and you keep the store');
  // signed in the evening: the next day is the first
  const h = start({ shopf: 1 }); till(h, 17.5); h.act('lease'); h.events.length = 0; till(h, 17.2); assert.equal(ev(h, ...R).length, 0); till(h, 16.8); till(h, 17.1); assert.equal(ev(h, ...R).length, 1);
}
{ // an employee
  const g = start({ hall: 1 }); till(g, 9.2); const p = g.w.cv[0]; assert(!g.act('hire', { id: p.id }).no); assert.equal(g.s.cash >= 0, true); g.events.length = 0; till(g, 22.1); assert.equal(ev(g, 'spaid', 'sowe').length, 0, 'not a second time on the first day'); g.w.staff[0].d = 9; till(g, 7.1); assert.equal(g.w.staff[0].d, 0, 'a new day starts at nought');
  till(g, 21.8); assert.equal(ev(g, 'spaid').length, 0); till(g, 22.1); const l = ev(g, 'spaid'); assert.equal(l.length, 1); assert.equal(l[0].x, g.w.staff[0].pay);
}
{ // a save from before, in the evening of a day that was paid: nothing twice, and the next day as always
  const g = start({ hall: 1, shopf: 1 }); till(g, 9.2); g.act('hire', { id: g.w.cv[0].id }); g.act('lease'); till(g, 16.8); till(g, 17.5); const o = copy(g.s); delete o.w.rday; delete o.w.shop.pd; for (const c of o.w.staff) delete c.pd; const f = make(o, rnd); f.events.length = 0; f.s.cash = 5000; f.w.sday = f.day(); /* then the wages were paid at five */ till(f, 23); assert.equal(ev(f, ...R, 'spaid').length, 0); till(f, 16.8); till(f, 22.1); assert.deepEqual(ev(f, ...R, 'spaid').map((e) => e.e).sort(), ['rent', 'spaid']);
}
console.log('pay ok');
