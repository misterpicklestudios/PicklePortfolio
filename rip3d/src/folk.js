// Visitors, dealers and customers: pickles like you, but each one is a single drawing, so a whole hall full of them costs little
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pickle } from './avatar.js';
const G = new Map(), C = new THREE.Color(); let M = null, S = null, SG = null;
function geo(ink, hat) {
  const k = ink % 8 + '-' + hat % 6; if (G.has(k)) return G.get(k); const p = pickle(ink, hat, ' '), l = []; p.updateMatrixWorld(true); p.traverse((o) => {
    if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count, c = new Float32Array(n * 3); C.copy(o.material.color); for (let i = 0; i < n; i++) C.toArray(c, i * 3); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); l.push(g); }); const g = mergeGeometries(l); for (const x of l) x.dispose(); G.set(k, g); return g;
}
export function folk(ink, hat) {
  M ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }); if (!S) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); S = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); SG = new THREE.PlaneGeometry(.75, .75); SG.rotateX(-Math.PI / 2); }
  const g = new THREE.Group(), b = new THREE.Mesh(geo(ink, hat), M), s = new THREE.Mesh(SG, S); s.position.y = .012; g.add(b, s); g.userData = { b, ph: Math.random() * 9, way: [], wait: 0, yaw: 0, v: 1.1 + Math.random() * .5 }; return g;
}
// Walks along its points, waddling; stands still and breathes when it is there. Gives true when it has arrived
export function walkF(g, dt) {
  const u = g.userData, p = u.way[0]; let going = false; if (p) { const dx = p[0] - g.position.x, dz = p[1] - g.position.z, d = Math.hypot(dx, dz); if (d < .06) u.way.shift(); else { const s = Math.min(d, u.v * dt); g.position.x += dx / d * s; g.position.z += dz / d * s; u.yaw = Math.atan2(dx, dz); going = true; } } else if (u.face != null) u.yaw = u.face;
  let y = u.yaw - g.rotation.y; y = Math.atan2(Math.sin(y), Math.cos(y)); g.rotation.y += y * (1 - Math.exp(-dt * 8)); u.ph += dt * (going ? 9 : 1.6); u.b.rotation.z = going ? Math.sin(u.ph) * .09 : 0; u.b.position.y = going ? Math.abs(Math.sin(u.ph)) * .045 : Math.sin(u.ph) * .006; return !u.way.length;
}
