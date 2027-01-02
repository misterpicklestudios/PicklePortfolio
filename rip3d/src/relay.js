// The way round, for players whose computers cannot reach each other directly: through a room on the studio's own server (rip/server/src/room.js there).
// A Line does what a PeerJS connection does here: open, send, close, and the events open, data and close.
const URL0 = 'wss://riproom.misterpicklesstudios.workers.dev/v1/room', PART = 3e5, at = (code, key) => `${globalThis.RIP_RELAY ?? URL0}?code=${code}${key ? '&key=' + key : ''}`; export const relayOn = () => globalThis.RIP_RELAY !== '';
class Line {
  constructor(put, end) { this.f = {}; this.open = false; this.put = put; this.end = end; this.buf = ''; }
  on(e, f) { (this.f[e] ||= []).push(f); return this; } emit(e, x) { for (const f of this.f[e] || []) f(x); }
  // Long messages go in parts: '>' there is more, '=' that was it
  send(m) { if (!this.open) return; const s = JSON.stringify(m); for (let i = 0; i < s.length; i += PART) this.put((i + PART < s.length ? '>' : '=') + s.slice(i, i + PART)); }
  got(s) { this.buf += s.slice(1); if (this.buf.length > 2e7) return this.close(); if (s[0] !== '=') return; let m; try { m = JSON.parse(this.buf); } catch { m = null; } this.buf = ''; if (m) this.emit('data', m); }
  close() { this.end?.(); this.shut(); } shut(code) { if (this.gone) return; this.gone = true; this.open = false; this.emit('close', code); }
}
// Both sides ask now and then whether the line is alive: a dead one does not always say so
const beat = (ws, dead) => { let last = performance.now(); const t = setInterval(() => { if (performance.now() - last > 30000) { clearInterval(t); dead(); return; } if (ws.readyState === 1) ws.send('.'); }, 8000); ws.addEventListener('message', () => { last = performance.now(); }); ws.addEventListener('close', () => clearInterval(t)); return () => clearInterval(t); };
// A friend walks to the room. Closes with 4004 when nobody has that room open
export function knock(code) {
  let ws; const l = new Line((s) => ws.readyState === 1 && ws.send(s), () => ws.close()); try { ws = new WebSocket(at(code)); } catch { setTimeout(() => l.shut(0)); return l; } beat(ws, () => { ws.close(); l.shut(0); });
  ws.onmessage = ({ data: s }) => { if (s === '!') { l.open = true; l.emit('open'); } else if (s !== '.') l.got(s); }; ws.onclose = (e) => l.shut(e.code); return l;
}
// The host keeps the door open. ready: true when the room is there, false when somebody else has this code or the server cannot be reached
export class Door {
  constructor(code, come) { this.code = code; this.come = come; this.key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''); this.lines = new Map(); this.ready = new Promise((r) => { this.up = r; }); this.t = setTimeout(() => this.up(false), 9000); this.dial(); }
  dial() {
    if (this.shut) return; let ws; try { ws = this.ws = new WebSocket(at(this.code, this.key)); } catch { return this.up(false); } const again = () => { if (this.ws !== ws || this.shut) return; this.ws = null; setTimeout(() => this.dial(), 2000); }; beat(ws, () => { ws.close(); again(); });
    ws.onmessage = ({ data: s }) => { if (s === '.') return; const i = s.indexOf('\n'); if (i > 0) return this.lines.get(s.slice(0, i))?.got(s.slice(i + 1)); const id = s.slice(1); if (s[0] === '+') this.add(id); else if (s[0] === '-') this.drop(id); else if (s[0] === '*') { const here = new Set(id ? id.split(',') : []); for (const k of [...this.lines.keys()]) if (!here.has(k)) this.drop(k); for (const k of here) if (!this.lines.has(k)) this.put('-' + k); clearTimeout(this.t); this.up(true); } };
    ws.onclose = (e) => { if (e.code === 4009) { this.up(false); this.shut = this.taken = true; } again(); };
  }
  put(s) { if (this.ws?.readyState === 1) this.ws.send(s); }
  add(id) { const l = new Line((s) => this.put(id + '\n' + s), () => { this.lines.delete(id); this.put('-' + id); }); l.open = true; this.lines.set(id, l); this.come(l); }
  drop(id) { const l = this.lines.get(id); this.lines.delete(id); l?.shut(); }
  close() { this.shut = true; clearTimeout(this.t); for (const id of [...this.lines.keys()]) this.drop(id); this.ws?.close(); this.ws = null; }
}
