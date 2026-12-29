// The progress board. Everything on it comes from progress.json:
// now: the project being worked on, with the steps of that job (done: true, or p: 0.5 for half way). null when nobody is working.
// projects: per project [English, Dutch, done] for every step on its list; the bar counts the finished ones.
// done: finished tasks, newest first. The page looks for news every minute, so visitors see the bars move.
globalThis.BOARD = (() => {
  'use strict';
  const T = {
    en: { title: 'On the workbench', lead: 'How far every project is, and what is being made right now.', live: 'Working on this now', last: 'Last worked on', fin: 'This job is done', all: 'Whole project', job: 'This job', upd: 'updated', steps: (a, b) => `${a} of ${b} steps`, next: 'Next:', ready: 'Everything on the list is done', doneT: 'Just finished', how: 'Every bar counts the finished steps on that project’s list. New ideas make the list longer, so a bar can go down too.', list: 'See the list', yes: 'Done:', no: 'To do:' },
    nl: { title: 'Op de werkbank', lead: 'Hoe ver elk project is, en waar nu aan gewerkt wordt.', live: 'Hier wordt nu aan gewerkt', last: 'Laatst aan gewerkt', fin: 'Deze klus is klaar', all: 'Hele project', job: 'Deze klus', upd: 'bijgewerkt', steps: (a, b) => `${a} van ${b} stappen`, next: 'Volgende:', ready: 'Alles op de lijst is klaar', doneT: 'Net klaar', how: 'Elke balk telt de stappen die klaar zijn op de lijst van dat project. Nieuwe ideeën maken de lijst langer, dus een balk kan ook zakken.', list: 'Bekijk de lijst', yes: 'Klaar:', no: 'Nog te doen:' },
  };
  const box = document.querySelector('#progress .fill'), open = new Set(), shown = new Map(); let data = null, tools = null, lang = 'en', raw = '';
  const share = (list) => list.reduce((n, s) => n + (s.done ? 1 : Math.min(1, s.p || 0)), 0) / list.length;
  function bar(h, key, k, label, cls) {
    const pct = Math.round(k * 100), from = shown.get(key) ?? 0, i = h('i', { style: `width:${from}%` }), b = h('span', { class: 'pbar ' + (cls || ''), role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct }, i, h('b', {}, pct + '%'));
    b.fill = () => { shown.set(key, pct); i.style.width = pct + '%'; }; return b;
  }
  function draw() {
    if (!data || !tools) return; const { h, time, place } = tools, t = T[lang], n = data.now, ALL = [{ id: 'rip', name: 'Rip Room', band: '#1d4526', ink: '#ffffff', url: 'rip/' }, ...PROJECTS], name = (id) => ALL.find((p) => p.id === id), L = (s) => s[lang === 'nl' ? 1 : 0];
    const steps = (id) => data.projects[id].map((s) => ({ s, done: !!s[2] })), bars = [];
    const add = (...a) => { const b = bar(h, ...a); bars.push(b); return b; };
    const list = (id) => { const d = h('details', { class: 'plist' }, h('summary', {}, t.list), h('ul', {}, ...steps(id).map((x) => h('li', { class: x.done ? 'yes' : 'no' }, h('span', { class: 'sr' }, x.done ? t.yes : t.no), ' ' + L(x.s))))); d.open = open.has(id); d.addEventListener('toggle', () => (d.open ? open.add(id) : open.delete(id))); return d; };
    const count = (l) => t.steps(l.filter((x) => x.done).length, l.length);
    let big = null;
    if (n && name(n.on)) {
      const p = name(n.on), ended = n.steps.every((s) => s.done), live = !ended && Date.now() - new Date(n.updated) < 3 * 36e5, all = steps(p.id), buddy = h('span', { class: 'pbuddy', 'aria-hidden': 'true' }); p.url ? buddy.append(h('img', { src: 'brand/icon.svg', alt: '', width: 84, height: 84 })) : place(buddy, 'peek-' + p.id);
      const at = n.steps.findIndex((s) => !s.done);
      big = h('div', { class: 'pnow' + (live ? ' live' : ''), style: `--band:${p.band};--on:${p.ink}` }, buddy, h('p', { class: 'pstate' }, h('span', {}, live ? t.live : ended ? t.fin : t.last), ' ' + t.upd + ' ', time({ at: n.updated })), h('h3', {}, h('a', { href: p.url || '#' + p.id }, p.name)),
        h('div', { class: 'ptwo' }, h('div', {}, h('p', { class: 'plabel' }, h('strong', {}, t.all + ':'), ' ', count(all)), add('all:' + p.id, share(all), `${p.name}: ${t.all}`)), h('div', {}, h('p', { class: 'plabel' }, h('strong', {}, t.job + ':'), ' ', n[lang]), add('now:' + n.en, share(n.steps), `${t.job}: ${n[lang]}`, 'job'))),
        h('ol', { class: 'psteps' }, ...n.steps.map((s, i) => h('li', { class: s.done ? 'yes' : i === at ? 'at' : 'no' }, h('span', { class: 'sr' }, s.done ? t.yes : t.no), ' ' + s[lang]))), list(p.id));
    }
    const rest = ALL.filter((p) => data.projects[p.id] && p.id !== n?.on).map((p) => { const all = steps(p.id), next = all.find((x) => !x.done); return h('li', { style: `--band:${p.band};--on:${p.ink}` }, h('h3', {}, h('a', { href: p.url || '#' + p.id }, p.name)), add('all:' + p.id, share(all), p.name), h('p', {}, next ? h('strong', {}, t.next) : '', next ? ' ' + L(next.s) : t.ready), list(p.id)); });
    box.replaceChildren(h('div', { class: 'pin' }, h('h2', {}, t.title), h('p', { class: 'plead' }, t.lead), h('div', { class: 'pgrid' }, h('div', { class: 'pleft' }, big, h('ul', { class: 'prest' }, ...rest)), h('div', { class: 'pdone' }, h('h3', {}, t.doneT), h('ul', {}, ...data.done.slice(0, 8).map((d) => { const p = name(d.on); return h('li', { style: `--band:${p?.band || '#5f9e2f'}` }, h('strong', {}, d[lang]), h('small', {}, (p?.name || 'Mister Pickle Studios') + ', ', time(d))); })))), h('p', { class: 'phow' }, t.how)));
    const go = () => requestAnimationFrame(() => requestAnimationFrame(() => bars.forEach((b) => b.fill())));
    if (seen) go(); else { const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { seen = true; o.disconnect(); go(); } }, { threshold: .15 }); o.observe(box); }
  }
  let seen = false; const waits = [];
  async function look() { try { const r = await fetch('progress.json?t=' + Math.floor(Date.now() / 30000), { cache: 'no-store' }), s = await r.text(); if (!r.ok || s === raw) return; data = JSON.parse(s); raw = s; draw(); waits.splice(0).forEach((f) => f()); } catch { /* offline: keep what is there */ } }
  setInterval(() => { if (!document.hidden) look(); }, 60000);
  return { ready: (f) => (data ? f() : waits.push(f)), share: (id) => (data?.projects[id] ? Math.round(share(data.projects[id].map((s) => ({ done: !!s[2] }))) * 100) : null), set(l, t) { lang = l; tools = t; draw(); if (!data) look(); }, T };
})();
