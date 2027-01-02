// The shadows of the sun and of the desk lamp are only drawn again when something that throws one has moved. Everything else about them stays the same
import { DepthFormat, DepthTexture, LessEqualCompare, LinearFilter, NearestFilter, RedFormat, UnsignedIntType, WebGLRenderTarget } from 'three';
const SUN = .03, REST = 60, TOWN = 60; // the sun: metres on its path 20 m away, less than one dot of its shadow picture at the highest level. Every 60 pictures anyway, for what we cannot see changing. Places further than TOWN from the house are out of reach of its sun
const STEP = .006, FINE = .0005, REACH = 3.2; // what moves: 6 mm for the sun, about one dot of its picture at the highest level. For the desk lamp half a mm, but only in its reach
// How far a corner of o can be from where it was when the shadow was drawn. r: the size of its shape
const far = (e, f, r) => { let t = 0, m = 0; for (let i = 0; i < 11; i++) if (i % 4 !== 3) t = Math.max(t, Math.abs(e[i] - f[i])); for (let i = 12; i < 15; i++) m = Math.max(m, Math.abs(e[i] - f[i])); return t * r + m; };
const same = (e, f) => { for (let i = 0; i < 15; i++) if (e[i] !== f[i]) return false; return true; }, size = (g) => { if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius + g.boundingSphere.center.length(); };
const wide = (e) => Math.sqrt(Math.max(e[0] ** 2 + e[1] ** 2 + e[2] ** 2, e[4] ** 2 + e[5] ** 2 + e[6] ** 2, e[8] ** 2 + e[9] ** 2 + e[10] ** 2)), reach = (e, L, r) => (e[12] - L.x) ** 2 + (e[13] - L.y) ** 2 + (e[14] - L.z) ** 2 < (REACH + r * wide(e)) ** 2;
// Indoors the roof and the walls already stand between the sun and nearly everything, so what moves there changes nothing in the picture of the sun. Only what stands in the light of the window or of the front door does. In the second room and the workroom too: light from the window can come that far
const HOLES = [[0, 5.06, 1, 1.02, 2.2, 2, -2.7, -.3], [2, 4.06, 0, 2.2, 3.2, 1, -.1, 2.14]]; // which axis the wall stands on and where; the hole in it on the two others
export const sunlit = (H, e, g) => {
  size(g); const q = g.boundingSphere, k = q.center, at = [0, 1, 2].map((i) => e[i] * k.x + e[i + 4] * k.y + e[i + 8] * k.z + e[i + 12]), [x, y, z] = at, r = q.radius * wide(e), hall = !H.plug2.visible;
  if (r > 1.1) return true; // big things may be a wall or a roof themselves
  if (!(y < 2.75 && Math.abs(z) < 4 && x < 5 && x > (H.wide ? -12 : -5)) && !(hall && y < 4.1 && x < -12 && x > -26.3 && z > -7 && z < 5)) return true;
  const s = H.sun.position, t = H.sun.target.position, d = [s.x - t.x, s.y - t.y, s.z - t.z], L = Math.hypot(...d);
  return HOLES.some(([a, wall, b, b0, b1, c, c0, c1]) => { if (d[a] < .01 * L) return false; const f = (wall - at[a]) / d[a], m = r * L / d[a] + .05, u = at[b] + f * d[b], v = at[c] + f * d[c]; return u > b0 - m && u < b1 + m && v > c0 - m && v < c1 + m; });
};
// The shadow map of a lamp, as three.js makes it, but with one byte for the colours nobody looks at instead of four. on: does this lamp throw a shadow at this level? Otherwise nothing of it stays
export function mapOf(L, on = true, most = 4096) {
  const s = L.shadow, w = Math.min(s.mapSize.x, most); s.map?.dispose(); s.map = null; if (!on) return; s.mapSize.setScalar(w);
  const m = s.map = new WebGLRenderTarget(w, w, { format: RedFormat, minFilter: NearestFilter, magFilter: NearestFilter }), d = m.depthTexture = new DepthTexture(w, w, UnsignedIntType); d.format = DepthFormat; d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter; s.camera.updateProjectionMatrix();
}
export function shadows(H) {
  const c = H.s, l = []; let mapS = null, mapP = null, at = 0, sun = false, lamp = false, sun0 = null, view = 0, n = 0; // l: everything that throws a shadow, with where it was in the last picture for the sun (a) and for the lamp (b)
  const falls = (e, g) => Math.abs(e[12]) < TOWN && sunlit(H, e, g);
  const look = (o, L) => {
    if (!o.visible) return; if (o.isMesh && o.castShadow) {
      const e = o.matrixWorld.elements, g = o.geometry, v = (g.attributes.position?.version || 0) + (o.isInstancedMesh ? o.instanceMatrix.version * 1e4 + o.count * 1e8 : 0), p = l[at];
      if (!p || p.o !== o || p.g !== g || p.v !== v) { if (o.isInstancedMesh || falls(e, g) || p && falls(p.a, p.g)) sun = true; if (o.isInstancedMesh || reach(e, L, size(g)) || p && reach(p.b, L, size(p.g))) lamp = true; l[at] = { o, g, v, a: e.slice(), b: e.slice() }; }
      else { if (!sun && !same(e, p.a) && far(e, p.a, size(g)) > STEP && (falls(e, g) || falls(p.a, g))) sun = true; if (!lamp && !same(e, p.b) && far(e, p.b, size(g)) > FINE && (reach(e, L, size(g)) || reach(p.b, L, size(g)))) lamp = true; }
      at++;
    }
    for (const q of o.children) look(q, L);
  };
  const keep = (k) => { for (const p of l) { const e = p.o.matrixWorld.elements, f = p[k]; for (let i = 0; i < 15; i++) f[i] = e[i]; } };
  // three.js calls this when everything is in its place and before it draws the shadows, so they are never a picture late
  c.onBeforeRender = (d) => {
    if (c.overrideMaterial || d && !d.shadowMap.enabled) return; const S = H.sun, P = H.spot, s = S.shadow, p = P.shadow, k = s.camera, rest = ++n % REST === 0; s.autoUpdate = p.autoUpdate = false; at = 0; look(c, P.position);
    for (const q of l.splice(at)) { if (falls(q.a, q.g)) sun = true; if (reach(q.b, P.position, size(q.g))) lamp = true; } const w = k.left * 31 + k.right * 7 + k.top * 5 + k.bottom * 3 + k.far; if (w !== view) { view = w; sun = true; }
    if (!s.map || s.map !== mapS || S.intensity > 0 && (rest || sun || !sun0 || sun0.distanceTo(S.position) > SUN)) { sun = false; mapS = s.map; (sun0 ||= S.position.clone()).copy(S.position); keep('a'); s.needsUpdate = true; }
    if (P.castShadow && (!p.map || p.map !== mapP || rest || lamp)) { lamp = false; mapP = p.map; keep('b'); p.needsUpdate = true; }
  };
}
