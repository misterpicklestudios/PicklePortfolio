// The list of spare copies: under Settings, on the computer under My room, and when the game cannot start
import { UI, h, f } from './ui.js';
import { TEXT } from './text.js';
import { SAVE, back, copies, damaged, hasBad, now, pack } from './spare.js';
const when = (at) => new Date(at).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
// mine: gives the game of now. sure: which copy you clicked, kept by whoever draws the list again
export function spareList(t, mine, hold, more = '') {
  const e = h('div', { class: 'spares' }), S = t.spare, say = h('p', { class: 'say', role: 'status' }), draw = () => {
    const l = copies(); e.replaceChildren(h('h3', {}, S.title), h('p', { class: 'note' }, S.lead), l.length ? h('ul', {}, l.map((c) => h('li', {}, h('div', {}, h('strong', {}, when(c.at)), h('small', {}, f(S.what, { d: c.day, x: '$' + Math.floor(c.cash || 0).toLocaleString('en-US'), n: (c.packs || 0).toLocaleString('en-US') }))), hold.sure === c.key ? h('div', { class: 'sure' }, h('p', {}, S.sure + more), h('button', { class: 'red', onclick: async (x) => { x.target.disabled = true; try { await back(c, mine()); location.reload(); } catch (q) { hold.sure = ''; draw(); say.textContent = q.message === 'room' ? S.full : S.bad; } } }, S.yes), h('button', { class: 'alt', onclick: () => { hold.sure = ''; draw(); } }, S.no)) : h('button', { class: 'alt sm', onclick: () => { hold.sure = c.key; say.textContent = ''; draw(); } }, S.go)))) : h('p', { class: 'note' }, S.none),
      hasBad() ? h('div', { class: 'row' }, h('small', {}, S.kept), h('button', { class: 'alt sm', onclick: async () => { await navigator.clipboard.writeText(await damaged()); say.textContent = t.net.copied; } }, S.copyBad)) : '', say); }; draw(); return e;
}
const { menu, sets, pHome } = UI.prototype, $ = (id) => document.getElementById(id);
Object.assign(UI.prototype, {
  saveCopies() { const { app } = this; return spareList(this.t, () => JSON.stringify(app.home0.s), this.spareH ||= {}, app.net.on ? ' ' + this.t.spare.friends : ''); },
  // What happened to the save when the game started, in one sentence
  saveNote() { const S = this.t.spare; if (this.app.noRoom) return S.full; return now.how ? f(now.how === 'copy' ? S.opened : S.lost, { d: now.c ? when(now.c.at) : '' }) : ''; },
  menu(first) { menu.call(this, first); const n = this.saveNote(); if (n) $('upd').before(h('p', { class: 'saved', id: 'saved', role: 'status' }, n)); },
  sets() { sets.call(this); $('win').append(this.saveCopies()); },
  // The computer belongs to the room you are in: at a friend's place your own copies are under Settings
  pHome() { const e = pHome.call(this); if (this.app.net.role !== 'guest') e.append(this.saveCopies()); return e; },
});
// The game did not start: whatever the reason is, the copies are within reach, and the save itself can be copied as it is, so that somebody can help
export function rescue() {
  const t = TEXT.en, S = t.spare, raw = localStorage.getItem(SAVE), has = copies().length; if (!has && !raw) return; const say = h('p', { class: 'say', role: 'status' }), box = h('textarea', { readonly: true, rows: 3, hidden: true, 'aria-label': S.mine }), take = async () => { const x = await pack(raw); try { await navigator.clipboard.writeText(x); say.textContent = t.net.copied; } catch { box.value = x; box.hidden = false; box.select(); say.textContent = S.byHand; } };
  $('win').append(h('div', { class: 'rescue' }, has ? [h('p', {}, S.stuck), spareList(t, () => localStorage.getItem(SAVE), {})] : '', raw ? [h('p', {}, S.help), h('div', { class: 'row' }, h('button', { class: has ? 'alt' : '', id: 'copyraw', onclick: take }, S.mine)), box, say] : ''));
}
