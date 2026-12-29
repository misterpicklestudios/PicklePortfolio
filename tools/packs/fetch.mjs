// node fetch.mjs out.json [older.json]
// Every English and Japanese Pokemon product and card with its rarity and market price, from TCGCSV, the open daily copy of the TCGplayer catalogue.
// Their rules: one full read a day at most, say who you are, pause between requests.
import fs from 'node:fs';
const [out, older] = process.argv.slice(2), base = 'https://tcgcsv.com/tcgplayer', V = 1, UA = 'MisterPickleStudios-PackLab/1.0 (+https://misterpicklestudios.github.io/PicklePortfolio/)';
const old = older && fs.existsSync(older) ? JSON.parse(fs.readFileSync(older, 'utf8')) : null;
if (old?.v === V && Date.now() - Date.parse(old.at) < 20 * 3600e3) { fs.copyFileSync(older, out); console.log('read less than a day ago, kept'); process.exit(); }
const get = async (path) => { await new Promise((ok) => setTimeout(ok, 120)); for (let i = 0; ; i++) { const r = await fetch(base + path, { headers: { 'user-agent': UA } }); if (r.ok) return (await r.json()).results; if (i > 1 || r.status === 403) throw Error(`${r.status} ${path}`); await new Promise((ok) => setTimeout(ok, 5000)); } };
const data = { v: V, at: new Date().toISOString(), cors: {}, langs: {}, asks: {}, only: {} };
for (const [lang, cat] of [['en', 3], ['ja', 85]]) {
  const sets = data.langs[lang] = [];
  for (const g of await get(`/${cat}/groups`)) {
    let products, prices; try { products = await get(`/${cat}/${g.groupId}/products`); prices = await get(`/${cat}/${g.groupId}/prices`); } catch (e) { console.error(e.message); continue; }
    const price = {}; for (const p of prices) { (price[p.productId] ||= {})[p.subTypeName] = p.marketPrice ?? p.midPrice ?? 0; if (p.marketPrice && p.lowPrice > 4 && p.marketPrice < p.lowPrice * .4 && p.subTypeName !== 'Reverse Holofoil') data.asks[p.productId] = [p.marketPrice, p.lowPrice]; }
    // Nobody sold one lately: what is left is the middle asking price (see value.mjs)
    for (const id in price) { const l = prices.filter((p) => p.productId == id); if (l.every((p) => !p.marketPrice) && l.some((p) => p.midPrice)) data.only[id] = Math.max(...l.map((p) => p.midPrice || 0)); }
    const ext = (p, n) => (p.extendedData || []).find((x) => x.name === n)?.value, cards = [], sealed = [];
    for (const p of products) { const n = ext(p, 'Number'), r = ext(p, 'Rarity'); if (n || r) cards.push([p.productId, p.name, n || '', r || '', price[p.productId] || {}]); else sealed.push([p.productId, p.name, p.imageCount ?? 1, price[p.productId] || {}, (ext(p, 'CardText') || ext(p, 'Description') || '').replace(/<[^>]*>/g, ' ').slice(0, 900)]); }
    sets.push({ id: g.groupId, name: g.name, code: g.abbreviation || '', on: g.publishedOn?.slice(0, 10), cards, sealed });
  }
}
// Can a page draw these pictures on a canvas?
for (const [k, u] of Object.entries({ tcgplayer: 'https://tcgplayer-cdn.tcgplayer.com/product/565258_400w.jpg', scrydex: 'https://images.scrydex.com/pokemon/sv2a_ja-s1/large', ptcg: 'https://images.pokemontcg.io/sv3pt5/6.png', tcgdex: 'https://assets.tcgdex.net/en/sv/sv03.5/006/high.webp' }))
  try { const r = await fetch(u, { headers: { origin: 'https://misterpicklestudios.github.io' } }); data.cors[k] = [r.status, r.headers.get('access-control-allow-origin')]; } catch (e) { data.cors[k] = e.message; }
fs.writeFileSync(out, JSON.stringify(data)); console.log(data.cors, Object.entries(data.langs).map(([l, s]) => `${l}: ${s.length} sets, ${s.reduce((n, x) => n + x.sealed.length, 0)} sealed, ${s.reduce((n, x) => n + x.cards.length, 0)} cards`));
