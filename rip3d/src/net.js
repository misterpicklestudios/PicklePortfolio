// Playing together: the room of one player, open for friends with the code. The game runs on the host's computer; friends' computers
// ask it to do things and get told what changed. The finding of each other goes through the free PeerJS server, the rest goes straight between players.
import { Peer } from 'peerjs';
const AZ = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PRE = 'mrpickle-riproom3d-v1-', MAX = 8; export const clean = (s, n = 16) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
export class Net {
  constructor(app) { this.app = app; this.role = 'solo'; this.players = new Map(); this.conns = new Map(); this.wait = new Map(); this.n = 0; this.opt = globalThis.RIP_PEER || {}; }
  get on() { return this.role !== 'solo'; }
  peer(id) { return new Promise((ok, no) => { const p = id ? new Peer(id, { debug: 0, ...this.opt }) : new Peer({ debug: 0, ...this.opt }); const t = setTimeout(() => { p.destroy(); no(new Error('net')); }, 15000); let up = false; p.on('open', () => { up = true; clearTimeout(t); ok(p); }); p.on('error', (e) => { clearTimeout(t); if (!up) p.destroy(); no(e); if (up) this.oops?.(e); }); }); }
  async host() {
    if (this.role === 'host') return this.code; for (let i = 0; i < 4; i++) { const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => AZ[b % AZ.length]).join(''); try { this.p = await this.peer(PRE + code); this.code = code; break; } catch (e) { if (e.type !== 'unavailable-id') throw e; } } if (!this.p) throw new Error('net');
    this.app.world.rename(this.me || 'me', 'host'); this.role = 'host'; this.me = 'host'; this.app.world.since(true); this.p.on('connection', (c) => this.greet(c)); clearInterval(this.watch); this.watch = setInterval(() => this.stay(), 2000); globalThis.addEventListener?.('online', this.back ||= () => { if (this.role === 'host' && this.p?.open) this.p.disconnect(); this.stay(); }); this.app.changed(); return this.code;
  }
  // Friends can only find the room while the line to the server is open. It drops now and then (wifi, sleep): open it again, with the same code. Who is inside notices nothing
  stay() { if (this.role !== 'host') return clearInterval(this.watch); const p = this.p; if (!p || p.destroyed || !p.disconnected) return; try { p.reconnect(); } catch { /* again in a moment */ } }
  greet(c) {
    let id = null; const bad = setTimeout(() => !id && c.close(), 20000); c.on('data', (m) => {
      if (!m || typeof m !== 'object') return; if (m.hi && !id && this.role === 'host') { if (m.hi.v !== this.app.version) { c.send({ sorry: 'version' }); return setTimeout(() => c.close(), 500); } if (this.players.size >= MAX - 1) { c.send({ sorry: 'full' }); return setTimeout(() => c.close(), 500); } clearTimeout(bad); id = 'p' + (++this.n) + Math.random().toString(36).slice(2, 6); const who = { id, name: clean(m.hi.name) || 'Pickle', ink: Math.abs(m.hi.ink | 0) % 8, hat: Math.abs(m.hi.hat | 0) % 6 }; this.players.set(id, who); this.app.world.players = this.players.size + 1; this.app.world.crowd(this.app.world.players); this.flush(); c.send({ you: id, state: this.app.world.pack(), players: this.list() }); this.conns.set(id, c); /* only now: what the others get as news is already in that state, and before it a friend is still at home */ this.cast({ players: this.list() }); this.app.world.players = this.players.size + 1; this.app.joined(who); this.app.changed(); return; }
      if (!id || this.conns.get(id) !== c) return; /* gone, or the room is closed: nothing they still send counts */ if (m.a) { const can = this.app.mayGuest(m.a), r = can ? this.app.world.act(String(m.a), m.p, id) : { no: 'host' }; this.app.after(); c.send({ r: m.i, v: r }); } if (m.m) { const w = this.players.get(id), q = pose(m.m); if (q) { w.pose = q; this.moved = true; } } if (m.t) this.said(id, clean(m.t, 120)); if (m.w) this.wave(id);
    }); const gone = () => { if (!id || !this.players.has(id)) return; const w = this.players.get(id); this.players.delete(id); this.conns.delete(id); this.app.world.act('left', {}, id); this.app.world.players = this.players.size + 1; this.app.world.crowd(this.app.world.players); this.cast({ players: this.list() }); this.app.left(w); this.app.changed(); }; c.on('close', gone); c.on('error', gone); c.on('iceStateChanged', (s) => { if (s === 'failed' || s === 'closed') gone(); if (s === 'failed') c.close(); });
  }
  list() { const m = this.app.look; return [{ id: 'host', name: m.name || 'Pickle', ink: m.ink, hat: m.hat }, ...[...this.players.values()].map(({ id, name, ink, hat }) => ({ id, name, ink, hat }))]; }
  cast(m, not) { for (const [id, c] of this.conns) if (id !== not && c.open) c.send(m); }
  said(id, t) { if (!t) return; if (this.role === 'host') { this.cast({ t, by: id }); this.app.said(id, t); } else this.c?.send({ t }); }
  wave(id) { if (this.role === 'host') { this.cast({ w: id }); this.app.waved(id); } else this.c?.send({ w: 1 }); }
  // What changed, a few times a second
  flush() { if (this.role !== 'host') return; const d = this.app.world.since(); if (Object.keys(d).length) this.cast({ d }); }
  event(e) { if (this.role === 'host') this.cast({ e }); }
  tell(p) { if (this.role === 'host') { const all = { host: p }; for (const [id, w] of this.players) if (w.pose) all[id] = w.pose; this.cast({ m: all }); } else if (this.c?.open) this.c.send({ m: p }); }
  // ---- as a guest
  // The host can be out of reach for a few seconds, so one "nobody there" says nothing: keep calling, also over a fresh line, and only then give up
  async join(code) {
    code = codeIn(code); if (!code) throw new Error('code'); const lines = [this.p = await this.peer()], miss = { n: 0, fresh: false }; return new Promise((ok, no) => {
      let won = null, over = false; const stop = () => { over = true; clearInterval(again); clearTimeout(t); this.quit = this.oops = null; }, fail = (e) => { if (over) return; stop(); for (const p of lines) p.destroy(); this.p = null; no(new Error(e)); }, t = setTimeout(() => fail(miss.n && !won ? 'code' : 'net'), 30000); this.quit = () => fail('net'); this.oops = (e) => { if (e.type === 'peer-unavailable' && ++miss.n >= 6 && !won) fail('code'); };
      const call = () => {
        if (over || won) return; const p = lines.findLast((x) => x.open); if (!p) return; const c = p.connect(PRE + code, { reliable: true }); if (!c) return;
        c.on('open', () => { if (over || won) return c.close(); won = c; const m = this.app.look; c.send({ hi: { name: m.name, ink: m.ink, hat: m.hat, v: this.app.version } }); });
        c.on('data', (m) => { if (c !== won) return; if (m.sorry) return fail(m.sorry); if (m.you) { if (over) return; stop(); this.p = p; for (const x of lines) if (x !== p) x.destroy(); this.role = 'guest'; this.c = c; this.me = m.you; this.code = code; this.app.visit(m.state); this.people(m.players); return ok(); } if (this.c !== c) return; /* not in that room yet, or not any more: it may never touch your own */ if (m.players) this.people(m.players); if (m.d) { this.app.world.apply(m.d); this.app.changed(m.d); } if (m.r) { this.wait.get(m.r)?.(m.v); this.wait.delete(m.r); } if (m.e) this.app.event(m.e); if (m.m) for (const id in m.m) if (id !== this.me) { const w = this.players.get(id), q = pose(m.m[id]); if (w && q) w.pose = q; } if (m.t) this.app.said(m.by, clean(m.t, 120)); if (m.w && m.w !== this.me) this.app.waved(m.w); });
        const gone = () => { if (this.role === 'guest') { if (this.c === c) this.lost(); } else if (c === won) won = null; }; c.on('close', gone); c.on('iceStateChanged', (s) => s === 'failed' && gone());
      };
      call(); const again = setInterval(() => { if (won) return; call(); if (miss.n && !miss.fresh) { miss.fresh = true; this.peer().then((p) => { if (over) p.destroy(); else { lines.push(p); call(); } }, () => 0); } }, 2500);
    });
  }
  people(l) { const m = new Map(); for (const x of l) if (x.id !== this.me) { const had = this.players.get(x.id); m.set(x.id, { ...had, id: x.id, name: clean(x.name), ink: x.ink | 0, hat: x.hat | 0 }); if (!had && this.said1) this.app.joined(m.get(x.id)); } for (const [id, w] of this.players) if (!m.has(id)) this.app.left(w); this.players = m; this.said1 = true; this.app.changed(); }
  ask(a, p) { return new Promise((ok) => { const i = ++this.n; this.wait.set(i, ok); this.c.send({ a, p, i }); setTimeout(() => { if (this.wait.delete(i)) ok({ no: 'net' }); }, 8000); }); }
  lost() { const was = this.role; this.end(); if (was === 'guest') this.app.home(true); }
  end() { this.quit?.(); clearInterval(this.watch); globalThis.removeEventListener?.('online', this.back); const p = this.p; if (this.role === 'host') { for (const id of this.players.keys()) this.app.world.act('left', {}, id); this.app.world.crowd(1); } this.role = 'solo'; this.code = ''; this.p = this.c = null; this.oops = null; this.said1 = false; for (const f of this.wait.values()) f({ no: 'net' }); this.wait.clear(); this.players.clear(); this.conns.clear(); this.app.world.players = 1; try { p?.destroy(); } catch { /* already gone */ } this.app.changed(); }
}
// The code in what somebody typed or pasted: also "code: abc 234"
export const codeIn = (x) => { const s = clean(x, 80).toUpperCase(), l = s.match(/\b[A-Z0-9]{6}\b/g)?.pop() || s.replace(/[^A-Z0-9]/g, ''); return l.length < 6 ? '' : l.slice(-6); };
const pose = (p) => Array.isArray(p) && p.length === 6 && p.slice(0, 4).every(Number.isFinite) ? [Math.max(-27, Math.min(130, p[0])), Math.max(-24, Math.min(80, p[1])), p[2], p[3], String(p[4] || '').slice(0, 8), p[5] ? 1 : 0] : null;
