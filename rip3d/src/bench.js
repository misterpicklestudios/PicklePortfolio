// Everything that is made of cardboard, foil and paper. Packs and boxes come from Rip Room's own stage; measures here are centimetres
import * as THREE from 'three';
import { Stage } from './stage.js';
import { slowly } from './cut.js'; import { held } from './calm.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI; export const CW = 6.3, CH = 8.8;
export function makeBench(aspect = 1.78) {
  const b = Object.create(Stage.prototype); Object.assign(b, { still: false, arts: new Map(), images: new Map(), tw: new Set(), tick: [], hot: [], ptr: { x: 0, y: 0, sx: 0, sy: 0 }, boost: 1, ahead: 0, speed: 1, t: 0, narrow: false, cam: { aspect }, q: 0, dirty: 0 });
  b.root = new THREE.Group(); b.pile = new THREE.Group(); b.pile.position.set(-19, 0, 5); b.glow = new THREE.PointLight('#fff', 0, 60, 1.4); b.s = new THREE.Group(); b.wrinkle = b.wrinkles(); b.back = b.cardBack(); b.back.userData.keep = true;
  b.base = V(0, 24.8, 44); b.look = V(0, 6.2, 0); b.dir = b.look.clone().sub(b.base).normalize(); b.tilt = Math.asin(b.dir.y);
  b.step = (dt) => { b.t += dt; const p = b.ptr, k = 1 - Math.exp(-dt * 6); p.sx += (p.x - p.sx) * k; p.sy += (p.y - p.sy) * k; for (const t of b.tw) { t.at += dt * b.speed * b.boost; const x = Math.min(1, Math.max(0, (t.at - t.wait) / t.len)); if (t.at >= t.wait) t.f(t.e(x), x); if (x >= 1) { b.tw.delete(t); t.done(); } } for (const f of b.tick) f(dt, b.t); b.glow.intensity *= Math.exp(-dt * 2.6); };
  // A card counts who shows its picture, so when the desk is cleared it says that it is done with it (see release)
  b.clear = () => { b.root.traverse((o) => { o.userData.free?.(); o.userData.free = null; }); Stage.prototype.clear.call(b); };
  slowly(b, Stage.prototype); return b;
}
// ---- textures of card photos, shared and counted, so nothing stays in memory for no reason
const T = new Map(), MOST = 120; /* so many cards that nobody shows any more stay, the last ones seen: 1 to 4 MB each, and as much again in the memory of the computer */ let bench = null; export const setBench = (b) => { bench = b; };
const grey = (() => { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = '#d9d6cb'; g.fillRect(0, 0, 4, 4); return c; });
export function useTex(url, alt, text) {
  let e = T.get(url || 'x' + text); if (!e) { const t = new THREE.CanvasTexture(url ? grey() : named(text)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; e = { t, n: 0 }; T.set(url || 'x' + text, e); t.userData.keep = true; if (url) { e.url = url; e.load = () => { e.bad = false; return e.ready = bench.image(url, alt || undefined).catch(() => { e.bad = true; return named(text); }).then((i) => (i.decode ? i.decode().then(() => i, () => i) : i)).then((i) => { t.dispose(); t.image = i.naturalWidth || i.width ? toCanvas(i) : named(text); t.needsUpdate = true; return !e.bad; }); }; e.load(); } } else if (e.bad && !held(url)) e.load();
  e.n++; e.at = performance.now(); return e.t;
}
// What had to do without its photo and may ask for it again: see calm.js. Cards that nobody shows do not ask
export const photosAgain = () => [...T.values()].filter((e) => e.bad && e.n > 0 && !held(e.url)).map((e) => e.load);
export const texReady = (url) => T.get(url)?.ready || Promise.resolve();
export function freeTex(t) { for (const [k, e] of T) if (e.t === t) { e.n--; e.at = performance.now(); const l = [...T].filter(([, x]) => x.n <= 0); if (l.length > MOST) for (const [q, x] of l.sort((a, b) => a[1].at - b[1].at).slice(0, l.length - MOST + 30)) if (e.at - x.at > 4000) { x.t.dispose(); T.delete(q); } return void k; } }
const toCanvas = (i) => { const w = i.naturalWidth || i.width, h = i.naturalHeight || i.height, k = Math.min(1, 733 / w), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c; };
// A card without a photo: just its name
function named(text = '') { const c = document.createElement('canvas'); c.width = 252; c.height = 352; const g = c.getContext('2d'); g.fillStyle = '#e9e4d2'; g.fillRect(0, 0, 252, 352); g.strokeStyle = '#8a836c'; g.lineWidth = 8; g.strokeRect(10, 10, 232, 332); g.fillStyle = '#3b3626'; g.textAlign = 'center'; g.font = '700 24px Figtree,sans-serif'; let y = 150, l = ''; for (const w of String(text).split(' ')) { if (g.measureText(l + ' ' + w).width > 200 && l) { g.fillText(l, 126, y); y += 30; l = w; } else l = l ? l + ' ' + w : w; } g.fillText(l, 126, y); return c; }

let geoF, geoB, geoE; function geos() {
  if (geoF) return; const r = .32, s = new THREE.Shape(), w = CW / 2, h = CH / 2; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, PI / 2, PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, PI, PI * 1.5);
  const uv = (g) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / CW + .5, p.getY(i) / CH + .5); return g; }; geoF = uv(new THREE.ShapeGeometry(s, 5)); geoF.translate(0, 0, .02); geoB = uv(new THREE.ShapeGeometry(s, 5)); geoB.rotateY(PI); geoB.translate(0, 0, -.02); geoE = new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false, curveSegments: 4 }); geoE.translate(0, 0, -.015);
}
const clock = { value: 0 }; export const shine = (dt) => { clock.value += dt; };
// The rainbow of a holo card moves with where you look from
export function holo(m, amount) { m.onBeforeCompile = (s) => { s.uniforms.ck = clock; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float ck;').replace('#include <opaque_fragment>', `vec3 vw=normalize(vViewPosition);float hq=dot(vw,normalize(cross(normal,vec3(.3,1.,.2))))*7.+(vMapUv.x*.8+vMapUv.y*1.1)*3.+ck*.12;vec3 rb=.5+.5*cos(6.2831*hq+vec3(0.,2.1,4.2));float gl=.35+.65*pow(.5+.5*sin(hq*2.7+vMapUv.x*9.),3.);outgoingLight+=rb*gl*(.35+diffuseColor.rgb)*${(amount * .16).toFixed(3)};\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'holo' + amount; return m; }
const edge = new THREE.MeshStandardMaterial({ color: '#e8e6df', roughness: .9, userData: { keep: true } }); let backM = null;
export function cardMesh(url, alt, name, foil = 0, lite = false) {
  geos(); backM ||= new THREE.MeshStandardMaterial({ map: bench.back, roughness: .5, userData: { keep: true } }); const t = useTex(url, alt, name), m = lite ? new THREE.MeshStandardMaterial({ map: t, color: '#e4e4e4', roughness: .5 }) : new THREE.MeshPhysicalMaterial({ map: t, color: '#dedede', roughness: .5, clearcoat: .22, clearcoatRoughness: .25, envMapIntensity: .55 }); if (foil) { holo(m, foil); m.metalness = .12; }
  const g = new THREE.Group(), f = new THREE.Mesh(geoF, m), bk = new THREE.Mesh(geoB, backM); f.castShadow = true; g.add(f, bk); if (!lite) g.add(new THREE.Mesh(geoE, edge)); for (const o of g.children) o.userData.same = o !== f; g.userData.free = () => { freeTex(t); m.dispose(); }; g.userData.front = f; g.traverse((o) => { o.userData.keep = true; }); return g;
}
// A graded card: clear case with a plain label that says the grade
export function slabMesh(url, alt, name, grade, foil) {
  const g = new THREE.Group(), c = cardMesh(url, alt, name, foil), cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#f7f5ee'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#1d4526'; x.fillRect(0, 0, 512, 12); x.fillStyle = '#222'; x.font = '700 34px Figtree,sans-serif'; x.fillText(String(name).slice(0, 20), 18, 62); x.font = '600 24px Figtree,sans-serif'; x.fillText('GRADED', 18, 100); x.font = '800 84px Figtree,sans-serif'; x.textAlign = 'right'; x.fillText(String(grade), 494, 100); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.65), new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); lab.position.set(0, 5.6, .06); c.position.y = -.7; const box = new THREE.Mesh(new THREE.BoxGeometry(8, 13.4, .55), new THREE.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .16, roughness: .06, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false })); g.add(c, lab, box); g.userData.free = () => { c.userData.free(); t.dispose(); lab.material.dispose(); lab.geometry.dispose(); box.geometry.dispose(); box.material.dispose(); }; return g;
}
export const release = (o) => { o.traverse((x) => { if (x.userData.free) { x.userData.free(); x.userData.free = null; } }); o.removeFromParent(); };
// Sealed products as solid things, made once per product and kept while somebody can see them: letGo() in boxes.js throws away the rest
export const built = new Map(); export async function sealed(p, pic, face) { let e = built.get(p.key); if (!e) built.set(p.key, e = { b: null, wait: null }); e.at = performance.now(); e.wait ||= (async () => { const im = await bench.image(pic(p, 'in_1000x1000'), pic(p)).catch(() => null), b = await bench.slow(() => bench.build({ kind: p.kind, name: p.name, n: p.n, set: p.set.name, pic: pic(p, '400w'), face }, im)); if (b.wrap) { const sk = bench.skin(b); Object.assign(sk.m, { opacity: .035, envMapIntensity: .9, clearcoat: .5, side: THREE.FrontSide }); b.g.add(sk.o); } b.g.userData = {}; /* a copy would write its flap out as text, pictures and all */ e.b = b; e.plain = !im && pic(p, 'in_1000x1000'); /* without its photo: see boxesAgain() */ e.at = performance.now(); return b; })().catch((x) => { built.delete(p.key); throw x; }); const b = await e.wait, g = b.g.clone(); g.userData.prod = p.key; return { g, W: b.W, H: b.H, D: b.D }; }
