// A set leaves the catalogue and comes back: everything you had of it is still there, wherever it was, and the game runs on without it
import assert from 'node:assert'; import fs from 'node:fs'; import { World, join } from './load.mjs';
const here = new URL('..', import.meta.url).pathname, own = fs.existsSync(here + 'shared/data/index.json'), read = (f) => JSON.parse(fs.readFileSync(here + (own ? f : f.replace('shared/', '../site/rip/')), 'utf8')), copy = (x) => JSON.parse(JSON.stringify(x));
const open = (state, not, saved = true) => {
  const d = join(read('shared/data/index.json'), read('promos.json')); if (not) { const i = d.sets.findIndex((s) => s.id === not); d.sets.splice(i, 1); d.products = d.products.filter((p) => p[1] !== i).map((p) => [p[0], p[1] > i ? p[1] - 1 : p[1], ...p.slice(2)]); }
  const g = new World(d, { state, saved, load: (id) => { if (!g.files.has(id)) g.addFile(id, read(`shared/data/${id}.json`)); } }); return g;
};
const g = open(), [s, o] = g.sets.filter((x) => x.lang === 'en' && ['pack', 'box'].every((k) => g.shelf[x.i].some((p) => p.kind === k))), of = (x, k) => g.shelf[x.i].find((p) => p.kind === k), pk = of(s, 'pack'), box = of(s, 'box'); g.s.open[o.key] = 1; g.load(s.id); g.load(o.id);
const L = g.files.get(s.id).lists.set, M = g.files.get(o.id).lists.set, w = g.w, slab = (sid, id) => ({ sid, k: s.key, id, n: 'x', g: 10, v: 50, raw: 5 }); assert(L.length > 30 && s.key !== o.key);
// one thing of the set in every place where it can be, and something of another set next to it
for (const id of L.slice(0, 10)) g.putIn(s.key, id, 1); g.putIn(s.key, L[0], 1); g.putIn(o.key, M[0], 1); g.addPacks(s, 7); g.addPacks(o, 2); g.s.stock[box.key] = 2; g.s.sid = 9; g.s.slabs.push(slab(1, L[10]));
w.pile.push([s.key, L[11], 1], [o.key, M[1], 1]); w.twin.push([s.key, L[11], 1]); w.bots.push({ k: 'file', p: 0, go: 0, n: 0, bag: [[s.key, L[12], 1], [o.key, M[2], 1]] });
g.s.at.push({ gid: 'g1', k: s.key, id: L[13], v: 1, n: 'x', t: 1e12 }, { gid: 'g2', k: s.key, id: L[14], v: 1, n: 'x', t: 5, way: 1 }); w.out.push({ gid: 'g1', k: s.key, id: L[13], v: 0 }, { k: s.key, id: L[1], v: 3 });
w.list.push({ k: s.key, id: L[0], st: 1, raw: 1, v: 1, t: 1e6 }, { k: s.key, id: L[15], g: 10, v: 40, slab: slab(2, L[15]), t: 1e6 });
w.parcels.push({ id: 'p1', at: 'porch', n: 0, big: 1, items: [[pk.key, 3], [of(o, 'pack').key, 4]], cards: [[s.key, L[16], 1]] }, { id: 'p2', at: 'porch', n: 1, big: 1, items: [[box.key, 1]] }, { id: 'p3', at: 'porch', n: 2, grade: ['g2'] }, { id: 'p4', at: 'porch', n: 3, furn: 'lamp', big: 2 });
w.furn.push({ id: 'f1', t: 'cabinet', x: 0, y: 0, z: 0, r: 0, s: [{ t: 'prod', key: box.key }, { ...slab(3, L[17]), t: 'slab' }, { t: 'card', k: s.key, id: L[2] }] }, { id: 'f2', t: 'mach', x: 1, y: 0, z: 1, r: 0, s: [], k: s.key, q: 5 });
// without the set
const cash = open(copy(g.pack())).s.cash, b = open(copy(g.pack()), s.id), gone = copy(b.s.away); assert(!b.byKey.has(s.key)); assert.equal(b.s.cash, cash); assert(!b.s.c[s.key] && !b.s.packs.some((q) => q.k === s.key) && !b.s.stock[box.key] && !b.s.slabs.length && !b.s.at.length && !b.w.list.length); assert.equal(b.count(o.key, M[0]), 1); assert.equal(b.packN(o.key), 2);
assert.deepEqual(b.w.parcels.map((p) => p.id), ['p1', 'p4']); assert.equal(b.w.out.length, 1, 'what is sold stays sold');
b.load(o.id); b.act('open', { id: 'p1' }); assert.equal(b.packN(o.key), 6); while (b.packN(o.key)) assert(b.act('rip', { k: o.key }).cards); for (const n of [0, 1, 2]) b.act('unshow', { id: 'f1', n }); b.act('store', { id: 'f2' }); b.act('ship'); b.act('sell', { l: b.dupes(0) }); for (let i = 0; i < 200; i++) b.tick(5); b.sleep(); for (const x of [b.value(), b.most(), b.bonus(), b.appeal(), b.bulkN().v]) assert(Number.isFinite(x)); assert.deepEqual(b.s.away, gone, 'nobody touches it');
// a friend gets the same room, and opening it again and again changes nothing
b.since(true); const f = open(copy(b.pack()), s.id, false); assert.deepEqual(copy(f.s.away), gone); b.tick(5); f.apply(copy(b.since())); assert.deepEqual(copy(f.s.away), gone); const twice = open(copy(open(copy(b.pack()), s.id).pack()), s.id); assert.deepEqual(copy(twice.s.away), gone);
// and back again
const c = open(copy(twice.pack())); c.load(s.id); assert(!c.s.away); assert.equal(c.packN(s.key), 7 + 3 + 5); assert.equal(c.s.stock[box.key], 2 + 1 + 1); assert.deepEqual(c.s.slabs.map((x) => x.sid).sort(), [1, 2, 3]); assert(c.s.slabs.every((x) => !x.t));
assert.equal(c.count(s.key, L[0]), 3, 'two in the binder and the one that was for sale'); for (const id of L.slice(1, 10)) assert.equal(c.count(s.key, id), 1); const at = (id) => [...c.w.pile, ...c.w.twin].filter((x) => x[0] === s.key && x[1] === id).length; assert.deepEqual([11, 12, 16].map((i) => at(L[i])), [2, 1, 1]);
for (let i = 0; i < 2000 && !c.w.parcels.some((p) => p.grade && p.at === 'porch'); i++) c.tick(1); assert.equal(c.act('open', { id: c.w.parcels.find((p) => p.grade).id }).slabs.length, 2, 'graded cards still come by post');
console.log('a set that was away ok');
