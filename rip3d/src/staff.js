// Employees: people you hire, who work from seven to ten in the evening for a wage. They open packs, do the chores, or sell for you at a show or in your store. Only rules here.
const round = (x) => Math.round(x * 100) / 100, DAY = 1440;
export const JOBS = ['rip', 'desk', 'show', 'shop', 'off'], WORK = [7, 22], RENT = 17, SPOTS = 6;
export const NAMES = ['Lien', 'Bram', 'Yuki', 'Omar', 'Tess', 'Milo', 'Aya', 'Finn', 'Nora', 'Kobe', 'Ines', 'Arne', 'Sofia', 'Jules', 'Hana', 'Wout', 'Lina', 'Elif', 'Daan', 'Rosa', 'Theo', 'Mei', 'Jonas', 'Amara', 'Luca', 'Fien', 'Kenzo', 'Pippa', 'Ravi', 'Stan'];
export const Staff = {
  smax() { return this.lv('hall') ? 1 + this.lv('desks') : 0; },
  sopen(h = this.hour()) { return h >= WORK[0] && h < WORK[1]; },
  // A new face. sp: how fast, ey: how good with customers, both 1 to 5
  sface() { const w = this.w, used = new Set([...w.staff, ...w.cv].map((c) => c.n)), free = NAMES.map((_, i) => i).filter((i) => !used.has(i)), up = .35 * this.lv('hr'), one = () => Math.min(5, Math.max(1, Math.round(1 + this.rnd() * 3 + up + (this.rnd() < .1 ? 1 : 0)))), sp = one(), ey = one(); return { id: this.id(), n: free.length ? free[Math.floor(this.rnd() * free.length)] : Math.floor(this.rnd() * NAMES.length), ink: Math.floor(this.rnd() * 8), hat: Math.floor(this.rnd() * 6), sp, ey, pay: round(5 + 2 * (sp + ey) + this.rnd() * 3) }; },
  // Seconds for one pack
  sspeed(c) { return 12 * .9 ** (c.sp - 1) * .96 ** ((c.l || 1) - 1) / (1 + .07 * this.lv('coffee')); },
  sdaily(c) { return (WORK[1] - WORK[0]) * 40 / this.sspeed(c); },
  // Where somebody is now: behind your table at the show, behind the counter of your store, or in the workroom. With nothing to sell there they stay in the workroom
  sat(c) { const at = c.job === 'show' && this.showOn() ? 'show' : c.job === 'shop' && this.shopOn() ? 'shop' : '', S = at && this.stof(at); return S && (S.it.length || S.cu.length || at === 'shop' && this.backn()) ? at : 'room'; },
  // What somebody does now, or why not. why: the work of their own that is not there; they do chores then, or wait for some (c.o says which)
  snow(c) { const at = this.sat(c); if (c.job === 'off') return { do: 'off' }; if (at !== 'room') return { do: at }; if (!this.sopen()) return { do: 'home' }; const y = c.job === 'rip' ? this.swhy(c) : ''; if (c.job === 'rip' && !y) return { do: 'rip' }; return { do: c.o === 'cho' ? 'cho' : 'wait', why: c.job === 'rip' ? y : c.job === 'desk' ? '' : c.job }; },
  sxp(c, n = 1) { c.xp = (c.xp || 0) + n; const need = 60 * (c.l || 1); if (c.xp >= need && (c.l || 1) < 10) { c.xp -= need; c.l = (c.l || 1) + 1; this.say('slvl', { n: c.n, l: c.l }); } },
  // Employees buy the packs they open themselves, for the price of today and with your money: your own pile stays yours, and what they buy does not count for your delivery.
  // buyOf: the loose pack of a set that the shop sells. spack: what somebody opens next, of the set you chose, or else of one that is not complete yet
  buyOf(s) { return s && !s.promo && this.setOpen(s) && this.shelf[s.i].find((p) => p.kind === 'pack' && this.open(p) && !this.exclusive(p)) || null; },
  spack(c) { const p = this.buyOf(this.byKey.get(c.k)) || this.buyOf(this.byKey.get(c.q)) || this.packAny(); return p && { k: p.set.key, pic: p.id, x: this.price(p) }; },
  packAny() { let a = null; for (const s of this.sets) { const p = this.buyOf(s); if (!p) continue; if (!this.s.full[s.key]) return p; a ||= p; } return a; },
  // Somebody without a set of their own takes another one now and then
  spick() { const l = this.sets.filter((s) => this.buyOf(s)), m = l.filter((s) => !this.s.full[s.key]), q = m.length ? m : l; return q.length ? q[Math.floor(this.rnd() * q.length)].key : ''; },
  // What they may spend a day, all together. 0: as much as there is. Enough for the wages and the rent of today always stays
  sbudget() { return this.w.sbud ?? 250; },
  sspent() { return this.w.sdd === this.day() ? this.w.sbuy || 0 : 0; },
  sneed() { return 20 + this.w.staff.reduce((a, c) => a + (c.job === 'off' ? 0 : c.pay), 0) + (this.w.shop ? this.rent() : 0); },
  // Why somebody does not open packs: '' when they do
  swhy(c) { const q = this.spack(c), b = this.sbudget(); return !q ? 'none' : b && this.sspent() + q.x > b + 1e-6 ? 'spent' : this.s.cash - q.x < this.sneed() ? 'cash' : ''; },
  srip(c) {
    if (!c.k && (!c.q || (c.d || 0) % 10 === 0)) c.q = this.spick(); if (this.swhy(c)) return false; const q = this.spack(c), set = this.byKey.get(q.k); if (!this.cards(set)) return false; const got = this.roll(set, null); if (!got || !this.pay(q.x)) return false; this.w.sbuy = round((this.w.sbuy || 0) + q.x); this.s.st.spent = round(this.s.st.spent + q.x);
    const r = this.keep(set, got, q.pic, null); this.s.cash -= r.tip * (1 - this.staffPay()); const b = r.cards.reduce((a, x) => x.v > a.v ? x : a); c.b = [set.key, b.c.id + (b.r ? 'r' : ''), round(b.v)]; c.d = (c.d || 0) + 1; c.t = (c.t || 0) + 1; this.bump('staff'); if (b.v >= 20) this.say('sbest', { n: c.n, k: set.key, id: c.b[1], v: c.b[2] }); this.sxp(c); return true;
  },
  // One chore: parcels, orders, the post, doubles. The first one there is. Never the new cards: filling a binder is what you do yourself
  schore(c) {
    const w = this.w, p = w.parcels.find((x) => x.at === 'porch' && !x.by && !x.furn); if (p) return !this.act('open', { id: p.id }, 'staff').no;
    const d = this.co.act.length ? this.dupes(0).reverse() : null; for (const o of this.co.act) if (this.ohave(o, d) && !this.act('ohand', { oid: o.oid }).no) return true; if (w.out.length) return !this.act('ship').no; if (w.sauto !== 0 && w.list.length < 60) { const l = this.dupes(.5).slice(0, 5); if (l.length) return !!this.act('sell', { l }).n; } return false;
  },
  // Seconds for one chore
  schs(c) { return 3 * .904 ** (c.sp - 1); },
  // The day a first payment is for: today, or tomorrow when it is already over. For a wage, or for the rent
  sfirst(h = WORK[1]) { return this.day() + (this.hour() >= h ? 1 : 0); }, rfirst() { return this.sfirst(RENT); },
  // The last day of which the work is over. Who goes to bed before ten skips the end of the day, and that day still has to be paid
  sover() { return Math.floor((this.w.min - WORK[1] * 60) / DAY) + 1; },
  // The rent of your store, every day at five, also without any employees. The first day is paid when you sign
  srent() {
    const w = this.w, S = w.shop, day = this.day(); if (!S || this.hour() < RENT) return; if (w.rday === undefined && w.sday === day) w.rday = day; /* a save from before: it was paid together with the wages */ if (w.rday === day) return; w.rday = day; if (S.pd >= day) return;
    const x = this.rent(); this.say(this.pay(x) ? 'rent' : 'rowe', { x });
  },
  stick(dt) {
    this.srent(); const w = this.w; if (!this.lv('hall')) return; const day = this.day(), h = this.hour(); if (w.cvd !== day && h >= 8) { w.cvd = day; w.cv = Array.from({ length: 3 }, () => this.sface()); if (this.smax() > w.staff.length) this.say('cv'); }
    // Paid once for every day. A save from before says in sday that today was paid at five: then tonight costs nothing more
    const over = this.sover(); if (w.sday === undefined) w.sday = over; if (over > w.sday) { w.sday = over; let sum = 0; for (const c of [...w.staff]) { if (c.job === 'off' || c.pd >= over) continue; /* paid when you hired them */ if (this.pay(c.pay)) { sum += c.pay; c.owe = 0; } else if (++c.owe >= 2) { w.staff.splice(w.staff.indexOf(c), 1); this.say('squit', { n: c.n }); } else this.say('sowe', { n: c.n, x: c.pay }); } if (sum) this.say('spaid', { x: round(sum) }); }
    if (!this.sopen()) { for (const c of w.staff) { c.a = 0; if (c.o) c.o = ''; } return; }
    if (w.sdd !== day) { if (w.sdd !== undefined) for (const c of w.staff) { c.d = 0; c.h = 0; c.sd = 0; } w.sdd = day; w.sbuy = 0; } // what they did today is counted from the morning
    for (const c of w.staff) this.swork(c, dt);
  },
  // Their own work, and when that is not there a chore
  swork(c, dt) {
    if (c.job === 'off' || this.sat(c) !== 'room') { c.a = 0; if (c.o) c.o = ''; return; } const rip = c.job === 'rip' && !this.swhy(c), o = rip ? 'rip' : c.o === 'rip' ? '' : c.o || ''; if (c.o !== o) { c.o = o; c.a = 0; } c.a = (c.a || 0) + dt; let n = 0;
    if (rip) { const s = this.sspeed(c); while (c.a >= s && n++ < 40) { c.a -= s; if (!this.srip(c)) { c.a = 0; break; } } return; }
    const s = this.schs(c); while (c.a >= s && n++ < 60) { c.a -= s; if (this.w.min < (this.noCh || 0) || !this.schore(c)) { /* nothing to do: nobody has to look again for a moment */ if (this.w.min >= (this.noCh || 0)) this.noCh = this.w.min + 4; c.a = 0; c.o = ''; break; } c.o = 'cho'; c.h = (c.h || 0) + 1; if (c.h % 12 === 0) this.sxp(c); }
  },
};
const who = (g, id) => g.w.staff.find((c) => c.id === id);
export const SACT = {
  hire({ id }) { const w = this.w, i = w.cv.findIndex((c) => c.id === id); if (i < 0) return { no: 'gone' }; if (w.staff.length >= this.smax()) return { no: 'full' }; if (!this.pay(w.cv[i].pay)) return { no: 'cash' }; const [c] = w.cv.splice(i, 1); w.staff.push({ ...c, job: 'rip', k: '', l: 1, xp: 0, a: 0, d: 0, t: 0, owe: 0, pd: this.sfirst() }); this.bump('hire'); return { n: c.n }; },
  fire({ id }) { const c = who(this, id); if (!c) return { no: 'gone' }; this.w.staff.splice(this.w.staff.indexOf(c), 1); return { n: c.n }; },
  job({ id, job, k }) { const c = who(this, id); if (!c) return { no: 'gone' }; if (job !== undefined && !JOBS.includes(job) || k !== undefined && k !== '' && !this.byKey.has(k)) return { no: 'none' }; if (job !== undefined) { c.job = job; c.a = 0; } if (k !== undefined) c.k = k; return {}; },
  raise({ id }) { const c = who(this, id); if (!c || c.sp + c.ey >= 10) return { no: 'none' }; const x = this.train(c); if (!this.pay(x)) return { no: 'cash' }; if (c.sp <= c.ey) c.sp++; else c.ey++; c.pay = round(c.pay + 1.5); return {}; },
  sbud({ n }) { n = Math.floor(+n); if (!(n >= 0 && n <= 1e6)) return { no: 'none' }; this.w.sbud = n; return {}; },
  sauto({ on }) { this.w.sauto = on ? 1 : 0; return {}; },
};
Staff.train = (c) => Math.round(30 * 1.7 ** (c.sp + c.ey - 2)); void DAY;
