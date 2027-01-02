// The picture with the backs of all binders in the bookcase: 85 by 341 for each binder, up to 48 next to each other.
// It is only as high as it has to be, every binder keeps its own place in it, and only the places that changed go to the graphics card, a few in every frame
import * as THREE from 'three';
import { hue } from './pics.js';
const PI = Math.PI, W = 85, H = 341, MOST = 12, ROOM = [[12, 1024, 512], [36, 1024, 1024], [72, 2048, 1024], [144, 4096, 1024], [288, 4096, 2048], [432, 4096, 3072], [576, 4096, 4096]]; // for so many binders: how wide and how high. And MOST: places per frame, 1.4 MB
export class Backs {
  constructor(r) {
    this.r = r; this.place = new Map(); this.sig = new Map(); this.ready = new Set(); this.todo = new Map(); this.wide = this.high = 0; this.first = true; this.seen = false;
    const c = this.c = document.createElement('canvas'); c.width = W; c.height = H; this.x = c.getContext('2d', { willReadFrequently: true }); this.src = new THREE.CanvasTexture(c); this.at = new THREE.Vector2(); this.m = new THREE.MeshStandardMaterial({ roughness: .6 }); this.room(1);
    r.domElement.addEventListener('webglcontextrestored', () => this.again());
  }
  // Room for n binders. A higher picture is a new one, and everything in it is painted again
  room(n) {
    const [, w, h] = ROOM.find((x) => n <= x[0]) || ROOM.at(-1); if (w * h <= this.wide * this.high) return; this.wide = w; this.high = h; this.per = Math.floor(w / W); this.t?.dispose();
    const t = this.t = this.m.map = new THREE.DataTexture(null, w, h); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = true; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.mipmapsAutoUpdate = false; t.source.dataReady = false; t.needsUpdate = true; this.again();
  }
  // Everything once more, after a new picture or a graphics card that had stopped. What each place shows stays known in `todo` until it is painted
  again() { this.ready.clear(); this.sig.clear(); this.stale = true; }
  // Which binders there are, and what is on them. sig: everything you can see on the back; paint: draws it
  want(key, sig, paint) { if (!this.place.has(key)) { this.place.set(key, this.place.size); this.room(this.place.size); } if (this.sig.get(key) === sig) return; this.sig.set(key, sig); this.todo.set(key, paint); }
  // Where its picture is: left, bottom, right, top
  uv(key) { const i = this.place.get(key), u = (i % this.per) * W / this.wide, v = 1 - Math.floor(i / this.per) * H / this.high; return [u, v - H / this.high, u + W / this.wide, v]; }
  // Before every frame. New binders always go on, a few at a time; a small change waits until you look at the bookcase. True: more binders can be shown now
  frame() {
    const seen = this.seen; this.seen = false; if (!this.todo.size) return false; const fresh = [...this.todo.keys()].filter((k) => !this.ready.has(k)); if (!fresh.length && !seen) return false;
    const now = (fresh.length ? fresh : [...this.todo.keys()]).slice(0, this.first ? Infinity : MOST), last = now.length >= (fresh.length || this.todo.size); this.first = false; // the first time you are still waiting for the game, so all at once
    now.forEach((k, j) => { const i = this.place.get(k), x = this.x; x.save(); this.todo.get(k)(x); x.restore(); this.todo.delete(k); this.t.mipmapsAutoUpdate = last && j === now.length - 1; this.r.copyTextureToTexture(this.src, this.t, null, this.at.set(i % this.per * W, this.high - (Math.floor(i / this.per) + 1) * H)); }); this.t.mipmapsAutoUpdate = false;
    if (!fresh.length || !last) return false; for (const k of this.place.keys()) if (!this.todo.has(k) && this.sig.has(k)) this.ready.add(k); return true;
  }
}
// One back: the logo of the set or its name along it, and how full it is. L: the logo, lv: the levels that are full, p: how far
export function back(X, s, L, lv, gold, p) {
  const bg = gold ? '#c99a1e' : `hsl(${hue(s)}, 48%, ${s.lang === 'en' ? 27 : 36}%)`; X.beginPath(); X.rect(0, 0, 85, 341); X.clip(); X.fillStyle = bg; X.fillRect(0, 0, 85, 341); X.fillStyle = 'rgba(255,253,242,.95)'; X.beginPath(); X.roundRect(8, 12, 69, 266, 8); X.fill(); X.fillStyle = 'rgba(0,0,0,.35)'; X.fillRect(14, 287, 57, 11); X.fillStyle = '#dfe88f'; X.fillRect(14, 287, 57 * p, 11); [[lv.set, '#e09a5a'], [lv.master || gold, '#e6ebf0'], [lv.grand, '#ffd94a']].forEach(([on, c], q) => { X.beginPath(); for (let a = 0; a < 10; a++) { const r = a % 2 ? 4.8 : 11.2, t = a * PI / 5 - PI / 2; X.lineTo(20 + q * 22.5 + Math.cos(t) * r, 318 + Math.sin(t) * r); } X.closePath(); X.fillStyle = on ? c : 'rgba(0,0,0,.32)'; X.fill(); }); X.translate(42.5, 146); X.rotate(-PI / 2); X.fillStyle = '#16321c'; X.textAlign = 'center'; X.textBaseline = 'middle'; const n = s.name, fit = (max, W, H2, y) => { let z = max; do X.font = `800 ${z}px Figtree,sans-serif`; while (X.measureText(n).width > W && --z > 15); if (X.measureText(n).width > W && H2 > 40) { const ws = n.split(' '), half = Math.ceil(ws.length / 2); X.font = '800 21px Figtree,sans-serif'; X.fillText(ws.slice(0, half).join(' '), 0, y - 12, W); X.fillText(ws.slice(half).join(' '), 0, y + 13, W); } else X.fillText(n, 0, y + 1, W); };
      if (L?.im) { const k = Math.min(156 / L.im.width, 62 / L.im.height), W = L.im.width * k, H2 = L.im.height * k; X.drawImage(L.im, 127 - W - (156 - W) / 2 + 2, -H2 / 2, W, H2); let ws = n.split(' '), z = 17; X.font = `800 ${z}px Figtree,sans-serif`; const ls = ['']; for (const q of ws) { const c = ls.at(-1) ? ls.at(-1) + ' ' + q : q; if (X.measureText(c).width > 94 && ls.at(-1)) ls.push(q); else ls[ls.length - 1] = c; } ls.slice(0, 3).forEach((q, j) => X.fillText(q, -80, (j - (Math.min(3, ls.length) - 1) / 2) * 19 + 1, 98)); } else fit(36, 250, 60, 0);
}
