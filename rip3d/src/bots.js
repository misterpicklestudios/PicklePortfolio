// Bots: little robots that you unlock, buy and give work. None of them files cards: filling a binder is what you do yourself. Rules only. p: how far a trip is, from 0 to 1; the picture walks along
export const BOT = {
  fetch: { cost: 150, up: 'botw', trip: 20, name: 'Courier bot', does: 'Fetches your parcels from the front door and opens them. Packs land on your desk, boxes on the rack.', ask: 'Fetch the parcels' },
  sale: { cost: 320, up: 'bsale', trip: 22, name: 'Sales bot', does: 'Goes through your binders and puts doubles of $0.50 or more up for sale.', ask: 'Sell my doubles' },
  post: { cost: 280, up: 'bsale', trip: 24, name: 'Post bot', does: 'Carries what you sold to the mailbox.', ask: 'Take the post' },
};
export const Bots = {
  bot(k) { return this.w.bots.find((b) => b.k === k); },
  // Is there something for it to do, by itself or because you asked?
  bwork(b) { const w = this.w; return b.k === 'fetch' ? w.parcels.some((p) => p.at === 'porch' && !p.by) : b.k === 'post' ? w.out.length > 0 : b.k === 'sale' && this.bulkTop() >= .5 /* asked for every frame: first the quick way */ && this.dupes(.5).length > 0; },
  btick(dt) {
    for (const b of this.w.bots) {
      if (b.off) { b.go = 0; b.p = 0; continue; } const B = BOT[b.k]; if (!b.go) { b.wait = (b.wait || 0) + dt; if ((b.ask || this.lv('bauto')) && b.wait > .8 && this.bwork(b)) { b.go = 1; b.p = 0; b.wait = 0; b.ask = 0; } else { if (b.ask) b.ask = 0; continue; } }
      b.p += dt / B.trip * (1 + .2 * this.lv('bspd')); if (b.p < 1) continue; b.p = 0; b.go = 0; this.bdone(b); }
  },
  bdone(b) {
    const w = this.w; b.n = (b.n || 0) + 1; this.bump('bot'); if (b.k === 'fetch') { const l = w.parcels.filter((x) => x.at === 'porch' && !x.by).slice(0, 1 + this.lv('bbag')); for (const p of l) this.act('open', { id: p.id }, 'bot'); if (l.length) this.say('bot', { b: 'fetch', n: l.length }); }
    if (b.k === 'post') { const r = this.act('ship'); if (!r.no) this.say('bot', { b: 'post', n: r.n, x: r.v }); } if (b.k === 'sale') { const r = this.act('sell', { l: this.dupes(.5) }); if (r.n) this.say('bot', { b: 'sale', n: r.n }); }
  },
};
export const BACT = {
  bbuy({ k }) { const B = typeof k === 'string' && Object.hasOwn(BOT, k) && BOT[k]; if (!B || !this.lv(B.up) || this.bot(k)) return { no: 'none' }; if (!this.pay(B.cost)) return { no: 'cash' }; this.w.bots.push({ k, p: 0, go: 0, n: 0 }); this.bump('bbuy'); return {}; },
  bask({ k }) { const b = this.bot(k); if (!b) return { no: 'gone' }; b.off = 0; if (!this.bwork(b)) return { no: 'none' }; b.ask = 1; b.wait = 9; return {}; },
  boff({ k }) { const b = this.bot(k); if (!b) return { no: 'gone' }; b.off = b.off ? 0 : 1; return { off: b.off }; },
};
