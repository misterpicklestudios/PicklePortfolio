// Cutting packs and boxes out of their photos, dot by dot. In small pieces: a whole photo at once makes the game stop for a moment.
// Each of these gives way now and then (yield), and slow() below decides when to go on. The outcome is the same as in one go.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const all = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
// Straighten a four-cornered part of a photo: corners as fractions, clockwise from the top left
export function* flat(px, q, W, H) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = q.map((v, i) => v * (i % 2 ? px.h : px.w)), dx1 = x1 - x2, dy1 = y1 - y2, dx2 = x3 - x2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / D, h = (dx1 * sy - sx * dy1) / D, a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  const c = canvas(W, H), ctx = c.getContext('2d'), im = ctx.createImageData(W, H), o = im.data, s = px.d, w4 = px.w * 4, mx = px.w - 1.01, my = px.h - 1.01, au = new Float64Array(W), du = new Float64Array(W), gu = new Float64Array(W);
  for (let i = 0; i < W; i++) { const u = mix(.012, .988, (i + .5) / W); au[i] = a * u; du[i] = d * u; gu[i] = g * u; }
  for (let j = 0, t = 0; j < H; j++) {
    if (j % 24 === 23) yield; const v = mix(.012, .988, (j + .5) / H), bv = b * v, ev = e * v, hv = h * v;
    for (let i = 0; i < W; i++, t += 4) {
      const z = gu[i] + hv + 1, X = Math.min(mx, Math.max(0, (au[i] + bv + x0) / z)), Y = Math.min(my, Math.max(0, (du[i] + ev + y0) / z)), ix = X | 0, iy = Y | 0, fx = X - ix, fy = Y - iy, p = iy * w4 + ix * 4, r = p + w4, f1 = 1 - fx, f2 = 1 - fy;
      o[t] = (s[p] * f1 + s[p + 4] * fx) * f2 + (s[r] * f1 + s[r + 4] * fx) * fy; o[t + 1] = (s[p + 1] * f1 + s[p + 5] * fx) * f2 + (s[r + 1] * f1 + s[r + 5] * fx) * fy; o[t + 2] = (s[p + 2] * f1 + s[p + 6] * fx) * f2 + (s[r + 2] * f1 + s[r + 6] * fx) * fy; o[t + 3] = 255;
    }
  }
  ctx.putImageData(im, 0, 0); return c;
}
// Take the white background away, from the edges in
export function* cut(px, box = [0, 0, 1, 1]) {
  const X0 = Math.round(box[0] * px.w), Y0 = Math.round(box[1] * px.h), w = Math.max(2, Math.round((box[2] - box[0]) * px.w)), h = Math.max(2, Math.round((box[3] - box[1]) * px.h)), c = canvas(w, h), g = c.getContext('2d'); g.drawImage(px.c, X0, Y0, w, h, 0, 0, w, h); yield;
  const im = g.getImageData(0, 0, w, h), d = im.data, seen = new Uint8Array(w * h), st = new Int32Array(w * h); let n = 0, left = 6e4; yield; const add = (i) => { if (seen[i]) return; const k = i * 4; if (d[k] > 236 && d[k + 1] > 236 && d[k + 2] > 236) { seen[i] = 1; st[n++] = i; } };
  for (let x = 0; x < w; x++) { add(x); add((h - 1) * w + x); } for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1); }
  while (n) { const i = st[--n], x = i % w; d[i * 4 + 3] = 0; if (x) add(i - 1); if (x < w - 1) add(i + 1); if (i >= w) add(i - w); if (i < w * (h - 1)) add(i + w); if (!--left) { left = 6e4; yield; } }
  let a = w, b = 0, t = h, u = 0; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3]) { if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; if (y > u) u = y; } yield; g.putImageData(im, 0, 0); if (b <= a || u <= t) return c; const e = canvas(b - a + 1, u - t + 1); e.getContext('2d').drawImage(c, -a, -t); return e;
}
// Runs f(), but with the work on photos spread over pictures of the game: about 5 ms at a time. f() starts again each time and finds what was done before, so it may only make things.
// key: work on the same photo is done once; who comes second waits and finds it ready
const LATER = {}, BUDGET = 5, busy = new Map(), wait = () => new Promise((ok) => { globalThis.requestAnimationFrame && !document.hidden ? requestAnimationFrame(() => ok()) : setTimeout(ok, 0); setTimeout(ok, 250); /* a window that is out of sight draws nothing */ });
export function slowly(b, S) {
  let job = null; const over = () => job.did && performance.now() - job.t > BUDGET, wrap = (name, make) => { const f = S[name]; b[name] = (...a) => { const J = job; if (!J) return f.apply(b, a); const i = J.i++; if (i < J.done.length) return J.done[i]; if (!J.gen && over()) throw LATER; job = null; try { if (make) { J.gen ||= make(...a); let r; for (;;) { r = J.gen.next(); J.did = true; if (r.done) break; if (performance.now() - J.t > BUDGET) throw LATER; } J.gen = null; J.done[i] = r.value; } else J.done[i] = f.apply(b, a); J.did = true; return J.done[i]; } finally { job = J; } }; };
  wrap('fit'); wrap('pixels'); wrap('shade'); wrap('part'); wrap('cut', cut); wrap('flat', flat); b.breath = () => { if (!job) return; if (over()) throw LATER; job.did = true; };
  b.slow = async (f, key) => {
    while (key && busy.has(key)) await busy.get(key); let ok; if (key) busy.set(key, new Promise((r) => { ok = r; }));
    try { const J = { done: [], gen: null }; for (;;) { J.i = 0; J.did = false; J.t = performance.now(); job = J; try { return f(); } catch (e) { if (e !== LATER) throw e; } finally { job = null; } await wait(); } } finally { if (key) { busy.delete(key); ok(); } }
  };
}
