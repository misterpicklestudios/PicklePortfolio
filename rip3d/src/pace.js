// Graphics that fit the computer. "Auto" picks a level at the start, draws fewer pixels when it is slow, and carefully more again.
// No screen and no three.js in here, so test/auto.mjs can try it with made-up frame times.
// What it keeps, in the options: auto = { on: is it Auto, gpu, px: how many pixels, best: what it picked for this graphics card, ok, cap, low }. The level itself is opt.gfx, as always.
// No `auto` in the options means: from before Auto. Everybody goes to Auto once; whoever chooses a level after that keeps it.
const TOP = [.8, 1.25, 2], STEPS = [2, 1.5, 1.25, 1, .85, .7, .5], SLOW = .0205, GOOD = .0175, HEAVY = .05;
const LEAST = 6e5; // never fewer pixels than this on the whole screen, or you cannot read a card
// The first guess: the level, and how many pixels (in millions) it may draw. Estimates, the frame times correct them
const CARDS = [[/swiftshader|llvmpipe|basic render|software/i, 0, 1], [/\bHD Graphics(?! [56]\d\d)|\bGMA\b/i, 0, 1.4], [/\bU?HD Graphics|\bUHD\b|Mali|Adreno|Radeon(\(TM\))? (R\d|(RX )?Vega (3|6|8|9|10|11)\b)|Radeon(\(TM\))? Graphics/i, 1, 1.5], [/\bIris\b|Intel\(R\) Graphics|Arc\(TM\) Graphics|Radeon(\(TM\))? \d{3}M\b|GeForce (MX|GT |9[1-4]0M)/i, 1, 2.6], [/\bApple\b/i, 2, 4.2]];
export const card = (gpu) => { const x = CARDS.find(([r]) => r.test(gpu)); return x ? [x[1], x[2] * 1e6] : [2, 9e6]; };
// The numbers of pixels a level can have here, most first. High never gets blurry: before that it becomes Medium
export const steps = (l, { w, h, dpr }) => { const top = Math.min(dpr, TOP[l]); return [top, ...STEPS.filter((x) => x < top - .01 && w * h * x * x >= LEAST && (l < 2 || x >= 1))]; };

export class Pace {
  // opt: the options, had: were there any saved, gpu: the name of the card, screen: () => ({ w, h, dpr }), off: leave everything alone, still: pick, but do not change while playing
  constructor(opt, { had = false, gpu = '', screen, off = false, still = false }) {
    Object.assign(this, { o: opt, gpu, screen, off, still, n: [], sum: 0, js: 0, hold: 5, bad: 0, good: 0, wait: 30, fails: 0, stuck: 0, calm: 0 }); if (off) return; this.fresh = !opt.auto; const old = opt.auto, A = old && typeof old === 'object' ? old : null;
    if (!A) { opt.auto = { on: true }; this.pick(had ? opt.gfx : 2); } else if (A.on && A.gpu !== gpu) this.pick(2); else if (A.on) this.again();
  }
  get on() { return !this.off && !!this.o.auto?.on; }
  // How many pixels for each point of the screen
  ratio(l) { const { dpr } = this.screen(); return Math.min(dpr, TOP[l], this.on && this.o.auto.px > 0 ? this.o.auto.px : 9); }
  // A first level for this graphics card
  pick(most) { const [l, room] = card(this.gpu), s = this.screen(), g = this.o.gfx = Math.min(l, most), S = steps(g, s); this.o.auto = { on: true, gpu: this.gpu, best: g, px: S.find((x) => s.w * s.h * x * x <= room) || S.at(-1) }; }
  // The next start: lower when even the least was too much, one higher when it ran well for a long time. If that turns out wrong it is not tried again
  again() { const A = this.o.auto, g = this.o.gfx; if (A.low && g > 0) this.level(0); else if (A.ok && g < Math.min(A.best ?? 2, A.cap ?? 2)) { this.level(g + 1); A.up = 1; } delete A.low; delete A.ok; }
  level(g, px = 9) { const S = steps(g, this.screen()); this.o.gfx = g; this.o.auto.px = S.find((x) => x <= px + .01) || S.at(-1); }
  // The player presses a button: 'a' is Auto, or a level that stays from now on
  choose(x) { if (x !== 'a') { this.o.gfx = x; this.o.auto = { on: false }; return; } this.pick(2); this.rest(); }
  // The graphics card gave up: come back one level lower. Gives if there is less to do now. Not when somebody chose the level: see gone() in main.js
  lost() { if (!this.on) return false; const A = this.o.auto, g = this.o.gfx, px = A.px; if (g > 0) { this.level(g - 1); A.cap = g - 1; } else this.level(0, Math.min(px, .7)); this.rest(); return g > 0 || A.px < px; }
  clear() { this.n = []; this.sum = this.js = 0; }
  rest(s = 5) { this.clear(); this.hold = Math.max(this.hold, s); this.bad = this.good = 0; this.from = null; }
  // Once per picture. dt: seconds since the one before, js: how many of those the processor worked, mode: what the player does, busy: is something loading (a question, asked only when it matters). Gives 0: nothing, 1: other pixels, 2: other level, 3: only something to remember
  step(dt, js, mode, busy) {
    if (this.fresh) { this.fresh = false; return 3; } if (!this.on || this.still) return 0; const s = this.screen(), k = [s.w, s.h, s.dpr].join(); if (!mode || dt > 5 || dt <= 0) { this.rest(3); return 0; } if (k !== this.key) { this.key = k; this.rest(2); return 0; } if (mode !== this.mode) { this.mode = mode; this.clear(); this.hold = Math.max(this.hold, 1); }
    if (this.hold > 0) { this.hold -= dt; return 0; } this.n.push(dt); this.sum += dt; this.js += js || 0; const N = this.n.length; if (this.sum < 1 || (N < 8 && (N < 3 || this.sum < 2))) return 0;
    // One or two long pictures are a hitch, not a slow computer: the longest tenth does not count
    const cpu = this.js / this.sum, l = this.n.sort((a, b) => a - b).slice(0, Math.max(1, N - 1 - Math.floor(N / 10))), t = l.reduce((a, b) => a + b, 0) / l.length, T = this.sum; this.clear();
    // Something is loading: that makes pictures late by itself, so it says little. But on a slow computer a big save goes on loading for minutes, and then it is exactly the pictures that are in the way
    this.load = busy?.() ? (this.load || 0) + T : 0; if (this.load && (t <= HEAVY || this.load < 8)) return 0;
    return this.think(t, cpu, T, s);
  }
  think(t, cpu, T, s) {
    const o = this.o, A = o.auto, S = steps(o.gfx, s), i = Math.max(0, S.findIndex((x) => x <= A.px + .01));
    // Fewer pixels did not help, so they were not the reason (the processor, or a screen that shows 30 pictures a second): give them back, and leave it until it gets clearly worse. Not when it is very slow: then less work for the card is safer
    const F = this.from; if (F && (F.left -= T) <= 0) { this.from = null; if (t > SLOW && t <= HEAVY && t > F.t * .92) { this.stuck = F.t; this.bad = 0; this.hold = 3; const was = o.gfx; o.gfx = F.gfx; A.px = F.px; return was === F.gfx ? 1 : 2; } }
    if (t > SLOW) {
      this.good = this.calm = 0; if (this.up) { this.up = 0; this.fails++; this.wait *= 4; this.bad = 2; } if (t < this.stuck * 1.25) return 0; if (++this.bad < (t > .2 ? 1 : t > HEAVY ? 2 : 3)) return 0; // seconds of patience, the slower the less
      const from = { t, gfx: o.gfx, px: A.px, left: 1.5 }, hard = t > HEAVY || cpu > .6;
      if (o.gfx === 2 && (hard || i >= S.length - 1)) { if (A.up) A.cap = 1; delete A.up; this.level(1, Math.min(A.px, 1)); return this.done(from, 2); }
      if (i < S.length - 1) { A.px = S[Math.min(S.length - 1, i + (t > HEAVY ? 2 : 1))]; return this.done(from, 1); }
      if (this.bad > 20 && o.gfx > 0) { this.bad = 0; if (!A.low) { A.low = 1; if (A.up) A.cap = 0; return 3; } } return 0; // Low makes every material again, a long freeze: only at the next start
    }
    this.bad = 0; if (t > GOOD) { this.good = 0; return 0; } this.good += T; if (this.up && this.good > 20) this.up = 0; if (A.low && this.good > 20) { delete A.low; return 3; } // it was only for a while
    if (i === 0) { if ((this.calm += T) > 600 && !A.ok && o.gfx < Math.min(A.best ?? 2, A.cap ?? 2)) { A.ok = 1; return 3; } return 0; }
    if (this.fails < 2 && this.good >= this.wait) { this.good = 0; this.up = 1; this.hold = 2; A.px = S[i - 1]; return 1; } return 0;
  }
  done(from, x) { this.from = from; this.bad = 0; this.hold = 2; return x; }
}
