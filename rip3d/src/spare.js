// The save on this computer, and the spare copies of it. A save that is damaged is never written over: it is put aside, and the newest good copy opens
export const SAVE = 'pickle.rip3d'; const COPY = 'pickle.rip3d.copy.', BAD = 'pickle.rip3d.bad.', MOST = 5, ROOM = 2e6; // ROOM: letters all copies may take together. The browser gives about five million for everything
const LS = () => globalThis.localStorage, obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x), full = (e) => /quota/i.test(`${e?.name} ${e?.message}`), json = (t) => { try { return JSON.parse(t); } catch { return null; } };
export const pack = async (s) => { const b = new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return 'RIP3D.' + btoa(o); };
export const unpack = async (s) => { s = s.trim(); if (!s.startsWith('RIP3D.')) throw new Error('save'); const b = Uint8Array.from(atob(s.slice(6)), (c) => c.charCodeAt(0)); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); };

// ---- is this a save the game can play on with? This file knows as little as it can about what is inside: a save may change with every version.
// So the game itself opens it, converts it if it is old, and then every part must be the same kind of thing (a list, a group) as in a new game
export const like = (s) => obj(s) && Number.isFinite(s.cash) && obj(s.c) && obj(s.w);
let make = null, locked = false; const LISTS = ['packs', 'slabs', 'at', 'parcels', 'furn', 'list', 'out'], kinds = (a, b) => Object.keys(b).every((k) => Array.isArray(b[k]) ? Array.isArray(a[k]) && (!LISTS.includes(k) || a[k].every(obj)) : !obj(b[k]) || obj(a[k]));
const opens = (t) => { try { return make(JSON.parse(t)).s; } catch { return null; } }, good = (t) => { if (!like(json(t))) return false; const a = opens(t), b = make(null).s; return !!a && kinds(a, b) && kinds(a.w, b.w); };

// ---- the copies: newest first. What they are is remembered, because a page on the computer asks for it often
let list = null; const keys = (p) => { const l = []; for (let i = 0; i < LS().length; i++) { const k = LS().key(i); if (k.startsWith(p)) l.push(k); } return l.sort((a, b) => b.slice(p.length) - a.slice(p.length)); };
export const copies = () => list ||= keys(COPY).flatMap((key) => { const v = LS().getItem(key), o = json(v); return obj(o) && typeof o.x === 'string' && Number.isFinite(o.at) ? [{ key, at: o.at, day: o.day, cash: o.cash, packs: o.packs, hand: o.hand, size: v.length }] : []; });
const textOf = async (c) => unpack(json(LS().getItem(c.key)).x), drop = (key) => { LS().removeItem(key); list = null; }, dayOf = (at) => new Date(at).toDateString();
// Always, and what matters most first: the newest, the last one from before you loaded another save yourself, the one with the most packs ripped (who starts over twice on a day still has the long game), and the second newest
const always = (l) => new Set([l[0], l.find((c) => c.hand), l.reduce((a, c) => ((c.packs || 0) > (a?.packs || 0) ? c : a), null), l[1]].filter(Boolean)), worth = (l) => [...new Set([...always(l), ...l])];
// Which ones stay: those, and the last one of each day before that
export const keepers = (l) => { const out = new Set(), must = always(l); let size = 0; for (const c of worth(l)) { if (!must.has(c) && l.find((x) => dayOf(x.at) === dayOf(c.at)) !== c || out.size >= MOST || out.size && size + c.size > ROOM) continue; size += c.size; out.add(c); } return l.filter((c) => out.has(c)); };
// Gives true when there is a copy of this game, false when there is no room for one. A game that was never played needs none
export async function copy(text, hand) {
  const s = json(text); if (!like(s)) return false; if (s.st?.packs === 0 && obj(s.w.n) && !s.w.n.order) return true; const x = await pack(text), last = copies()[0]; if (last && json(LS().getItem(last.key))?.x === x && (last.hand || !hand)) return true;
  const at = Math.max(Date.now(), (last?.at || 0) + 1), v = JSON.stringify({ at, day: Math.floor((s.w.min || 0) / 1440) + 1, cash: s.cash, packs: s.st?.packs || 0, hand: hand ? 1 : undefined, x });
  for (;;) try { LS().setItem(COPY + at, v); break; } catch (e) { const l = copies(); if (!full(e) || l.length < 2) { console.warn(e); return false; } drop(worth(l).at(-1).key); }
  list = null; const stay = new Set(keepers(copies())); for (const c of copies()) if (!stay.has(c)) LS().removeItem(c.key); list = null; return true;
}
// Writes the save. The game of now goes first: without room for it, the copies that matter least make way
export function store(text) { if (locked) return true; for (;;) try { LS().setItem(SAVE, text); return true; } catch (e) { const k = full(e) && (worth(copies()).at(-1)?.key || keys(BAD).at(-1)); if (!k) { console.warn(e); return false; } drop(k); } }

// ---- a damaged save, as it was found
async function aside(text) { const l = keys(BAD), v = JSON.stringify({ x: await pack(text) }); if (l.some((k) => LS().getItem(k) === v)) return; const k = BAD + Math.max(Date.now(), ...l.map((q) => +q.slice(BAD.length) + 1)); try { LS().setItem(k, v); } catch { LS().removeItem(SAVE); try { LS().setItem(k, v); } catch (e) { LS().setItem(SAVE, text); throw e; } } for (const q of l.slice(1)) LS().removeItem(q); }
export const damaged = async () => { const k = keys(BAD)[0], o = k && json(LS().getItem(k)); return o ? unpack(o.x) : ''; };
export const hasBad = () => keys(BAD).length > 0;

// ---- when the game starts: afterwards there is a good save, or none. now.how: '' all well, 'copy' a spare one opened (now.c), 'none' there was none to open
export const now = { how: '', c: null };
export async function start(mk) {
  make = mk; const raw = LS().getItem(SAVE); if (raw == null) return; if (good(raw)) { await copy(raw).catch((e) => console.warn(e)); return; }
  for (const c of copies()) { const t = await textOf(c).catch(() => ''); if (!good(t)) continue; await aside(raw); store(t); now.how = 'copy'; now.c = c; return; }
  if (obj(json(raw)) && opens(raw)) return; // something is odd, but the game can go on with it, as it always did
  await aside(raw); LS().removeItem(SAVE); now.how = 'none';
}
// Another save instead of this one: is it good, then the game of now becomes a copy, and only then it changes. After this nothing is written until the game starts again.
// Making room for it throws older copies away: when it does not fit after all, everything is put back as it was
const all = () => [SAVE, ...keys(COPY), ...keys(BAD)].map((k) => [k, LS().getItem(k)]).filter((x) => x[1] != null);
export async function swap(text, mine) {
  if (!good(text)) throw new Error('save'); const was = all();
  try { if (mine != null) { if (like(json(mine))) { if (!await copy(mine, true)) throw new Error('room'); } else await aside(mine); } if (!store(text)) throw new Error('room'); locked = true; } catch (e) { for (const [k] of all()) LS().removeItem(k); for (const [k, v] of was) LS().setItem(k, v); list = null; throw e; }
}
export async function back(c, mine) { return swap(await textOf(c).catch(() => ''), mine); }
// Starting over: you asked for it twice, so it also goes on when there is no room for a copy
export async function over(mine) { try { if (like(json(mine))) await copy(mine, true); else await aside(mine); } catch (e) { console.warn(e); } LS().removeItem(SAVE); locked = true; }
