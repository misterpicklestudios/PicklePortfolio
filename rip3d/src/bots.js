// Bots: little robots that you unlock, buy and give work. Rules only. p: how far a trip is, from 0 to 1; the picture walks along
export const BOT = {
  fetch: { cost: 150, up: 'botw', trip: 20, name: 'Courier bot', does: 'Fetches your parcels from the front door and opens them. Packs land on your desk, boxes on the rack.', ask: 'Fetch the parcels' },
  file: { cost: 240, up: 'bfile', trip: 3.2, bag: 30, name: 'Filing bot', does: 'Give it your new cards, and it puts them in their binders one by one.', ask: 'Give your new cards' },
  sale: { cost: 320, up: 'bsale', trip: 22, name: 'Sales bot', does: 'Goes through your binders and puts doubles of $0.50 or more up for sale.', ask: 'Sell my doubles' },
  post: { cost: 280, up: 'bsale', trip: 24, name: 'Post bot', does: 'Carries what you sold to the mailbox.', ask: 'Take the post' },
};
export const Bots = {
  bot(k) { return this.w.bots.find((b) => b.k === k); },
  bbag() { return 30 + 20 * this.lv('bbag'); },
  // Is there something for it to do, by itself or because you asked?
  bwork(b) { const w = this.w; return b.k === 'fetch' ? w.parcels.some((p) => p.at === 'porch' && !p.by) : b.k === 'post' ? w.out.length > 0 : b.k === 'sale' ? this.dupes(.5).length > 0 : b.bag.length > 0 || (this.lv('bauto') && w.pile.length > 0); },
  btick(dt) {
    for (const b of this.w.bots) {
      if (b.off) { b.go = 0; b.p = 0; continue; } const B = BOT[b.k]; if (!b.go) { b.wait = (b.wait || 0) + dt; if (b.k === 'file' ? this.bwork(b) : (b.ask || this.lv('bauto')) && b.wait > .8 && this.bwork(b)) { b.go = 1; b.p = 0; b.wait = 0; b.ask = 0; if (b.k === 'file' && !b.bag.length) b.bag = this.w.pile.splice(0, this.bbag()); } else { if (b.ask) b.ask = 0; continue; } }
      b.p += dt / B.trip * (1 + .2 * this.lv('bspd')); if (b.p < 1) continue; b.p = 0; b.go = 0; this.bdone(b); }
  },
  bdone(b) {
    const w = this.w; b.n = (b.n || 0) + 1; this.bump('bot'); if (b.k === 'fetch') { const l = w.parcels.filter((x) => x.at === 'porch' && !x.by).slice(0, 1 + this.lv('bbag')); for (const p of l) this.act('open', { id: p.id }, 'bot'); if (l.length) this.say('bot', { b: 'fetch', n: l.length }); }
    if (b.k === 'post') { const r = this.act('ship'); if (!r.no) this.say('bot', { b: 'post', n: r.n, x: r.v }); } if (b.k === 'sale') { const r = this.act('sell', { l: this.dupes(.5) }); if (r.n) this.say('bot', { b: 'sale', n: r.n }); }
    if (b.k === 'file') { const c = b.bag.shift(); if (c) { const s = this.byKey.get(c[0]); if (s && this.has(s, c[1])) this.into(...c); else this.putIn(c[0], c[1], c[2]); this.twins(); } if (!b.bag.length) this.say('bot', { b: 'file', n: 0 }); }
  },
};
export const BACT = {
  bbuy({ k }) { const B = Object.hasOwn(BOT, k) && BOT[k]; if (!B || !this.lv(B.up) || this.bot(k)) return { no: 'none' }; if (!this.pay(B.cost)) return { no: 'cash' }; this.w.bots.push({ k, p: 0, go: 0, n: 0, bag: [] }); this.bump('bbuy'); return {}; },
  bask({ k }) { const b = this.bot(k), w = this.w; if (!b) return { no: 'gone' }; b.off = 0; if (k === 'file') { const n = Math.min(this.bbag() - b.bag.length, w.pile.length); if (n < 1) return { no: w.pile.length ? 'full' : 'none' }; b.bag.push(...w.pile.splice(0, n)); return { n }; } if (!this.bwork(b)) return { no: 'none' }; b.ask = 1; b.wait = 9; return {}; },
  boff({ k }) { const b = this.bot(k); if (!b) return { no: 'gone' }; b.off = b.off ? 0 : 1; if (b.off && b.bag.length) for (const x of b.bag.splice(0)) this.into(...x); return { off: b.off }; },
};
