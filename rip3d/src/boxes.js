// Closed products that only stand there: a box is six pictures on two lids, and every pile has up to three of them. One drawing per picture for the whole pile instead of one per side. Made once per product and height of the pile
import * as THREE from 'three';
import { bake } from './house.js';
import { built } from './bench.js'; import { held } from './calm.js';
const made = new Map();
// b: what sealed() gives. many: how many behind each other, gap: the room between them, in cm. The film around it stays apart, its shader needs its own place
export function pile(key, b, many = 1, gap = 0) {
  const k = key + '*' + many; let e = made.get(k); if (!e) { const g = new THREE.Group(); for (let i = 0; i < many; i++) { const q = i ? b.g.clone() : b.g; q.position.set(0, 0, -i * (b.D + gap)); g.add(q); } bake(g); made.set(k, e = { g, key }); } e.at = performance.now(); const c = e.g.clone(); c.userData.prod = key; return c;
}
const wipe = (g) => g.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); for (const m of [].concat(o.material)) { if (m.userData.keep) continue; if (m.map && !m.map.userData.keep) m.map.dispose(); m.dispose(); } });
// The boxes ask for their photo themselves: a card beside them that has none at all says nothing about the internet
export const boxPhotos = (bench) => [...new Set([...built.values()].map((e) => e.plain))].filter((u) => u && !held(u)).map((u) => () => bench.image(u).then(() => true, () => false));
// What had to be made without its photo is forgotten, so that it is made again with it. Gives which ones. The plain ones are thrown away a little later: they may still stand there for a moment
export function boxesAgain(later = 20000) { const keys = new Set(), l = []; for (const [k, e] of built) if (e.plain && !held(e.plain)) { keys.add(k); l.push(e.b.g); built.delete(k); } for (const [k, e] of made) if (keys.has(e.key)) { l.push(e.g); made.delete(k); } if (l.length) setTimeout(() => l.forEach(wipe), later); return keys; }
// A closed product takes about 3 MB on the graphics card, and at every card show you see new ones. So only what is somewhere in roots stays (the room, the rack, a table, your hand, also when it is out of sight for a moment),
// and the last few that went away. The others are thrown away, and cut out of their photo again when they come back. old: in ms, somebody may just be busy putting it down
export function letGo(roots, keep = 20, old = 15000) {
  if (built.size + made.size <= keep) return 0; const now = performance.now(), seen = new Set(); for (const r of roots) r.traverse((o) => { if (o.userData.prod) seen.add(o.userData.prod); });
  for (const [k, e] of built) if (seen.has(k)) e.at = now; const l = [...built].filter(([k, e]) => e.b && !seen.has(k) && now - e.at >= old).sort((a, b) => a[1].at - b[1].at).slice(0, -keep || undefined); for (const [k, e] of l) { wipe(e.b.g); built.delete(k); }
  for (const [k, e] of made) if (!built.has(e.key) && !seen.has(e.key) && now - e.at >= Math.min(old, 1000)) { wipe(e.g); made.delete(k); } return l.length;
}
