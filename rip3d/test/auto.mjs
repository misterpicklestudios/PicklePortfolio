// The graphics level that picks itself, with made-up frame times. No screen needed. Usage: node test/auto.mjs
import assert from 'node:assert'; import { Pace, card, steps } from '../src/pace.js';
const UHD = 'ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)', XE = 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)', RTX = 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)';
const HD = { w: 1920, h: 1080, dpr: 1 }, HD15 = { w: 1920, h: 1080, dpr: 1.5 }, save = (o) => JSON.parse(JSON.stringify(o));
// A made-up computer: the time of a picture depends on level, pixels and moment. Every change is written down with its second
const play = (opt, o, secs, ms, js = () => .004, mode = () => 'walk', busy = () => false) => { const scr = o.scr || HD15, p = new Pace(opt, { screen: () => scr, ...o }), log = [], tell = []; let T = 0; while (T < secs) { const r = p.ratio(opt.gfx), dt = Math.max(1 / 60, ms({ l: opt.gfx, r, mp: scr.w * scr.h * r * r / 1e6, T })); T += dt; const x = p.step(dt, js(T), mode(T), () => busy(T)); if (x) tell.push(x); if (x === 1 || x === 2) log.push([+T.toFixed(1), opt.gfx, p.ratio(opt.gfx)]); } return { p, log, tell, r: p.ratio(opt.gfx) }; };
const gpu = (k, high = 1.6) => ({ l, mp }) => k * mp * [.6, 1, high][l];

// ---- names of cards
for (const [n, l] of [[UHD, 1], [XE, 1], [RTX, 2], ['ANGLE (Intel, Intel(R) HD Graphics 4000 Direct3D11)', 0], ['ANGLE (Intel, Intel(R) HD Graphics 620 Direct3D11)', 1], ['ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11)', 1], ['ANGLE (AMD, AMD Radeon RX 6600 XT Direct3D11)', 2], ['ANGLE (AMD, AMD Radeon(TM) RX Vega 10 Graphics Direct3D11)', 1], ['ANGLE (AMD, Radeon RX Vega 56 Direct3D11)', 2], ['ANGLE (AMD, AMD Radeon 780M Graphics)', 1], ['ANGLE (NVIDIA, NVIDIA GeForce MX250 Direct3D11)', 1], ['ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 Direct3D11)', 2], ['ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)', 2], ['Google SwiftShader', 0], ['', 2]]) assert.equal(card(n)[0], l, n);
for (const l of [0, 1, 2]) for (const scr of [HD, HD15, { w: 1440, h: 860, dpr: 1 }, { w: 3840, h: 2160, dpr: 1 }, { w: 1000, h: 640, dpr: 2 }]) { const S = steps(l, scr); assert(S.length && S[0] === Math.min(scr.dpr, [.8, 1.25, 2][l]) && S.every((x, i) => !i || x < S[i - 1]), 'steps ' + S); }

// ---- the one move to Auto, and choices that stay
{ const o = { gfx: 2 }; new Pace(o, { had: true, gpu: RTX, screen: () => HD15 }); assert(o.auto.on && o.gfx === 2); }
{ const o = { gfx: 2 }; new Pace(o, { had: true, gpu: UHD, screen: () => HD15 }); assert(o.auto.on && o.gfx === 1 && o.auto.px < 1); }
{ const o = { gfx: 0 }; new Pace(o, { had: true, gpu: RTX, screen: () => HD15 }); assert(o.auto.on && o.gfx === 0, 'who had Low does not suddenly get High'); }
{ const o = { gfx: 2 }, p = new Pace(o, { had: true, gpu: UHD, screen: () => HD15 }); p.choose(2); let s = save(o); assert.equal(p.ratio(2), 1.5, 'High looks as it always did'); for (let i = 0; i < 5; i++) { const r = play(s, { had: true, gpu: i % 2 ? RTX : UHD }, 60, () => .2); assert.deepEqual([r.log, s.gfx, r.p.on, r.r], [[], 2, false, 1.5]); assert.equal(r.p.lost(), false); s = save(s); } r0(s); function r0(x) { const q = new Pace(x, { had: true, gpu: UHD, screen: () => HD15 }); q.choose('a'); assert(q.on && x.gfx === 1); } }
{ const o = { gfx: 2, ink: 4 }; new Pace(o, { had: true, gpu: UHD, off: true, screen: () => HD15 }); assert.deepEqual(o, { gfx: 2, ink: 4 }, 'the picture tests keep what they ask for'); const r = play(o, { gpu: UHD, off: true }, 30, () => .2); assert.deepEqual([r.log, r.r], [[], 1.5]); }
{ const o = { gfx: 2 }, a = { had: true, gpu: UHD, screen: () => HD15 }; new Pace(o, a); const s = save(o); new Pace(s, { ...a, gpu: RTX }); assert.equal(s.gfx, 2, 'another graphics card: a new guess'); }

const show = (n, r) => console.log(n.padEnd(34), JSON.stringify(r.log)), few = (r, n) => { assert(r.log.length <= n, r.log.length + ' changes'); for (let i = 1; i < r.log.length; i++) assert(r.log[i][0] - r.log[i - 1][0] >= 2, 'too soon after each other'); };
let r;
// ---- while playing
r = play({ gfx: 2 }, { had: true, gpu: RTX }, 60, gpu(.002)); assert.deepEqual(r.tell, [3], 'the move to Auto is written down, once'); r = play(save(r.p.o), { had: true, gpu: RTX }, 60, gpu(.002)); assert.deepEqual(r.tell, []);
r = play({ gfx: 2 }, { gpu: RTX }, 1800, gpu(.002)); show('fast card', r); assert.deepEqual(r.log, []);
r = play({ gfx: 2 }, { gpu: RTX }, 1800, gpu(.0045)); show('High only fits with fewer pixels', r); few(r, 8); assert(r.p.o.gfx === 2 && r.log.at(-1)[0] < 400);
r = play({ gfx: 2 }, { gpu: UHD }, 1800, gpu(.02)); show('weak laptop', r); few(r, 6);
r = play({ gfx: 2 }, { gpu: RTX }, 1800, () => 1 / 50); show('50 Hz screen', r); assert.deepEqual(r.log, []);
r = play({ gfx: 2 }, { gpu: RTX }, 3600, () => 1 / 30); show('30 pictures a second screen', r); few(r, 2); assert(r.p.o.gfx === 2 && r.r === 1.5);
r = play({ gfx: 2 }, { gpu: RTX }, 3600, () => .03, () => .026); show('only the processor is slow', r); few(r, 2); assert(r.p.o.gfx === 2 && r.r === 1.5);
r = play({ gfx: 2 }, { gpu: RTX }, 600, ({ T }) => T % 7 < .02 ? .7 : 1 / 60); show('a hitch every 7 seconds', r); assert.deepEqual(r.log, []);
r = play({ gfx: 2 }, { gpu: RTX }, 300, () => .1, () => .01, (T) => T < 100 ? '' : 'walk', (T) => T < 200); show('slow while hidden, then loading', r); assert(r.log[0][0] >= 108 && r.log[0][0] < 125, 'a while after it became visible, not only when everything has loaded');
r = play({ gfx: 2 }, { gpu: RTX }, 900, ({ T, l, mp }) => gpu(T % 40 < 20 ? .003 : .0062)({ l, mp })); show('fast and slow in turn', r); few(r, 10);
// ---- a friend walks in after a minute, and everything takes far longer: a few seconds (three pictures, when one takes two seconds), and it stays down
for (const k of [.02, .05, .3]) { r = play({ gfx: 2 }, { gpu: RTX }, 400, ({ T, l, mp }) => gpu(T < 60 ? .002 : k)({ l, mp })); show('friend joins at 60 s, ' + k, r); few(r, 6); assert(r.log[0][0] > 60 && r.log[0][0] < (k > .1 ? 70 : 64), 'too late: ' + r.log[0]); assert(r.p.o.gfx < 2); }
r = play({ gfx: 2 }, { gpu: RTX }, 400, ({ T, l }) => T < 60 ? .01 : l === 2 ? .4 : .2, () => .15); show('nearly standing still, processor too', r); assert(r.log[0][0] < 70 && r.p.o.gfx === 1);
// ---- the graphics card gave up
{ const o = { gfx: 2 }, p = new Pace(o, { gpu: RTX, screen: () => HD15 }); const l = [o.gfx]; for (let i = 0; i < 3; i++) { assert(p.lost()); l.push(o.gfx); } assert.deepEqual(l, [2, 1, 0, 0]); assert(p.ratio(0) <= .7); const s = save(o); s.auto.ok = 1; new Pace(s, { gpu: RTX, screen: () => HD15 }); assert.equal(s.gfx, 0, 'not back to what broke'); }
// ---- from one evening to the next
{ const o = { gfx: 2 }; play(o, { gpu: UHD }, 100, () => .06); assert(o.auto.low && o.gfx === 1, 'Low only at the next start'); const s = save(o); new Pace(s, { gpu: UHD, screen: () => HD15 }); assert.equal(s.gfx, 0); }
{ let s = { gfx: 2 }; r = play(s, { gpu: RTX }, 900, ({ T, l, mp }) => T < 60 ? .06 : gpu(.001)({ l, mp })); show('one bad minute', r); assert.equal(s.gfx, 1); s = save(s); play(s, { gpu: RTX }, 900, gpu(.001)); assert.equal(s.gfx, 2, 'one bad minute is not for ever'); s = save(s); play(s, { gpu: RTX }, 900, () => .06); s = save(s); for (let i = 0; i < 4; i++) { play(s, { gpu: RTX }, 900, gpu(.001)); s = save(s); } assert.equal(s.gfx, 1, 'it went wrong twice: no more tries'); }
// A big save that goes on loading for minutes, because the computer is slow: Auto does not wait for the end of it. A short or mild hitch while loading still says nothing
{ const a = { had: true, gpu: RTX }, on = () => true; let o = { gfx: 2 }, r = play(o, a, 30, ({ l }) => l > 1 ? .2 : .03, undefined, undefined, on); assert(r.log.length && r.log[0][0] < 20 && o.gfx < 2, 'stays at five pictures a second: ' + JSON.stringify(r.log)); o = { gfx: 2 }; r = play(o, a, 60, () => .04, undefined, undefined, on); assert.deepEqual(r.log, [], 'mild and loading'); o = { gfx: 2 }; r = play(o, a, 40, ({ T }) => T > 10 && T < 16 ? .2 : .016, undefined, undefined, (T) => T > 10 && T < 16); assert.deepEqual(r.log, [], 'loading for six seconds'); }
console.log('auto ok');
// the graphics card stops at the very least: nothing goes up again, and it says that there is no step left
{ const o = { gfx: 0 }, p = new Pace(o, { gpu: 'Intel(R) UHD Graphics 620', screen: () => ({ w: 1920, h: 1080, dpr: 1.5 }) }); p.level(0, .55); const px = o.auto.px; for (let i = 0; i < 3; i++) p.lost(); assert(o.auto.px <= px); assert.equal(p.lost(), false); }
