// What a card is worth when the market price is missing or plainly broken.
// 1 looked up by hand (known.json)  2 the market price  3 between its peers and what sellers ask  4 the English print of the same card times how the two languages compare  5 the middle of its peers
import fs from 'node:fs';
const load = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')), KNOWN = load('./known.json').usd, saved = load('./asks.json'); let ASKS = saved.asks, ONLY = saved.only;
// A catalogue read after 29 December 2026 brings its own asking prices
export const useAsks = (raw) => { if (raw.asks) { ASKS = raw.asks; ONLY = raw.only; } };
export const onlyAsk = (id, p) => ONLY[id] && Math.abs(p - ONLY[id]) < ONLY[id] * .02;
const mid = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : 0; }, geo = (...x) => Math.exp(x.reduce((a, y) => a + Math.log(y), 0) / x.length), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// The dearer the English card, the further the Japanese one stays behind
const steep = (x) => x > 400 ? 400 * (x / 400) ** .8 : x;
const day = (s) => Date.parse(s) / 864e5, low = (k) => 'cur'.includes(k) && k.length === 1, bare = (n) => n.toLowerCase().replace(/ - .*| \(.*|delta species/g, '').replace(/[^a-z0-9]/g, '');
// Japanese class -> the English classes the same card can have
const SAME = { sr: ['fa', 'ur', 'sec', 'v', 'h'], srt: ['fa', 'ur'], hr: ['sec', 'hr', 'fa'], ur: ['sec', 'hr', 'ur', 'fa'], sh: ['sh', 'v', 'shh'], star: ['star'], sar: ['sir', 'altx', 'alt'], ar: ['ir'], h: ['h', 'v', 'sec', 'r'], v: ['v'], c: ['c', 'u', 'r', 'h'], u: ['u', 'c', 'r', 'h'], r: ['r', 'h', 'u', 'v'], rr: ['rr', 'v', 'h'], rrr: ['vmax', 'v'], sec: ['sec', 'v'], rad: ['shh', 'sec', 'rad'], shu: ['shu'], pri: ['pri'], ace: ['ace', 'v'] };
// What a star card costs next to an ordinary ultra rare; TCGplayer lists both as "Ultra Rare"
const NEW = new Set(['sm', 'swsh', 'sv', 'me']);
const isStar = (n) => / Star\b| ☆/.test(n) && !/Prism/.test(n);
export function repair(sets, log = {}) {
  // sets: [{ s, cards }], cards: [id, name, number, class, price or 0, reverse price]. Changes the prices in place and marks what is estimated in c[7]
  const mark = (c, p, why) => { c[4] = Math.max(.05, Math.round(p * 100) / 100); c[7] = 1; (log[why] ||= []).push(c); };
  const peers = (cards, c) => cards.filter((x) => x !== c && x[3] === c[3] && x[4] > 0 && !x[7] && isStar(x[1]) === isStar(c[1])).map((x) => x[4]), all = {};
  for (const { s, cards } of sets) for (const c of cards) if (c[4] > 0) (all[s.lang + s.era + c[3]] ||= []).push(c[4]);
  const level = (s, cards, c) => { const l = peers(cards, c); return l.length >= 4 ? mid(l) : isStar(c[1]) ? 0 : mid(all[s.lang + s.era + c[3]] || l) || (c[3] === 'v' ? mid(all[s.lang + s.era + 'h'] || []) : 0); };
  for (const { s, cards } of sets) for (const c of cards) {
    if (KNOWN[c[0]]) { c[4] = KNOWN[c[0]]; (log.known ||= []).push(c); continue; }
    const a = ASKS[c[0]]; if (!a || !c[4] || Math.abs(c[4] - a[0]) > a[0] * .3) continue; const l = level(s, cards, c); if (l && c[4] < l / 3) mark(c, clamp(geo(l, a[1] * .6), c[4], a[1]), 'glitch');
  }
  const en = new Map(); for (const { s, cards } of sets) if (s.lang === 'en') for (const c of cards) if (c[4] > 0) { const k = bare(c[1]); en.has(k) || en.set(k, []); en.get(k).push([day(s.on), c]); }
  // Two prints with the same name in one class are the plain full art and, after it, the alternate art
  const DUAL = { sr: ['fa', 'alt'], hr: ['sec', 'altx'] }, num = (c) => parseInt(String(c[2]).replace(/\D/g, '')) || 0, order = (l) => l.sort((a, b) => /^alt/.test(a[3]) - /^alt/.test(b[3]) || num(a) - num(b));
  const twins = new Map(); for (const { s, cards } of sets) if (s.lang === 'ja') for (const c of cards) {
    const star = isStar(c[1]), l = (en.get(bare(c[1])) || []).filter(([d, x]) => isStar(x[1]) === star && (star || d - day(s.on) > -60 && d - day(s.on) < 500)), near = (m) => { const d = m.reduce((a, b) => Math.abs(a[0] - day(s.on) - 90) < Math.abs(b[0] - day(s.on) - 90) ? a : b)[0]; return order(m.filter((x) => x[0] === d).map((x) => x[1])); };
    const mine = order(cards.filter((x) => x[3] === c[3] && bare(x[1]) === bare(c[1]))), end = mine.length - 1 - mine.indexOf(c);
    for (const k of s.era === 'swsh' && DUAL[c[3]] ? [DUAL[c[3]], ...SAME[c[3]]] : SAME[c[3]] || [c[3]]) { const m = l.filter(([, x]) => Array.isArray(k) ? k.includes(x[3]) : x[3] === k); if (!m.length) continue; const n = near(m); twins.set(c, mine.length > 1 ? n[Math.max(0, n.length - 1 - end)] : n[0]); break; }
  }
  const twin = (s, c) => twins.get(c);
  const R = {}; for (const { s, cards } of sets) if (s.lang === 'ja') for (const c of cards) { const t = c[4] > 0 && c[3] !== 'mir' && twin(s, c); if (t && t[4] > .5) (R[s.era + low(c[3])] ||= []).push(c[4] / t[4]); }
  const ratio = (s, c) => clamp(mid(R[s.era + low(c[3])] || [.7]), .3, 1.4);
  for (const { s, cards } of sets) for (const c of cards) {
    if (c[4] > 0 && onlyAsk(c[0], c[4]) && !KNOWN[c[0]] && !c[7]) { // Nobody sold one lately: asking prices run high, and a lone one can be a dream
      const l = level(s, cards, c), t = s.lang === 'ja' && twin(s, c), e = t && steep(t[4] * ratio(s, c)), v = c[4] * .8; mark(c, e && v > e * 5 ? geo(v, e) : !e && l && v > l * 12 ? geo(v, l * 3) : v, 'asked'); continue; }
    if (c[4] > 0) { // One lone sale far above everything around it and above its English print
      if (s.lang !== 'ja' || KNOWN[c[0]] || c[4] < 100 || NEW.has(s.era)) continue; const l = level(s, cards, c), t = twin(s, c); if (l && (c[4] > l * 12 && c[3] === 'mir' || t && c[4] > l * 12 && c[4] > t[4] * 8)) mark(c, Math.max(l * 3, t ? t[4] * ratio(s, c) * 2 : 0, Math.min(geo(c[4], l), 150)), 'high'); continue; }
    const l = level(s, cards, c), t = twin(s, c), same = c[3] === 'mir' ? cards.find((x) => x[3] !== 'mir' && bare(x[1]) === bare(c[1]) && x[4] > 0 && !x[7]) : 0;
    if (same) mark(c, clamp(geo(same[4] * 2.5, l), same[4] * 1.2, same[4] * 8), 'mirror'); else if (t) { const e = steep(t[4] * ratio(s, c)); mark(c, !l ? e : c[3] === 'mir' ? geo(e * 2.5, l) : t[4] > 60 ? e : geo(e, e, l), 'twin'); } else mark(c, l || (isStar(c[1]) ? 500 : 1), 'peers');
  }
  // A reverse holo is not worth a fraction of the plain card
  for (const { cards } of sets) for (const c of cards) if (c[5] && c[4] > 8 && c[5] < c[4] * .25) c[5] = Math.round(c[4] * 60) / 100;
  return log;
}
