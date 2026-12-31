// The music of the radio. Nothing is recorded: every song is written here, note by note, from a number, and played on instruments that are worked out on the spot.
// The same station at the same moment gives the same song on every computer, so friends in one room hear the same thing without sending any sound.
export const N = 4, SLOT = 164, PLAY = 160; // four stations; a new song every 164 seconds, of which 160 are written

// ---- the switch: part of the room, so it is saved and everybody has the same
export const radioOf = (w) => { const r = w.radio; return { on: r?.on ? 1 : 0, ch: Number.isInteger(r?.ch) && r.ch >= 0 && r.ch < N ? r.ch : 0 }; };
export const RACT = {
  radio({ on, ch }) { const w = this.w, r = radioOf(w); if (!w.furn.some((f) => f.t === 'radio')) return { no: 'gone' }; if (ch != null) { if (!Number.isInteger(ch) || ch < 0 || ch >= N) return { no: 'none' }; r.ch = ch; } if (on != null) r.on = on ? 1 : 0; w.radio = r; return { ...r }; },
};

// ---- luck that comes out the same everywhere
const dice = (a, b) => { let s = Math.imul(a + 11, 0x9E3779B1) ^ Math.imul(b + 7, 0x85EBCA6B); const r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; r(); r(); return r; };
const pick = (r, l) => l[Math.floor(r() * l.length)], mod = (a, b) => (a % b + b) % b;

// ---- chords. Written in C, and moved to the key of the song
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, KEY = [0, 2, 4, 5, 7, 9, 11];
const KIND = { '': [0, 4, 7], m: [0, 3, 7], add9: [0, 4, 7, 14], 69: [0, 4, 7, 9, 14], maj9: [0, 4, 7, 11, 14], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], m6: [0, 3, 7, 9], 9: [0, 4, 7, 10, 14], 13: [0, 4, 10, 14, 21], sus: [0, 5, 7, 10, 14], m7b5: [0, 3, 6, 10] };
export function chord(name, key) {
  const m = /^([A-G])([b#]?)(.*)$/.exec(name), root = mod(NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + key, 12), pcs = KIND[m[3]].map((x) => (x + root) % 12), home = KEY.map((x) => (x + key) % 12);
  // The scale that goes with it: the key, bent where the chord asks for it
  const odd = pcs.filter((x) => !home.includes(x)), scale = [...new Set([...home.filter((x) => pcs.includes(x) || !odd.some((o) => mod(o - x, 12) === 1 || mod(x - o, 12) === 1)), ...pcs])].sort((a, b) => a - b);
  return { name, root, pcs, scale };
}
// The notes of the next chord as close as possible to those of the last one
export function voice(c, last, lo, hi) {
  const pcs = c.pcs.length > 4 ? c.pcs.slice(1) : c.pcs, mid = (lo + hi) / 2; let best = null; const go = (i, l) => {
    if (i < pcs.length) { for (let n = lo + mod(pcs[i] - lo, 12); n <= hi; n += 12) go(i + 1, [...l, n]); return; }
    const v = l.sort((a, b) => a - b); if (v.at(-1) - v[0] > 16) return; let cost = Math.abs(v.reduce((a, x) => a + x, 0) / v.length - mid) * .7; for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) { const d = v[b] - v[a]; if (d === 13) return; if (d === 1) cost += b === v.length - 1 ? 9 : 3; if (d === 2 && v[a] < 55) cost += 2; }
    if (last) for (let k = 0; k < v.length; k++) cost += Math.abs(v[k] - last[Math.min(k, last.length - 1)]); if (!best || cost < best.cost) best = { cost, v }; }; go(0, []); return best.v;
}
const near = (n, pcs, lo, hi, not) => { let b = null; for (let x = lo; x <= hi; x++) if (pcs.includes(mod(x, 12)) && x !== not) { const d = Math.abs(x - n) + (x < n ? .1 : 0); if (!b || d < b[0]) b = [d, x]; } return b[1]; };
const step = (n, k, scale) => { const d = Math.sign(k); for (let i = Math.abs(k); i > 0;) { n += d; if (scale.includes(mod(n, 12))) i--; } return n; };

// ---- the stations: how much swing, which keys, chords and rhythms. '|' stands between the bars of an eight-bar part. A form: i = intro, A B = the tune, a = quieter, C = the other tune with everything on, c = a rest, s = making it up, o = the end, w = in three
const P = (s) => s.split('|').map((b) => b.trim().split(' '));
const R = (s) => s.split(';').map((x) => x.trim().split(' ').map((y) => y.split(':').map(Number))); // start:length in beats, over two bars
export const STATION = [
  { id: 'lofi', swing: [.25, .58], keys: [0, 2, 3, 5, 8, 10], forms: ['iABaBCo', 'iAaBAcBo', 'iABAcABo'], lead: ['keys', 'pluck'], reg: [64, 84],
    A: ['Dm9|G13|Cmaj9|Am9|Dm9|G13|Cmaj9|Cmaj9', 'Fmaj9|Em7|Dm9|Cmaj9|Fmaj9|Em7|Am9|G13', 'Am9|Dm9|Gsus|Cmaj9|Fmaj9|Dm9|Em7|Am9', 'Cmaj9|Em7|Fmaj9|Fm6|Cmaj9|Em7|Dm9|Gsus', 'Fmaj9|G13|Em7|Am9|Dm9|Gsus|Cmaj9|C9'].map(P),
    B: ['Fmaj9|Fm6|Em7|Am9|Dm9|Fm6|Cmaj9|Gsus', 'Am9|Am9|Fmaj9|Fmaj9|Dm9|Em7|Fmaj9|G13', 'Em7|Am9|Dm9|G13|Em7|A9|Dm9|Gsus'].map(P),
    call: R('.5:.5 1:.5 1.5:1.5 4:.75 4.75:.75 5.5:1.5; 0:1.5 1.5:.5 2:1 3.5:.5 4:2; 1:.5 1.5:.5 2:.5 2.5:1.5 4.5:.5 5:2; .75:.75 1.5:.5 2.5:1 4:1 5.5:1.5'), end: R('0:.75 .75:.75 1.5:1 3:3; .5:.5 1:1 2.5:.5 3:.5 3.5:3; 1:.5 1.5:1 3:.5 4:3') },
  { id: 'jazz', swing: [.5, .63], keys: [0, 1, 3, 5, 8, 10], forms: ['iABAsBABAo', 'iAABsAo', 'wiABAsBsABAo'], lead: ['vibes', 'piano'], reg: [62, 84],
    A: ['Dm9|G13|Cmaj9|Am7|Dm9|G13|C69|A9', 'Cmaj9|A9|Dm9|G13|Em7|A9|Dm9 G13|C69', 'Cmaj9|Cmaj9|Em7|A9|Dm9|Dm9|G13|C69', 'Am9|D9|Dm9|G13|Cmaj9|Fmaj9|Bm7b5 Gsus|C69'].map(P),
    B: ['Fmaj9|Fm6|Em7|A9|Dm9|D9|Dm9|G13', 'Gm9|C9|Fmaj9|Fmaj9|Am9|D9|Dm9|G13', 'Am9|Am9|Fmaj9|Fmaj9|Dm9|Dm9|D9|Gsus'].map(P),
    call: R('0:1 1:.5 1.5:1 3:.5 3.5:1.5 6:1; .5:.5 1:.5 1.5:.5 2:1.5 4.5:.5 5:2; 0:1.5 1.5:.5 2:.5 2.5:1 4:2; 1:.5 1.5:.5 2:1 3.5:.5 4:.5 4.5:.5 5:1.5'), end: R('0:1 1:.5 1.5:.5 2:1 3.5:.5 4:2.5; .5:.5 1:1 2.5:.5 3:.5 3.5:3; 0:.5 .5:1 2:.5 2.5:1.5 4:3') },
  { id: 'sunny', swing: [.25, .53], keys: [0, 2, 4, 5, 7, 9], forms: ['iABABCABBo', 'iAABcABBAo', 'iABcABABo'], lead: ['mallet', 'whistle'], reg: [67, 88],
    A: ['C|G|Am7|F|C|G|Fadd9|Gsus', 'Cadd9|Am7|Fadd9|G|Cadd9|Am7|Dm7|G', 'C|Em7|F|G|C|Em7|Fadd9|G', 'C|F|C|G|Am7|F|Dm7 G|C'].map(P),
    B: ['F|G|Em7|Am7|F|G|C|C', 'Fadd9|C|G|Am7|Fadd9|C|Dm7|Gsus', 'Am7|F|C|G|Am7|F|Gsus|G', 'F|Fm6|C|Am7|Dm7|G|C|Gsus'].map(P),
    call: R('0:.5 .5:.5 1:.5 1.5:1 3:.5 3.5:.5 4:1 5.5:1; 0:.75 .75:.75 1.5:.5 2:1 4:.75 4.75:.75 5.5:1; .5:.5 1:.5 1.5:.5 2:.5 3:1 4.5:.5 5:.5 5.5:1; 0:1 1:.5 1.5:.5 2:.5 2.5:1 4:.5 4.5:.5 5:1.5'), end: R('0:.5 .5:.5 1:.5 1.5:.5 2:1 3:1 4:2; 0:.75 .75:.75 1.5:1 3:.5 3.5:.5 4:2; .5:.5 1:.5 1.5:1 3:1 4:2') },
  { id: 'night', swing: [.5, .5], keys: [0, 2, 3, 5, 7, 9], forms: ['iAcBAo', 'iABcABo', 'icABAo'], lead: ['box', 'felt'], reg: [69, 88],
    A: ['Cmaj9|Cmaj9|Am9|Am9|Fmaj9|Fmaj9|Gsus|Gsus', 'Am9|Am9|Fmaj9|Fmaj9|Cmaj9|Cmaj9|Gsus|Em7', 'Fmaj9|Fmaj9|Cmaj9|Cmaj9|Dm9|Dm9|Am9|Gsus'].map(P),
    B: ['Fmaj9|Fmaj9|Fm6|Fm6|Cmaj9|Cmaj9|Am9|Gsus', 'Dm9|Dm9|Em7|Em7|Fmaj9|Fmaj9|Gsus|Gsus', 'Am9|Em7|Fmaj9|Cmaj9|Dm9|Am9|Fmaj9|Gsus'].map(P),
    call: R('0:1.5 1.5:.5 2:3; 1:1 2:1 3:3; .5:.5 1:1 2.5:1.5 5:2; 0:2 2:1 3:1 4:3'), end: R('0:1 1:1 2:4; 1:1 2:4; .5:1.5 2:1 3:4') },
];

// ---- writing one song: a list of [time, instrument, note, length, how hard]
const songs = new Map();
export function song(ch, k) { const id = ch + '/' + k; let s = songs.get(id); if (!s) { if (songs.size > 5) songs.delete(songs.keys().next().value); songs.set(id, s = write(ch, k)); } return s; }
function write(ch, k) {
  const S = STATION[ch], r = dice(ch * 7919 + 3, k), form = S.forms[mod(k, S.forms.length)], waltz = form[0] === 'w', beats = waltz ? 3 : 4, secs = [...form].filter((x) => x !== 'w'), key = S.keys[mod(k * 5 + Math.floor(k / S.keys.length), S.keys.length)], bars = secs.reduce((a, x) => a + (x === 'i' || x === 'o' ? 4 : 8), 0), spb = PLAY / (bars * beats), ev = [], chords = [];
  const but = (l, ...no) => pick(r, l.filter((x) => !no.includes(x))), shape = () => Array.from({ length: 12 }, () => pick(r, [-2, -1, -1, -1, 0, 1, 1, 1, 2, 3])), chA = pick(r, S.A), chB = pick(r, S.B), a1 = pick(r, S.call), a2 = but(S.call, a1), aE = pick(r, S.end), b1 = but(S.call, a1), bE = pick(r, S.end), [shA, shA2, shB, shE] = [shape(), shape(), shape(), shape()], lead = pick(r, S.lead), other = S.lead.find((x) => x !== lead), [lo, hi] = S.reg;
  const [u, q] = S.swing, swing = (b) => { const p = 2 * u, i = Math.floor(b / p + 1e-9), x = b / p - i; return (i + (x < .5 ? x * 2 * q : q + (x - .5) * 2 * (1 - q))) * p; };
  const put = (b, inst, n, len, v, late = 0) => ev.push([Math.max(0, swing(b) * spb + late + (r() - .5) * .012), inst, n, len * spb, v * (.93 + r() * .14)]);
  let bar = 0, last = null, mel = Math.round((lo + hi) / 2), low = 38;
  secs.forEach((x, si) => {
    const edge = x === 'i' || x === 'o', n = edge ? 4 : 8, isB = 'BCc'.includes(x), src = isB ? chB : chA, first = secs.indexOf(x) === si, B0 = bar * beats, prog = x === 'i' ? src.slice(4) : x === 'o' ? [src[0], src[1], [ch === 2 ? 'Dm7' : 'Dm9', 'Gsus'], [ch === 2 ? 'C' : 'Cmaj9']] : src;
    const cs = prog.flatMap((b, i) => b.map((c, j) => ({ ...chord(c, key), at: i * beats + (j ? 2 : 0), len: b.length < 2 ? beats : j ? beats - 2 : 2 }))), at = (b) => cs.findLast((c) => c.at <= b + 1e-6); for (const c of cs) { last = c.v = voice(c, last, ch === 2 ? 57 : 52, ch === 2 ? 76 : 72); chords.push([swing(B0 + c.at) * spb, c]); }
    const L = { i: x === 'i', o: x === 'o', thin: x === 'c' || x === 'a', full: !'ioc'.includes(x), si, x, isB, n };
    // ---- the tune: a short idea, an answer, the idea again, and an ending. It comes back in every A, a little different each time
    const tune = (inst, cells, shapes, v) => cells.forEach((cell, ci) => { let i = 0; for (const [s, d0] of cell) {
      if (waltz && s % 4 >= 3) continue; const d = waltz ? Math.min(d0, 2.5) : d0, b = ci * 2 * beats + (waltz ? s - (s >= 4 ? 1 : 0) : s); i++; if (b >= n * beats - .5 || !first && i > 2 && r() < .1) continue; const c = at(b), sh = shapes[ci], strong = s % 1 === 0 || d >= 1 || i === 1, c2 = at(b + Math.min(1, d) - .01), both = c2 === c ? c.pcs : c2.pcs.filter((z) => c.scale.includes(z));
      let to = step(mel, i === 1 && ci % 2 === 0 ? Math.sign((lo + hi) / 2 - mel) : sh[i % sh.length], c.scale); if (to > hi - 1) to = step(to, -4, c.scale); if (to < lo + 1) to = step(to, 3, c.scale); const p = near(to, !strong ? c.scale : both.length ? both : c.pcs, lo, hi, d < 1 ? mel : null);
      if (d >= 1 && !first && c === c2 && r() < .16 && ch !== 3) { const w = u === .25 ? .25 : .5; put(B0 + b, inst, step(p, 1, c.scale), w, v * .65); put(B0 + b + w, inst, p, d - w, v * .9); } else put(B0 + b, inst, p, d, v * (strong ? 1 : .82), r() * .01); mel = p; } });
    const who = isB || x === 's' ? other : lead, some = () => pick(r, S.call); if (x === 's') tune(who, [some(), some(), some(), pick(r, S.end)], [shape(), shape(), shape(), shE], .8); else if (L.full && !(x === 'a' && r() < .4)) tune(who, isB ? [b1, a2, b1, bE] : [a1, a2, a1, aE], isB ? [shB, shA2, shB, shE] : [shA, shA2, shA, shE], .85); else if (x === 'c' && ch !== 1) tune(ch === 3 ? 'felt' : other, [a2.slice(0, 3), [], a2.slice(0, 3), []], [shB, shB, shB, shB], .6); else if (x === 'i' && r() < .6) tune(who, [[], aE.slice(0, 4)], [shE, shE], .6); else if (x === 'o') tune(lead, [aE], [shA], .65);
    BAND[ch]({ r, put, cs, B0, beats, L, waltz, parts: secs.length, next: (i) => cs[i + 1] || cs[0], low: (c, o = 28, h = 43) => { const p = near(low, [c.root], o, h); low = p * .6 + 15; return p; } }); bar += n;
  });
  ev.sort((a, b) => a[0] - b[0]); return { ch, k, form, key, bars, beats, spb, chords, ev };
}
const BAND = [
  // slow and warm: electric piano behind the beat, a round bass, dusty drums
  ({ r, put, cs, B0, beats, L, low, next }) => {
    const kick = pick(r, [[0, 2.5], [0, 1.75, 2.5], [0, 2.25, 2.75], [0, 2.75]]), hats = r() < .5 ? 2 : 4, drums = L.full && !L.thin;
    cs.forEach((c, ci) => { const b = B0 + c.at, way = pick(r, L.i || L.o || L.thin ? [0, 0, 1] : [0, 1, 1, 2, 3]), hit = (o, len, v) => c.v.forEach((n, i) => put(b + o, 'ep', n, len, v, .012 + i * (way === 0 ? .022 : .006))); if (way === 0) hit(0, c.len, .62); if (way === 1) { hit(0, 1.6, .62); hit(2.5, 1.4, .48); } if (way === 2) { hit(.5, 1.2, .56); hit(2, 1.7, .52); } if (way === 3) { hit(0, .9, .6); hit(1.75, .6, .42); hit(3, .9, .46); }
      if (L.thin || L.i && ci > 1) c.v.forEach((n) => put(b, 'pad', n, c.len, .34)); if (L.i && ci < 2) return; const n = low(c); put(b, 'bass', n, r() < .5 ? 1.4 : 2.2, .8); if (L.o) return; if (r() < .6) put(b + 2.5, 'bass', r() < .5 ? n : near(n + 7, [c.pcs[2]], n, n + 11), .9, .62); if (r() < .4) put(b + 3.5, 'bass', near((n + near(n, [next(ci).root], 28, 45)) / 2, c.scale, 28, 47, n), .45, .5); });
    if (L.o) return; for (let i = 0; i < L.n; i++) { const b = B0 + i * beats, fill = i === L.n - 1; if (L.i && i < 2) continue; if (L.thin) { for (const h of [1, 3]) put(b + h, 'rim', 0, .2, .34); if (r() < .5) put(b, 'kick', 0, .4, .5); } if (drums) { for (const x of kick) if (!x || r() < .86) put(b + x, 'kick', 0, .4, x ? .72 : .9); put(b + 1, 'snare', 0, .3, .72, .012); if (!fill || r() < .5) put(b + 3, 'snare', 0, .3, .75, .014); if (fill || r() < .22) put(b + pick(r, [1.75, 3.5, 3.75]), 'snare', 0, .2, .26); }
      if (!L.thin) for (let h = 0; h < 4; h += 2 / hats) if (r() < (h % 1 ? .86 : .95)) put(b + h, 'hat', 0, .1, (h % 1 === .5 ? .5 : h % 1 ? .24 : .36) * (.8 + r() * .4)); if (hats === 2 && r() < .3) put(b + 3.75, 'hat', 0, .1, .22); if (fill && r() < .5) put(b + 3.5, 'open', 0, .4, .3); }
  },
  // evening: walking bass, brushes, a piano that answers
  ({ r, put, cs, B0, beats, L, low, next, waltz }) => {
    cs.forEach((c, ci) => { const b = B0 + c.at, root = low(c), up = near(root, [next(ci).root], 28, 45), hit = (o, len, v) => o < c.len && c.v.forEach((n, i) => put(b + o, 'piano', n, len, v, i * .006));
      if (L.i || L.o) { put(b, 'bass', root, c.len * .9, .72); hit(0, c.len * .95, .5); return; } if (waltz || c.len < 4) { put(b, 'bass', root, 1.6, .8); if (waltz && r() < .7) put(b + 2, 'bass', near(root + 7, [c.pcs[2]], 28, 47), .8, .5); } else if (L.si < 2) { put(b, 'bass', root, 1.8, .8); put(b + 2, 'bass', near(root + 6, [c.pcs[2], c.pcs[1]], 28, 47, root), 1.7, .66); }
      else { let p = root; for (let i = 0; i < 4; i++) { if (i === 3) { p = up + (r() < .5 ? 1 : -1) * (r() < .5 ? 1 : 2); if (!c.scale.includes(mod(p, 12)) && r() < .5) p = near(up, c.scale, 28, 48, up); } else if (i) p = near(root + (up - root) * i / 4 + (i === 2 ? 5 : 3) * (up > root ? 1 : -1), i === 2 ? c.pcs : c.scale, 28, 48, p); put(b + i, i === 3 ? 'walk' : 'bass', p, .92, i ? .66 : .78); } }
      const way = c.len < 3 ? 0 : waltz ? pick(r, [4, 5, 0]) : pick(r, [0, 1, 2, 3, 3]); if (way === 0) hit(0, 1.8, .46); if (way === 1) { hit(0, 1.3, .48); hit(1.5, 1.2, .4); } if (way === 2) { hit(1.5, .5, .46); hit(3, .8, .36); } if (way === 3) { hit(.5, .4, .4); hit(2.5, 1.2, .44); } if (way === 4) { hit(1, .5, .4); hit(2, .6, .34); } if (way === 5) hit(1.5, 1.2, .42); });
    for (let i = 0; i < L.n; i++) { const b = B0 + i * beats; if (L.o && i > 1 || L.i && i < 2) continue; if (waltz) { put(b, 'ride', 0, 1, .4); put(b + 1, 'brush', 0, .8, .5); put(b + 2, 'brush', 0, .8, .4); if (r() < .6) put(b + 1.5, 'ride', 0, .4, .22); put(b, 'kick', 0, .3, .22); continue; } for (let h = 0; h < 4; h++) { put(b + h, 'ride', 0, 1, h % 2 ? .44 : .34); if (h % 2 && r() < .85) put(b + h + .5, 'ride', 0, .5, .24); if (h % 2) put(b + h, 'foot', 0, .1, .4); } put(b, 'brush', 0, 1.6, .34); put(b + 2, 'brush', 0, 1.6, .38); if (r() < .3) put(b + pick(r, [1.5, 2.5, 3.5]), 'snare', 0, .2, .14); if (r() < .4) put(b, 'kick', 0, .3, .24); }
  },
  // morning: a plucked guitar, handclaps, a bouncing bass
  ({ r, put, cs, B0, beats, L, low, parts }) => {
    const pat = pick(r, [[0, 1, 1.5, 2.5, 3], [0, .75, 1.5, 2.5, 3.5], [0, 1.5, 2, 3, 3.5]]), top = L.si >= parts - 3 && L.full;
    cs.forEach((c) => { const b = B0 + c.at; if (L.o && c.at >= 3 * beats) { c.v.forEach((n, i) => put(b, 'guitar', n, 4, .7, i * .035)); put(b, 'bass', low(c), 3, .7); if (r() < .7) put(b + 1, 'bell', near(84, [c.root], 79, 91), 2, .4); return; }
      for (const x of pat) if (x < c.len) { const down = x % 1 === 0; (down ? c.v : [...c.v].reverse()).forEach((n, i) => (down || i < 3) && put(b + x, 'guitar', n, x ? .5 : .9, x ? .5 - i * .04 : .66, i * .011)); } if (L.i && c.at < 2 * beats) return; if (L.thin) { c.v.forEach((n) => put(b, 'pad', n, c.len, .3)); put(b, 'bass', low(c), 2.5, .6); return; } const n = low(c, 33, 45); put(b, 'bass', n, .8, .82); if (c.len > 2) { put(b + 1.5, 'bass', n, .45, .6); put(b + 2, 'bass', near(n - 4, [c.pcs[2]], 28, n + 8), .8, .72); if (r() < .6) put(b + 3.5, 'bass', near(n, c.scale, n - 4, n + 4, n), .4, .56); }
      if (top || L.isB && L.si > 3) [0, 1, 2, 3, 2, 1].forEach((q, i) => i / 2 < c.len - .5 && put(b + .5 + i / 2, 'bell', c.v[q % c.v.length] + 12, .4, .2)); });
    for (let i = 0; i < L.n; i++) { const b = B0 + i * beats; if (L.o) { if (i < 3) put(b, 'kick', 0, .3, .5); continue; } for (let h = 0; h < 8; h++) if (!L.i || i > 1) put(b + h / 2, 'shaker', 0, .1, (h % 2 ? .42 : .26) * (.85 + r() * .3)); if (L.i) { if (i === 3) for (const x of [2, 3]) put(b + x, 'clap', 0, .2, .4); continue; } if (L.thin) { for (const x of [1, 3]) put(b + x, 'snap', 0, .2, .5); continue; } put(b, 'kick', 0, .3, .82); put(b + 2, 'kick', 0, .3, .72); if (r() < .5) put(b + pick(r, [1.5, 2.5, 3.5]), 'kick', 0, .3, .5); put(b + 1, 'clap', 0, .2, .6); put(b + 3, 'clap', 0, .2, .62); if (i === L.n - 1) for (const x of [2.5, 3.5, 3.75]) if (r() < .7) put(b + x, 'snap', 0, .2, .46); }
  },
  // night: a wide soft chord, a piano with felt on it, a music box, and rain
  ({ r, put, cs, B0, L, low }) => {
    cs.forEach((c, ci) => { const b = B0 + c.at; if (cs[ci - 1]?.name !== c.name) { let len = c.len; for (let j = ci + 1; cs[j]?.name === c.name; j++) len += cs[j].len; c.v.forEach((n) => put(b, 'pad', n, len, .6)); put(b, 'pad', low(c, 36, 47), len, .6); if (!L.i) put(b, 'sub', low(c, 28, 40), Math.min(len, 5), .55); }
      if (L.i && ci < 2) return; const notes = [near(48, [c.root], 43, 55), ...c.v], way = pick(r, [0, 1, 2, 3]), o = way === 2 ? 1 : 0, gap = [.5, 1, .5, 1.5][way]; [[0, 2, 3, 1], [0, 1, 3, 4], [1, 3, 2], [0, 3]][way].forEach((n, i) => i * gap + o < c.len && put(b + i * gap + o, 'felt', notes[n % notes.length], 3, .42 - i * .03, r() * .03)); if (L.thin && r() < .5) put(b + 2.5, 'box', near(84, c.pcs, 76, 91), 2, .3); });
  },
];

// ---- the instruments: worked out once per note, then only played back. That costs a computer almost nothing
const RATE = 32000, TAU = Math.PI * 2;
const tail = (o, s = .04) => { const m = Math.min(o.length, s * RATE | 0); for (let i = 0; i < m; i++) o[o.length - 1 - i] *= i / m; return o; };
// Sines that die out, each with its own strength and speed
function ring(len, f, parts, attack = .003) { const n = len * RATE | 0, o = new Float32Array(n), A = Math.max(1, attack * RATE); for (const [m, a, d, ph = 0] of parts) { const w = TAU * f * m / RATE; if (w > 2.4 || a < 1e-4) continue; const k = 2 * Math.cos(w), e = Math.exp(-d / RATE), stop = Math.min(n, Math.log(a / 2e-5) / d * RATE | 0); let y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w), g = a; for (let i = 0; i < stop; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; o[i] += y * g; g *= e; } } for (let i = 0; i < A; i++) o[i] *= .5 - .5 * Math.cos(Math.PI * i / A); return tail(o); }
// Noise through a simple filter that takes away the low and the high
function hiss(len, lo, hi, env, r) { const n = len * RATE | 0, o = new Float32Array(n), a = 1 - Math.exp(-TAU * hi / RATE), b = 1 - Math.exp(-TAU * lo / RATE); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { x1 += (r() * 2 - 1 - x1) * a; x2 += (x1 - x2) * a; y1 += (x2 - y1) * b; const h = x2 - y1; y2 += (h - y2) * b; o[i] = (h - y2) * env(i / RATE); } return tail(o, .01); }
const plus = (a, b) => { const [l, s] = a.length >= b.length ? [a, b] : [b, a]; for (let i = 0; i < s.length; i++) l[i] += s[i]; return l; };
const hz = (n) => 440 * 2 ** ((n - 69) / 12), harm = (n, a, d) => Array.from({ length: n }, (_, i) => [i + 1, a(i + 1), d(i + 1), i * 1.3]), tick = (n, lo, hi, v, d) => hiss(6 / d, lo, hi, (t) => Math.exp(-t * d) * v, dice(n, hi));
const TONE = {
  // an electric piano: a sine that bends another sine, brighter when it is just struck
  ep(n) { const N1 = 3.4 * RATE | 0, o = new Float32Array(N1), w = TAU * hz(n) / RATE; for (let i = 0; i < N1; i++) { const t = i / RATE; o[i] = Math.sin(w * i + (.95 * Math.exp(-t * 3.2) + .22) * Math.sin(w * i)) * Math.exp(-t * (.75 + n / 160)) * Math.min(1, t / .006); } return tail(plus(o, ring(.5, hz(n), [[7.02, .05, 14]])), .2); },
  keys: (n) => TONE.ep(n),
  piano: (n) => tail(plus(ring(3.6, hz(n), harm(9, (i) => .8 / i ** 1.5, (i) => .8 + n / 70 + i * .55).map(([m, ...x]) => [m * Math.sqrt(1 + 1.5e-4 * m * m), ...x])), tick(n, 200, 1400, .3, 90)), .3),
  felt: (n) => tail(plus(ring(4.2, hz(n), harm(5, (i) => .8 / i ** 2.3, (i) => .55 + n / 110 + i * .6), .012), tick(n, 120, 700, .35, 60)), .4),
  vibes(n) { const o = ring(3.2, hz(n), [[1, .75, .9], [4, .13, 3.4], [9.9, .025, 16]], .002); for (let i = 0; i < o.length; i++) o[i] *= 1 - .16 * (1 - Math.cos(TAU * 4.6 * i / RATE)); return tail(o, .3); },
  mallet: (n) => plus(ring(1.3, hz(n), [[1, .85, 5.2], [3.93, .2, 16], [9.2, .05, 40]], .002), tick(n, 500, 3000, .2, 250)),
  box: (n) => ring(3, hz(n), [[1, .6, 1.7], [2, .1, 2.6], [3.01, .13, 3.6], [6.2, .035, 9]], .002),
  bell: (n) => ring(1.8, hz(n), [[1, .6, 2.8], [2.76, .14, 6], [5.4, .04, 14]], .002),
  pluck: (n) => plus(ring(2, hz(n), harm(10, (i) => .75 * Math.abs(Math.sin(i * Math.PI * .23)) / i ** 1.25, (i) => 1.6 + n / 60 + i * .9)), tick(n, 400, 2500, .15, 220)),
  guitar: (n) => plus(ring(1.6, hz(n), harm(12, (i) => .7 * Math.abs(Math.sin(i * Math.PI * .19)) / i ** 1.1, (i) => 2.4 + n / 50 + i * .8)), tick(n, 700, 4000, .16, 200)),
  whistle(n) { const f = hz(n), N1 = 2.6 * RATE | 0, o = new Float32Array(N1); let p = 0; for (let i = 0; i < N1; i++) { const t = i / RATE; p += TAU * f * (1 + .0045 * Math.sin(TAU * 5.1 * t) * Math.min(1, t / .5) - .012 * Math.exp(-t * 40)) / RATE; o[i] = (.6 * Math.sin(p) + .07 * Math.sin(2 * p) + .03 * Math.sin(3 * p)) * Math.min(1, t / .045) * (1 - .12 * t); } return tail(plus(o, hiss(2.6, f * .8, f * 1.6, (t) => .09 * Math.min(1, t / .05), dice(n, 6))), .1); },
  bass: (n) => plus(ring(2.6, hz(n), harm(7, (i) => [0, .9, .42, .2, .12, .06, .03, .02][i], (i) => .7 + i * .9), .006), tick(n, 150, 1200, .3, 130)),
  sub: (n) => ring(5, hz(n), [[1, .8, .5], [2, .22, .7], [3, .06, 1]], .06),
};
TONE.walk = TONE.bass;
const HIT = {
  kick(r) { const n = .34 * RATE | 0, o = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const t = i / RATE; p += TAU * (47 + 72 * Math.exp(-t * 34)) / RATE; o[i] = Math.sin(p) * Math.exp(-t * 11) * Math.min(1, t / .002); } return tail(plus(o, hiss(.012, 300, 2500, (t) => .25 * Math.exp(-t * 400), r)), .06); },
  snare: (r) => plus(hiss(.24, 500, 4200, (t) => Math.exp(-t * 22) * 1.5 * Math.min(1, t / .0015), r), ring(.14, 186, [[1, .5, 30], [1.6, .2, 42]], .001)), rim: (r) => plus(ring(.07, 830, [[1, .5, 80], [2.1, .35, 100]], .0006), hiss(.01, 900, 5000, (t) => .5 * Math.exp(-t * 500), r)),
  hat: (r) => hiss(.07, 6500, 12000, (t) => 1.9 * Math.exp(-t * 75), r), open: (r) => hiss(.34, 6000, 11000, (t) => 1.6 * Math.exp(-t * 11), r), shaker: (r) => hiss(.1, 5200, 10000, (t) => 2 * Math.min(1, t / .022) * Math.exp(-t * 42), r), foot: (r) => hiss(.05, 5000, 9000, (t) => 1.3 * Math.min(1, t / .004) * Math.exp(-t * 85), r),
  ride: (r) => plus(ring(1.1, 1, [3410, 4270, 5230, 6170, 7390].map((f, i) => [f * (1 + r() * .01), .045 - i * .005, 4.5 + i])), hiss(.5, 5500, 11000, (t) => .5 * Math.exp(-t * 14), r)), brush: (r) => hiss(.42, 1400, 6000, (t) => .9 * Math.sin(Math.min(1, t / .42) * Math.PI) ** 1.5, r),
  clap: (r) => hiss(.2, 800, 3800, (t) => 1.5 * (t < .033 ? Math.exp(-(t % .011) * 190) : Math.exp(-(t - .033) * 26)), r), snap: (r) => plus(hiss(.09, 1300, 4500, (t) => 1.4 * Math.exp(-t * 60), r), ring(.05, 1750, [[1, .3, 90]], .001)),
};
// Chords that go round without a seam: every tone fits a whole number of times in the four seconds
const PADR = 16000; function pad(n) { const len = 4 * PADR, f = hz(n); return [1, -1].map((s) => { const o = new Float32Array(len); for (const [d, g] of [[-.0032, .5], [.0004, .7], [.0036, .5]]) for (let h = 1; h < 7; h++) { const fr = Math.round(f * h * (1 + d * s) * 4) / 4; if (fr > 3200) break; const w = TAU * fr / PADR, k = 2 * Math.cos(w), ph = h * 2.1 + d * 900 + s, a = g * .36 / h ** 1.9; let y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w); for (let i = 0; i < len; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; o[i] += y * a; } } return o; }); }
// What goes on all the time: rain on the window, or the dust in the groove. Eleven seconds that run into themselves
function around(kind, side) {
  const rain = kind === 'rain', r = dice(rain ? 5 : 9, 77 + side), n = 11 * PADR, o = new Float32Array(n + PADR); let a = 0, b = 0, c = 0; for (let i = 0; i < o.length; i++) { a += (r() * 2 - 1 - a) * .54; b += (a - b) * .19; c += (b - c) * .04; o[i] = rain ? (a - b) * .12 + (b - c) * .55 : (a - b) * .028; }
  for (let i = rain ? 520 : 70; i > 0; i--) { const at = r() * (o.length - 700) | 0, w = TAU * (rain ? 900 + r() ** 2 * 3600 : 2500 + r() * 3000) / PADR, g = (rain ? .05 : .11) * r() ** 3, e = Math.exp(-(rain ? 170 + r() * 260 : 900) / PADR); for (let k = 0, v = g; k < 600 && v > 1e-5; k++, v *= e) o[at + k] += Math.sin(w * k) * v * Math.min(1, k / 6); } for (let i = 0; i < PADR; i++) { const x = i / PADR; o[i] = o[i] * Math.sqrt(x) + o[n + i] * Math.sqrt(1 - x); } return o.subarray(0, n);
}

// ---- the mixing desk of each station: how loud, where from left to right, how much of the room. And for the whole: how loud, how dull
const MIX = [
  { gain: .92, dull: 6500, wow: 1, bed: ['dust', .5], ep: [.17, -.12, .3], keys: [.24, .16, .35], pluck: [.3, .2, .35], pad: [.1, 0, .4], bass: [.34, 0, .02], kick: [.42, 0, .02], snare: [.3, .04, .14], rim: [.3, -.1, .2], hat: [.2, .22, .05], open: [.15, .22, .08] },
  { gain: .98, dull: 11000, piano: [.19, -.3, .3], vibes: [.27, .28, .4], bass: [.36, 0, .06], walk: [.36, 0, .06], ride: [.5, .3, .16], brush: [.24, -.15, .2], foot: [.2, .3, .1], snare: [.26, 0, .2], kick: [.42, 0, .05] },
  { gain: .98, dull: 12000, guitar: [.26, -.3, .2], mallet: [.34, .22, .26], whistle: [.17, .1, .36], bell: [.17, .32, .4], pad: [.1, 0, .3], bass: [.28, 0, .03], kick: [.33, 0, .03], clap: [.2, .06, .2], snap: [.2, -.12, .22], shaker: [.17, .3, .06] },
  { gain: .98, dull: 7000, bed: ['rain', .24], pad: [.17, 0, .5], felt: [.36, -.1, .5], box: [.2, .18, .6], sub: [.4, 0, .05] },
];
const third = (n) => Math.round(n / 3) * 3; // one worked-out note serves its two neighbours as well
export class Tape {
  // ctx and out: the sound card. bank: the notes that are worked out already. pos: where the clock of the room is, in seconds
  constructor(ctx, out, ch, bank = new Map()) { Object.assign(this, { ctx, out, ch, bank, k: 0, i: 0, on: false, dead: false, loops: [], live: 0 }); }
  buffer(chs, rate = RATE) { const b = this.ctx.createBuffer(chs.length, chs[0].length, rate); chs.forEach((c, i) => b.copyToChannel(c, i)); return b; }
  key(inst, n, i) { return inst + (TONE[inst] || inst === 'pad' ? third(n) : i % 3); }
  sample(inst, n = 0, i = 0) { const id = this.key(inst, n, i); let b = this.bank.get(id); if (!b) this.bank.set(id, b = TONE[inst] ? this.buffer([TONE[inst](third(n))]) : inst === 'pad' ? this.buffer(pad(third(n)), PADR) : HIT[inst] ? this.buffer([HIT[inst](dice(i % 3, inst.length * 31 + inst.charCodeAt(0)))]) : this.buffer([around(inst, 0), around(inst, 1)], PADR)); return b; }
  // The clock of the room now. Before the start this only says where to look for notes
  aim(pos) { this.k = Math.floor(pos / SLOT); const t = pos - this.k * SLOT, ev = song(this.ch, this.k).ev; let i = ev.findIndex((e) => e[0] + (e[1] === 'pad' ? e[3] - 1 : 0) >= t); if (i < 0) i = ev.length; this.i = i; this.pos = pos; }
  // Works out what is needed in the next seconds, one thing at a time. True when it is all there
  ready(ahead) { const x = MIX[this.ch].bed?.[0]; if (x && !this.bank.has(x + 0)) { this.sample(x); return false; } let { k, i } = this; for (; ;) { const e = song(this.ch, k).ev[i]; if (!e) { k++; i = 0; } if (k * SLOT + (e ? e[0] : 0) > this.pos + ahead) return true; if (!e) continue; if (!this.bank.has(this.key(e[1], e[2], i))) { this.sample(e[1], e[2], i); return false; } i++; } }
  start(pos, at = this.ctx.currentTime + .1, fade = 1.2) {
    this.aim(pos); const { ctx } = this, M = MIX[this.ch], g = (v, to) => { const x = ctx.createGain(); x.gain.value = v; if (to) x.connect(to); return x; }; this.on = true; this.zero = at - pos; this.from = at; this.bus = g(0, this.out); this.bus.gain.setValueAtTime(0, ctx.currentTime); this.bus.gain.setValueAtTime(0, at); this.bus.gain.linearRampToValueAtTime(M.gain, at + fade); const dull = ctx.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = M.dull; dull.Q.value = .5; dull.connect(this.bus); let into = dull; if (M.wow) { const d = ctx.createDelay(.05), o = ctx.createOscillator(); d.delayTime.value = .012; o.frequency.value = .55; o.connect(g(.00055, d.delayTime)); o.start(at); this.loops.push(o); d.connect(dull); into = d; }
    // The sound of a small room: four echoes that chase each other and grow duller, two to the left and two to the right
    const room = this.room = g(.42); for (const [t, side] of [[.0531, -.8], [.0677, .8], [.0793, -.5], [.0979, .5]]) { const d = ctx.createDelay(.2), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner(); d.delayTime.value = t; f.type = 'lowpass'; f.frequency.value = 2600; f.Q.value = .4; p.pan.value = side; room.connect(d); d.connect(f).connect(g(.6, d)); f.connect(p).connect(into); }
    this.strip = {}; for (const k in M) if (Array.isArray(M[k]) && k !== 'bed') { const [v, p, wet] = M[k], s = this.strip[k] = g(v), q = ctx.createStereoPanner(); q.pan.value = p; s.connect(q).connect(into); s.connect(g(wet, room)); }
    if (M.bed) { const s = ctx.createBufferSource(); s.buffer = this.sample(M.bed[0]); s.loop = true; s.connect(g(M.bed[1], this.bus)); s.start(at, pos % 11); this.loops.push(s); }
  }
  // Where it is now, on the clock of the room
  now() { return this.ctx.currentTime - this.zero; }
  // Hands everything of the next seconds to the sound card
  fill(ahead) { const until = this.now() + ahead; for (; ;) { const e = song(this.ch, this.k).ev[this.i], t = this.k * SLOT; if (!e) { if (t + SLOT > until) return; this.k++; this.i = 0; continue; } if (t + e[0] > until) return; this.pos = t + e[0]; this.play(this.zero + t + e[0], e, this.i++); } }
  play(t, [, inst, n, len, v], i) {
    const { ctx } = this, loop = inst === 'pad', tone = loop || TONE[inst], soon = Math.max(this.from, ctx.currentTime + .005); if (t < soon) { if (loop ? t + len < soon + 1 : t < soon - .1) return; if (loop) len -= soon - t; t = soon; } const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = this.sample(inst, n, i); s.playbackRate.value = tone ? 2 ** ((n - third(n)) / 12) : 1 + (i % 7 - 3) * .008; s.connect(g).connect(this.strip[inst]); this.live++; s.onended = () => { this.live--; g.disconnect(); };
    if (loop) { s.loop = true; const a = Math.min(1.1, len * .3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + len - .1); g.gain.linearRampToValueAtTime(0, t + len + 1); s.start(t, i * .37 % 4); s.stop(t + len + 1.05); return; }
    g.gain.setValueAtTime(v, t); s.start(t); if (tone) { const off = inst === 'bass' || inst === 'walk' ? .045 : inst === 'guitar' ? .07 : .14; g.gain.setTargetAtTime(0, t + len, off); s.stop(t + len + off * 9); }
  }
  // Softly out, and then everything is let go
  stop(fade = .5) { if (this.dead) return; this.dead = true; if (!this.on) return; const { ctx, bus } = this, t = ctx.currentTime, v = bus.gain.value; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(v, t); bus.gain.linearRampToValueAtTime(0, t + fade); for (const o of this.loops) o.stop(t + fade + .1); setTimeout(() => bus.disconnect(), fade * 1000 + 200); }
}
