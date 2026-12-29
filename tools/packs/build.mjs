// node build.mjs raw.json tcgdex-folder site/rip/data
// Turns the catalogue into what the game reads: index.json (sets and products) and one file per set with its cards.
import fs from 'node:fs'; import path from 'node:path';
const [rawFile, dex, out] = process.argv.slice(2), raw = JSON.parse(fs.readFileSync(rawFile, 'utf8')); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const cut = (x) => Math.round(x * 100) / 100, eraOf = (d, n) => d >= '2025-09' ? 'me' : d >= '2023-03' ? 'sv' : d >= '2020-02' ? 'swsh' : d >= '2017-02' ? 'sm' : d >= '2014-02' ? 'xy' : d >= '2011-04' ? 'bw' : d >= '2010-02' ? 'hgss' : d >= '2007-05' ? 'dp' : d >= '2003-06' ? 'ex' : d >= '2002-09' ? 'ecard' : 'wotc';
const PART = { 24541: [], 24722: [/30th Celebration Classic/], 17688: [/Galarian Gallery/], 3170: [/Silver Tempest Trainer/], 3118: [/Lost Origin Trainer/], 3040: [/Astral Radiance Trainer/], 2948: [/Brilliant Stars Trainer/], 2867: [/Celebrations: Classic/], 2754: [/Shining Fates: Shiny/], 2480: [/Hidden Fates: Shiny/] };
const DIRECT = { Common: 'c', Uncommon: 'u', Rare: 'r', 'Holo Rare': 'h', 'Illustration Rare': 'ir', 'Double Rare': 'rr', 'Special Illustration Rare': 'sir', 'ACE SPEC Rare': 'ace', 'Rare Ace': 'ace', 'Shiny Rare': 'sh', 'Shiny Ultra Rare': 'shu', 'Amazing Rare': 'amz', 'Radiant Rare': 'rad', 'Prism Rare': 'pri', 'Rare BREAK': 'brk', 'Shiny Holo Rare': 'shh', 'Classic Collection': 'cc', 'Pikachu Rare': 'pik', 'Futuristic Rare': 'fut', 'RGB Rare': 'rgb', 'Black White Rare': 'bwr', 'Mega Attack Rare': 'mar', 'Mega Hyper Rare': 'mhr', 'Rainbow Rare': 'sec', 'Secret Rare': 'sec',
  'Super Rare': 'sr', 'Super Rare Holo': 'sr', 'Special Art Rare': 'sar', 'Art Rare': 'ar', 'Mega Ultra Rare': 'mur', 'Triple Rare': 'rrr', Kagayaku: 'rad', Shining: 'rad', 'Character Rare': 'chr', 'Character Super Rare': 'csr', 'Shiny Secret Rare': 'shu', 'Trainer Rare': 'tr', 'ACE Rare': 'ace' };
function cls(n, r, era, ja, sub) {
  if (/Pattern\)/.test(n)) return /Master Ball/.test(n) ? 'master' : 'ball'; if (/Mirror/.test(n)) return 'mir';
  if (sub) return /Shiny Vault/.test(sub) ? (/ (GX|V|VMAX)\b/.test(n) || r === 'Ultra Rare' ? 'shu' : 'sh') : /Classic/.test(sub) ? 'cc' : 'tg';
  if (ja) { if (r === 'Ultra Rare') return 'ur'; if (r === 'Hyper Rare') return 'hr'; if (r === 'Super Rare' && era === 'me') return / ex\b/.test(n) ? 'sr' : 'srt'; if (r === 'None' || r === '') return 'c'; return DIRECT[r] || ''; }
  if (r === 'Hyper Rare') return 'hr';
  if (r === 'Secret Rare' && /Altern/.test(n)) return 'altx';
  if (r === 'Ultra Rare') return era === 'sv' || era === 'me' ? 'ur' : /Altern/.test(n) ? 'alt' : /Full Art/.test(n) ? 'fa' : era === 'swsh' && /VMAX|VSTAR/.test(n) ? 'vmax' : 'v';
  return DIRECT[r] || '';
}
const SKIP = /Error|Jumbo|Staff|Prerelease|Stamp|Cosmos|Oversize|1st Place|World Champ|Code Card|Misprint|No Symbol|Theme Deck|Fun Pack|League|Play!|\(Exclusive/i;
const clean = (n) => n.replace(/ - [A-Z]*\d+[a-z]?\/[\w-]+/i, '').replace(/ - (TG|GG|SV)\d+.*$/, '').replace(/ \(\d+\)/, '').replace(/ \((Full Art|Secret|Alternate Full Art|Alternate Art Secret|Delta Species)\)/, '').trim();
const PROF = (code, name) => /^m6a/i.test(code) ? 'm6a' : /^m2a/i.test(code) ? 'm2a' : /^m\d/i.test(code) ? 'mega' : /^sv11/i.test(code) ? 'sv11' : /^sv(2a|8a|4a)$/i.test(code) ? code.toLowerCase() : /^sv/i.test(code) ? 'sv' : /^s(12a|8b|4a)$/i.test(code) ? code.toLowerCase() : /^sm(8b|12a|4\+)$/i.test(code) ? 'smhc' : /^sm/i.test(code) ? 'sm' : /^s\d/i.test(code) ? 's' : 'old';
const boxJa = (s) => ({ m6a: [20, 6], m2a: [10, 10], sv11: [20, 7], sv2a: [20, 7], sv8a: [10, 10], sv4a: [10, 10], s12a: [10, 10], s8b: [10, 11], s4a: [10, 10], smhc: [10, 10] })[s.prof] || (/^s(9a|10a|10b|11a)$/i.test(s.code) ? [20, 6] : /^sm\d\+$/i.test(s.code) ? [20, 5] : [30, 5]);
// What is in the box: read from the description, or the standard for its kind
const words = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11 };
const said = (t) => { let best = 0; for (const m of t.matchAll(/\(?\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven)\)?\s+(?:additional |individual |random )?(?:[^.;•\n\d]{0,60}?)\bbooster packs?\b/gi)) { const n = +m[1] || words[m[1].toLowerCase()] || 0; if (n <= 60) best = Math.max(best, n); } return best; };
function kind(n, t, s, ja) {
  if (/code card|fun pack|theme deck|starter set|half deck|build box|deck |sleeves|portfolio|playmat|art bundle|set of|sticker|lot of|empty|jumbo pack|deluxe booster pack|3-card|energy/i.test(n) && !/case|tech sticker|display/i.test(n)) return null;
  if (/case\b/i.test(n) && !/showcase/i.test(n)) return ['case', 0]; if (/display\b/i.test(n)) return ['display', 0];
  if (/half booster box/i.test(n)) return ['box', 18]; if (/enhanced booster box/i.test(n)) return ['box', 36];
  if (/booster box/i.test(n)) return ['box', ja ? s.box[0] : said(t) > 9 ? said(t) : 36];
  if (/pok[eé]mon center elite trainer/i.test(n)) return ['etb', said(t) || (s.era === 'sv' || s.era === 'me' ? 11 : 10)]; if (/elite trainer/i.test(n)) return ['etb', said(t) || (s.era === 'sv' || s.era === 'me' ? 9 : 8)];
  if (/booster bundle/i.test(n)) return ['bundle', 6]; if (/sleeved booster pack/i.test(n)) return ['pack', 1];
  if (/blister|checklane/i.test(n)) return ['blister', +(/(\d)[ -]pack/i.exec(n) || [])[1] || said(t) || 1]; if (/hanger/i.test(n)) return ['blister', 3];
  if (/booster pack/i.test(n)) return ['pack', 1]; if (/build & battle (box|kit)/i.test(n)) return ['collection', 4]; if (/mini tin/i.test(n)) return ['tin', 2]; if (/\btins?\b/i.test(n)) return ['tin', said(t) || 4];
  if (/tech sticker/i.test(n)) return ['collection', /set of (\d)/i.test(n) ? 3 * /set of (\d)/i.exec(n)[1] : 3];
  if (/ultra-?premium|super-?premium/i.test(n)) return ['collection', said(t) || 16]; if (/collection|\bbox\b|premium|chest|bundle|binder/i.test(n)) { const k = said(t); return k ? ['collection', k] : null; }
  return null;
}
const sets = [], products = [], first = (o) => Math.max(0, ...Object.values(o));
for (const lang of ['en', 'ja']) for (const g of raw.langs[lang]) {
  const ja = lang === 'ja', packs = g.sealed.filter((x) => /booster pack/i.test(x[1]) && !/sleeved|bundle|set of|case|fun pack|art b|deluxe|mini|3-card/i.test(x[1]));
  if (!packs.length || /Trick or Trade|Prize Pack|Promo|First Partner|Miscell|McDonald|Dragon Vault|Shadowless/i.test(g.name) || ja && !g.code && !/Jungle|Shiny Coll/.test(g.name)) continue;
  const s = { id: g.id, lang, code: g.code, name: g.name.replace(/^[A-Za-z0-9+ -]{1,8}: /, '').replace(/^(SM|XY) - /, '').replace('High Class Pack: ', '').replace('Scarlet & Violet 151', '151'), on: g.on, era: eraOf(g.on) }; if (ja) { s.era = /^m/i.test(g.code) ? 'me' : /^sv/i.test(g.code) ? 'sv' : /^sm/i.test(g.code) ? 'sm' : /^s\d/i.test(g.code) ? 'swsh' : g.on < '2000' ? 'wotc' : g.on < '2014' ? 'bw' : 'xy'; s.prof = PROF(g.code, g.name); s.box = boxJa(s); }
  const parts = [[g, ''], ...(PART[g.id] || []).map((re) => [raw.langs.en.find((x) => re.test(x.name)), re.source.includes('Shiny') ? 'Shiny Vault' : re.source.includes('Classic') ? 'Classic' : 'TG'])], cards = [], seen = new Set();
  for (const [part, sub] of parts) for (const [id, n, num, r, price] of part.cards) {
    if (SKIP.test(n)) continue; const k = cls(n, r, s.era, ja, sub); if (!k) continue; const key = `${num}|${k}|${/\(([^)]*Pattern[^)]*)\)/.exec(n)?.[1] || ''}|${num ? '' : n}`; if (seen.has(key)) continue; seen.add(key);
    const rev = price['Reverse Holofoil'], base = price.Holofoil ?? price.Normal ?? price['Unlimited Holofoil'] ?? price.Unlimited ?? price['1st Edition Holofoil'] ?? price['1st Edition Normal'] ?? price['1st Edition'] ?? first(price);
    cards.push([id, clean(n), num.split('/')[0], k, cut(base || .05), !ja && 'curh'.includes(k) && k.length === 1 && rev ? cut(rev) : 0]);
  }
  const has = (k) => cards.some((c) => c[3] === k); if (!has('c') && !has('h')) { console.log('skip', g.name); continue; }
  const o = (a) => parseInt(a[2].replace(/\D/g, '')) || 999; cards.sort((a, b) => (/^\d/.test(b[2]) - /^\d/.test(a[2])) || o(a) - o(b) || a[0] - b[0]);
  s.of = +(g.cards.map((c) => c[2].split('/')[1]).find((x) => /^\d+$/.test(x)) || 0); s.n = cards.length; s.pic = packs[0][0]; s.top = Math.max(...cards.map((c) => c[4]));
  const mine = []; for (const [id, n, , price, t] of g.sealed) { const k = kind(n, t, s, ja), p = first(price); if (!k || !p || /1st edition/i.test(n) && !/unlimited/i.test(n) && !ja && g.sealed.some((x) => /unlimited/i.test(x[1]))) continue; mine.push({ id, n, k: k[0], c: k[1], p, t }); }
  // cases and displays: what they hold and how many
  for (const m of mine.filter((x) => !x.c)) { const stem = m.n.replace(/ (bulk )?case\b.*$/i, '').replace(/ display\b.*$/i, '').replace(/ Collection (\w+ ex)$/i, ': $1 Collection').trim().toLowerCase(); const wantsDisplay = /display case/i.test(m.n), pool = mine.filter((x) => x !== m && x.k !== 'case' && (wantsDisplay ? x.k === 'display' : x.c));
    const inner = pool.find((x) => x.n.toLowerCase().replace(' display', '') === stem) || pool.filter((x) => x.n.toLowerCase().startsWith(stem)).sort((a, b) => a.p - b.p)[0] || pool.find((x) => stem.length > 14 && x.n.toLowerCase().includes(stem.split(' ').slice(-3).join(' '))); if (!inner) continue;
    const told = +(/(?:contains?|includes?|has|holds?)\D{0,40}?(\d{1,2})\b/i.exec(m.t) || /(\d{1,2}) (?:P[oO]k|x |copies|build)/.exec(m.t) || [])[1]; const std = { box: ja ? 12 : 6, etb: 10, bundle: 10, tin: 10, blister: 24, pack: 144, collection: 6, display: 6 }[inner.k]; let n = told > 1 && told <= 60 && told !== inner.c && told !== 10 * inner.c ? told : std; if (inner.k === 'pack' && n < 20) n = 144; const near = m.p / inner.p; if (n > near * 2.2 || n < near / 2.5) n = Math.max(2, [2, 4, 6, 8, 10, 12, 20, 24, 25].reduce((a, b) => Math.abs(b - near) < Math.abs(a - near) ? b : a)); m.in = inner.id; m.c = n; }
  for (const m of mine) if (m.c && !(m.k === 'display' && !m.in) && !(m.k === 'case' && !m.in)) products.push([m.id, sets.length, m.k, m.c, m.n.replace(s.name + ' ', '').replace(/^SV\S*: /, ''), cut(m.p), m.in || 0]);
  delete s.prof2; sets.push(s); fs.writeFileSync(path.join(out, s.id + '.json'), JSON.stringify(cards));
}
// Traditional Chinese and Korean prints of the Japanese sets: same cards, same boxes. TCGplayer sells neither, so prices are estimated from the Japanese ones
const names = {}; for (const f of fs.readdirSync(path.join(dex, 'data-asia'))) { const d = path.join(dex, 'data-asia', f); if (fs.statSync(d).isDirectory()) for (const x of fs.readdirSync(d)) if (x.endsWith('.ts')) { const t = fs.readFileSync(path.join(d, x), 'utf8'), get = (l) => (new RegExp(`['"]?${l}['"]?:\\s*(['"])(.+?)\\1`).exec(t) || [])[2]; names[x.slice(0, -3).toLowerCase()] = { zh: get('zh-tw'), ko: get('ko'), dir: `${f}/${x.slice(0, -3)}` }; } }
const base = sets.map((s, i) => [s, i]).filter(([s]) => s.lang === 'ja');
for (const lang of ['zh', 'ko']) for (const [s, i] of base) { const d = names[s.code.toLowerCase().replace('+', 'p')] || names[s.code.toLowerCase()]; if (!d?.[lang]) continue; const f = lang === 'zh' ? .7 : .45;
  for (const p of products.filter((p) => p[1] === i && (p[2] === 'box' || p[2] === 'pack')).slice(0, 4)) products.push([p[0], sets.length, p[2], p[3], p[4], cut(p[5] * f), 0]);
  sets.push({ ...s, lang, own: d[lang], ref: s.id, dir: d.dir, f }); }
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ at: raw.at, sets, products }));
const count = {}; for (const p of products) count[p[2]] = (count[p[2]] || 0) + 1; console.log(sets.length, 'sets', products.length, 'products', count, ['en', 'ja', 'zh', 'ko'].map((l) => `${l} ${sets.filter((s) => s.lang === l).length}`).join(', '));
