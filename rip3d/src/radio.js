// The radio in the room: what you hear of it, and what moves on it. The music itself is in music.js
import { PACE } from './world.js';
import { N, SLOT, PLAY, Tape, radioOf, song } from './music.js';
import { audio, hear } from './sound.js';
import { amb } from './amb.js';
import { playing } from './radio3d.js';
// While these sound, the music steps back: how far, and for how many seconds
const LOUD = [.35, 1.7], MSG = [.5, 1], SOFT = [.6, .7], HUSH = { hit: LOUD, full: LOUD, glory: LOUD, rise: LOUD, charge: LOUD, coin: MSG, up: MSG, no: MSG }, AHEAD = 1.6;
const place = (p) => p.z > 4.15 ? 'out' : p.x < -12.1 || p.z < -4.1 ? 'hall' : p.x < -5.08 ? 'room2' : 'room';
export class Radio {
  constructor(app) {
    this.app = app; this.see1 = document.getElementById('see'); app.opt.radio ??= .5; this.quiet = [1, 0]; this.wait = 0; const hush = ([k, s]) => { const now = performance.now(); if (now > this.quiet[1] || k <= this.quiet[0]) this.quiet = [k, now + s * 1000]; }; hear((k) => hush(HUSH[k] || SOFT)); const bell = amb.bell; amb.bell = function () { hush(LOUD); return bell.call(this); };
    document.addEventListener('visibilitychange', () => document.hidden && this.off(.2)); document.getElementById('gl').addEventListener('wheel', (e) => { if (app.mode !== 'walk' || !app.now?.radio || !e.deltaY) return; this.volume(app.opt.radio - Math.sign(e.deltaY) * .05); }, { passive: true });
  }
  get list() { return this.app.world.w.furn.filter((x) => x.t === 'radio'); }
  get pos() { return this.app.world.w.min / PACE; } // the clock of the room, in seconds: friends have the same one
  volume(v) { const o = this.app.opt; o.radio = Math.round(Math.min(1, Math.max(0, v)) * 100) / 100; clearTimeout(this.kept); this.kept = setTimeout(() => this.app.saveOpt(), 400); }
  // What you read when you look at it, and what the keys do
  see(F) {
    const { app } = this, T = app.t.radio, S = app.t.see, r = radioOf(app.world.w), v = app.opt.vol > 0 ? Math.round(app.opt.radio * 100) : 0, go = async (f) => { amb.key(); const x = await app.act('radio', f(radioOf(app.world.w))); if (x.no) app.no(x); };
    return { radio: true, h: r.on ? `${T.name}: ${T.st[r.ch][0]}` : T.name, p: r.on ? `${T.st[r.ch][1]} · ${app.opt.vol > 0 ? T.vol.replace('{n}', v) : T.mute}` : T.off, k: [['E', r.on ? T.stop : T.play], ...(app.hand?.t === 'parcel' ? [] : [['F', T.next]]), [T.wheel, T.louder], ['R', S.move], ['X', S.store]],
      e: () => go((x) => ({ on: x.on ? 0 : 1 })), f: app.hand?.t === 'parcel' ? null : () => go((x) => ({ on: 1, ch: x.on ? (x.ch + 1) % N : x.ch })), r: () => app.lift(F), x: () => app.stow(F) };
  }
  tick(dt) {
    const { app } = this, l = this.list, r = radioOf(app.world.w), on = !!r.on && l.length > 0; for (const x of l) { const g = app.furn.get(x.id)?.g.userData.radio; if (g) playing(g, dt, on, r.ch, app.t.radio, on ? this.beat(r.ch) : 0); } if ((this.wait -= dt) > 0) return; this.wait = .1; this.see1.classList.toggle('dark', app.mode === 'walk' && !!app.now?.radio);
    const near = on && app.inside && !document.hidden && app.opt.vol > 0 && app.opt.radio > 0 && navigator.userActivation?.hasBeenActive !== false ? this.where(l) : null, a = near && near.g > .004 ? audio() : null; if (a?.ctx.state !== 'running') return this.off(); /* the sound card sleeps until the first click; audio() wakes it, and a moment later the radio comes on */ this.wire(a); const t = a.ctx.currentTime, soft = performance.now() < this.quiet[1], T = this.tape;
    this.level = app.opt.radio * near.g * (soft ? this.quiet[0] : 1); this.g.gain.setTargetAtTime(this.level, t, soft ? .05 : .35); this.pan.pan.setTargetAtTime(near.pan, t, .1); this.wall.frequency.setTargetAtTime(near.hz, t, .15);
    if (T?.on) { const off = Math.abs(this.pos - T.now()), s = this.pos % SLOT; if (T.ch !== r.ch || off > 5 || off > .4 && s > PLAY + 2) { T.stop(.35); this.tape = null; if (T.ch !== r.ch) this.tune(a.ctx); } } else if (T && T.ch !== r.ch) this.tape = null;
    if (!this.tape) { if (this.bankOf !== r.ch) { this.bank = new Map(); this.bankOf = r.ch; } this.tape = new Tape(a.ctx, this.g, r.ch, this.bank); }
    // One note is worked out at a time, so the picture does not wait for it
    const P = this.tape; if (!P.on) { this.wait = 0; P.aim(this.pos + .3); if (P.ready(5)) P.start(this.pos + .1); return; } P.ready(7); P.fill(AHEAD);
  }
  beat(ch) { const p = this.pos, k = Math.floor(p / SLOT), t = p - k * SLOT; return t < PLAY ? t / song(ch, k).spb : 0; }
  // How loud it is where you are, from which side, and how much the wall takes away. The radio you hear best counts
  where(l) {
    const c = this.app.cam, me = place(c.position); let b = null; for (const x of l) { const dx = x.x - c.position.x, dz = x.z - c.position.z, d = Math.hypot(dx, dz, .5), same = place(x) === me, open = !same && [place(x), me].every((q) => q === 'room' || q === 'room2'), g = (same ? 1 : open ? .5 : .28) / (1 + (Math.max(0, d - 1) / 3.4) ** 1.5); if (!b || g > b.g) { const yaw = this.app.yaw; b = { g, hz: same ? 16000 : open ? 2200 : 700, pan: Math.max(-.6, Math.min(.6, (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d * Math.min(1, d / 3) * .6)) }; } } return b;
  }
  wire({ ctx, out }) { if (this.g) return; this.g = ctx.createGain(); this.g.gain.value = 0; this.wall = ctx.createBiquadFilter(); this.wall.type = 'lowpass'; this.wall.Q.value = .4; this.pan = ctx.createStereoPanner(); this.g.connect(this.wall).connect(this.pan).connect(out); }
  // The short whisper between two stations
  tune(ctx) { const n = ctx.sampleRate * .45 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .35; d[i] = y * .06 * Math.sin(Math.PI * i / n); } const s = ctx.createBufferSource(); s.buffer = b; s.connect(this.g); s.start(); }
  // Off: softly out, and nothing stays behind
  off(fade = .5) { this.tape?.stop(fade); this.tape = null; this.bank = null; this.bankOf = -1; if (!this.g) return; const l = [this.g, this.wall, this.pan]; this.g = null; setTimeout(() => l.forEach((x) => x.disconnect()), fade * 1000 + 300); }
}
