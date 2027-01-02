// What the host sends to one friend. On a slow line, or while it stops for a moment, more and more would wait there: the friend sees everything later and later, and the host keeps all of it.
// So everything has a number, and the friend says now and then which one came last. Too far behind? Then the rest waits here, and only the newest state of each thing is kept: that is all they need when the line is free again
const LAG = 2500, FREE = 1500, MOST = 200, now = () => performance.now();
export class Flow {
  constructor(c) { this.c = c; this.n = 0; this.way = []; this.held = false; this.asked = 0; this.clear(); }
  clear() { this.d = null; this.pb = []; this.who = null; this.l = []; }
  send(m) { if (this.held || this.silent > LAG) this.keep(m); else this.go(m); }
  go(m) { if (!this.c.open) return; this.way.push([++this.n, this.asked = now()]); this.c.send({ ...m, n: this.n }); }
  keep(m) {
    this.held = true; if (now() - this.asked > 2000) this.go({}); /* are you there? So whatever happens, it never waits for an answer that does not come */ if (m.m) return; /* where somebody stood: there will be a newer place */ if (m.players) { this.who = m; return; }
    if (m.d) { const D = this.d ||= {}; for (const k in m.d) if (k !== 'pb+') D[k] = m.d[k]; else this.pb.push(m.d[k]); if (m.d['w.pb']) { this.pb = []; D['w.pb'] = JSON.parse(JSON.stringify(m.d['w.pb'])); } /* new lines of the pull book go one after the other, after the whole book as it was: the book itself goes on, and would have them in it twice */ return; }
    this.l.push(m); if (this.l.length > MOST) { const i = this.l.findIndex((x) => x.e || x.w); this.l.splice(i < 0 ? 0 : i, 1); } // messages on the screen of long ago; an answer is never thrown away before those
  }
  // For so long there was no sign of the oldest thing on the way, in ms
  get silent() { return this.way.length ? now() - this.way[0][1] : 0; }
  // The friend has everything up to n
  got(n) { while (this.way.length && this.way[0][0] <= n) this.way.shift(); if (!this.held || this.silent > FREE) return; /* on a line that is only long there is always something on the way */ const { d, pb, who, l } = this; this.held = false; this.clear(); /* first the state, then the answers that belong to it */ if (d) this.go({ d }); for (const x of pb) this.go({ d: { 'pb+': x } }); if (who) this.go(who); for (const m of l) this.go(m); }
}
