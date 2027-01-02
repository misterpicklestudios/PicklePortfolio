// On a bad line you hear after eight seconds that there is no answer yet. What you paid for may still go through: here the game says how it ended (net.js knows when)
import { FURN } from './world.js';
import Tree from './rules/tree.js';
import { BOT } from './bots.js';
import { sfx } from './sound.js';
import { f } from './ui.js';
// Is what was ordered from the basket still exactly what lies in it? The shop itself takes out what is sold out by now: that is not a change of yours
function same(ui, p) { const w = ui.w, n = (p.items || []).length; for (const [k, m] of p.items || []) { const has = ui.cart.get(k) || 0, q = w.prod.get(k); if (has !== m && has !== Math.min(m, q ? w.mleft(q) : 0)) return false; } for (const k of ui.cart.keys()) if (!p.items?.some((x) => x[0] === k)) return false; const c = new Set((p.cards || []).map((x) => x.join('|'))); return n + c.size > 0 && ui.cartC.size === c.size && [...ui.cartC.keys()].every((k) => c.has(k)); }
function what(app, a, p, v) {
  const { ui } = app, { w } = ui, T = app.t.net.late, who = (id) => [...w.w.staff, ...w.w.cv].find((c) => c.id === id)?.n || '', n = { furn: () => FURN[p.t]?.name[ui.li], up: () => Tree.by[p.id]?.name[ui.li], grade: () => ui.name(p.k, p.id), hire: () => v.n || who(p.id), raise: () => who(p.id), bbuy: () => BOT[p.k]?.name, dbuy: () => { const x = v.x || w.w.sh?.tables?.[p.t]?.it.find((q) => q.i === p.i); return x && app.places.nameOf(x); } }[a]?.() || '';
  if (a === 'order') return v.no ? T.order0 : f(T.order, { x: app.usd(v.sum) }); return !n && T[a + '0'] || f(T[a], { n });
}
export function lateNews(app, a, p, v) {
  const { ui } = app, T = app.t.net.late, E = app.t.ev, x = what(app, a, p, v); if (a === 'answer' && p.how === 'n') return;
  if (v.no) { const why = { cash: E.cash, host: E.host, sold: E.sold0, limit: E.limit, late: E.late, shut: E.shut }[v.no]; sfx.no(); ui.toast(f(T.no, { x }) + (why ? ` ${why.replace(/\.$/, '')}.` : ''), 'bad'); }
  else { let more = v.few ? ' ' + app.t.mk.few : ''; if (a === 'order' && JSON.stringify(ui.asked) === JSON.stringify(p)) { ui.asked = null; if (same(ui, p)) { ui.cart.clear(); ui.cartC.clear(); } else if (ui.cart.size + ui.cartC.size) more += ' ' + T.cart; } sfx.coin(); ui.toast(f(T.yes, { x }) + more, 'good'); }
  ui.fresh();
}
