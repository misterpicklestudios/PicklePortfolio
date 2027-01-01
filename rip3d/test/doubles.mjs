// The page Sell and the bulk box count the doubles once and take their three lists out of that. They have to be the same lists, in the same order, as when each is counted by itself
import assert from 'node:assert'; import fs from 'node:fs'; import { make } from './load.mjs';
const src = fs.readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8'); let q = 7; const rnd = () => (q = (q * 1664525 + 1013904223) % 4294967296) / 4294967296;
for (let game = 0; game < 6; game++) {
  const g = make(null, rnd), sets = g.sets.filter((s) => !s.promo).slice(game * 3, game * 3 + 3); for (const s of sets) { const b = g.s.c[s.key] = {}; for (let i = 0; i < 400; i++) b[1000 + i] = [0, 1 + Math.floor(rnd() * 4), 0, Math.floor(rnd() * 40) / 20]; /* many of the same price, also exactly .5 and 1 */ g.w.furn.push({ id: 'x' + s.key, t: 'shelf', x: 0, y: 1, z: 0, r: 0, s: [{ t: 'card', k: s.key, id: '1003' }, { t: 'card', k: s.key, id: '1003' }] }); }
  g.w.twin = [[sets[0].key, '1005', .2], [sets[0].key, '1005', .2], [sets[1].key, '1006', .7]]; const W = { w: g }, body = src.match(/  pile0\((.*?)\) \{(.*)\}\n/), pile0 = new Function('return { pile0(' + body[1] + ') {' + body[2] + '} }')().pile0, D = g.dupes();
  for (const min of [0, .5, 1, 2, 5, 20]) {
    assert.deepEqual(D.filter((x) => x.v >= Math.max(min, .5)), g.dupes(Math.max(min, .5))); const own = g.dupes(min); if (min) assert.deepEqual(pile0.call(W, min, D), own); else { const l = pile0.call(W, 0, D); assert.equal(l.length, own.length + 2); assert.deepEqual(l.filter((x) => !x.wait), own); assert.equal(l.find((x) => x.wait && x.id === '1005').n, 2); } assert.deepEqual(pile0.call(W, min), pile0.call(W, min, D));
  }
  assert.deepEqual(D.filter((x) => x.v < .5), g.dupes(0, .5));
}
assert.equal(src.match(/  spares\(box\) \{[\s\S]*?\n  \}/)[0].match(/dupes\(/g).length, 1, 'the page counts the doubles more than once'); console.log('doubles ok');
