// Playing together: the room of one player, open for friends with the code. The game runs on the host's computer; friends' computers
// ask it to do things and get told what changed. They find each other through the free PeerJS server and then talk straight to each other.
// Not every router allows that, and that server is not always there: then it goes through our own server (relay.js).
import { Peer } from 'peerjs';
import { Door, knock, relayOn } from './relay.js'; import { pack, unpack } from './spare.js';
const AZ = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PRE = 'mrpickle-riproom3d-v1-', MAX = 8; export const clean = (s, n = 16) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
export class Net {
  constructor(app) { this.app = app; this.role = 'solo'; this.players = new Map(); this.conns = new Map(); this.wait = new Map(); this.late = new Map(); this.n = 0; this.opt = globalThis.RIP_PEER || {}; }
  get on() { return this.role !== 'solo'; }
  peer(id) { return new Promise((ok, no) => { const o = { debug: 0, config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }, ...this.opt }, p = id ? new Peer(id, o) : new Peer(o); const t = setTimeout(() => { p.destroy(); no(new Error('net')); }, 15000); let up = false; p.on('open', () => { up = true; clearTimeout(t); ok(p); }); p.on('error', (e) => { clearTimeout(t); if (!up) p.destroy(); no(e); if (up) this.oops?.(e); }); }); }
  async host() {
    if (this.role === 'host') return this.code; let peer = null; for (let i = 0; i < 4 && !peer; i++) {
      // One of the two ways in is enough to open the room; the other one keeps trying
      const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => AZ[b % AZ.length]).join(''), door = relayOn() ? new Door(code, (c) => this.role === 'host' ? this.greet(c) : c.close()) : null, P = this.peer(PRE + code).catch((e) => e);
      const p = await (door ? Promise.race([P, door.ready.then((up) => up ? new Promise((r) => { setTimeout(r, 4000); }) : P)]) : P), d = p instanceof Error && await door?.ready; if (p?.type === 'unavailable-id' || door?.taken) { door?.close(); P.then((q) => q.destroy?.()); continue; }
      if (p instanceof Error && !d) { door?.close(); throw p; } this.door = door; this.code = code; peer = P; } if (!peer) throw new Error('net');
    this.app.world.rename(this.me || 'me', 'host'); this.role = 'host'; this.me = 'host'; this.app.world.since(true); this.adopt(peer); clearInterval(this.watch); this.watch = setInterval(() => this.stay(), 2000); globalThis.addEventListener?.('online', this.back ||= () => { if (this.role === 'host' && this.p?.open) this.p.disconnect(); this.stay(); }); this.app.changed(); return this.code;
  }
  // Friends can only find the room while the line to the server is open. It drops now and then (wifi, sleep): open it again, with the same code. Who is inside notices nothing
  adopt(P) { const code = this.code; this.busy = true; P.then((q) => { if (!(q instanceof Error)) { if (this.role !== 'host' || this.code !== code) return q.destroy(); this.p = q; q.on('connection', (c) => this.greet(c)); } }, () => 0).then(() => setTimeout(() => { this.busy = false; }, this.p ? 0 : 15000)); }
  stay() { if (this.role !== 'host') return clearInterval(this.watch); const p = this.p; if (!p || p.destroyed) { if (!this.busy) this.adopt(this.peer(PRE + this.code)); return; } if (!p.disconnected) return; try { p.reconnect(); } catch { /* again in a moment */ } }
  greet(c) {
    let id = null; const bad = setTimeout(() => !id && c.close(), 20000); c.on('data', (m) => {
      if (!m || typeof m !== 'object') return; if (m.hi && !id && this.role === 'host') { if (m.hi.v !== this.app.version) { c.send({ sorry: 'version' }); return setTimeout(() => c.close(), 500); } if (this.players.size >= MAX - 1) { c.send({ sorry: 'full' }); return setTimeout(() => c.close(), 500); } clearTimeout(bad); id = 'p' + (++this.n) + Math.random().toString(36).slice(2, 6); const who = { id, name: clean(m.hi.name) || 'Pickle', ink: Math.abs(m.hi.ink | 0) % 8, hat: Math.abs(m.hi.hat | 0) % 6 }; this.players.set(id, who); this.app.world.players = this.players.size + 1; this.app.world.crowd(this.app.world.players); this.flush(); this.enter(id, c, gone); this.cast({ players: this.list() }); this.app.world.players = this.players.size + 1; this.app.joined(who); this.app.changed(); return; }
      if (!id || this.conns.get(id) !== c) return; /* gone, or the room is closed: nothing they still send counts */ if (typeof m.a === 'string') { const can = this.app.mayGuest(m.a, m.p), r = can ? this.app.world.act(String(m.a), m.p, id) : { no: 'host' }; const d = this.app.after(); this.app.friendDid?.(d, m.p); c.send({ r: m.i, v: r }); } if (m.m) { const w = this.players.get(id), q = pose(m.m); if (q) { w.pose = q; this.moved = true; } } if (m.t) this.said(id, clean(m.t, 120)); if (m.w) this.wave(id);
    }); const gone = () => { if (!id || !this.players.has(id)) return; const w = this.players.get(id); this.players.delete(id); this.conns.delete(id); this.late.delete(id); this.app.world.act('left', {}, id); this.app.world.players = this.players.size + 1; this.app.world.crowd(this.app.world.players); this.cast({ players: this.list() }); this.app.left(w); this.app.changed(); }; c.on('close', gone); c.on('error', gone); c.on('iceStateChanged', (s) => { if (s === 'failed' || s === 'closed') gone(); if (s === 'failed') c.close(); });
    fell(c, () => { gone(); c.close(); });
  }
  // The room for a friend who walks in. As text and pressed small by the browser itself: PeerJS would walk past every number in it, and the host's game stood still for that long.
  // Pressing takes a moment. What changes meanwhile is not in that text any more, so it waits here, as it was then, and goes right after the room. Only then does the friend count
  enter(id, c, gone) { const late = [], players = this.list(); this.late.set(id, late); pack(JSON.stringify(this.app.world.s)).then((state) => { if (this.late.get(id) !== late) return; this.late.delete(id); c.send({ you: id, state, players }); this.conns.set(id, c); for (const m of late) c.send(JSON.parse(m)); }).catch(() => { gone(); c.close(); }); }
  list() { const m = this.app.look; return [{ id: 'host', name: m.name || 'Pickle', ink: m.ink, hat: m.hat }, ...[...this.players.values()].map(({ id, name, ink, hat }) => ({ id, name, ink, hat }))]; }
  cast(m, not) { for (const [id, c] of this.conns) if (id !== not && c.open) c.send(m); if (this.late.size) { const s = JSON.stringify(m); for (const [id, l] of this.late) if (id !== not) l.push(s); } }
  said(id, t) { if (!t) return; if (this.role === 'host') { this.cast({ t, by: id }); this.app.said(id, t); } else this.c?.send({ t }); }
  wave(id) { if (this.role === 'host') { this.cast({ w: id }); this.app.waved(id); } else this.c?.send({ w: 1 }); }
  // What changed, a few times a second
  flush() { if (this.role !== 'host') return; const d = this.app.world.since(); if (Object.keys(d).length) this.cast({ d }); return d; }
  event(e) { if (this.role === 'host') this.cast({ e }); }
  tell(p) { if (this.role === 'host') { const all = { host: p }; for (const [id, w] of this.players) if (w.pose) all[id] = w.pose; this.cast({ m: all }); } else if (this.c?.open) this.c.send({ m: p }); }
  // ---- as a guest
  // First the direct way, for a few seconds alone because it is the fastest one; then also through our server. The host can be out of reach
  // for a moment, so one "nobody there" says nothing: keep calling, and only then give up
  join(code) {
    code = codeIn(code); if (!code) return Promise.reject(new Error('code')); const lines = [], by = new Map(), miss = { p: 0, r: 0 }, from = Date.now(); return new Promise((ok, no) => {
      let won = null, over = false, busy = false, late = null; /* news that came while the room is still being unpacked */ const stop = () => { over = true; clearInterval(again); clearTimeout(t); this.quit = this.oops = null; for (const c of [...by.keys()]) if (c !== won) c.close(); for (const p of lines) if (p !== by.get(won)) p.destroy(); }, fail = (e) => { if (over) return; const c = won; won = null; stop(); c?.close(); no(new Error(e)); }, t = setTimeout(() => fail((miss.p || miss.r) && !won ? 'code' : 'net'), 35000); this.quit = () => fail('net');
      const none = () => { if (!won && (relayOn() ? miss.r >= 3 && (miss.p >= 3 || !lines.length) : miss.p >= 6)) fail('code'); }; this.oops = (e) => { if (e.type === 'peer-unavailable') { miss.p++; none(); } };
      const use = (c, p) => {
        by.set(c, p);
        c.on('open', () => { if (over || won) return c.close(); won = c; const m = this.app.look; c.send({ hi: { name: m.name, ink: m.ink, hat: m.hat, v: this.app.version } }); });
        const enter = (m, state) => { stop(); this.p = p; this.role = 'guest'; this.c = c; this.me = m.you; this.code = code; try { this.app.visit(state); this.people(m.players); ok(); } catch (e) { /* half a room is no room: say so, and go home */ console.error(e); no(new Error('net')); this.lost(); } }, here = () => c === won && !over;
        const hear = (m) => { if (c !== won) return; if (m.sorry) return fail(m.sorry); if (m.you) { if (over || late) return; const l = late = []; unpack(m.state).then(JSON.parse).then((s) => { if (late === l) late = null; if (!here()) return; enter(m, s); for (const x of l) try { hear(x); } catch (e) { console.error(e); /* only this one is lost, as with news that comes later */ } }, () => here() && fail('net')); return; } if (late && !over) return late.push(m); if (this.c !== c) return; /* not in that room yet, or not any more: it may never touch your own */ if (m.players) this.people(m.players); if (m.d) { this.app.world.apply(m.d); this.app.changed(m.d); } if (m.r) { this.wait.get(m.r)?.(m.v); this.wait.delete(m.r); } if (m.e) this.app.event(m.e); if (m.m) for (const id in m.m) if (id !== this.me) { const w = this.players.get(id), q = pose(m.m[id]); if (w && q) w.pose = q; } if (m.t) this.app.said(m.by, clean(m.t, 120)); if (m.w && m.w !== this.me) this.app.waved(m.w); }; c.on('data', hear);
        const gone = () => { if (this.role === 'guest') { if (this.c === c) this.lost(); } else { by.delete(c); if (c === won) won = late = null; } }; c.on('close', gone); c.on('iceStateChanged', (s) => s === 'failed' && gone());
        fell(c, gone);
      };
      const call = () => { const p = lines.findLast((x) => x.open), c = p?.connect(PRE + code, { reliable: true }); if (c) use(c, p); }, fresh = () => { if (busy || over) return; busy = true; this.peer().then((p) => { if (over) p.destroy(); else { lines.push(p); if (!won) call(); } }, () => 0).then(() => { busy = false; }); };
      const round = () => { const c = knock(code); use(c, null); c.on('close', (x) => { if (x === 4004) { miss.r++; none(); } if (x === 4008) fail('full'); }); };
      let n = 0; const again = setInterval(() => { if (won) return; n++; if (relayOn() && Date.now() - from > 3500 && ![...by.values()].includes(null)) round(); call(); if (n % 4 === 0 && lines.length < 3) fresh(); }, 2000); fresh();
    });
  }
  people(l) { const m = new Map(); for (const x of l) if (x.id !== this.me) { const had = this.players.get(x.id); m.set(x.id, { ...had, id: x.id, name: clean(x.name), ink: x.ink | 0, hat: x.hat | 0 }); if (!had && this.said1) this.app.joined(m.get(x.id)); } for (const [id, w] of this.players) if (!m.has(id)) this.app.left(w); this.players = m; this.said1 = true; this.app.changed(); }
  ask(a, p) { return new Promise((ok) => { const i = ++this.n; this.wait.set(i, ok); this.c.send({ a, p, i }); setTimeout(() => { if (this.wait.delete(i)) ok({ no: 'net' }); }, 8000); }); }
  lost() { const was = this.role; this.end(); if (was === 'guest') this.app.home(true); }
  end() { this.quit?.(); const c = this.c, door = this.door; this.door = null; clearInterval(this.watch); globalThis.removeEventListener?.('online', this.back); const p = this.p; if (this.role === 'host') { for (const id of this.players.keys()) this.app.world.act('left', {}, id); this.app.world.crowd(1); } if (this.role === 'guest') this.me = null; /* that name was yours in their room only */ this.role = 'solo'; this.code = ''; this.p = this.c = null; this.oops = null; this.said1 = false; for (const f of this.wait.values()) f({ no: 'net' }); this.wait.clear(); this.players.clear(); this.conns.clear(); this.late.clear(); this.app.world.players = 1; door?.close(); try { c?.close(); p?.destroy(); } catch { /* already gone */ } this.app.changed(); }
}
// Somebody whose computer or wifi just stops never says goodbye. PeerJS may then hear no more than "disconnected"; that the line really failed is told here, after some twenty seconds. A line through our own server has none of this, and says it by closing
const fell = (c, f) => { const l = c.peerConnection; l?.addEventListener('connectionstatechange', () => l.connectionState === 'failed' && f()); };
// The code in what somebody typed or pasted: also "code: abc 234"
export const codeIn = (x) => { const s = clean(x, 80).toUpperCase(), l = s.match(/\b[A-Z0-9]{6}\b/g)?.pop() || s.replace(/[^A-Z0-9]/g, ''); return l.length < 6 ? '' : l.slice(-6); };
const pose = (p) => Array.isArray(p) && p.length === 6 && p.slice(0, 4).every(Number.isFinite) ? [Math.max(-27, Math.min(130, p[0])), Math.max(-24, Math.min(80, p[1])), p[2], p[3], String(p[4] || '').slice(0, 8), p[5] ? 1 : 0] : null;
