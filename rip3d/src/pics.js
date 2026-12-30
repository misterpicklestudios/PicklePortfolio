// Which photo belongs to what. The photos stay where they are: TCGplayer, Scrydex and TCGdex
import RT from './rules/riptext.js';
import LOGOS from './logos.json';
// The real logo of a set, where there is one
export const logo = (s) => LOGOS[s.key] || '';
export const { RAR, KIND, SHORT } = RT;
const HUE = { wotc: 212, ecard: 268, ex: 354, dp: 196, hgss: 38, bw: 232, xy: 150, sm: 24, swsh: 205, sv: 4, me: 130 }, swap = new Map(), lead = new Map(); let langs = {};
export const shot = (id, size = '400w') => typeof id === 'string' ? `https://images.scrydex.com/pokemon/${id}/${size === '200w' ? 'small' : size === '400w' ? 'medium' : 'large'}` : `https://tcgplayer-cdn.tcgplayer.com/product/${swap.get(id) || id}_${size}.jpg`;
export function learn(g, data) { const none = new Set(data.bare || []); for (const x of data.products) if (none.has(x[0]) && x[6] > 0) swap.set(x[0], x[6]); for (const s of g.sets) { const p = g.shelf[s.i]; lead.set(s.key, (p.find((x) => x.kind === 'pack') || p[0])?.id || s.pic); } langs = RT.en.lang; }
export const hue = (s) => (HUE[s.era] + (s.lang === 'cn' ? 345 : 0) + [...s.name].reduce((a, c) => a + c.charCodeAt(0), 0) % 50 - 25 + 360) % 360;
const logoOf = (s) => s.logo && s.logo !== 'cn' ? `https://images.scrydex.com/pokemon/${s.logo}_ja-logo/logo` : '';
const plain = (s) => 'plain:' + JSON.stringify({ name: s.name, own: s.own, logo: logoOf(s), hue: hue(s), sub: langs[s.lang] });
export const packPic = (s, id, size = '400w') => (id || lead.get(s.key)) > 0 ? shot(id || lead.get(s.key), size) : s.photo ? `https://images.scrydex.com/pokemon/${s.photo}/large` : plain(s);
export const boxPic = (p, size) => p.id > 0 ? shot(p.id, size) : plain(p.set).slice(0, -1) + ',"box":1}';
const pad = (n) => /^\d+$/.test(n) ? n.padStart(3, '0') : n;
export const cardPic = (s, c, size = '400w') => !c.pic ? '' : c.promo ? shot(c.pic, size) : s.lang === 'zh' ? `https://assets.tcgdex.net/zh-tw/${s.dir}/${pad(c.num)}/${size === '200w' ? 'low' : 'high'}.webp` : shot(c.pic, size);
export const cardPic2 = (s, c, size = '400w') => c.promo ? (c.base && c.base !== c.pic ? shot(c.base, size === 'in_1000x1000' ? '400w' : size) : null) : s.lang === 'zh' && c.pic ? shot(c.pic, size) : size === 'in_1000x1000' && c.pic ? cardPic(s, c, '400w') : null;
export const title = (s) => s.own ? `${s.own} · ${s.name}` : s.name;
export const foil = (k, r, R) => k === 'promo' ? 1.1 : r ? 1 : k === 'c' || k === 'u' || k === 'r' ? 0 : ['h', 'ball', 'master', 'mir', 'pik', 'amz', 'tr', 'g1', 'g2'].includes(k) ? 1 : R[k] <= 3 ? 1.2 : 1.6;
// The kind of card in words: its rarity, or what is special about a promo
export const kindOf = (c, r) => r ? RAR.rev : c.promo ? c.mark || RAR.promo : RAR[c.k] || c.k;
