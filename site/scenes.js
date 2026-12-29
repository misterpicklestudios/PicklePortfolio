// The living backdrops. One per band, drawn behind its content, and all of them answer to the pointer.
// A scene gets the size once in init, then draw(x, s) with s = { w, h, t, dt, px, py, near } every frame, and tap(x, y) for a tap on empty space.
globalThis.SCENES = (function () {
  'use strict';
  const TAU = Math.PI * 2, R = Math.random, pick = (a) => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hour = () => { const q = new URLSearchParams(location.search).get('hour'); if (q) return +q; const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  function star(x, a, b, r, k = .45, n = 5, turn = 0) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i / n * Math.PI - Math.PI / 2 + turn, m = i % 2 ? r * k : r; x.lineTo(a + Math.cos(q) * m, b + Math.sin(q) * m); } x.closePath(); }
  // Loose things that drift, dodge the pointer and find their way back
  function drift(list, s, push = 130) { for (const p of list) { if (s.dx !== undefined) { const ax = p.x - s.dx, ay = p.y - s.dy, q = Math.hypot(ax, ay) || 1; if (q < 85) { p.vx += ax / q * 700 * s.dt; p.vy += ay / q * 700 * s.dt; p.spin += s.dt * 6; } } const ex = p.x - s.px, ey = p.y - s.py, d = Math.hypot(ex, ey) || 1; if (s.near && d < push) { const f = (1 - d / push) * 900 * s.dt; p.vx += ex / d * f; p.vy += ey / d * f; p.spin += (ex > 0 ? 1 : -1) * f * .01; } p.vx += (p.hx - p.x) * .5 * s.dt; p.vy += (p.hy - p.y) * .5 * s.dt; const e = Math.exp(-s.dt * 1.3); p.vx *= e; p.vy *= e; p.spin *= Math.exp(-s.dt * .8); p.x += p.vx * s.dt; p.y += p.vy * s.dt; p.a += p.spin * s.dt; } }
  const loose = (n, w, h, f) => Array.from({ length: n }, (_, i) => { const hx = R() * w, hy = i % 2 && h > 1100 ? 80 + R() * 210 : 40 + R() * (h - 80); return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, a: R() * TAU, spin: (R() - .5) * .3, i, ...f(i) }; });

  // Real card photos, asked for when a scene starts
  const photos = (list) => list.map((n) => { const im = new Image(); im.onload = () => { im.ok = true; }; im.src = `https://assets.tcgdex.net/en/${n}/low.webp`; return im; });
  return {
    hour,
    // The kitchen window: sun or moon where it really is, clouds by day, stars and string lights at night
    hero() {
      const T = hour(), night = T < 6.5 || T >= 20.5, sun = (T - 6.5) / 14, moon = ((T + 24 - 20.5) % 24) / 10; let clouds = [], stars = [], herbs = [];
      const cloud = (x, a, b, k, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, 150 * k, 38 * k, 19 * k); x.fill(); x.beginPath(); x.arc(a + 52 * k, b + 6 * k, 30 * k, 0, TAU); x.arc(a + 95 * k, b + 2 * k, 38 * k, 0, TAU); x.fill(); };
      return {
        night, init(w, h) { clouds = Array.from({ length: 5 }, (_, i) => ({ x: R() * w, y: 30 + i * 46 + R() * 30, k: .55 + R() * .7, v: 6 + R() * 9 })); stars = Array.from({ length: Math.round(w / 14) }, () => [R() * w, R() * h * .75, 1.2 + R() * 2.4, R() * TAU]); herbs = loose(Math.round(clamp(w / 95, 5, 14)), w, h * .86, () => ({ k: .6 + R() * .6 })); },
        draw(x, s) {
          const k = night ? moon : sun, wide = s.w > 928, a = s.w * (wide ? .44 + .5 * k : .84), b = wide ? s.h * .4 - Math.sin(k * Math.PI) * s.h * .24 : 118 - Math.sin(k * Math.PI) * 40, r = clamp(s.w * .05, 30, 62);
          if (night) for (const q of stars) { const d = Math.hypot(q[0] - s.px, q[1] - s.py), n = s.near && d < 150; x.globalAlpha = .35 + .5 * Math.abs(Math.sin(s.t * .9 + q[3])); x.fillStyle = '#fff3c4'; star(x, q[0], q[1], q[2] * (n ? 3.2 : 1.6), .4, 4, s.t * (n ? 2 : 0)); x.fill(); } x.globalAlpha = 1;
          if (!night) { x.save(); x.translate(a, b); x.rotate(s.t * .12); x.fillStyle = 'rgb(247 185 46 / .45)'; for (let i = 0; i < 12; i++) { x.rotate(TAU / 12); x.beginPath(); x.moveTo(r * 1.25, -r * .17); x.lineTo(r * (1.62 + .1 * Math.sin(s.t * 2 + i)), 0); x.lineTo(r * 1.25, r * .17); x.fill(); } x.restore(); }
          x.fillStyle = night ? '#fff3c4' : '#f7b92e'; x.strokeStyle = night ? '#0c1f14' : '#16321c'; x.lineWidth = 5; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.stroke(); if (night) { x.fillStyle = '#e6d692'; for (const [c, d, e] of [[-.35, -.2, .2], [.3, .25, .26], [.15, -.45, .12]]) { x.beginPath(); x.arc(a + c * r, b + d * r, e * r, 0, TAU); x.fill(); } }
          for (const c of clouds) { c.x += c.v * s.dt; if (c.x > s.w + 40) c.x = -190 * c.k; cloud(x, c.x, c.y, c.k, night ? 'rgb(255 253 242 / .08)' : 'rgb(255 253 242 / .75)'); }
          drift(herbs, s, 150); for (const p of herbs) { x.save(); x.translate(p.x, p.y + Math.sin(s.t + p.i) * 7); x.rotate(p.a + Math.sin(s.t * .6 + p.i) * .3); x.scale(p.k, p.k); x.strokeStyle = night ? '#3f6b3a' : '#a9b95c'; x.fillStyle = night ? '#2a4d33' : '#c3cf6d'; x.lineWidth = 5; x.lineCap = 'round'; if (p.i % 3 === 0) { x.beginPath(); x.moveTo(0, 30); x.lineTo(0, -26); for (const y of [14, 0, -14]) { x.moveTo(0, y); x.lineTo(-13, y - 12); x.moveTo(0, y); x.lineTo(13, y - 12); } x.stroke(); } else if (p.i % 3 === 1) { x.beginPath(); x.ellipse(0, 0, 26, 12, 0, 0, TAU); x.fill(); x.stroke(); } else { x.beginPath(); x.arc(0, 0, 6, 0, TAU); x.fill(); } x.restore(); }
          if (night) { const n = Math.ceil(s.w / 74); x.strokeStyle = '#0c1f14'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= s.w; i += 12) x.lineTo(i, 10 + Math.abs(Math.sin(i / 222 * Math.PI)) * 26); x.stroke(); for (let i = 0; i < n; i++) { const c = i * 74 + 30, y = 12 + Math.abs(Math.sin(c / 222 * Math.PI)) * 26, sw = Math.sin(s.t * 1.4 + i) * 3; x.fillStyle = ['#ffce4f', '#e8564a', '#8fd06a'][i % 3]; x.globalAlpha = .75 + .25 * Math.sin(s.t * 2.2 + i * 1.7); x.beginPath(); x.ellipse(c + sw, y + 13, 8, 11, 0, 0, TAU); x.fill(); x.globalAlpha = .14; x.beginPath(); x.arc(c + sw, y + 13, 26, 0, TAU); x.fill(); x.globalAlpha = 1; } }
        },
        tap(a, b) { herbs.forEach((p) => { const d = Math.hypot(p.x - a, p.y - b) || 1; const f = 260000 / (d + 90) / 3; p.vx += (p.x - a) / d * f; p.vy += (p.y - b) / d * f; p.spin += (R() - .5) * 12; }); },
      };
    },

    // Deep space with the game's own food and kitchens floating about. Tap: a comet.
    earth() {
      let stars = [], things = [], comets = []; const img = {}; const keys = ['compost', 'water', 'algae', 'seeds', 'critters', 'songs', 'm_compost', 'm_water', 'm_seeds'];
      return {
        init(w, h) { stars = Array.from({ length: Math.round(w * h / 9000) }, () => [R() * w, R() * h, R(), R() * TAU]); things = loose(Math.round(clamp(w / 110, 5, 13)), w, h, (i) => ({ k: keys[i % 9], z: 3 + (i % 3) })); if (globalThis.EarthWorld) for (const k of keys) { img[k] = new Image(); img[k].src = EarthWorld.url(k); } },
        draw(x, s) {
          for (const [a, b, c, d] of stars) { x.globalAlpha = .2 + .6 * c * Math.abs(Math.sin(s.t * .6 + d)); x.fillStyle = c > .8 ? '#ffd34d' : '#bfe6ea'; const z = c > .93 ? 4 : 2, y = (b - s.scroll * (.03 + c * .12) + s.h * 9) % s.h; x.fillRect(a, y, z, z); if (c > .97) { x.fillRect(a - 4, y, 12, 4); x.fillRect(a, y - 4, 4, 12); } } x.globalAlpha = 1;
          if (R() < s.dt * .16) comets.push({ x: R() * s.w, y: -20, vx: 260 + R() * 160, vy: 220 + R() * 120, l: 2.4 });
          comets = comets.filter((c) => { c.l -= s.dt; c.x += c.vx * s.dt; c.y += c.vy * s.dt; for (let i = 0; i < 9; i++) { x.globalAlpha = (1 - i / 9) * Math.min(1, c.l); x.fillStyle = i < 2 ? '#fff' : i < 5 ? '#8fd8ea' : '#3b92d1'; const z = 10 - i; x.fillRect(c.x - c.vx * i * .028, c.y - c.vy * i * .028, z, z); } x.globalAlpha = 1; return c.l > 0; });
          drift(things, s); x.imageSmoothingEnabled = false; for (const p of things) { const i = img[p.k]; if (!i || !i.complete || !i.naturalWidth) continue; x.save(); x.globalAlpha = .8; x.translate(Math.round(p.x), Math.round(p.y + Math.sin(s.t * .7 + p.i * 2) * 10)); x.rotate(p.a * .3); x.drawImage(i, -i.width * p.z / 2, -i.height * p.z / 2, i.width * p.z, i.height * p.z); x.restore(); }
        },
        tap(a, b) { for (let i = 0; i < 5; i++) { const q = R() * TAU; comets.push({ x: a, y: b, vx: Math.cos(q) * 340, vy: Math.sin(q) * 340, l: 1.1 }); } },
      };
    },

    // A clock that is right, with gears that turn faster when you come close
    clever() {
      let gears = [], turn = 0, speed = 1, tiles = [], kick = 0; const L = 'CLEVERHOUR1492?!7'.split('');
      const gear = (x, a, b, r, n, q, c) => { x.save(); x.translate(a, b); x.rotate(q); x.fillStyle = c; x.beginPath(); for (let i = 0; i < n; i++) { const p = TAU / n; x.arc(0, 0, r, i * p, i * p + p * .5); x.arc(0, 0, r * .84, i * p + p * .55, i * p + p * .95); } x.closePath(); x.moveTo(r * .34, 0); x.arc(0, 0, r * .34, 0, TAU, true); for (let i = 0; i < 5; i++) { const p = i * TAU / 5 + .3; x.moveTo(Math.cos(p) * r * .57 + r * .11, Math.sin(p) * r * .57); x.arc(Math.cos(p) * r * .57, Math.sin(p) * r * .57, r * .11, 0, TAU, true); } x.fill('evenodd'); x.restore(); };
      return {
        init(w, h) { const k = clamp(w / 1280, .55, 1.25); gears = [[w * .985, h * .3, 150 * k, 18, 1, .2], [w * .985 - 205 * k, h * .3 + 105 * k, 78 * k, 10, -1.9, 0], [w * .03, h * .9, 170 * k, 20, .8, 0], [w * .03 + 218 * k, h * .9 + 88 * k, 72 * k, 9, -1.85, .1], [w * .56, h * 1.0, 120 * k, 14, 1.1, 0], [w * .1, 128, 96 * k, 12, -1.2, 0], [w * .1 + 142 * k, 128 + 62 * k, 60 * k, 8, 1.8, .2]]; tiles = loose(Math.round(clamp(w / 120, 4, 11)), w, h * .6, (i) => ({ c: L[i % L.length], z: 34 + R() * 22 })); tiles.forEach((p) => { p.a = (R() - .5) * .8; }); },
        draw(x, s) {
          const close = s.near ? 3.2 : 1; speed += (close + kick - speed) * Math.min(1, s.dt * 2.5); kick *= Math.exp(-s.dt * 1.2); turn += s.dt * speed * .16;
          for (const [a, b, r, n, v, o] of gears) gear(x, a, b, r, n, turn * v + o, '#f3bd35');
          const r = clamp(s.w * .115, 62, 140), a = s.w < 900 ? s.w * .24 : s.w * .56, b = s.w < 900 ? 92 : r + 34, now = new Date(), sec = now.getSeconds() + now.getMilliseconds() / 1000, beat = Math.floor(sec) + Math.min(1, (sec % 1) * 7), m = now.getMinutes() + sec / 60, h = now.getHours() % 12 + m / 60;
          const k = s.w < 900 ? .92 : 1; x.fillStyle = '#ffe194'; x.strokeStyle = '#d99e1c'; x.lineWidth = 7; x.beginPath(); x.arc(a, b, r * k, 0, TAU); x.fill(); x.stroke(); for (let i = 0; i < 12; i++) { const q = i * TAU / 12; x.lineWidth = i % 3 ? 4 : 8; x.beginPath(); x.moveTo(a + Math.cos(q) * r * k * .8, b + Math.sin(q) * r * k * .8); x.lineTo(a + Math.cos(q) * r * k * .9, b + Math.sin(q) * r * k * .9); x.stroke(); }
          const hand = (v, l, wd, c) => { const q = v * TAU - Math.PI / 2; x.strokeStyle = c; x.lineWidth = wd; x.lineCap = 'round'; x.beginPath(); x.moveTo(a - Math.cos(q) * r * .12, b - Math.sin(q) * r * .12); x.lineTo(a + Math.cos(q) * r * k * l, b + Math.sin(q) * r * k * l); x.stroke(); }; hand(h / 12, .5, 10, '#8a5f0c'); hand(m / 60, .74, 7, '#8a5f0c'); hand(beat / 60, .82, 3, '#c23018'); x.fillStyle = '#c23018'; x.beginPath(); x.arc(a, b, 8, 0, TAU); x.fill();
          drift(tiles, s); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const p of tiles) { x.save(); x.translate(p.x, p.y + Math.sin(s.t * .8 + p.i) * 8); x.rotate(p.a * .4); x.fillStyle = 'rgb(255 246 214 / .8)'; x.strokeStyle = '#d99e1c'; x.lineWidth = 4; x.beginPath(); x.roundRect(-p.z / 2, -p.z / 2, p.z, p.z, 7); x.fill(); x.stroke(); x.fillStyle = '#b57c0d'; x.font = `400 ${p.z * .56}px "Bowlby One", sans-serif`; x.fillText(p.c, 0, 2); x.restore(); }
        },
        tap(a, b) { kick = 26; tiles.forEach((p) => { const d = Math.hypot(p.x - a, p.y - b) || 1; if (d < 420) { p.vx += (p.x - a) / d * 420; p.vy += (p.y - b) / d * 420; p.spin += (R() - .5) * 16; } }); },
      };
    },

    // Shiny cards tumbling through the air. Tap: a pack bursts open.
    chase() {
      let cards = [], sparks = []; const C = photos(['base/base1/4', 'swsh/swsh7/215', 'sv/sv03.5/199', 'base/base1/58', 'sv/sv08/238', 'swsh/swsh7/218', 'sv/sv03.5/205']);
      const face = (x, p, w) => { const h = w * 1.376, f = Math.max(.06, Math.abs(Math.cos(p.flip))); x.scale(f, 1); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, w * .05); x.fillStyle = '#33468c'; x.fill(); x.save(); x.clip(); const im = C[p.c]; if (im.ok) x.drawImage(im, -w / 2, -h / 2, w, h); const g = Math.sin(p.flip) * w * 1.6; x.fillStyle = 'rgb(255 255 255 / .28)'; x.beginPath(); x.moveTo(g - w * .3, -h / 2); x.lineTo(g, -h / 2); x.lineTo(g - w * .35, h / 2); x.lineTo(g - w * .65, h / 2); x.fill(); x.restore(); };
      return {
        init(w, h) { cards = loose(Math.round(clamp(w / 125, 4, 11)), w, h, (i) => ({ c: i % 7, z: 62 + R() * 52, flip: R() * TAU, v: .35 + R() * .5 })); cards.forEach((p) => { p.a = (R() - .5) * .9; }); },
        draw(x, s) { drift(cards, s, 160); for (const p of cards) { const d = s.near ? Math.hypot(p.x - s.px, p.y - s.py) : 999; p.flip += s.dt * p.v * (d < 200 ? 5 : 1); x.save(); x.globalAlpha = .82; x.translate(p.x, p.y + Math.sin(s.t * .6 + p.i) * 14); x.rotate(p.a * .5); face(x, p, p.z); x.restore(); if (d < 200 && R() < s.dt * 9) sparks.push({ x: p.x + (R() - .5) * p.z, y: p.y + (R() - .5) * p.z, vx: 0, vy: -24, l: .8, r: 9 }); }
          if (R() < s.dt * 1.4) sparks.push({ x: R() * s.w, y: R() * s.h, vx: 0, vy: 0, l: 1, r: 7 }); sparks = sparks.filter((p) => { p.l -= s.dt; p.x += p.vx * s.dt; p.y += p.vy * s.dt; p.vy += (p.g || 0) * s.dt; x.globalAlpha = clamp(p.l, 0, 1); x.fillStyle = p.c || '#fff6c9'; star(x, p.x, p.y, p.r * (.5 + .5 * Math.sin(p.l * 9) ** 2), .3, 4); x.fill(); return p.l > 0; }); x.globalAlpha = 1; },
        tap(a, b) { cards.forEach((p, i) => { if (i % 2) return; p.x = a; p.y = b; const q = R() * TAU; p.vx = Math.cos(q) * 560; p.vy = Math.sin(q) * 560; p.spin = (R() - .5) * 10; }); for (let i = 0; i < 26; i++) { const q = R() * TAU, v = 90 + R() * 300; sparks.push({ x: a, y: b, vx: Math.cos(q) * v, vy: Math.sin(q) * v, g: 260, l: .7 + R() * .6, r: 10 + R() * 8, c: pick(['#ffd34d', '#fff6c9', '#7fb2ea', '#ff9d5c']) }); } },
      };
    },

    // Pockets that fill with cards around your pointer. Tap: a wave of cards.
    binder() {
      let P = [], W = 0; const C = photos(['001', '004', '007', '025', '133', '143', '151', '006', '094', '131'].map((n) => 'sv/sv03.5/' + n));
      return {
        init(w, h) { W = clamp(w / 13, 58, 104); const H = W * 1.38, g = 12; P = []; for (let a = -W / 2; a < w; a += W + g) for (let b = -H / 3; b < h; b += H + g) P.push({ a, b, f: 0, to: R() < .16 ? 1 : 0, t: 2 + R() * 9, w: 0, c: pick(C) }); },
        draw(x, s) {
          const H = W * 1.38; for (const p of P) {
            if (s.near && Math.hypot(p.a + W / 2 - s.px, p.b + H / 2 - s.py) < 130) { p.to = 1; p.t = 3 + R() * 4; } if (p.w > 0 && (p.w -= s.dt) <= 0) { p.to = 1; p.t = 2 + R() * 3; }
            if ((p.t -= s.dt) < 0) { p.to = R() < .16 ? 1 : 0; p.t = 3 + R() * 9; if (p.to) p.c = pick(C); } p.f += (p.to - p.f) * Math.min(1, s.dt * 6);
            x.fillStyle = 'rgb(0 0 0 / .2)'; x.beginPath(); x.roundRect(p.a, p.b, W, H, 8); x.fill(); if (p.f < .02) continue;
            x.save(); x.clip(); x.globalAlpha = .7; x.translate(0, (p.f - 1) * H); if (p.c.ok) x.drawImage(p.c, p.a + 3, p.b + 3, W - 6, H - 6); x.restore();
          }
        },
        tap(a, b) { P.forEach((p) => { const d = Math.hypot(p.a - a, p.b - b); if (d < 760) p.w = .02 + d / 900; }); },
      };
    },

    // An awning that moves in the wind, with price tags on strings under it. Tap: a gust.
    stand() {
      let tags = [], gust = 0; const TXT = ['€2', '€5', '€10', '€3', '€25', '€1', '€8'];
      return {
        init(w, h) { tags = Array.from({ length: Math.round(clamp(w / 120, 4, 13)) }, (_, i, a) => ({ a: (i + .5) * w / Math.round(clamp(w / 120, 4, 13)), l: 70 + R() * Math.min(300, h * .4), q: (R() - .5) * .4, v: 0, t: TXT[i % 7], z: .85 + R() * .5 })); },
        draw(x, s) {
          gust *= Math.exp(-s.dt * 1.4); const n = 62;
          for (const p of tags) {
            const by = 48 + p.l, near = s.near && Math.hypot(p.a + Math.sin(p.q) * p.l - s.px, by - s.py) < 110; p.v += (-p.q * 9 + Math.sin(s.t * 1.1 + p.a) * .5 + gust * (.7 + R() * .6) + (near ? Math.sign(p.a - s.px || 1) * 7 : 0)) * s.dt; p.v *= Math.exp(-s.dt * .9); p.q = clamp(p.q + p.v * s.dt, -1.3, 1.3);
            x.save(); x.translate(p.a, 30); x.rotate(-p.q); x.strokeStyle = 'rgb(255 255 255 / .4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, p.l); x.stroke(); x.translate(0, p.l); x.scale(p.z, p.z); x.fillStyle = '#ffc93c'; x.globalAlpha = .85; x.beginPath(); x.moveTo(0, -8); x.lineTo(30, 14); x.lineTo(30, 62); x.lineTo(-30, 62); x.lineTo(-30, 14); x.closePath(); x.fill(); x.globalAlpha = 1; x.fillStyle = '#8f1f2d'; x.beginPath(); x.arc(0, 9, 5, 0, TAU); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `400 ${p.t.length > 3 ? 15 : 20}px "Bowlby One", sans-serif`; x.fillText(p.t, 0, 40); x.restore();
          }
          for (let i = 0, a = 0; a < s.w; i++, a += n) { const d = 34 + Math.sin(s.t * 1.6 + i * .55) * 4 + Math.abs(gust) * 3 * Math.sin(s.t * 9 + i); x.fillStyle = i % 2 ? '#d62839' : '#fff'; x.globalAlpha = i % 2 ? .95 : .85; x.beginPath(); x.moveTo(a, 0); x.lineTo(a + n, 0); x.lineTo(a + n, d); x.arc(a + n / 2, d, n / 2, 0, Math.PI); x.closePath(); x.fill(); } x.globalAlpha = 1;
        },
        tap(a) { gust = a < innerWidth / 2 ? 9 : -9; },
      };
    },

    // Circuit board: pulses run along the copper, and towards your pointer
    display() {
      let lines = [], pulses = [], hue = 220, bars = []; const G = 46;
      return {
        init(w, h) { lines = []; for (let i = 0; i < Math.round(clamp(w / 40, 10, 34)); i++) { let a = Math.round(R() * w / G) * G, b = Math.round(R() * h / G) * G; const p = [[a, b]]; let d = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); for (let k = 0; k < 4 + R() * 5; k++) { const n = 1 + Math.floor(R() * 4); a += d[0] * n * G; b += d[1] * n * G; p.push([a, b]); a += (d[0] || pick([1, -1])) * G; b += (d[1] || pick([1, -1])) * G; p.push([a, b]); d = R() < .5 ? [Math.sign(a - p.at(-2)[0]), 0] : [0, Math.sign(b - p.at(-2)[1])]; } lines.push(p); } bars = Array.from({ length: Math.ceil(w / 22) }, () => 0); },
        draw(x, s) {
          hue = (hue + s.dt * 16) % 360; x.lineJoin = x.lineCap = 'round'; x.lineWidth = 3; x.strokeStyle = '#1f222c'; x.beginPath(); for (const p of lines) { x.moveTo(...p[0]); for (const q of p) x.lineTo(...q); } x.stroke(); x.fillStyle = '#272b37'; for (const p of lines) for (const q of [p[0], p.at(-1)]) { x.beginPath(); x.arc(q[0], q[1], 7, 0, TAU); x.fill(); }
          if (s.near) { x.lineWidth = 3; for (const p of lines) for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], d = Math.hypot((a[0] + b[0]) / 2 - s.px, (a[1] + b[1]) / 2 - s.py); if (d < 230) { x.strokeStyle = `hsl(${hue + d * .5} 90% 62% / ${1 - d / 230})`; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); } } }
          if (pulses.length < 26 && R() < s.dt * 9) pulses.push({ p: pick(lines), i: 0, t: 0, h: hue + R() * 90, v: 200 + R() * 240 }); pulses = pulses.filter((q) => { const a = q.p[q.i], b = q.p[q.i + 1]; if (!b) return false; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; q.t += q.v * s.dt / l; if (q.t >= 1) { q.i++; q.t = 0; return true; } const X = a[0] + (b[0] - a[0]) * q.t, Y = a[1] + (b[1] - a[1]) * q.t; x.fillStyle = `hsl(${q.h} 95% 66% / .22)`; x.beginPath(); x.arc(X, Y, 13, 0, TAU); x.fill(); x.fillStyle = `hsl(${q.h} 95% 74%)`; x.beginPath(); x.arc(X, Y, 4.5, 0, TAU); x.fill(); return true; });
          bars.forEach((v, i) => { const n = (Math.sin(s.t * 2.1 + i * .33) + Math.sin(s.t * 3.7 - i * .19) + 2) * 17 + (s.near && Math.abs(i * 22 - s.px) < 120 ? 52 * (1 - Math.abs(i * 22 - s.px) / 120) : 0); bars[i] += (n - v) * Math.min(1, s.dt * 9); x.fillStyle = `hsl(${hue + i * 4} 80% 60% / .55)`; x.fillRect(i * 22 + 3, s.h - bars[i], 16, bars[i]); });
        },
        tap(a, b) { [...lines].sort((p, q) => Math.hypot(p[0][0] - a, p[0][1] - b) - Math.hypot(q[0][0] - a, q[0][1] - b)).slice(0, 12).forEach((p) => pulses.push({ p, i: 0, t: 0, h: hue + R() * 160, v: 700 })); bars = bars.map((v, i) => v + 170 * Math.exp(-Math.abs(i * 22 - a) / 180)); },
      };
    },

    // The pantry at night: brine at the bottom, fireflies that come and see who you are
    foot() {
      let fly = [], waves = [], N = 0, drops = [];
      return {
        init(w, h) { fly = Array.from({ length: Math.round(clamp(w / 42, 9, 32)) }, (_, i) => ({ x: R() * w, y: R() * h * .8, vx: 0, vy: 0, q: R() * TAU, i })); N = Math.ceil(w / 12) + 1; waves = Array.from({ length: N }, () => [0, 0]); },
        draw(x, s) {
          const top = s.h - 74; x.fillStyle = '#1b3a22'; for (let i = 0; i * 150 < s.w + 150; i++) { const a = i * 150 - (i % 2) * 20, hh = 90 + i * 53 % 70; x.beginPath(); x.roundRect(a, top - hh + 30, 96, hh + 80, 18); x.fill(); x.fillRect(a + 8, top - hh + 10, 80, 26); }
          for (const f of fly) { f.q += s.dt; let tx = Math.sin(f.q * .5 + f.i * 2) * 60, ty = Math.cos(f.q * .7 + f.i) * 40; if (s.near) { const ex = s.px + Math.cos(f.q * 1.3 + f.i) * 90 - f.x, ey = s.py + Math.sin(f.q * 1.6 + f.i) * 70 - f.y, d = Math.hypot(ex, ey); if (d < 420) { tx = ex * 1.8; ty = ey * 1.8; } } f.vx += (tx - f.vx) * 1.4 * s.dt; f.vy += (ty - f.vy) * 1.4 * s.dt; f.x = clamp(f.x + f.vx * s.dt, 8, s.w - 8); f.y = clamp(f.y + f.vy * s.dt, 12, top - 12); const g = .35 + .65 * Math.max(0, Math.sin(f.q * 2 + f.i)); x.fillStyle = `rgb(223 240 120 / ${g * .16})`; x.beginPath(); x.arc(f.x, f.y, 17, 0, TAU); x.fill(); x.fillStyle = `rgb(240 250 160 / ${g})`; x.beginPath(); x.arc(f.x, f.y, 3.4, 0, TAU); x.fill(); }
          if (s.near && s.py > top - 30) { const i = clamp(Math.round(s.px / 12), 0, N - 1); waves[i][1] += (s.py > top ? 1 : -1) * 260 * s.dt; } if (s.dx !== undefined && s.dy > top - 40) { const i = clamp(Math.round(s.dx / 12), 0, N - 1); waves[i][1] += 90 * s.dt; }
          const st = Math.min(.02, s.dt); for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { const l = waves[Math.max(0, i - 1)][0], r = waves[Math.min(N - 1, i + 1)][0]; waves[i][1] += ((l + r - 2 * waves[i][0]) * 260 - waves[i][0] * 26 - waves[i][1] * 1.5) * st; } for (const w of waves) w[0] = clamp(w[0] + w[1] * st * 2, -34, 34);
          const y = (i) => top + waves[i][0] + Math.sin(i * .3 + s.t * 1.5) * 4; x.beginPath(); x.moveTo(0, s.h); for (let i = 0; i < N; i++) x.lineTo(i * 12, y(i)); x.lineTo(s.w, s.h); x.closePath(); x.fillStyle = 'rgb(159 190 72 / .5)'; x.fill(); x.strokeStyle = '#dfe88f'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < N; i++) x.lineTo(i * 12, y(i)); x.stroke();
          drops = drops.filter((d) => { d.vy += 900 * s.dt; d.x += d.vx * s.dt; d.y += d.vy * s.dt; x.fillStyle = '#dfe88f'; x.beginPath(); x.arc(d.x, d.y, d.r, 0, TAU); x.fill(); return d.y < s.h; });
        },
        tap(a, b) { const i = clamp(Math.round(a / 12), 0, N - 1); for (let k = -4; k <= 4; k++) if (waves[i + k]) waves[i + k][1] += 420 * Math.cos(k * .35); for (let k = 0; k < 16; k++) drops.push({ x: a, y: Math.max(b, 0), vx: (R() - .5) * 420, vy: -200 - R() * 380, r: 2 + R() * 6 }); fly.forEach((f) => { f.vx += (R() - .5) * 600; f.vy -= R() * 400; }); },
      };
    },

    // Real coins: they fall, bounce, pile up and roll away from you
    coin() {
      let coins = [], cap = 40, wait = 0; const art = document.createElement('canvas'); art.width = art.height = 96;
      { const x = art.getContext('2d'); x.translate(48, 48); x.fillStyle = '#7a4310'; x.beginPath(); x.arc(0, 3, 43, 0, TAU); x.fill(); x.fillStyle = '#e8a43c'; x.strokeStyle = '#2a1405'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 42, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = '#b06f1f'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 31, 0, TAU); x.stroke(); x.fillStyle = '#ffd88a'; star(x, 0, 0, 19); x.fill(); x.strokeStyle = '#ffeccb'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, 36, 3.5, 4.4); x.stroke(); }
      const add = (a, b, vx = (R() - .5) * 90, vy = 0) => { const r = 13 + R() * 15; coins.push({ x: a, y: b, vx, vy, r, a: R() * TAU }); if (coins.length > cap) coins.shift(); };
      return {
        init(w, h) { cap = Math.round(clamp(w / 15, 28, 84)); coins = []; for (let i = 0; i < cap * .7; i++) add(R() * w, h - 20 - R() * h * .3); },
        draw(x, s) {
          if ((wait -= s.dt) < 0) { wait = .8 + R() * 1.4; add(R() * s.w, -30); } const n = 2, dt = s.dt / n;
          for (let k = 0; k < n; k++) { for (const c of coins) { c.vy += 900 * dt; if (s.near) { const ex = c.x - s.px, ey = c.y - s.py, d = Math.hypot(ex, ey) || 1; if (d < 95) { c.vx += ex / d * 2600 * dt; c.vy += (ey / d - .7) * 2600 * dt; } } if (s.dx !== undefined) { const ex = c.x - s.dx, ey = c.y - s.dy, d = Math.hypot(ex, ey) || 1; if (d < 48) { c.vx += ex / d * 3000 * dt; c.vy -= 1500 * dt; } } c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.vx / c.r * dt; if (c.y > s.h - c.r) { c.y = s.h - c.r; c.vy *= -.35; c.vx *= .985; } if (c.x < c.r) { c.x = c.r; c.vx = Math.abs(c.vx) * .5; } if (c.x > s.w - c.r) { c.x = s.w - c.r; c.vx = -Math.abs(c.vx) * .5; } }
            for (let i = 0; i < coins.length; i++) for (let j = i + 1; j < coins.length; j++) { const a = coins[i], b = coins[j], ex = b.x - a.x, m = a.r + b.r; if (ex > m || ex < -m) continue; const ey = b.y - a.y, d = Math.hypot(ex, ey); if (d >= m || !d) continue; const nx = ex / d, ny = ey / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const q = v * .62; a.vx += nx * q; a.vy += ny * q; b.vx -= nx * q; b.vy -= ny * q; } } }
          for (const c of coins) { x.save(); x.translate(c.x, c.y); x.rotate(c.a); x.drawImage(art, -c.r * 1.12, -c.r * 1.12, c.r * 2.24, c.r * 2.24); x.restore(); }
        },
        tap(a, b) { for (let i = 0; i < 12; i++) add(a + (R() - .5) * 30, b, (R() - .5) * 620, -300 - R() * 420); },
      };
    },
  };
})();

// Puts a scene behind an element and keeps it running only while it can be seen
globalThis.stageScene = function (el, name) {
  'use strict';
  const still = matchMedia('(prefers-reduced-motion: reduce)'), c = document.createElement('canvas'), x = c.getContext('2d'), sc = SCENES[name](); c.className = 'scene'; c.setAttribute('aria-hidden', 'true'); el.prepend(c);
  let ch = 0, off = 0, w = 0, h = 0, px = -999, py = -999, near = false, last = 0, k = 1, slow = 0, quiet = 0;
  function size() { const W = el.clientWidth, H = el.clientHeight; const tall = still.matches ? H : Math.min(H, innerHeight + 360); if (!W || (W === w && Math.abs(H - h) < 3 && tall <= ch + 90)) return; w = W; h = H; ch = tall; off = 0; k = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(3.2e6 / (w * ch))); c.width = Math.round(w * k); c.height = Math.round(ch * k); c.style.height = ch + 'px'; sc.init(w, h); if (still.matches) paint(0); }
  new ResizeObserver(size).observe(el); size();
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; near = true; quiet = 2.5; }, { passive: true });
  el.addEventListener('pointerleave', () => { near = false; });
  el.addEventListener('click', (e) => { if (still.matches || e.target.closest('button, a, input, .label, .toy, figure, dialog')) return; const r = el.getBoundingClientRect(); sc.tap(e.clientX - r.left, e.clientY - r.top); });
  // Only the part near the screen is painted: the canvas slides along inside a tall band
  function slide() { if (ch >= h) { off = 0; } else { const top = -el.getBoundingClientRect().top; if (top < off + 20 || top + innerHeight > off + ch - 20) off = Math.round(Math.max(0, Math.min(h - ch, top - (ch - innerHeight) / 2))); } const v = `translateY(${off}px)`; if (c.style.transform !== v) c.style.transform = v; }
  function paint(dt) { slide(); x.setTransform(k, 0, 0, k, 0, -off * k); x.clearRect(0, off, w, ch); sc.draw(x, { w, h, t: last / 1000, dt, px, py, near, scroll: still.matches ? 0 : scrollY, ...guest() }); }
  // Dilly is solid too: he kicks coins and nudges whatever floats by
  function guest() { const d = globalThis.DILLY?.d; if (still.matches || !d || !DILLY.up) return {}; const r = el.getBoundingClientRect(), a = d.x + 30 - r.left, b = d.y + 48 - r.top; return b > -60 && b < h + 60 ? { dx: a, dy: b } : {}; }
  function frame(now) { if (still.matches || !w) return; const gap = now - last; if (gap < (slow > 20 ? 48 : 15)) return; const dt = Math.min(.05, gap / 1000); last = now; if ((quiet -= dt) < 0 && !matchMedia('(hover: hover)').matches) near = false; const a = performance.now(); paint(dt); slow = Math.max(0, slow + (performance.now() - a > 9 ? 1 : -1)); }
  return { frame, night: sc.night };
};
