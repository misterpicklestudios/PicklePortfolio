// The edges and the backs of cards on show, and the little stands under them, all have the same shape and colour. One drawing for all of them on one piece of furniture, instead of one each
import * as THREE from 'three';
import { bake } from './house.js';
// o: a piece of furniture with what stands on it (items). Called again whenever something is put down or taken away. The pieces themselves stay where they are, only hidden; what turns by itself is left alone
export function alike(o) {
  const l = [], T = new THREE.Group(); if (o.alike) { for (const m of o.alike.children) if (!m.userData.lone) m.geometry.dispose(); o.alike.removeFromParent(); o.alike = null; } if (o.gone) return;
  for (const g of o.items) if (g && !g.userData.spin) g.traverse((m) => { if (m.userData.same && (m.visible || m.userData.drawn)) l.push(m); }); if (!l.length) return;
  o.g.updateMatrixWorld(true); const back = o.g.matrixWorld.clone().invert(); for (const m of l) { const q = new THREE.Mesh(m.geometry, m.material); q.applyMatrix4(back.clone().multiply(m.matrixWorld)); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.userData.lone = true; T.add(q); m.visible = false; m.userData.drawn = true; }
  bake(T); o.g.add(o.alike = T);
}
