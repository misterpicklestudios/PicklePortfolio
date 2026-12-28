// Out of the Jar: everything that moves behind and in front of the game. It only looks at the game, it never changes it.
globalThis.PickleFx = (function () {
  'use strict';
  const TAU = Math.PI * 2, R = Math.random, INK = '#16321c', still = matchMedia('(prefers-reduced-motion: reduce)'), pick = (a) => a[Math.floor(R() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const oval = (x, a, b, rx, ry, q = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, q, 0, TAU); };
  const inked = (x, fill, w = 4) => { x.fillStyle = fill; x.fill(); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); };
  const star = (x, a, b, r, k = .45, n = 5, q = 0) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const t = i / n * Math.PI - Math.PI / 2 + q, m = i % 2 ? r * k : r; x.lineTo(a + Math.cos(t) * m, b + Math.sin(t) * m); } x.closePath(); };

  // Each place: init(s), draw(x, s), tap(a, b, s). s = { w, h, t, dt, px, py, near, v } with v = what the game looks like now
  const BACK = {
    // Hills at the hour it really is. Sunflowers watch you, butterflies do not trust you
    garden() {
      const T = globalThis.SCENES ? SCENES.hour() : 13, night = T < 6.5 || T >= 20.5, dusk = !night && (T < 8 || T > 18.5); let fly = [], cl = [], drops = [], spin = [0, 0, 0];
      return {
        init(s) { fly = many(5, (i) => ({ x: R() * s.w, y: s.h * .3 + R() * s.h * .5, a: R() * TAU, c: ['#f2718a', '#fffdf2', '#f59f1b', '#8d6bd1', '#7fb2ea'][i], q: R() * 9 })); cl = many(4, (i) => ({ x: R() * s.w, y: 22 + i * 34, k: .6 + R() * .5, v: 5 + R() * 8 })); },
        draw(x, s) {
          const { w, h, t, v } = s, ground = h - 58; x.fillStyle = night ? '#28486b' : dusk ? '#ffcf9a' : '#bfe6ea'; x.fillRect(0, 0, w, h);
          if (night) for (let i = 0; i < 46; i++) { x.globalAlpha = .4 + .5 * Math.abs(Math.sin(t + i)); x.fillStyle = '#fff3c4'; x.fillRect(i * 197 % w, i * 83 % (h * .55), 3, 3); } x.globalAlpha = 1;
          const sx = w * .5 + Math.cos(t * .02) * 6, sy = 92; if (!night) { x.save(); x.translate(sx, sy); x.rotate(t * .1); x.fillStyle = dusk ? '#ffb25e' : '#ffe58a'; for (let i = 0; i < 12; i++) { x.rotate(TAU / 12); x.beginPath(); x.moveTo(50, -8); x.lineTo(68 + Math.sin(t * 2 + i) * 4, 0); x.lineTo(50, 8); x.fill(); } x.restore(); } oval(x, sx, sy, 40, 40); inked(x, night ? '#fff3c4' : dusk ? '#ff9d4d' : '#ffd84d', 5);
          if (v.lv('moon')) { x.fillStyle = 'rgb(255 243 196 / .16)'; for (let i = 0; i < v.lv('moon'); i++) { const a = w * (.2 + i * .2); x.beginPath(); x.moveTo(sx - 14, sy); x.lineTo(sx + 14, sy); x.lineTo(a + 70, ground); x.lineTo(a - 40, ground); x.fill(); } }
          for (const c of cl) { c.x += c.v * s.dt; if (c.x > w + 20) c.x = -150; x.fillStyle = night ? 'rgb(255 255 255 / .14)' : 'rgb(255 255 255 / .85)'; x.beginPath(); x.roundRect(c.x, c.y, 130 * c.k, 32 * c.k, 16 * c.k); x.fill(); oval(x, c.x + 48 * c.k, c.y + 4 * c.k, 28 * c.k, 26 * c.k); x.fill(); oval(x, c.x + 84 * c.k, c.y + 6 * c.k, 22 * c.k, 20 * c.k); x.fill(); }
          const hill = (o, a, c) => { x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w + 20; i += 20) x.lineTo(i, ground - o - Math.sin(i * a + o) * 24); x.lineTo(w, h); x.fillStyle = c; x.fill(); }; hill(104, .009, night ? '#2d5a4c' : '#a5d59a'); hill(54, .014, night ? '#2a5a35' : '#86c46a');
          const bx = w * .7, by = ground - 92; x.beginPath(); x.rect(bx, by, 62, 48); inked(x, '#d8412f'); x.beginPath(); x.moveTo(bx - 9, by); x.lineTo(bx + 31, by - 32); x.lineTo(bx + 71, by); x.closePath(); inked(x, '#fffdf2'); x.beginPath(); x.rect(bx + 22, by + 16, 19, 32); inked(x, night || dusk ? '#ffd84d' : '#7a2a1c');
          for (let i = 0; i < 3; i++) { const a = w * [.16, .39, .87][i], b = ground - 62 - i % 2 * 16, q = s.near ? Math.atan2(s.py - b, s.px - a) : -1.2 + Math.sin(t * .5 + i) * .3; spin[i] *= Math.exp(-s.dt); x.strokeStyle = '#2f7d3b'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, h - 50); x.quadraticCurveTo(a + Math.sin(t + i) * 5, ground - 30, a, b); x.stroke(); x.save(); x.translate(a, b); x.rotate(t * .1 + spin[i] * 4); for (let k = 0; k < 10; k++) { x.rotate(TAU / 10); oval(x, 21, 0, 11, 6.5); inked(x, '#ffc93b', 3); } x.restore(); oval(x, a, b, 15, 15); inked(x, '#7a4a24', 3); x.fillStyle = '#fffdf2'; for (const m of [-1, 1]) { oval(x, a + Math.cos(q) * 4 + m * 5, b + Math.sin(q) * 4, 3, 4); x.fill(); } }
          x.fillStyle = '#7a4a24'; for (const a of [.04, .96]) { x.beginPath(); x.rect((w - 11) * a, 0, 11, h); x.fill(); }
          if (v.lv('glass')) { x.strokeStyle = 'rgb(255 255 255 / .75)'; x.lineWidth = 5; const n = 2 + v.lv('glass'); for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(w * i / n, 0); x.lineTo(w * i / n, ground); x.stroke(); } x.fillStyle = `rgb(255 255 255 / ${.05 + v.lv('glass') * .02})`; const g = (t * 60) % (w + 300) - 200; x.beginPath(); x.moveTo(g, 0); x.lineTo(g + 90, 0); x.lineTo(g - 60, ground); x.lineTo(g - 150, ground); x.fill(); }
          if (v.lv('water') && R() < s.dt * (3 + v.lv('water') * 2.4)) drops.push({ x: R() * w, y: -8, v: 260 + R() * 120 }); x.strokeStyle = 'rgb(59 146 209 / .75)'; x.lineWidth = 4; drops = drops.filter((d) => { d.y += d.v * s.dt; x.beginPath(); x.moveTo(d.x, d.y); x.lineTo(d.x, d.y + 10); x.stroke(); return d.y < ground; });
          for (const f of fly) { f.q += s.dt; f.a += (R() - .5) * 5 * s.dt; let sp = 34; const d = Math.hypot(f.x - s.px, f.y - s.py); if (s.near && d < 110) { f.a = Math.atan2(f.y - s.py, f.x - s.px); sp = 210; } f.x += Math.cos(f.a) * sp * s.dt; f.y += (Math.sin(f.a) * sp + Math.sin(f.q * 5) * 24) * s.dt; if (f.x < 20 || f.x > w - 20) f.a = Math.PI - f.a; if (f.y < 40 || f.y > ground - 10) f.a = -f.a; f.x = clamp(f.x, 18, w - 18); f.y = clamp(f.y, 36, ground - 6); const k = Math.abs(Math.sin(f.q * 11)) * .8 + .2; for (const m of [-1, 1]) { oval(x, f.x + m * 8 * k, f.y - 3, 8 * k, 10, m * .4); inked(x, f.c, 3); } x.fillStyle = INK; x.fillRect(f.x - 1.5, f.y - 8, 3, 15); }
        },
        tap(a, b, s) { [.16, .39, .87].forEach((k, i) => { if (Math.abs(a - s.w * k) < 50) spin[i] = 5; }); },
      };
    },

    // A lantern that swings when you pass, and a spider that would rather not
    cellar() {
      let q = 0, vq = 0, sp = 0, hide = 0, dust = [];
      return {
        init(s) { dust = many(26, () => [R() * s.w, R() * s.h, 1 + R() * 2.4, R() * 9]); },
        draw(x, s) {
          const { w, h, t, v } = s; x.fillStyle = '#6b3f2a'; x.fillRect(0, 0, w, h); for (let j = 0, y = 0; y < h; j++, y += 34) for (let i = -1; i * 78 < w; i++) { x.fillStyle = ['#74462f', '#6f422c', '#7b4b33'][(i * 7 + j * 5 + 21) % 3]; x.fillRect(i * 78 + (j % 2) * 39 + 2, y + 2, 74, 30); }
          const lx = w / 3; if (s.near && s.py < 190 && Math.abs(s.px - lx) < 90) vq += (s.px < lx ? 1 : -1) * s.dt * 5; vq += (-q * 7 + Math.sin(t * .8) * .12) * s.dt; vq *= Math.exp(-s.dt * .5); q += vq * s.dt; q = clamp(q, -.9, .9); const L = 88, ax = lx + Math.sin(q) * L, ay = Math.cos(q) * L, fl = 1 + Math.sin(t * 13) * .02 + Math.sin(t * 7.3) * .03;
          const sx = w * 2 / 3; hide = s.near && Math.hypot(s.px - sx, s.py - sp) < 120 ? 2.4 : Math.max(0, hide - s.dt); sp += ((hide ? -20 : h * .17 + Math.sin(t * .5) * 30) - sp) * Math.min(1, s.dt * (hide ? 7 : 1)); x.strokeStyle = 'rgb(255 255 255 / .35)'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(w, 0); x.lineTo(w - 96 * Math.cos(i * .39), 96 * Math.sin(i * .39)); x.stroke(); } for (const r of [30, 58, 84]) { x.beginPath(); x.arc(w, 0, r, Math.PI / 2, Math.PI); x.stroke(); }
          x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx, sp); x.stroke(); x.strokeStyle = INK; x.lineWidth = 3; for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(sx, sp + 4); x.quadraticCurveTo(sx + m * 17, sp - 8 + i * 8, sx + m * (20 + Math.sin(t * 6 + i) * 2), sp + 6 + i * 8); x.stroke(); } oval(x, sx, sp + 5, 12, 11); inked(x, '#4a3d6b', 3); x.fillStyle = '#fffdf2'; for (const m of [-1, 1]) { oval(x, sx + m * 4, sp + 4, 3.4, 4); x.fill(); } x.fillStyle = INK; for (const m of [-1, 1]) { oval(x, sx + m * 4, sp + 5, 1.5, 2); x.fill(); }
          const g = x.createRadialGradient(ax, ay + 20, 20, ax, ay + 20, Math.max(w, h) * .72 * fl); g.addColorStop(0, 'rgb(255 214 120 / .5)'); g.addColorStop(.35, 'rgb(255 170 80 / .12)'); g.addColorStop(1, 'rgb(20 8 6 / .62)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
          for (const d of dust) { d[1] -= s.dt * 7; d[0] += Math.sin(t + d[3]) * s.dt * 6; if (d[1] < 0) d[1] = h; x.globalAlpha = clamp(1 - Math.hypot(d[0] - ax, d[1] - ay) / 330, 0, .8); x.fillStyle = '#ffe9b0'; x.fillRect(d[0], d[1], d[2], d[2]); } x.globalAlpha = 1;
          x.save(); x.translate(lx, 0); x.rotate(-q); x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, L - 26); x.stroke(); x.beginPath(); x.moveTo(-14, L - 14); x.lineTo(-8, L - 28); x.lineTo(8, L - 28); x.lineTo(14, L - 14); x.closePath(); inked(x, '#3b3f46'); x.beginPath(); x.roundRect(-15, L - 14, 30, 34, 5); inked(x, '#ffe58a'); oval(x, 0, L + 6, 6 * fl, 10 * fl); x.fillStyle = '#ff9d2e'; x.fill(); x.beginPath(); x.rect(-18, L + 20, 36, 7); inked(x, '#3b3f46'); x.restore();
          for (let i = 0; i < Math.min(5, Math.ceil(v.lv('salt') / 5)); i++) { x.beginPath(); x.roundRect(12 + i * 34, h - 46, 32, 42, 9); inked(x, '#efe3c4', 3); x.fillStyle = INK; x.fillRect(20 + i * 34, h - 30, 16, 3); }
          if (v.lv('warm')) for (let i = 0; i < 3; i++) { x.strokeStyle = `rgb(255 170 80 / ${.1 + v.lv('warm') * .03})`; x.lineWidth = 8; x.beginPath(); for (let k = 0; k < h * .4; k += 12) x.lineTo(w * (.17 + i * .33) + Math.sin(k * .04 + t * 2 + i) * 10, h * .96 - k); x.stroke(); }
        },
        tap() { vq += (R() < .5 ? -1 : 1) * 3; hide = 3; },
      };
    },

    // The village behind the stall. It parties along when your row gets long
    market() {
      let conf = [], cl = [], bell = 0; const C = ['#e8564a', '#f7b92e', '#7fb2ea', '#8fd06a', '#c58adf', '#fffdf2'];
      return {
        init(s) { cl = many(3, (i) => ({ x: R() * s.w, y: 104 + i * 26, k: .55 + R() * .4, v: 5 + R() * 6 })); },
        draw(x, s) {
          const { w, h, t, v } = s, hot = clamp(v.streak / 30, 0, 1), base = v.floor; x.fillStyle = `rgb(255 ${217 - hot * 34 | 0} ${160 - hot * 44 | 0})`; x.fillRect(0, 0, w, h);
          if (hot > .3) { x.save(); x.translate(w * .4, base); x.rotate(t * .1); x.fillStyle = `rgb(255 240 190 / ${hot * .42})`; for (let i = 0; i < 14; i++) { x.rotate(TAU / 14); x.beginPath(); x.moveTo(0, 0); x.lineTo(w, -w * .09); x.lineTo(w, w * .09); x.fill(); } x.restore(); }
          for (const c of cl) { c.x += c.v * s.dt; if (c.x > w + 20) c.x = -130; x.fillStyle = 'rgb(255 253 242 / .7)'; x.beginPath(); x.roundRect(c.x, c.y, 110 * c.k, 28 * c.k, 14 * c.k); x.fill(); oval(x, c.x + 50 * c.k, c.y, 28 * c.k, 22 * c.k); x.fill(); }
          bell *= Math.exp(-s.dt * .9); for (let i = 0; i * 92 < w + 60; i++) { const a = i * 92 - 20, hh = 72 + (i * 37 % 46), y = base - hh; x.globalAlpha = .55; x.fillStyle = ['#eeb98a', '#e8a97e', '#f0c596'][i % 3]; x.fillRect(a, y, 84, hh); x.fillStyle = ['#cf7a5c', '#b9785a', '#c98a5a'][i % 3]; x.beginPath(); x.moveTo(a - 6, y); x.lineTo(a + 42, y - 38); x.lineTo(a + 90, y); x.fill(); x.globalAlpha = 1; for (let k = 0; k < 2; k++) { const lit = Math.sin(t * .4 + i * 2.1 + k * 4) > -.1; x.fillStyle = lit ? '#fff0b3' : '#c98a6b'; x.fillRect(a + 15 + k * 34, y + 18, 18, 22); if (lit && (i + k) % 3 === 0) { x.fillStyle = '#6fae38'; oval(x, a + 24 + k * 34 + Math.sin(t + i) * 4, y + 34, 6, 8); x.fill(); } } if (i === 3) { x.fillStyle = '#a8683c'; x.fillRect(a + 26, y - 72, 32, 56); x.fillStyle = '#b9785a'; x.beginPath(); x.moveTo(a + 18, y - 72); x.lineTo(a + 42, y - 98); x.lineTo(a + 66, y - 72); x.fill(); x.fillStyle = '#fff0b3'; x.fillRect(a + 31, y - 68, 22, 30); x.save(); x.translate(a + 42, y - 68); x.rotate(Math.sin(t * 9) * bell); x.fillStyle = '#f7b92e'; x.beginPath(); x.moveTo(-10, 24); x.quadraticCurveTo(-7, 0, 0, 0); x.quadraticCurveTo(7, 0, 10, 24); x.fill(); x.restore(); } }
          const top = v.top + 16; x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= w; i += 10) x.lineTo(i, top + Math.abs(Math.sin(i / 260 * Math.PI)) * 24); x.stroke(); for (let i = 0; i * 34 < w; i++) { const a = i * 34 + 8, y = top + Math.abs(Math.sin((a + 10) / 260 * Math.PI)) * 24, f = Math.sin(t * (2 + hot * 5) + i) * 4; x.fillStyle = C[i % 6]; x.beginPath(); x.moveTo(a, y); x.lineTo(a + 22, y); x.lineTo(a + 11 + f, y + 22); x.closePath(); x.fill(); x.lineWidth = 2; x.stroke(); }
          if (hot > .45 && R() < s.dt * 34 * hot) conf.push({ x: R() * w, y: v.top, c: pick(C), a: R() * TAU, v: 70 + R() * 80 }); conf = conf.filter((c) => { c.y += c.v * s.dt; c.a += s.dt * 6; x.fillStyle = c.c; x.save(); x.translate(c.x + Math.sin(c.a) * 12, c.y); x.scale(Math.cos(c.a), 1); x.fillRect(-5, -4, 10, 8); x.restore(); return c.y < base; });
          if (v.lv('velvet')) { x.fillStyle = '#7d1d4a'; for (const m of [0, 1]) { x.beginPath(); x.moveTo(m * w, v.top); x.quadraticCurveTo(m ? w - 74 : 74, v.top + 60, m ? w - 34 - Math.sin(t) * 4 : 34 + Math.sin(t) * 4, base); x.lineTo(m * w, base); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); } }
        },
        tap() { bell = .8; return 'bell'; },
      };
    },

    // Shelves of experiments. Smoke takes the color of what you throw in
    lab() {
      let puffs = [], jump = []; const H = ['#7cc043', '#fff3dd', '#ef5b2b', '#f0c11d', '#f59f1b', '#c22a72'], mixc = (p) => p.length ? H[p[Math.floor(R() * p.length)]] : '#b99be6';
      return {
        init() { puffs = []; jump = many(14, () => 0); },
        draw(x, s) {
          const { w, h, t, v } = s; x.fillStyle = '#e5d8f5'; x.fillRect(0, 0, w, h); x.fillStyle = '#dbcaf0'; for (let i = 0; i * 64 < w; i++) for (let j = 0; j * 64 < h; j++) if ((i + j) % 2) x.fillRect(i * 64, j * 64, 64, 64);
          const k = v.kettle; if (!k) return; const y = k.y + k.h * .52, side = (a, b, o) => { if (b - a < 90) return; x.fillStyle = '#a8683c'; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.rect(a, y, b - a, 13); x.fill(); x.stroke(); for (let i = 0; i * 52 < b - a - 40; i++) { const n = i + o; jump[n % 14] = Math.max(0, jump[n % 14] - s.dt * 2); const bx = a + 28 + i * 52, near = s.near && Math.abs(s.px - bx) < 30 && Math.abs(s.py - y + 25) < 50; const by = y - Math.abs(Math.sin(jump[n % 14] * 7)) * 22 - (near ? 4 : 0), c = H[n % 6]; x.beginPath(); if (n % 3 === 0) { x.moveTo(bx - 6, by - 50); x.lineTo(bx - 6, by - 34); x.lineTo(bx - 18, by - 2); x.lineTo(bx + 18, by - 2); x.lineTo(bx + 6, by - 34); x.lineTo(bx + 6, by - 50); } else if (n % 3 === 1) { x.roundRect(bx - 12, by - 44, 24, 42, 8); } else { x.moveTo(bx - 6, by - 46); x.lineTo(bx - 6, by - 32); x.arc(bx, by - 18, 17, -2, -1.14, true); x.lineTo(bx + 6, by - 46); } x.closePath(); inked(x, c, 4); x.fillStyle = 'rgb(255 255 255 / .8)'; for (let q = 0; q < 2; q++) { oval(x, bx - 3 + q * 6, by - 8 - ((t * 15 + n * 7 + q * 9) % 20), 2.3, 2.3); x.fill(); } } }; side(20, k.x - 26, 0); if (v.right) side(v.right + 16, w - 20, 7);
          const n = v.picks.length; for (let i = 0; i < 9; i++) { const a = k.x + k.w * (.16 + i * .085), f = (16 + n * 9) * (1 + Math.sin(t * 11 + i * 2) * .3); x.fillStyle = i % 2 ? '#ff7a2e' : '#ffd34d'; x.beginPath(); x.moveTo(a - 11, k.y + k.h + 10); x.quadraticCurveTo(a - 9, k.y + k.h - f * .3, a + Math.sin(t * 9 + i) * 5, k.y + k.h - f); x.quadraticCurveTo(a + 9, k.y + k.h - f * .3, a + 11, k.y + k.h + 10); x.fill(); }
          if (R() < s.dt * (4 + n * 7)) puffs.push({ x: k.x + k.w * (.15 + R() * .7), y: k.y + 4, r: 5 + R() * 9, l: 1, c: mixc(v.picks) }); puffs = puffs.filter((p) => { p.l -= s.dt * .55; p.y -= s.dt * 52; p.x += Math.sin(t * 2 + p.r) * s.dt * 18; p.r += s.dt * 9; x.globalAlpha = clamp(p.l, 0, 1) * .75; x.fillStyle = p.c; oval(x, p.x, p.y, p.r, p.r); x.fill(); return p.l > 0; }); x.globalAlpha = 1;
        },
        tap() { jump = jump.map(() => .4 + R() * .7); return 'glass'; },
      };
    },

    // Deeper means darker, and the fish get stranger
    sea() {
      let fish = [], bub = [], whale = -400, wt = 8;
      return {
        init(s) { fish = many(15, (i) => ({ x: R() * s.w, y: i % 3 === 0 ? 24 + R() * 80 : i % 3 === 1 ? s.h - 24 - R() * 120 : R() * s.h, vx: 0, vy: 0, d: R() < .5 ? 1 : -1, k: .7 + R() * .8, c: ['#f59f1b', '#ffd34d', '#e8564a', '#c58adf', '#8fd06a'][i % 5], q: R() * 9 })); },
        draw(x, s) {
          const { w, h, t, v } = s, deep = clamp(v.relics / 12, 0, 1), g = x.createLinearGradient(0, 0, 0, h), m = (a, b) => `rgb(${a.map((c, i) => c + (b[i] - c) * deep | 0).join()})`; g.addColorStop(0, m([58, 166, 181], [22, 62, 92])); g.addColorStop(1, m([18, 80, 107], [8, 18, 44])); x.fillStyle = g; x.fillRect(0, 0, w, h);
          for (let i = 0; i < 6; i++) { const a = w * (i / 5) + Math.sin(t * .3 + i) * 34; x.fillStyle = `rgb(255 255 255 / ${.075 * (1 - deep * .8)})`; x.beginPath(); x.moveTo(a, 0); x.lineTo(a + 46, 0); x.lineTo(a - 40, h); x.lineTo(a - 150, h); x.fill(); }
          if ((wt -= s.dt) < 0) { whale += 42 * s.dt; if (whale > w + 420) { whale = -420; wt = 16 + R() * 14; } x.globalAlpha = .28; x.fillStyle = '#0a2c44'; const y = h * .5 + Math.sin(t * .6) * 14; x.beginPath(); x.ellipse(whale, y, 160, 56, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(whale - 140, y); x.quadraticCurveTo(whale - 210, y - 10, whale - 240, y - 54 + Math.sin(t * 2) * 14); x.lineTo(whale - 212, y); x.lineTo(whale - 240, y + 40 + Math.sin(t * 2) * 14); x.fill(); x.globalAlpha = 1; }
          for (let i = 0; i < w / 38; i++) { x.strokeStyle = i % 3 ? '#2a7f63' : '#3f9e6b'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); const l = 50 + (i * 47 % 90); for (let k = 0; k <= l; k += 10) x.lineTo(i * 38 + 10 + Math.sin(t * 1.3 + k * .04 + i) * k * .16 + (s.near && Math.abs(s.px - i * 38) < 70 ? (i * 38 < s.px ? -1 : 1) * k * .22 : 0), h - k); x.stroke(); }
          for (const f of fish) { const ex = f.x - s.px, ey = f.y - s.py, d = Math.hypot(ex, ey) || 1; if (s.near && d < 120) { f.vx += ex / d * 1100 * s.dt; f.vy += ey / d * 1100 * s.dt; if (Math.abs(ex) > 8) f.d = Math.sign(ex); } f.vx += (f.d * 36 * f.k - f.vx) * 1.4 * s.dt; f.vy += (Math.sin(t + f.q) * 10 - f.vy) * 1.6 * s.dt; f.x += f.vx * s.dt; f.y += f.vy * s.dt; if (f.x < -40) f.x = w + 30; if (f.x > w + 40) f.x = -30; f.y = clamp(f.y, 20, h - 20); x.save(); x.translate(f.x, f.y); x.scale(f.vx < 0 ? -f.k : f.k, f.k); const tail = Math.sin(t * 9 + f.q) * 5; x.beginPath(); x.moveTo(-13, 0); x.lineTo(-27, -10 + tail); x.lineTo(-27, 10 + tail); x.closePath(); inked(x, f.c, 3); oval(x, 0, 0, 18, 11); inked(x, f.c, 3); x.fillStyle = INK; oval(x, 9, -2, 2.4, 3); x.fill(); if (deep > .4) { x.strokeStyle = INK; x.lineWidth = 2.5; x.beginPath(); x.moveTo(4, -11); x.quadraticCurveTo(14, -27, 24, -17); x.stroke(); x.fillStyle = 'rgb(255 240 150 / .28)'; oval(x, 24, -16, 15, 15); x.fill(); x.fillStyle = '#fff3a0'; oval(x, 24, -16, 5, 5); x.fill(); } x.restore(); }
          if (R() < s.dt * 5) bub.push({ x: R() * w, y: h + 8, r: 3 + R() * 7 }); if (s.near && R() < s.dt * 14) bub.push({ x: s.px, y: s.py, r: 2 + R() * 5 }); x.strokeStyle = 'rgb(255 255 255 / .55)'; x.lineWidth = 2.5; bub = bub.filter((b) => { b.y -= (34 + b.r * 7) * s.dt; b.x += Math.sin(t * 3 + b.r) * 14 * s.dt; oval(x, b.x, b.y, b.r, b.r); x.stroke(); return b.y > -10; });
        },
        tap(a, b) { for (let i = 0; i < 12; i++) bub.push({ x: a + (R() - .5) * 40, y: b + (R() - .5) * 30, r: 3 + R() * 9 }); wt = Math.min(wt, 0); return 'dig'; },
      };
    },

    // Your finished pictures stay in the sky. Tap: a wish
    sky() {
      let st = [], shoot = [];
      return {
        init(s) { st = many(Math.round(s.w * s.h / 3600), () => [R() * s.w, R() * s.h, .8 + R() * 1.8, R() * TAU, pick(['#fff', '#ffe27a', '#c9c2ff', '#9fdcf0'])]); },
        draw(x, s) {
          const { w, h, t, v } = s, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#140f38'); g.addColorStop(1, '#33246e'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-.5); for (let i = 0; i < 9; i++) { x.fillStyle = `rgb(${i % 2 ? '150 120 230' : '90 150 210'} / .055)`; oval(x, (i - 4) * w * .13 + Math.sin(t * .1 + i) * 20, Math.sin(i * 2) * 26, w * .2, 58); x.fill(); } x.restore();
          for (const q of st) { const d = s.near ? Math.hypot(q[0] - s.px, q[1] - s.py) : 999, k = d < 90 ? 2.2 : 1; x.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * .8 + q[3])); x.fillStyle = q[4]; if (q[2] > 2.2 || k > 1) { star(x, q[0], q[1], q[2] * 2.4 * k, .3, 4, t * .2); x.fill(); } else x.fillRect(q[0], q[1], q[2], q[2]); } x.globalAlpha = 1;
          v.done.forEach((k, i) => { const c = [[.1, .3], [.9, .3], [.1, .62], [.9, .62], [.22, .88], [.78, .88], [.5, .1], [.5, .9]][i], z = Math.min(w, h) * .16, X = w * c[0] - z / 2, Y = h * c[1] - z / 2; x.strokeStyle = `rgb(255 226 122 / ${.2 + .1 * Math.sin(t + i)})`; x.lineWidth = 2.5; x.beginPath(); k.walk.forEach((n) => x.lineTo(X + k.p[n][0] * z / 100, Y + k.p[n][1] * z / 100)); x.stroke(); });
          if (R() < s.dt * .3) shoot.push({ x: R() * w, y: R() * h * .4, vx: 340 + R() * 200, vy: 150 + R() * 90, l: 1 }); shoot = shoot.filter((c) => { c.l -= s.dt * .9; c.x += c.vx * s.dt; c.y += c.vy * s.dt; const q = x.createLinearGradient(c.x, c.y, c.x - c.vx * .3, c.y - c.vy * .3); q.addColorStop(0, `rgb(255 246 200 / ${clamp(c.l, 0, 1)})`); q.addColorStop(1, 'rgb(255 246 200 / 0)'); x.strokeStyle = q; x.lineWidth = 4; x.beginPath(); x.moveTo(c.x, c.y); x.lineTo(c.x - c.vx * .3, c.y - c.vy * .3); x.stroke(); return c.l > 0; });
        },
        tap(a, b) { for (let i = 0; i < 7; i++) { const q = i / 7 * TAU; shoot.push({ x: a, y: b, vx: Math.cos(q) * 330, vy: Math.sin(q) * 330, l: .8 }); } return 'star'; },
      };
    },
  };

  // Shapes that fly about in front
  const BIT = {
    leaf(x, r) { oval(x, 0, 0, r, r * .5); inked(x, '#5f9e2f', 2); }, drop(x, r, c) { x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(r * .9, r * .3, 0, r * .8); x.quadraticCurveTo(-r * .9, r * .3, 0, -r); x.fillStyle = c || '#cfe07a'; x.fill(); }, spark(x, r, c) { star(x, 0, 0, r, .3, 4); x.fillStyle = c || '#ffe27a'; x.fill(); }, dot(x, r, c) { oval(x, 0, 0, r, r); x.fillStyle = c; x.fill(); }, coin(x, r) { oval(x, 0, 0, r, r); inked(x, '#f7b92e', 3); }, pearl(x, r) { oval(x, 0, 0, r, r); inked(x, '#f3e6f7', 3); }, paper(x, r, c) { x.fillStyle = c; x.fillRect(-r * .6, -r * .4, r * 1.2, r * .8); },
    heart(x, r) { x.beginPath(); x.moveTo(0, r); x.bezierCurveTo(-r * 1.6, -r * .1, -r * .7, -r * 1.2, 0, -r * .4); x.bezierCurveTo(r * .7, -r * 1.2, r * 1.6, -r * .1, 0, r); inked(x, '#e8564a', 3); }, note(x, r) { x.fillStyle = INK; x.font = `800 ${r * 2.4}px Figtree, sans-serif`; x.textAlign = 'center'; x.fillText('!', 0, r); },
  };
  const PAPER = ['#e8564a', '#f7b92e', '#7fb2ea', '#8fd06a', '#c58adf', '#fffdf2'];

  // Sounds, made on the spot. Off until someone asks for them
  let ac = null, loud = false; try { loud = localStorage.getItem('pickle.sound') === 'on'; } catch { /* blocked */ }
  function tone(f, at = 0, d = .12, vol = .07, type = 'triangle', to) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); }
  const run = (l, s = .06, d = .2, v = .06, ty) => l.forEach((f, i) => tone(f, i * s, d, v, ty)), SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
  const SOUND = { pick: (n) => { tone(300 + R() * 90, 0, .07, .08, 'triangle', 150); tone(SCALE[(n || 0) % 6], .02, .1, .04); }, gold: () => run([784, 988, 1175, 1568]), fill: () => tone(180, 0, .3, .08, 'sine', 420), jar: () => { tone(120, 0, .08, .14, 'square', 60); tone(520, .05, .12, .06, 'sine', 900); }, sale: (n) => { tone(SCALE[Math.min(9, n || 0)], 0, .1, .06, 'square'); tone(SCALE[Math.min(9, n || 0)] * 1.5, .06, .14, .05, 'square'); }, wrong: () => tone(190, 0, .28, .09, 'sawtooth', 90), brew: () => run([262, 330, 392, 523, 659, 784], .07, .25), dig: () => tone(240, 0, .1, .07, 'sine', 110), chest: () => run([523, 659, 784, 1047], .08, .3), star: (n) => tone(SCALE[(n || 0) % 10], 0, .5, .07, 'sine'), done: () => run([523, 659, 784, 1047, 1319, 1568], .1, .5), buy: () => run([440, 660], .06, .1, .05, 'square'), bell: () => { tone(880, 0, .9, .07, 'sine'); tone(1318, 0, .7, .04, 'sine'); }, glass: () => run([1200, 1500, 1350], .05, .15, .03, 'sine'), open: () => run([392, 523, 659, 784, 1047], .1, .4) };
  function play(n, a) { if (!loud || !SOUND[n]) return; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!ac && A) ac = new A(); if (!ac) return; if (ac.state === 'suspended') ac.resume(); if (ac.state === 'running' || ac.state === 'suspended') SOUND[n](a); }

  // One stage per opened place
  let live = null, raf = 0;
  function stage(el, place, view) {
    const back = document.createElement('canvas'), front = document.createElement('canvas'); back.className = 'g-back'; front.className = 'g-front'; for (const c of [back, front]) c.setAttribute('aria-hidden', 'true'); el.prepend(back); el.append(front);
    const b = back.getContext('2d'), f = front.getContext('2d'), art = BACK[place](), s = { w: 0, h: 0, t: 0, dt: 0, px: -999, py: -999, near: false, v: null }; let bits = [], k = 1, last = 0, ro, dirty = false;
    function size() { const w = el.clientWidth, h = el.clientHeight; if (!w || (w === s.w && Math.abs(h - s.h) < 2)) return; const fresh = Math.abs(w - s.w) > 40 || !s.h; s.w = w; s.h = h; k = Math.min(devicePixelRatio || 1, 1.5); for (const c of [back, front]) { c.width = w * k; c.height = h * k; } if (fresh) art.init(s); if (still.matches) paint(performance.now()); }
    const rect = () => el.getBoundingClientRect(), border = el.clientLeft;
    const move = (e) => { const r = rect(); s.px = e.clientX - r.left - border; s.py = e.clientY - r.top - border; s.near = true; s.seen = performance.now(); }, leave = () => { s.near = false; }, tap = (e) => { if (still.matches || e.target.closest('button, .pages')) return; move(e); play(art.tap(s.px, s.py, s)); };
    el.addEventListener('pointermove', move, { passive: true }); el.addEventListener('pointerleave', leave); el.addEventListener('click', tap);
    function paint(now) {
      s.dt = still.matches ? 0 : Math.min(.05, (now - last) / 1000 || 0); last = now; s.t = still.matches ? 3 : now / 1000; if (s.near && now - s.seen > 3000 && !matchMedia('(hover: hover)').matches) s.near = false; s.v = view(); b.setTransform(k, 0, 0, k, 0, 0); b.clearRect(0, 0, s.w, s.h); art.draw(b, s);
      if (bits.length || dirty) { f.setTransform(k, 0, 0, k, 0, 0); f.clearRect(0, 0, s.w, s.h); dirty = bits.length > 0; bits = bits.filter((p) => { p.l -= s.dt; p.vy += p.g * s.dt; p.x += p.vx * s.dt; p.y += p.vy * s.dt; p.a += p.q * s.dt; f.save(); f.globalAlpha = clamp(p.l * 3, 0, 1); f.translate(p.x, p.y); f.rotate(p.a); BIT[p.k](f, p.r, p.c); f.restore(); return p.l > 0; }); }
    }
    ro = new ResizeObserver(size); ro.observe(el); size();
    return {
      paint, end() { ro.disconnect(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); el.removeEventListener('click', tap); },
      // Throw n bits out of the middle of an element
      burst(from, kind, n, o = {}) { if (still.matches || !from || bits.length > 170) return; const r = rect(), q = from.getBoundingClientRect(), a = q.left - r.left - border + q.width / 2, y = q.top - r.top - border + q.height * (o.at ?? .5); for (let i = 0; i < n; i++) { const t = o.up ? -Math.PI / 2 + (R() - .5) * 1.5 : R() * TAU, v = (o.v || 190) * (.4 + R() * .8); bits.push({ x: a + (R() - .5) * (o.wide || 14), y, vx: Math.cos(t) * v, vy: Math.sin(t) * v, g: o.g ?? 520, a: R() * TAU, q: (R() - .5) * 9, l: (o.l || .7) * (.7 + R() * .6), r: (o.r || 7) * (.6 + R() * .7), k: kind, c: Array.isArray(o.c) ? pick(o.c) : o.c }); } dirty = true; },
    };
  }
  function loop(now) { raf = requestAnimationFrame(loop); live?.paint(now); }

  // A small copy of the goods flies to the counter it belongs to
  let flying = 0;
  function fly(from, to, html, then) { if (still.matches || !from || !to || to.closest('[hidden]') || flying > 9) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); if (b.bottom < 0 || !a.width) return; flying++; const e = document.createElement('span'); e.className = 'g-fly'; e.innerHTML = html; document.body.append(e); const x = a.left + a.width / 2 - 14, y = a.top + a.height / 2 - 14, X = b.left + 8, Y = b.top + 6, m = Math.min(y, Y) - 40; const an = e.animate([{ transform: `translate(${x}px,${y}px) scale(1)` }, { transform: `translate(${(x + X) / 2}px,${(y + m) / 2}px) scale(1.35) rotate(140deg)`, offset: .45 }, { transform: `translate(${X}px,${Y}px) scale(.7) rotate(320deg)` }], { duration: 560 + R() * 160, easing: 'cubic-bezier(.45,.05,.6,1)' }); an.onfinish = an.oncancel = () => { flying--; e.remove(); if (to.isConnected) { to.classList.remove('bump'); void to.offsetWidth; to.classList.add('bump'); } then?.(); }; }

  return {
    open(el, place, view) { live?.end(); live = stage(el, place, view); if (still.matches) live.paint(0); }, burst: (...a) => live?.burst(...a), fly, play, PAPER,
    start() { if (!raf && !still.matches) raf = requestAnimationFrame(loop); }, stop() { cancelAnimationFrame(raf); raf = 0; },
    get loud() { return loud; }, sound(v) { loud = v; try { localStorage.setItem('pickle.sound', v ? 'on' : 'off'); } catch { /* blocked */ } if (v) play('open'); },
  };
})();
