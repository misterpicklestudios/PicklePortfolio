// Employees: people you hire, who work from nine to five for a wage. They open packs, do the chores, or sell for you at a show or in your store. Only rules here.
const round = (x) => Math.round(x * 100) / 100, DAY = 1440;
export const JOBS = ['rip', 'desk', 'show', 'shop', 'off'], WORK = [9, 17], SPOTS = 6;
export const NAMES = ['Lien', 'Bram', 'Yuki', 'Omar', 'Tess', 'Milo', 'Aya', 'Finn', 'Nora', 'Kobe', 'Ines', 'Arne', 'Sofia', 'Jules', 'Hana', 'Wout', 'Lina', 'Elif', 'Daan', 'Rosa', 'Theo', 'Mei', 'Jonas', 'Amara', 'Luca', 'Fien', 'Kenzo', 'Pippa', 'Ravi', 'Stan'];
export const Staff = {
  smax() { return this.lv('hall') ? 1 + this.lv('desks') : 0; },
  sopen(h = this.hour()) { return h >= WORK[0] && h < WORK[1]; },
  // A new face. sp: how fast, ey: how good with customers, both 1 to 5
  sface() { const w = this.w, used = new Set([...w.staff, ...w.cv].map((c) => c.n)), free = NAMES.map((_, i) => i).filter((i) => !used.has(i)), up = .35 * this.lv('hr'), one = () => Math.min(5, Math.max(1, Math.round(1 + this.rnd() * 3 + up + (this.rnd() < .1 ? 1 : 0)))), sp = one(), ey = one(); return { id: this.id(), n: free.length ? free[Math.floor(this.rnd() * free.length)] : Math.floor(this.rnd() * NAMES.length), ink: Math.floor(this.rnd() * 8), hat: Math.floor(this.rnd() * 6), sp, ey, pay: round(5 + 2 * (sp + ey) + this.rnd() * 3) }; },
  // Seconds for one pack
  sspeed(c) { return 34 * .9 ** (c.sp - 1) * .96 ** ((c.l || 1) - 1) / (1 + .07 * this.lv('coffee')); },
  sdaily(c) { return (WORK[1] - WORK[0]) * 40 / this.sspeed(c); },
  swork(job) { return this.sopen() ? this.w.staff.filter((c) => c.job === job) : []; },
  sxp(c, n = 1) { c.xp = (c.xp || 0) + n; const need = 25 * (c.l || 1); if (c.xp >= need && (c.l || 1) < 10) { c.xp -= need; c.l = (c.l || 1) + 1; this.say('slvl', { n: c.n, l: c.l }); } },
  // Which pack somebody opens next: of the set you chose, or the front of the pile. They leave as many as you asked for
  spack(c) { const l = this.s.packs.filter((q) => q.n > 0 && (!c.k || q.k === c.k)); return this.left() > (this.w.skeep || 0) ? l[0] || null : null; },
  srip(c) {
    const q = this.spack(c), set = q && this.byKey.get(q.k); if (!set || !this.cards(set)) return false; const got = this.roll(set, q.h ? q.h[0] : null); if (!got) return false; if (q.h) { q.h.shift(); if (!q.h.length) delete q.h; } if (!--q.n) this.s.packs.splice(this.s.packs.indexOf(q), 1);
    const r = this.keep(set, got, q.pic, null); this.s.cash -= r.tip * (1 - this.staffPay()); const b = r.cards.reduce((a, x) => x.v > a.v ? x : a); c.b = [set.key, b.c.id + (b.r ? 'r' : ''), round(b.v)]; c.d = (c.d || 0) + 1; c.t = (c.t || 0) + 1; this.bump('staff'); if (b.v >= 8) this.say('sbest', { n: c.n, k: set.key, id: c.b[1], v: c.b[2] }); this.sxp(c); return true;
  },
  // One chore: parcels, orders, the post, doubles. The first one there is. Never the new cards: filling a binder is what you do yourself
  schore(c) {
    const w = this.w, p = w.parcels.find((x) => x.at === 'porch' && !x.by && !x.furn); if (p) return !this.act('open', { id: p.id }, 'staff').no;
    for (const o of this.co.act) if (this.ohave(o) && !this.act('ohand', { oid: o.oid }).no) return true; if (w.out.length) return !this.act('ship').no; if (w.sauto !== 0 && w.list.length < 60) { const l = this.dupes(.5).slice(0, 5); if (l.length) return !!this.act('sell', { l }).n; } return false;
  },
  // The day a first payment is for: today, or tomorrow when the working day is already over
  sfirst() { return this.day() + (this.hour() >= WORK[1] ? 1 : 0); },
  // The rent of your store, every day at the end of the working day, also without any employees. The first day is paid when you sign
  srent() {
    const w = this.w, S = w.shop, day = this.day(); if (!S || this.hour() < WORK[1]) return; if (w.rday === undefined && w.sday === day) w.rday = day; /* a save from before: it was paid together with the wages */ if (w.rday === day) return; w.rday = day; if (S.pd >= day) return;
    const x = this.rent(); this.say(this.pay(x) ? 'rent' : 'rowe', { x });
  },
  stick(dt) {
    this.srent(); const w = this.w; if (!this.lv('hall')) return; const day = this.day(), h = this.hour(); if (w.cvd !== day && h >= 8) { w.cvd = day; w.cv = Array.from({ length: 3 }, () => this.sface()); if (this.smax() > w.staff.length) this.say('cv'); }
    if (w.sday !== day && h >= WORK[1]) { w.sday = day; let sum = 0; for (const c of [...w.staff]) { if (c.job === 'off') { c.d = 0; continue; } if (c.pd >= day) { c.y = c.d || 0; c.d = 0; continue; } /* paid when you hired them */ if (this.pay(c.pay)) { sum += c.pay; c.owe = 0; } else if (++c.owe >= 2) { w.staff.splice(w.staff.indexOf(c), 1); this.say('squit', { n: c.n }); } else this.say('sowe', { n: c.n, x: c.pay }); c.y = c.d || 0; c.d = 0; } if (sum) this.say('spaid', { x: round(sum) }); }
    if (!this.sopen()) { for (const c of w.staff) c.a = 0; return; }
    for (const c of w.staff) { if (c.job === 'rip') { if (!this.spack(c)) { c.a = 0; continue; } c.a = (c.a || 0) + dt; const s = this.sspeed(c); let n = 0; while (c.a >= s && n++ < 40) { c.a -= s; if (!this.srip(c)) { c.a = 0; break; } } } if (c.job === 'desk') { c.a = (c.a || 0) + dt; const s = 5 * .92 ** (c.sp - 1); let n = 0; while (c.a >= s && n++ < 60) { c.a -= s; if (!this.schore(c)) { c.a = 0; break; } c.d = (c.d || 0) + 1; if (c.d % 12 === 0) this.sxp(c); } } }
  },
};
const who = (g, id) => g.w.staff.find((c) => c.id === id);
export const SACT = {
  hire({ id }) { const w = this.w, i = w.cv.findIndex((c) => c.id === id); if (i < 0) return { no: 'gone' }; if (w.staff.length >= this.smax()) return { no: 'full' }; if (!this.pay(w.cv[i].pay)) return { no: 'cash' }; const [c] = w.cv.splice(i, 1); w.staff.push({ ...c, job: 'rip', k: '', l: 1, xp: 0, a: 0, d: 0, t: 0, owe: 0, pd: this.sfirst() }); this.bump('hire'); return { n: c.n }; },
  fire({ id }) { const c = who(this, id); if (!c) return { no: 'gone' }; this.w.staff.splice(this.w.staff.indexOf(c), 1); return { n: c.n }; },
  job({ id, job, k }) { const c = who(this, id); if (!c) return { no: 'gone' }; if (job !== undefined && !JOBS.includes(job) || k !== undefined && k !== '' && !this.byKey.has(k)) return { no: 'none' }; if (job !== undefined) { c.job = job; c.a = 0; } if (k !== undefined) c.k = k; return {}; },
  raise({ id }) { const c = who(this, id); if (!c || c.sp + c.ey >= 10) return { no: 'none' }; const x = this.train(c); if (!this.pay(x)) return { no: 'cash' }; if (c.sp <= c.ey) c.sp++; else c.ey++; c.pay = round(c.pay + 1.5); return {}; },
  skeep({ n }) { n = Math.floor(+n); if (!(n >= 0 && n <= 9999)) return { no: 'none' }; this.w.skeep = n; return {}; },
  sauto({ on }) { this.w.sauto = on ? 1 : 0; return {}; },
};
Staff.train = (c) => Math.round(30 * 1.7 ** (c.sp + c.ey - 2)); void DAY;
