// Photos come from the internet, and sometimes they do not: no internet, a photo that does not exist, a server that has had enough of us. Asking again at once helps nobody.
// So an address that failed waits: a quarter of a minute, then one, four and fifteen minutes. Was everything gone, and something comes again? Then the internet is back, and nobody has to wait any longer
const M = new Map(), WAIT = [15, 60, 240, 900], now = () => performance.now(); let miss = 0, timer = 0, due = 0, try1 = 0; export const back = { f: null }; // f: asks again for what is missing in the room
const later = (ms) => { if (timer && due <= now() + ms) return; clearTimeout(timer); due = now() + ms; timer = setTimeout(() => { timer = 0; if (miss > 2) { let n = 4; for (const e of M.values()) { if (!n--) break; e.until = 0; } later(Math.min(120, 30 * 2 ** try1++) * 1000); } back.f?.(); let soon = Infinity; for (const e of M.values()) if (e.until > now()) soon = Math.min(soon, e.until); if (soon < Infinity) later(soon - now() + 500); /* and then whoever is next: there is only one clock for all of them */ }, ms); }; // nothing at all comes: the four that waited longest may look whether the internet is back, every two minutes at most
// Somebody needs it now: out of the queue, and not longer than this: twelve seconds of silence, six when the line said nothing before, half a minute in any case
export function hurry(u, p) { const k = Q.findIndex((q) => q.u === u); if (k >= 0) Q.splice(k, 1)[0].go(); const from = now(), limit = silent ? 6e3 : 12e3; return new Promise((ok, no) => { const t = setInterval(() => { const at = now(); if (at - Math.max(from, sign) < limit && at - from < 3e4) return; clearInterval(t); no(new Error('image ' + u)); }, 500); p.then((i) => { clearInterval(t); ok(i); }, (e) => { clearInterval(t); no(e); }); }); }
// Given up on, but perhaps only late: two of those stay on the line for at most two minutes, those of the desk before others. What still comes is there at once the next time somebody asks
const L = new Map(), drop = (u) => { const e = L.get(u); if (!e) return; L.delete(u); clearTimeout(e.t); if (!e.ok) { e.i.onload = e.i.onerror = null; e.i.src = ''; } };
function stay(u, i, first) { if (L.has(u)) return false; if (L.size > 1) { const o = [...L].find(([, e]) => e.ok || (first && !e.first)); if (!o) return false; drop(o[0]); } const e = { i, first, ok: false, t: setTimeout(() => drop(u), 12e4) }; L.set(u, e); i.onload = () => { e.ok = true; silent = false; came(u); later(0); }; i.onerror = () => drop(u); return true; }
// How a photo is asked for. Six at a time, and two when the line is bad, so that something arrives at all. Its time only counts while nothing comes in, not for this photo and not for any other: a slow line that works gets every photo
const Q = []; let on = 0, most = 6, sign = -1e9, silent = false; const next = () => { while (on < most && Q.length) Q.shift().go(); };
// first: somebody waits for it with a pack in front of them. It does not stand in the queue, and after twelve seconds of silence, or six when the line said nothing before, they go on without it
// low: the logos on the binders, two hundred of them: behind everything else
export function load(u, first, low) {
  const l = L.get(u); if (l?.ok) { drop(u); return Promise.resolve(l.i); }
  return new Promise((ok, no) => {
    const go = () => {
      on++; const i = new Image(), from = now(), limit = first ? silent ? 6e3 : 12e3 : Math.min(60, 12 * (1 + (M.get(u)?.n || 0))) * 1000, end = () => { clearInterval(t); i.onload = i.onerror = null; on--; }, bad = () => { failed(u); no(new Error('image ' + u)); next(); };
      const t = setInterval(() => { if (now() - Math.max(from, sign) < limit) return; end(); if (!stay(u, i, first)) i.src = ''; /* or it keeps a place on the line */ silent = true; most = 2; for (const q of Q.splice(0)) q.off(); bad(); }, 500);
      i.onload = () => { end(); drop(u); silent = false; most = Math.min(6, most + 1); came(u); ok(i); next(); }; i.onerror = () => { end(); sign = now(); bad(); }; i.crossOrigin = 'anonymous'; if (first) i.fetchPriority = 'high'; i.src = u;
    };
    const k = Q.findIndex((q) => q.low); if (first || on < most) go(); else Q.splice(low || k < 0 ? Q.length : k, 0, { u, go, low, off: () => { const e = M.get(u) || { n: 0 }; e.until = now() + 15e3; M.set(u, e); no(new Error('image ' + u)); } });
  });
}
export const held = (u) => (M.get(u)?.until ?? 0) > now();
export function failed(u) { const e = M.get(u) || { n: 0 }, ms = WAIT[Math.min(e.n, 3)] * 1000; e.n++; e.until = now() + ms; M.delete(u); M.set(u, e); if (M.size > 3000) M.delete(M.keys().next().value); miss++; later(ms + 500); }
let freed = -1e9, again = 0;
export function came(u) { sign = now(); M.delete(u); const gone = miss > 2; miss = try1 = 0; if (gone && !again) { const go = () => { again = 0; freed = now(); free(4); }, ms = freed + 6e4 - now(); if (ms > 0) again = setTimeout(go, ms); else go(); } } // once a minute at most: between photos that do not exist, or with a server that refuses half, it looks like this all the time
// most: who failed more often than this waits on, so a photo that does not exist is not asked for each time
export function free(most = 1e9) { for (const e of M.values()) if (e.n <= most) e.until = 0; later(0); }
// Asks for them, a few at a time. l: functions that give true when it came. Did all of the first few fail, then the rest need not try either
export async function few(l, n = 4) { let any = false; while (l.length) { const r = await Promise.all(l.splice(0, n).map((f) => f())); if (!r.some(Boolean)) break; any = true; } return any; }
