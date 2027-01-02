// The places outside your house: the hall of a card show and your own store. The rules are in shows.js; this draws them and says what you can touch.
// They stand far away from the house, in the same world, so friends in other places are simply somewhere else.
import * as THREE from 'three';
import { box, mat, cyl, metres, cv, melt, bake, furniture } from './house.js';
import { cardMesh, slabMesh, sealed, release } from './bench.js';
import { cardPic, cardPic2, boxPic, foil, title } from './pics.js';
import { SHOWS, DEALERS, FAIR, GOOD } from './shows.js';
import { NAMES } from './staff.js';
import { folk, walkF } from './folk.js';
import { pile } from './boxes.js';
import { alike } from './alike.js';
import { pickle, moveP, says } from './avatar.js';
import { f } from './ui.js';
import { sfx } from './sound.js';
import Core from './rules/core.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), one = (l) => l[Math.floor(Math.random() * l.length)], clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const SX = 100, PX = 100, PZ = 60, COLS = [4, 5, 5], ROWS = [2, 3, 4], STEP = 5, ROWZ = 4.7;
const KEEP = 160, TAG = new THREE.PlaneGeometry(.19, .085);
const breath = () => new Promise((ok) => { document.hidden ? 0 : requestAnimationFrame(() => ok()); setTimeout(ok, document.hidden ? 0 : 250); }); // the next picture; a window that is out of sight draws none
const text = (w, h, draw, mm) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return mm ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: mm > 1 }) : t; };
const fit = (x, s, w, z, font) => { do x.font = font.replace('#', z); while (x.measureText(s).width > w && --z > 14); return z; };
export class Places {
  constructor(app) { this.app = app; this.tags = new Map(); this.rooms = 0; this.at = ''; this.solid = []; this.hits = []; this.zones = {}; this.items = new Map(); this.folk = []; this.cust = new Map(); this.crew = new Map(); this.t = 0; this.bus(); }
  get w() { return this.app.world; }

  // ---- the stop in front of your house
  bus() {
    const H = this.app.house, g = H.g, x = 4.7, z = 8.3, sign = text(256, 320, (c) => { c.fillStyle = '#2f6b3a'; c.beginPath(); c.roundRect(4, 4, 248, 312, 26); c.fill(); c.fillStyle = '#fffdf2'; c.beginPath(); c.roundRect(34, 34, 188, 128, 22); c.fill(); c.fillStyle = '#2f6b3a'; c.fillRect(52, 54, 152, 52); c.fillStyle = '#fffdf2'; for (const q of [102, 152]) c.fillRect(q, 54, 6, 52); c.fillStyle = '#17210f'; for (const q of [78, 178]) { c.beginPath(); c.arc(q, 158, 17, 0, 7); c.fill(); } c.fillStyle = '#dfe88f'; c.textAlign = 'center'; c.font = '400 38px Bowlby One,sans-serif'; c.fillText('TOWN', 128, 236); c.font = '700 27px Figtree,sans-serif'; c.fillText('shows, store', 128, 280); });
    const m = new THREE.MeshStandardMaterial({ map: sign, roughness: .5 }), p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = PI + .5; for (const r of [0, PI]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.52, .65), m); q.position.set(0, 1.95, r ? -.026 : .026); q.rotation.y = r; p.add(q); } p.add(cyl(.03, .03, 2.3, mat('metal', {}), 0, 1.05, -.05, 12), box(.54, .67, .045, mat('green', {}), 0, 1.95, 0, .01)); g.add(p); H.hit(.7, 2.4, .7, x, 1.2, z, 'bus'); H.solidBox(x - .08, x + .08, z - .08, z + .08);
  }

  // ---- going somewhere. Everything of the house is put out of sight while you are away
  async go(to, now) {
    const { app } = this; if (to === this.at || this.busy) return; if (to === 'show') { const r = await app.act('enter'); if (r.no) { app.no(r.no === 'shut' ? { no: 'shut' } : r); return; } } if (to === 'shop' && !this.w.w.shop) return; if (app.hand) app.drop(); if (app.inBed) app.bed(false); this.busy = true; const n = this.rooms, gone = () => n !== this.rooms || to === 'show' && !this.w.w.sh || to === 'shop' && !this.w.w.shop; const fade = document.getElementById('fade'); if (!now) { fade.classList.add('on'); await new Promise((r) => setTimeout(r, 480)); }
    // Behind the black screen, a few milliseconds of work for each picture. Could you not go there any more in the meantime? Then you stay where you are
    try {
      if (gone()) return; if (to) { await this.bit(to === 'show' ? this.hallOf(this.w.w.sh.tier) : this.store(), now); if (gone()) return; }
      this.leave(); this.at = to; const S = app.scene; if (to) { this.off = S.children.filter((c) => !c.isLight && ![...app.others.values()].includes(c) && c !== this.zones.show?.g && c !== this.zones.shop?.g && c.visible); for (const c of this.off) c.visible = false; const Z = this.zones[to]; Z.g.visible = true; this.solid = Z.solid; this.hits = Z.hits; app.pos.set(...Z.start); app.yaw = Z.yaw || 0; app.pitch = -.05; } else { app.pos.set(3.6, 0, 7.6); app.yaw = .35; app.pitch = 0; }
      app.vel.set(0, 0, 0); app.seen = ''; app.dirty = true; if (app.mode !== 'walk') app.walk(); if (to) await this.bit(this.fill(to), now); if (now) return; if (to) await Promise.race([Promise.allSettled([...this.items.values()].map((o) => o.wait)), new Promise((r) => setTimeout(r, 600))]); await breath(); await breath(); sfx.slide();
    } finally { this.busy = false; if (!now) fade.classList.remove('on'); }
  }
  // Runs work that gives way now and then (yield). all: in one go
  async bit(work, all) { let t = performance.now(); for (;;) { const r = work.next(); if (r.done) return r.value; if (!all && performance.now() - t > 6) { await breath(); t = performance.now(); } } }
  // The people and the things for sale, before you see them
  *fill(to) { if (to === 'show') yield* this.people(); do { this.goods(); yield; } while (this.more && this.at === to); }
  leave() { const Z = this.zones[this.at]; if (Z) Z.g.visible = false; if (this.off) for (const c of this.off) c.visible = true; this.off = null; if (this.mine) { this.mine = this.barred = false; this.app.act('man', {}); } for (const g of this.folk) g.removeFromParent(); this.folk = []; for (const o of this.cust.values()) this.drop(o); this.cust.clear(); for (const g of this.crew.values()) this.bye(g); this.crew.clear(); for (const o of this.items.values()) this.clear(o); this.items.clear(); this.noPrices(); if (Z) this.together(Z); this.at = ''; }
  // Another room: nothing of the old one may stay
  reset() { this.rooms++; this.leave(); for (const Z of Object.values(this.zones)) this.wipe(Z); this.zones = {}; }
  // A hall or store that does not come back: off the graphics card too. What the house uses as well (keep) stays
  wipe(Z) { Z.g.traverse((o) => { if (!o.isMesh || o.userData.keep) return; o.geometry.dispose(); for (const m of [].concat(o.material)) { if (m.userData.keep) continue; m.map?.dispose(); m.dispose(); } }); Z.g.removeFromParent(); }
  // An employee goes: the name over the head is only for this one
  bye(g) { g.traverse((o) => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); g.removeFromParent(); }
  zone(x0, x1, z0, z1) { const g = new THREE.Group(), Z = { g, solid: [], hits: [], lim: [x0 + .3, x1 - .3, z0 + .3, z1 - .3] }; g.visible = false; this.app.scene.add(g); return Z; }
  solidAt(Z, x0, x1, z0, z1) { Z.solid.push({ x0, x1, z0, z1, y0: 0 }); }
  hit(Z, w, h, d, x, y, z, kind, o = {}, parent = Z.g) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d)); m.position.set(x, y, z); m.visible = false; m.userData.on = { kind, ...o }; parent.add(m); Z.hits.push(m); return m; }
  unhit(Z, m) { const i = Z.hits.indexOf(m); if (i >= 0) Z.hits.splice(i, 1); m.removeFromParent(); m.geometry.dispose(); }

  // ---- the hall of a show
  spots(tier) { const n = SHOWS[tier].tables, c = COLS[tier], l = []; for (let i = 0; i < n; i++) { const r = Math.floor(i / c), k = i % c; l.push([SX + (k - (c - 1) / 2) * STEP, -this.depth(tier) / 2 + 2.6 + r * ROWZ]); } return l; }
  depth(tier) { return ROWS[tier] * ROWZ + 7.4; }
  *hallOf(tier) {
    if (this.zones.show?.tier === tier) return this.zones.show; if (this.zones.show) this.wipe(this.zones.show); const W = COLS[tier] * STEP + 3.2, D = this.depth(tier), x0 = SX - W / 2, x1 = SX + W / 2, z0 = -D / 2, z1 = D / 2, Hh = [4, 5, 6.2][tier], Z = this.zones.show = this.zone(x0, x1, z0, z1), g = Z.g; Z.start = [SX - W / 2 + 3, 0, z1 - 1.3]; Z.yaw = 0;
    const tile = cv(512, 512, (c) => { const a = [['#b98a57', '#a97a49'], ['#6d7f8c', '#667784'], ['#3f4f68', '#39485f']][tier]; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = a[(x + y) % 2]; c.fillRect(x * 128, y * 128, 128, 128); } for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},.05)`; c.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); } }, [1, 1]); g.add(metres(box(W, .1, D, new THREE.MeshStandardMaterial({ map: tile, roughness: .7 }), SX, -.05, 0), .25)); const wm = mat('hallw' + tier, { color: ['#e4d6b8', '#d9dfe2', '#cfd3e4'][tier], roughness: .95 }), dm = mat('halld' + tier, { color: ['#8a4b32', '#2f5f77', '#3a3568'][tier], roughness: .8 });
    for (const [w, d, x, z] of [[W + .4, .2, SX, z0 - .1], [W + .4, .2, SX, z1 + .1], [.2, D, x0 - .1, 0], [.2, D, x1 + .1, 0]]) { g.add(box(w, Hh, d, wm, x, Hh / 2, z), box(w + (w < 1 ? .03 : 0), 1.1, d + (d < 1 ? .03 : 0), dm, x, .55, z)); } g.add(box(W + .4, .12, D + .4, mat('hallc' + tier, { color: ['#efe6d2', '#8f999f', '#20233a'][tier], roughness: .9 }), SX, Hh + .06, 0));
    const glow = new THREE.MeshBasicMaterial({ color: '#fff3d6', toneMapped: false }); for (let x = 0; x < COLS[tier]; x++) for (let z = 0; z <= ROWS[tier]; z++) { const px = SX + (x - (COLS[tier] - 1) / 2) * STEP, pz = z0 + 3 + z * ((D - 5) / ROWS[tier]); g.add(box(1.7, .06, .3, glow, px, Hh - .06, pz)); }
    // bunting along the ceiling
    const cols = ['#d8412f', '#dfe88f', '#2f6fd8', '#f0a020', '#19a08a'].map((c) => mat('flag' + c, { color: c, roughness: .9, side: THREE.DoubleSide })), tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-.14, 0, 0, .14, 0, 0, 0, -.3, 0], 3)); tri.computeVertexNormals(); for (let r = 0; r < ROWS[tier] + 1; r++) for (let i = 0; i < W / .42; i++) { const u = i / (W / .42), m = new THREE.Mesh(tri, cols[i % 5]); m.position.set(x0 + u * W, Hh - .5 - Math.sin(u * PI * COLS[tier]) ** 2 * .4, z0 + 4.4 + r * ROWZ); g.add(m); }
    const ban = text(1536, 256, (c, w, h) => { c.fillStyle = ['#8a4b32', '#2f5f77', '#3a3568'][tier]; c.fillRect(0, 0, w, h); c.fillStyle = '#dfe88f'; c.textAlign = 'center'; fit(c, SHOWS[tier].name.toUpperCase(), 1400, 128, '400 #px Bowlby One,sans-serif'); c.fillText(SHOWS[tier].name.toUpperCase(), 768, 142); c.fillStyle = '#fffdf2'; c.font = '700 50px Figtree,sans-serif'; c.fillText('Cards · Slabs · Sealed · Deals if you look', 768, 214); }); const bn = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(9, W * .55), Math.min(9, W * .55) / 6), new THREE.MeshStandardMaterial({ map: ban, roughness: .8 })); bn.position.set(SX, Hh - 1.05, z0 + .02); g.add(bn);
    // the way out
    const ex = [SX - W / 2 + 3, z1]; g.add(box(1.7, 2.3, .1, mat('exitd', { color: '#3d5a3f', roughness: .6 }), ex[0], 1.15, ex[1] - .04)); const es = new THREE.Mesh(new THREE.PlaneGeometry(.9, .3), text(384, 128, (c) => { c.fillStyle = '#1f8a3c'; c.fillRect(0, 0, 384, 128); c.fillStyle = '#fff'; c.font = '800 84px Figtree,sans-serif'; c.textAlign = 'center'; c.fillText('EXIT', 192, 94); }, 1)); es.rotation.y = PI; es.position.set(ex[0], 2.55, ex[1] - .1); g.add(es); this.hit(Z, 1.8, 2.4, .3, ex[0], 1.2, ex[1] - .1, 'exit');
    melt(g); g.add(new THREE.HemisphereLight('#fff6e6', '#7a6a58', 1.15)); for (const s of [-1, 1]) { const l = new THREE.PointLight('#ffedd0', 26 + 26 * tier, W, 1.3); l.position.set(SX + s * W * .25, Hh - .7, 0); g.add(l); }
    // tables of the dealers
    Z.tables = []; for (const [t, [x, z]] of this.spots(tier).entries()) { yield; this.solidAt(Z, x - 1.15, x + 1.15, z - .42, z + .42); const o = this.table(Z, x, z, 2.2, ['#8a2f2a', '#2a4f8a', '#2f6b3a', '#6a3a80', '#9a6a1c'][t % 5]); o.t = t; Z.tables.push(o); } yield; const mx = x1 - 3.4, mz = z1 - 3.3; Z.stand = { ...this.table(Z, mx, mz, 3.2, '#2f6b3a', .75), x: mx, z: mz, w: 3.2 }; this.solidAt(Z, mx - 1.65, mx + 1.65, mz - .42, mz + .42); this.hit(Z, 3.3, 1, .7, mx, .55, mz, 'stand', { at: 'show' }); Z.tall = this.hit(Z, 3.3, 1.7, .5, mx, .9, mz, 'stand', { at: 'show' }); const mt = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.3), new THREE.MeshBasicMaterial({ color: '#dfe88f', transparent: true, opacity: .28, depthWrite: false })); mt.rotation.x = -PI / 2; mt.position.set(mx, .012, mz - 1.15); g.add(mt); Z.mat = mt; yield; bake(Z.still); Z.tier = tier; return Z;
  }
  // A table with a cloth and a sign on two poles. Only the front of the sign is a thing of its own, it moves when there is a deal. The rest goes into still, which is melted together when all tables are there
  table(Z, x, z, w, col, up = 0) {
    const g = new THREE.Group(), S = Z.still ||= Z.g.add(new THREE.Group()).children.at(-1), H = (w - .1) * 208 / 768, M = Z.parts ||= new Map(), put = (k, make, px, m) => { k += w; if (!M.has(k)) M.set(k, make()); const o = M.get(k).clone(); o.position.x = x + (px || 0); o.position.z += z; if (m) o.material = m; S.add(o); }; g.position.set(x, 0, z);
    put('cloth', () => box(w, .72, .78, null, 0, .38, 0, .02), 0, mat('cloth' + col, { color: col, roughness: 1 })); put('top', () => box(w + .05, .03, .84, mat('ttop', { color: '#f1ecdc', roughness: .7 }), 0, .755, 0, .01)); put('riser', () => box(w - .1, .11, .26, mat('triser', { color: '#d8ceb2', roughness: .8 }), 0, .82, -.2, .01)); for (const s of [-1, 1]) put('pole', () => cyl(.016, .016, 1.55 + up, mat('metal', {}), 0, 1.5 + up / 2, -.36, 8), s * (w / 2 - .06)); put('board', () => box(w - .06, H + .04, .03, mat('dark', {}), 0, 2.05 + up, -.36));
    const c = document.createElement('canvas'); c.width = 768; c.height = 208; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), b = new THREE.Mesh(new THREE.PlaneGeometry(w - .1, H), m); b.position.set(0, 2.05 + up, -.33); g.add(b); Z.g.add(g); return { g, c, tex: t, b, sig: '' };
  }
  // l1 the name, l2 what is advertised. hot: a deal that will not last
  sign(o, l1, l2, hot) { const s = l1 + '|' + l2 + '|' + !!hot; if (o.sig === s || this.late()) return; o.sig = s; const x = o.c.getContext('2d'); x.fillStyle = hot ? '#ffd34a' : '#fffdf2'; x.fillRect(0, 0, 768, 208); x.fillStyle = hot ? '#c8382a' : '#2f6b3a'; x.fillRect(0, 0, 768, 74); x.textAlign = 'center'; x.fillStyle = hot ? '#fffdf2' : '#dfe88f'; fit(x, l1, 720, 48, '400 #px Bowlby One,sans-serif'); x.fillText(l1, 384, 55); x.fillStyle = '#16321c'; fit(x, l2, 730, 58, '800 #px Figtree,sans-serif'); x.fillText(l2, 384, 160); o.tex.needsUpdate = true; }

  // ---- things for sale: photos on small stands with a price in front
  // Enough for this picture? The rest comes in the next one. At least one thing each time
  late() { if (this.made && performance.now() > this.until) return this.more = true; this.made = true; return false; }
  show1(key, x, at, price, Z, on, k = 1, many = 1) {
    let o = this.items.get(key); const sig = price + (x.fl ? 'f' : ''); if (o) { if (o.sig !== sig) { o.sig = sig; this.tag(o, price, x); } o.seen = this.run; return o; } if (this.late()) return; const g = new THREE.Group(); g.position.set(at[0], at[1], at[2]); g.rotation.y = at[3]; Z.g.add(g); o = { g, sig, seen: this.run, Z, flat: Z.flat?.(at) }; this.items.set(key, o); this.tag(o, price, x); if (on) o.hit = this.hit(Z, .33 * k, .36, .2, 0, .15, 0, on.kind, on, g); o.wait = this.model(o, x, k, many); return o;
  }
  // The same price is painted once. A price card that is taken away is kept for the next visit, up to KEEP of them
  tag(o, price, x) {
    this.untag(o); const s = typeof price === 'string' ? price : this.app.usd(price).replace(/\.00$/, ''), hot = x.fl, k = (hot ? '!' : '') + s, T = this.tags; if (o.Z && o.Z === this.zones.shop) { o.txt = s; this.tagD = true; return; } /* in the store they are one drawing, see prices() */ let e = T.get(k); if (!e) { const m = text(160, 72, (c) => { c.fillStyle = hot ? '#ffd34a' : '#fffdf2'; c.beginPath(); c.roundRect(2, 2, 156, 68, 12); c.fill(); c.fillStyle = hot ? '#a81f12' : '#16321c'; c.textAlign = 'center'; fit(c, s, 146, 50, '800 #px Figtree,sans-serif'); c.fillText(s, 80, 54); }, 2); m.userData.keep = true; e = { m, n: 0 }; } T.delete(k); T.set(k, e); e.n++;
    for (const [q, y] of T) { if (T.size <= KEEP) break; if (y.n < 1) { y.m.map.dispose(); y.m.dispose(); T.delete(q); } } const p = o.p = new THREE.Mesh(TAG, e.m); p.userData.keep = true; o.e = e; p.position.set(0, .05, .13); p.rotation.x = -.35; o.g.add(p);
  }
  untag(o) { if (!o.p) return; o.e.n--; o.p.removeFromParent(); o.p = o.e = null; }
  model(o, x, k, many = 1) {
    const { app, w } = this, ok = () => this.items.get(o.key) === o || !o.dead; if (x.ty === 's') { const p = w.prod.get(x.key); if (p) return sealed(p, boxPic, app.data.faces[p.id]).then((b) => { if (!ok()) return; const z = o.Z === this.zones.shop ? Math.max(1, Math.min(1.35, k)) * 1.25 : 1, s = Math.min(.0135 * z, .27 * k / b.W, .3 * Math.min(1.3, z) / b.H, .2 / b.D); const q = pile(x.key, b, many, .4); q.scale.setScalar(s); q.position.z = many > 1 ? .012 : -.03; o.g.add(q); o.m = q; }).catch(() => 0); return; }
    const q = x.ty === 'g' && x.x ? x.x : x, s = w.byKey.get(q.k); if (!s) return; return app.file(s.id).then(() => { if (!ok()) return; const c = w.card(q.k, q.id); if (!c) return; const fo = foil(c.c.k, c.r, Core.RARE), m = x.ty === 'g' ? slabMesh(cardPic(s, c.c), cardPic2(s, c.c), c.c.n, q.g, fo) : cardMesh(cardPic(s, c.c), cardPic2(s, c.c), c.c.n, fo, !fo), hh = x.ty === 'g' ? 13.4 : 8.8, sc = (x.ty === 'g' ? .0195 : .0245) * (o.Z === this.zones.shop ? 1.2 : Math.min(1, k + .1)); m.scale.setScalar(sc); m.position.set(0, hh * sc / 2 + .015, -.01); m.rotation.x = -.2; if (o.flat) m.traverse((q) => { if (q.userData.front) q.children[1].visible = false; }); o.g.add(m); o.m = m; this.mix = true; });
  }
  // These products have their photo now: made again
  again(keys) { for (const [k, o] of this.items) if (o.g.children.some((c) => keys.has(c.userData.prod))) { this.clear(o); this.items.delete(k); this.mix = true; } }
  clear(o) { o.dead = 1; if (o.txt) this.tagD = true; if (o.hit) this.unhit(o.Z, o.hit); this.untag(o); release(o.g); o.g.removeFromParent(); }
  // What lies on a table, only when you are close enough to see it
  goods() {
    const { app, w } = this, Z = this.zones[this.at], P = app.pos; this.run = (this.run || 0) + 1; this.until = performance.now() + 5; this.made = this.more = false; if (!Z) return; if (this.at === 'show') {
      const S = w.w.sh; if (!S || S.over) return; Z.tables.forEach((o, t) => { const T = S.tables[t]; if (!T) return; const d = Math.hypot(o.g.position.x - P.x, o.g.position.z - P.z), hot = T.it.find((x) => x.fl); this.sign(o, DEALERS[T.n], this.ad(T, t, hot), hot); o.hot = !!hot; if (d > 11) return; T.it.forEach((x) => { const n = this.place1(o, x, T.it); this.show1('t' + t + x.i, x, [o.g.position.x + (n % 4 - 1.5) * .52, n > 3 ? .88 : .77, o.g.position.z + (n > 3 ? -.2 : .2), 0], x.p, Z, { kind: 'deal', t, i: x.i }, 1.4); }); });
      const st = S.st, T = app.t.sh; this.sign(Z.stand, st ? 'MISTER PICKLE' : T.free, st ? [T.signs[0], T.signs[1], T.signs[2]][st.pr] : w.lv('stand') ? f(T.rentS, { x: app.usd(SHOWS[S.tier].stand) }) : T.rentU, 0); if (st) st.it.slice(0, 16).forEach((x) => { const n = this.place1(Z.stand, x, st.it, 16); this.show1('m' + x.i, x, [Z.stand.x + (n % 8 - 3.5) * .39, n > 7 ? .88 : .77, Z.stand.z + (n > 7 ? -.2 : .2), 0], w.stval(x) * FAIR[st.pr], Z, null, 1); });
    } else this.storeGoods(Z);
    for (const [k, o] of this.items) { o.key = k; if (o.seen !== this.run) { this.clear(o); this.items.delete(k); this.mix = true; } } if (this.mix) this.together(Z); if (this.tagD && !this.more) this.prices(Z);
  }
  // The edges and backs of all cards for sale are one drawing, made again when something came or went
  together(Z) { this.mix = false; const o = Z.for ||= { g: Z.g }; o.items = [...this.items.values()].map((x) => x.g); alike(o); }
  // Everything keeps its own place on the table while it lies there
  place1(o, x, l, max = 8) { const M = o.pl ||= new Map(); for (const k of [...M.keys()]) if (!l.some((y) => y.i === k)) M.delete(k); if (!M.has(x.i)) { const used = new Set(M.values()); let n = 0; while (used.has(n) && n < max - 1) n++; M.set(x.i, n); } return M.get(x.i); }
  // What a dealer writes on the sign. Not every good deal is on a sign, and not every sign is a good deal
  ad(T, t, hot) {
    const L = this.app.t.sh, nm = (x) => this.nameOf(x); if (hot) return f(L.hot, { n: nm(hot), x: this.app.usd(hot.p) }); if (!T.it.length) return L.soldout; const best = T.it.reduce((a, x) => x.p / x.v < a.p / a.v ? x : a); if ((T.n * 7 + t) % 5 < 3 && best.p / best.v < .86) return f(L.adv, { n: nm(best), x: this.app.usd(best.p) }); if ((T.n + t) % 4 === 0) { const y = T.it.reduce((a, x) => x.v > a.v ? x : a); return f(L.adv2, { n: nm(y), x: this.app.usd(y.p) }); } return T.kind === 's' ? L.lineS : T.kind === 'b' ? L.lineB : L.lines[(T.n + t) % L.lines.length]; }
  nameOf(x) { const { app, w } = this; if (x.ty === 's') { const p = w.prod.get(x.key); return p ? (p.kind === 'pack' ? title(p.set) : p.name) : ''; } const q = x.x || x; return (x.ty === 'g' ? `${q.g} · ` : '') + app.ui.name(q.k, q.id); }

  // ---- people
  lanes(tier) { const D = this.depth(tier); return Array.from({ length: ROWS[tier] }, (_, r) => -D / 2 + 2.6 + r * ROWZ + 1.5); }
  gap(x, tier) { const c = COLS[tier]; let b = null; for (let i = 0; i <= c; i++) { const q = SX + (i - c / 2) * STEP; if (b == null || Math.abs(q - x) < Math.abs(b - x)) b = q; } return b; }
  // Along the lanes and through the gaps between tables, never through a table
  path(g, x, z) { const tier = this.zones.show.tier, w = [], P = g.position, last = g.userData.way.at(-1) || [P.x, P.z]; if (Math.abs(last[1] - z) > .5) { const q = this.gap((last[0] + x) / 2, tier); w.push([q, last[1]], [q, z]); } w.push([x, z]); g.userData.way = w; }
  *people() {
    const S = this.w.w.sh, Z = this.zones.show, tier = Z.tier, L = this.lanes(tier); for (const [t, T] of (S.tables || []).entries()) { const o = Z.tables[t].g.position, g = folk(T.ink, T.hat); g.position.set(o.x + .3, 0, o.z - .85); g.userData.face = 0; g.userData.dealer = 1; Z.g.add(g); this.folk.push(g); yield; if (this.at !== 'show') return; }
    for (let i = 0; i < [9, 16, 24][tier] - (this.app.opt.gfx < 1 ? 5 : 0); i++) { const g = folk(Math.floor(Math.random() * 8), Math.floor(Math.random() * 6)); g.position.set(SX + rnd(-1, 1) * COLS[tier] * STEP / 2, 0, one(L) + rnd(-.2, .3)); Z.g.add(g); this.folk.push(g); yield; if (this.at !== 'show') return; }
  }
  walk(dt) {
    const Z = this.zones.show, S = this.w.w.sh, P = this.app.pos; for (const g of this.folk) {
      const u = g.userData, there = walkF(g, dt); if (u.dealer) continue; const dx = g.position.x - P.x, dz = g.position.z - P.z; if (Math.hypot(dx, dz) < 1.15) { /* they make room for you, sideways, so nobody ends up in a table */ g.position.x = clamp(g.position.x + (dx < 0 ? -1 : 1) * dt * 2.2, Z.lim[0], Z.lim[1]); if (there) { u.wait = 0; u.face = null; } } if (!there) continue; if (u.face == null && u.next) { u.face = PI; } if ((u.wait -= dt) > 0) continue; u.wait = rnd(3, 11); u.face = null; const l = S?.tables ? S.tables.map((_, i) => i) : [0], hot = l.filter((i) => Z.tables[i]?.hot), t = Z.tables[hot.length && Math.random() < .5 ? one(hot) : one(l)]; if (!t) continue; const x = t.g.position.x + rnd(-.9, .9), z = t.g.position.z + 1.05 + rnd(0, .7); if (Math.hypot(x - P.x, z - P.z) < 1.5) { u.wait = .4; continue; } this.path(g, x, z); u.next = 1;
    }
  }
  // Customers at your stand or counter, with what they say over their head
  bubble(o, l1, l2, col) { const s = l1 + l2 + col; if (o.bs === s) return; o.bs = s; if (o.b) { o.b.material.map.dispose(); o.b.material.dispose(); o.b.removeFromParent(); } const t = text(512, 190, (c) => { c.fillStyle = col; c.beginPath(); c.roundRect(6, 6, 500, 146, 34); c.fill(); c.beginPath(); c.moveTo(226, 150); c.lineTo(286, 150); c.lineTo(256, 186); c.fill(); c.fillStyle = '#16321c'; c.textAlign = 'center'; fit(c, l1, 470, 58, '400 #px Bowlby One,sans-serif'); c.fillText(l1, 256, 70); fit(c, l2, 470, 36, '700 #px Figtree,sans-serif'); c.fillText(l2, 256, 122); }); o.b = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, toneMapped: false })); o.b.scale.set(.98, .364, 1); o.b.position.y = 1.7 + (o.c?.sp % 2 ? .3 : 0); o.g.add(o.b); }
  drop(o) { if (o.b) { o.b.material.map.dispose(); o.b.material.dispose(); } if (o.hit) this.unhit(o.Z, o.hit); o.g.removeFromParent(); }
  clients(dt) {
    const { app, w, at } = this, Z = this.zones[at], S = w.stof(at), T = app.t.sh, l = S?.cu || [], X = Z.stand, front = (n) => [X.x + (n - 1.5) * (X.w / 4), X.z + 1.05], out = at === 'show' ? [X.x - 3.2, X.z + 2.3] : [PX + 2.4, PZ + 3.9];
    for (const c of l) { let o = this.cust.get(c.c); if (!o) { const g = folk(c.ink, c.hat); g.position.set(out[0], 0, out[1]); g.userData.v = 2; g.userData.way = at === 'shop' ? this.browse(c, S, front(c.sp)) : [front(c.sp)]; g.userData.face = PI; Z.g.add(g); o = { g, Z }; this.cust.set(c.c, o); o.hit = this.hit(Z, .7, 1.9, .6, 0, .95, 0, 'cust', { at, c: c.c }, g); } o.c = c; const x = c.kd === 's' ? c.it : S.it.find((q) => q.i === c.i), n = x ? this.nameOf(x) : ''; if (c.at > w.w.min) continue; if (c.kd === 'o') this.bubble(o, `${app.usd(c.p)}?`, n, '#ffe9a0'); else if (c.kd === 's') this.bubble(o, f(T.sells, { x: app.usd(c.p) }), n, '#bfe3ff'); else if (c.kd === 'b') this.bubble(o, T.takes, n, '#c9f2b0'); }
    for (const [id, o] of this.cust) { if (!l.some((c) => c.c === id) && !o.go) { o.go = 1; if (o.hit) { this.unhit(Z, o.hit); o.hit = null; } if (o.b) { o.b.visible = false; } o.g.userData.way = [out]; o.g.userData.face = null; } if (walkF(o.g, dt) && o.go) { this.drop(o); this.cust.delete(id); } }
    // whoever works here
    const cr = w.sellers(at); for (const [id, g] of this.crew) if (!cr.some((c) => c.id === id)) { this.bye(g); this.crew.delete(id); } cr.slice(0, 3).forEach((c, i) => { let g = this.crew.get(c.id); if (!g) { g = pickle(c.ink, c.hat, NAMES[c.n]); g.position.set(X.x + .7 - i * 1.1, 0, X.z - 1); app.scene.add(g); this.crew.set(c.id, g); } g.userData.to.set(X.x + .7 - i * 1.1, 0, X.z - .95); g.userData.yaw = 0; says(g, app.ui.crewState(c), app.ui.crewDay(c)); moveP(g, dt); });
  }
  behind(p = this.app.pos) { const Z = this.zones[this.at], X = Z?.stand; return !!X && Math.abs(p.x - X.x) < X.w / 2 + .35 && p.z < X.z - .3 && p.z > X.z - 2.1; }

  // ---- what you can do here
  can(o) {
    const { app, w } = this, S = app.t.see, T = app.t.sh, ui = app.ui; switch (o.kind) {
      case 'exit': return { h: T.exit, k: [['E', T.leave]], e: () => this.menu() };
      case 'deal': {
        const D = w.w.sh?.tables?.[o.t], x = D?.it.find((q) => q.i === o.i); if (!x) return null; const r = x.p / x.v, k = w.byKey.get(x.k), miss = x.ty === 'c' && k && !w.has(k, x.id), left = x.fl ? Math.max(0, Math.ceil((x.fl - w.w.min) / 1.5)) : 0; return { h: (x.ty === 'g' ? T.graded + ' ' : '') + this.nameOf(x), p: `${app.usd(x.p)} · ${f(T.worth, { x: app.usd(x.v) })} · ${r < .5 ? T.r0 : r < GOOD ? T.r1 : r < .88 ? T.r2 : r < 1.07 ? T.r3 : T.r4}${miss ? ' · ' + T.miss : ''}${left ? ' · ' + f(T.left, { n: left }) : ''}`, k: [['E', f(T.buy, { x: app.usd(x.p) })], ...(x.h ? [] : [['F', T.haggle]])], e: async () => { const q = await app.act('dbuy', { t: o.t, i: o.i }); if (q.no) return app.no(q); sfx.coin(); ui.toast(f(T.got, { n: this.nameOf(q.x), x: app.usd(q.x.p) }), q.x.p < q.x.v * GOOD ? 'gold' : 'good', q.x.ty === 's' ? boxPic(w.prod.get(q.x.key), '200w') : ui.cardImg(q.x.k, q.x.id)); }, f: x.h ? null : async () => { const q = await app.act('haggle', { t: o.t, i: o.i }); if (q.no) return app.no(q); if (q.ok) { sfx.up(); ui.toast(f(T.hagY, { x: app.usd(q.p) }), 'good'); } else { sfx.no(); ui.toast(f(T.hagN, { x: app.usd(q.p) }), 'bad'); } } }; }
      case 'stand': { const at = o.at, Q = w.stof(at); if (at === 'show' && !Q) { const fee = SHOWS[w.w.sh?.tier || 0].stand; return w.lv('stand') ? { h: T.free, p: T.freeT, k: [['E', f(T.rent, { x: app.usd(fee) })]], e: async () => { const r = await app.act('stand'); if (r.no) return app.no(r); sfx.up(); app.set('pick'); ui.goods('show'); } } : { h: T.free, p: T.rentU, k: [] }; } return { h: at === 'show' ? T.mine : T.counter, p: `${f(T.has, { n: Q.it.length, m: w.stcap(at) })} · ${this.mine && !this.barred ? T.youSell : w.sellers(at).length ? T.crewSell : T.noSell}`, k: [['E', T.manage]], e: () => { app.set('pick'); ui.goods(at); } }; }
      case 'cust': { const Q = w.stof(o.at), c = Q?.cu.find((q) => q.c === o.c); if (!c) return null; const x = c.kd === 's' ? c.it : Q.it.find((q) => q.i === c.i); if (!x || c.kd === 'l') return { h: T.looks }; const v = c.kd === 's' ? x.v : w.stval(x); if (c.kd === 'b') return { h: this.nameOf(x), p: f(T.pays, { x: app.usd(c.p) }) }; const say = async (how) => { const r = await app.act('answer', { at: o.at, c: o.c, how }); if (r.no) return app.no(r); if (r.off) { sfx.no(); return ui.toast(T.walks, 'bad'); } if (how === 'n') return sfx.flick(); sfx.coin(); if (how === 'c') ui.toast(f(T.agreed, { x: app.usd(r.p) }), 'good'); }; return { h: `${c.kd === 'o' ? T.offer : T.sellsY} ${this.nameOf(x)}`, p: `${app.usd(c.p)} · ${f(T.worth, { x: app.usd(v) })} (${Math.round(c.p / v * 100)}%)`, k: [['E', c.kd === 'o' ? T.yes : f(T.buy, { x: app.usd(c.p) })], ['F', c.kd === 'o' ? T.more : T.less], ['X', T.nope]], e: () => say('y'), f: () => say('c'), x: () => say('n') }; }
      case 'unit': case 'back': return this.canStore(o);
      default: return null; }
  }
  menu() { this.app.set('pick'); this.app.ui.travel(); }
  // Tell the room that you stand behind the counter, or no longer. barred: the host does not let friends sell; you hear that once
  post() { const { app } = this; this.postT = 0; if (!this.mine) this.barred = false; app.act('man', this.mine ? { at: this.at } : {}).then((r) => { const no = this.mine && r?.no === 'host'; if (no && !this.barred) app.no(r); if (no || !r?.no) this.barred = no; }); }

  update(dt) {
    if (!this.at || this.busy) return; this.t += dt; const { app, w } = this, Z = this.zones[this.at]; if (this.at === 'show' && !w.showOn()) { app.ui.toast(app.t.sh.closed, 'gold'); return void this.go(''); } if (this.at === 'shop' && !w.w.shop) return void this.go(''); if ((this.gt = (this.gt || 0) + dt) > .25 || this.more) { this.gt = 0; this.goods(); } if (this.at === 'show') this.walk(dt); this.clients(dt); for (const o of Z.tables || []) if (o.b) { const s = o.hot ? 1 + Math.sin(this.t * 7) * .035 : 1; o.b.scale.setScalar(s); } const me = this.behind(), Q = !!w.stof(this.at); if ((me && Q) !== !!this.mine) { this.mine = me && Q; this.post(); } else if (this.mine && app.net.role === 'guest' && (this.postT += dt) > 3) this.post(); /* the host may have switched off that friends spend, and on again */ { /* easy to aim at from the front; from behind you look over it, at your customers */ const i = Z.hits.indexOf(Z.tall); if (me && i >= 0) Z.hits.splice(i, 1); if (!me && i < 0) Z.hits.push(Z.tall); } Z.mat.visible = Q; Z.mat.material.opacity = me ? .4 : .2 + Math.sin(this.t * 3) * .06;
  }
}
