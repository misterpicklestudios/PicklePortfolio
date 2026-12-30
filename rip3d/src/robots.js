// The bots: little flying robots with a landing shelf on top of the rack. They fly over everything, so they never get stuck behind the sofa
import * as THREE from 'three';
import { BOT } from './bots.js';
import { box, mat, cyl, parcelMesh, envelopes, DESK, PCD, RACK, POST } from './house.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), KEYS = Object.keys(BOT), COL = { fetch: '#f0a020', file: '#7a4bc4', sale: '#e07a2f', post: '#c8382a' };
const HOME = (k) => V(RACK.x - .84 + KEYS.indexOf(k) * .56, 2.27, RACK.z + .02), DOOR = [V(2.7, 1.72, 3.5), V(2.7, 1.72, 4.7)];
// Where a trip goes. The numbers say at which part of the way you are there
const ROUTE = {
  fetch: [[0, 'home'], [.14, V(2.7, 1.8, 1)], [.24, DOOR[0]], [.33, DOOR[1]], [.44, V(2.6, .75, 5.1)], [.5, V(2.6, .75, 5.1)], [.6, DOOR[1]], [.68, DOOR[0]], [.82, V(DESK.x - .25, 1.3, DESK.z)], [.9, V(DESK.x - .25, 1.2, DESK.z)], [1, 'home']],
  post: [[0, 'home'], [.12, V(PCD.x - .3, 1.3, PCD.z + .58)], [.18, V(PCD.x - .3, 1.15, PCD.z + .58)], [.3, DOOR[0]], [.38, DOOR[1]], [.56, V(POST.x + .1, 1.6, POST.z - .7)], [.64, V(POST.x + .1, 1.35, POST.z - .5)], [.78, DOOR[1]], [.86, DOOR[0]], [1, 'home']],
  sale: [[0, 'home'], [.12, V(.4, 1.9, -3.2)], [.3, V(-1.6, .9, -3.2)], [.45, V(-3, 1.8, -3.2)], [.58, V(-4.3, 1.1, -3.2)], [.76, V(PCD.x - .7, 1.45, PCD.z)], [.92, V(PCD.x - .7, 1.35, PCD.z)], [1, 'home']],
};
function model(k) {
  const g = new THREE.Group(), b = new THREE.Group(), c = mat('bot' + k, { color: COL[k], roughness: .35 }), white = mat('white', {}), blk = mat('pblk', { color: '#17210f', roughness: .3 }), s = new THREE.Mesh(new THREE.SphereGeometry(.13, 28, 20), white); s.castShadow = true; const cap = new THREE.Mesh(new THREE.SphereGeometry(.135, 28, 12, 0, 7, 0, 1.25), c), face = new THREE.Mesh(new THREE.SphereGeometry(.133, 24, 14, Math.PI * 1.18, Math.PI * .64, 1.25, .75), blk); face.rotation.y = Math.PI; b.add(s, cap, face);
  const eye = new THREE.MeshBasicMaterial({ color: '#8dffb0', toneMapped: false }); for (const q of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.021, 12, 10), eye); e.scale.y = 1.35; e.position.set(q * .045, -.005, .132); b.add(e); const a = cyl(.012, .012, .1, mat('metal', {}), q * .1, -.12, .05, 8); a.rotation.x = -.5; b.add(a); } const rot = new THREE.Group(); rot.position.y = .2; for (const q of [0, 1]) { const bl = box(.4, .006, .035, mat('blade', { color: '#c7ced2', roughness: .4 })); bl.rotation.y = q * Math.PI / 2; bl.castShadow = false; rot.add(bl); } b.add(cyl(.01, .01, .08, mat('metal', {}), 0, .17, 0, 8), rot); const load = new THREE.Group(); load.position.set(0, -.24, .07); b.add(load); g.add(b); g.userData = { b, rot, load, eye, has: '' }; return g;
}
export class Robots {
  constructor(app) { this.app = app; this.m = new Map(); this.t = 0; const g = this.shelf = new THREE.Group(); g.add(box(2.24, .025, .36, mat('metal', {}), RACK.x, 2.115, RACK.z, .008)); for (const k of KEYS) { const p = HOME(k); g.add(cyl(.12, .13, .012, mat('bot' + k, { color: COL[k], roughness: .35 }), p.x, 2.134, p.z, 24)); } app.house.g.add(g); }
  // Where in the room is it on this part of its trip?
  spot(b, out) {
    if (b.k === 'file') { const c = b.bag?.[0], A = this.app; if (!c) return out.copy(HOME('file')); const from = V(DESK.x - .2, 1.25, DESK.z + .72), i = A.shelfSets?.findIndex((s) => s.key === c[0]) ?? -1, q = i >= 0 ? A.spineAt(i) : [-2, 1.4, -3.8], to = V(q[0], Math.max(.35, q[1] + .1), q[2] + .42), p = b.p < .5 ? b.p * 2 : 2 - b.p * 2, e = p * p * (3 - 2 * p); out.lerpVectors(from, to, e); out.y += Math.sin(e * Math.PI) * .35; return out; }
    const R = ROUTE[b.k], h = HOME(b.k), P = (x) => x === 'home' ? h : x; let i = 0; while (i < R.length - 2 && b.p > R[i + 1][0]) i++; const [a, x] = R[i], [c, y] = R[i + 1], u = Math.min(1, Math.max(0, (b.p - a) / (c - a))); return out.lerpVectors(P(x), P(y), u * u * (3 - 2 * u));
  }
  load(b) { return !b.go ? '' : b.k === 'file' ? b.p < .5 ? 'card' : '' : b.k === 'fetch' ? b.p > .47 && b.p < .88 ? 'box' : '' : b.k === 'post' ? b.p > .16 && b.p < .62 ? 'mail' : '' : ''; }
  heads() { return [...this.m.values()].map((g) => g.position); }
  update(dt) {
    const { app } = this, w = app.world, H = app.house; this.t += dt; this.shelf.visible = !!w.lv('botw'); for (const [k, g] of this.m) if (!w.bot(k)) { H.unhit(g.userData.hit); g.removeFromParent(); this.m.delete(k); }
    for (const b of w.w.bots) { let g = this.m.get(b.k); if (!g) { g = model(b.k); g.position.copy(HOME(b.k)); app.scene.add(g); g.userData.hit = H.hit(.42, .5, .42, 0, 0, 0, 'bot', { k: b.k }, g); this.m.set(b.k, g); } const u = g.userData; if (app.net.role === 'guest' && b.go) b.p = Math.min(.999, b.p + dt / BOT[b.k].trip * (1 + .2 * w.lv('bspd')));
      const to = this.to ||= V(0, 0, 0); if (b.go) this.spot(b, to); else to.copy(HOME(b.k)); const was = (this.was ||= V(0, 0, 0)).copy(g.position), far = was.distanceTo(to); if (far > 9) g.position.copy(to); else g.position.lerp(to, 1 - Math.exp(-dt * (far > 1.2 ? 2.6 : 6))); const dx = g.position.x - was.x, dz = g.position.z - was.z, v = Math.hypot(dx, dz) / Math.max(dt, .001), home = !b.go && far < .06, yaw = v > .15 ? Math.atan2(dx, dz) : home ? 0 : g.rotation.y; let d = yaw - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 7); u.b.rotation.x = THREE.MathUtils.damp(u.b.rotation.x, Math.min(.35, v * .12), 6, dt); u.b.position.y = home ? -.0 : Math.sin(this.t * 3 + KEYS.indexOf(b.k)) * .02; u.rot.rotation.y += dt * (home ? 0 : 38); u.eye.color.set(b.off ? '#39423d' : '#8dffb0');
      const l = this.load(b); if (l !== u.has) { u.has = l; u.load.clear(); if (l === 'box') { const p = parcelMesh(1); p.position.y = -.16; u.load.add(p); } if (l === 'mail') u.load.add(envelopes(6)); if (l === 'card') { const c = box(.063, .088, .004, mat('cream', { color: '#fffdf2' })); c.position.y = .02; u.load.add(c); } } }
  }
}
