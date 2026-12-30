(function () {
  'use strict';
  const T = {
    en: { tell: 'Found a bug or have an idea?', by: { discord: 'Tell it on Discord', mail: 'Send a mail' }, about: 'About', made: 'How it was made', why: 'Why I made it', hard: 'What was hard', fix: 'How I solved it', built: 'Built with', counts: 'Visits are counted with GoatCounter, without cookies and without following you.', board: 'Progress', newsT: 'Fresh from the jar', newsP: 'What came out last, newest first.', out: 'Just out', upd: 'Last update:', fresh: 'New', play: 'Play clip', pause: 'Pause clip', mailT: 'Keep in touch', mailP: 'Found a bug, have an idea, or want to know what comes next?', jar: 'Mystery jar', tabHome: 'Home', tabNews: 'News', tabBoard: 'Progress', older: 'Show older news', enter: 'Come in', all: 'All news', back: 'All', latest: 'Just out of the jar', things: (n) => `${n} ${n === 1 ? 'project' : 'projects'}`, title: 'Mister Pickle Studios: games and handy apps', lead: 'Small games and handy apps, kept fresh in brine. Pick a shelf and try a piece of each one.', soon: 'Download coming soon', other: 'Nederlands', shot: 'Show photo:', big: 'Enlarge photo:', close: 'Close', poke: 'Mister Pickle, tap to make him jump', contents: (n) => `Contents: ${n} projects`, inside: 'What’s in it', nav: 'Projects', taste: 'Try it here', hello: ['Hello! Mind the brine.', 'Again! Again!', 'I am a professional.', 'You found the good jar.'],
      endT: 'More is still pickling', end: 'New projects land on this shelf when they are ready. Almost everything here is free.', up: 'Back to the jar', foot: 'Pokémon, Nintendo, Roblox, Spotify, Discord and Windows are trademarks of their owners and are not affiliated with Mister Pickle Studios.' },
    nl: { tell: 'Een bug gevonden of een idee?', by: { discord: 'Zeg het op Discord', mail: 'Stuur een mail' }, about: 'Over', made: 'Hoe het gemaakt is', why: 'Waarom ik het maakte', hard: 'Wat moeilijk was', fix: 'Hoe ik het oploste', built: 'Gebouwd met', counts: 'Bezoeken worden geteld met GoatCounter, zonder cookies en zonder je te volgen.', board: 'Voortgang', newsT: 'Vers uit de pot', newsP: 'Wat er het laatst uitkwam, het nieuwste eerst.', out: 'Net uit', upd: 'Laatste update:', fresh: 'Nieuw', play: 'Speel filmpje', pause: 'Pauzeer filmpje', mailT: 'Blijf op de hoogte', mailP: 'Een bug gevonden, een idee, of benieuwd wat er nog komt?', jar: 'Geheime pot', tabHome: 'Home', tabNews: 'Nieuws', tabBoard: 'Voortgang', older: 'Toon ouder nieuws', enter: 'Kom binnen', all: 'Al het nieuws', back: 'Alle', latest: 'Net uit de pot', things: (n) => `${n} ${n === 1 ? 'project' : 'projecten'}`, title: 'Mister Pickle Studios: games en handige apps', lead: 'Kleine games en handige apps, vers gehouden in pekel. Kies een plank en proef van elk een stukje.', soon: 'Download volgt binnenkort', other: 'English', shot: 'Toon foto:', big: 'Vergroot foto:', close: 'Sluiten', poke: 'Mister Pickle, tik om hem te laten springen', contents: (n) => `Inhoud: ${n} projecten`, inside: 'Wat zit erin', nav: 'Projecten', taste: 'Probeer het hier', hello: ['Hallo! Let op de pekel.', 'Nog eens! Nog eens!', 'Ik ben een professional.', 'Je hebt de goede pot gevonden.'],
      endT: 'Er ligt nog meer in te maken', end: 'Nieuwe projecten komen op deze plank zodra ze klaar zijn. Bijna alles hier is gratis.', up: 'Terug naar de pot', foot: 'Pokémon, Nintendo, Roblox, Spotify, Discord en Windows zijn merken van hun eigenaars en horen niet bij Mister Pickle Studios.' },
  };
  const $ = (s) => document.querySelector(s);
  let lang; try { lang = localStorage.getItem('pickle.lang'); } catch { /* blocked */ }
  if (!T[lang]) lang = 'en'; // English first, Dutch is a choice

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : el.setAttribute(k, v);
    el.append(...kids.filter(Boolean)); return el;
  }

  // ---- photos ----
  const pic = (s) => h('img', { src: s.clip ? `clips/${s.file}.webp` : `img/${s.file}.webp`, width: s.w, height: s.h, alt: s[lang], loading: 'lazy', decoding: 'async' });
  // clips play without sound while you look at them; the round button stops them for good
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let still = calm.matches;
  const film = (s) => { const v = h('video', { src: `clips/${s.file}.mp4`, poster: `clips/${s.file}.webp`, width: s.w, height: s.h, loop: '', playsinline: '', preload: 'none', 'aria-label': s[lang] }); v.muted = true; return v; };
  const seen = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => { if (!on) v.pause(); else if (!still) v.play().catch(() => {}); }), { threshold: .3 });
  function clip(s) {
    const v = film(s), b = h('button', { type: 'button', class: 'hold', onclick: () => { still = !v.paused; if (still) document.querySelectorAll('.clip video').forEach((x) => x.pause()); else v.play().catch(() => {}); } });
    const word = () => { b.setAttribute('aria-label', v.paused ? T[lang].play : T[lang].pause); b.dataset.on = !v.paused; };
    v.addEventListener('play', word); v.addEventListener('pause', word); word(); seen.observe(v);
    return h('div', { class: 'clip' }, h('button', { type: 'button', class: 'zoom', 'aria-label': `${T[lang].big} ${s[lang]}`, onclick: () => enlarge(s) }, v), b);
  }
  function enlarge(s) {
    const d = h('dialog', { 'aria-label': s[lang] }, h('button', { type: 'button', class: 'x', 'aria-label': T[lang].close, onclick: () => d.close() }, '×'), s.clip ? big(s) : pic(s), h('p', {}, s[lang]));
    d.addEventListener('click', (e) => { if (!['P', 'VIDEO'].includes(e.target.tagName)) d.close(); }); d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  }
  const big = (s) => { const v = film(s); v.controls = true; if (!still) v.autoplay = true; return v; };
  const zoom = (s) => s.clip ? clip(s) : h('button', { type: 'button', class: 'zoom', 'aria-label': `${T[lang].big} ${s[lang]}`, onclick: () => enlarge(s) }, pic(s));
  function photos(p) {
    if (p.type === 'phones') return h('div', { class: 'phones' }, ...p.shots.map((s) => h('figure', {}, zoom(s), h('figcaption', {}, s[lang]))));
    const main = h('figure', {});
    const show = (s, b) => { main.querySelectorAll('video').forEach((v) => seen.unobserve(v)); main.replaceChildren(zoom(s), h('figcaption', {}, s[lang])); b?.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); };
    show(p.shots[0]);
    return h('div', { class: 'wide' + (p.shots.length > 1 ? '' : ' one') }, main, p.shots.length > 1 && h('div', { class: 'thumbs' }, ...p.shots.map((s, i) => {
      const small = pic(s); small.alt = '';
      return h('button', { type: 'button', class: s.clip ? 'moves' : 'photo', 'aria-pressed': i === 0, 'aria-label': `${T[lang].shot} ${s[lang]}`, onclick: (e) => show(s, e.currentTarget) }, small, h('span', {}, s[lang]));
    })));
  }

  // ---- Mister Pickle ----
  const drawings = new Map();
  const drawing = (n) => { if (!drawings.has(n)) drawings.set(n, fetch(`brand/${n}.svg`).then((r) => r.ok ? r.text() : '')); return drawings.get(n); };
  const place = async (box, n) => { const s = await drawing(n); if (!s) return; const holder = document.createElement('span'); holder.innerHTML = s; const svg = holder.firstElementChild; svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('role'); box.prepend(svg); };
  function speak(box, text) {
    box.querySelector('.bubble')?.remove();
    const b = h('span', { class: 'bubble', role: 'status' }, text); box.append(b);
    clearTimeout(box.timer); box.timer = setTimeout(() => b.remove(), 3200);
  }
  let look = null;
  addEventListener('pointermove', (e) => {
    if (look) return;
    look = requestAnimationFrame(() => {
      look = null;
      document.querySelectorAll('.alive .pupils').forEach((eyes) => {
        const r = eyes.parentElement.querySelector('.blink').getBoundingClientRect(); if (!r.width) return;
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 140);
        eyes.setAttribute('transform', `translate(${(dx / d * 9 * k - 4).toFixed(1)} ${(dy / d * 13 * k - 3).toFixed(1)})`);
      });
    });
  }, { passive: true });

  // ---- only what is on screen moves ----
  // A project in a closed tab has no size: nothing in it may be drawn
  const running = new Map(), on = (el) => el.classList.contains('alive') && el.offsetHeight > 0;
  const watch = new IntersectionObserver((es) => es.forEach((e) => { e.target.classList.toggle('alive', e.isIntersecting); if (e.isIntersecting) { e.target.classList.add('met'); if (e.target.id || e.target.tagName === 'FOOTER') VISITS.tell('see/' + (e.target.id === 'top' ? 'hero' : e.target.id || 'footer')); } }), { rootMargin: '-8% 0px' });
  setInterval(() => running.forEach((f, el) => { if (typeof f === 'function' && on(el) && !document.hidden) f(); }), 1000);
  let last = 0;
  (function loop(now) { running.forEach((f, el) => { if (f.back && on(el)) f.back(now); }); if (now - last > 45) { last = now; running.forEach((f, el) => { if (f.frame && on(el)) f.frame(); }); } requestAnimationFrame(loop); })(0);

  // ---- the page ----
  const MYSTERY = [
    { c: '#e8564a', shape: '<path d="M30 74q0-26 20-26t20 26v22H30zM38 48q-6-16 4-22M62 48q6-16-4-22" />', en: ['It hissed at me.', 'Not ripe yet. Try next month.', 'Something with wheels?'], nl: ['Het siste naar mij.', 'Nog niet rijp. Probeer volgende maand.', 'Iets met wielen?'] },
    { c: '#8fd06a', shape: '<path d="M24 66h52v30H24zM36 66V52h28v14M34 82h10M60 78v8M56 82h8"/>', en: ['Beep.', 'It has buttons. I should not say more.', 'It wants a second player.'], nl: ['Biep.', 'Het heeft knopjes. Meer mag ik niet zeggen.', 'Het wil een tweede speler.'] },
    { c: '#7fb2ea', shape: '<path d="M50 40l8 18 20 2-15 13 5 20-18-10-18 10 5-20-15-13 20-2z"/>', en: ['Ooh. It glows in the dark.', 'Shh. It is thinking.', 'It asked what day it is.'], nl: ['Oei. Het geeft licht in het donker.', 'Sst. Het denkt na.', 'Het vroeg welke dag het is.'] },
  ];
  function shelf() {
    $('#shelf').replaceChildren(...MYSTERY.map((m, i) => { let n = 0; const b = h('button', { type: 'button', class: 'mystery', style: `--c:${m.c};--i:${i}`, 'aria-label': `${T[lang].jar} ${i + 1}`, onclick: () => { b.classList.remove('shake2'); void b.offsetWidth; b.classList.add('shake2'); speak(b, m[lang][n++ % 3]); } }); b.innerHTML = `<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M18 32q-8 4-8 14v56q0 12 12 12h56q12 0 12-12V46q0-10-8-14z" fill="${m.c}"/><g class="thing" fill="#0c1f14" stroke="#0c1f14" stroke-width="5" stroke-linejoin="round">${m.shape}</g><g class="look2"><circle cx="43" cy="70" r="5"/><circle cx="57" cy="70" r="5"/></g><g fill="#fff" opacity=".5"><circle class="bb" cx="26" cy="100" r="4"/><circle class="bb" cx="72" cy="104" r="5"/><circle class="bb" cx="52" cy="106" r="3"/></g><path d="M18 32q-8 4-8 14v56q0 12 12 12h56q12 0 12-12V46q0-10-8-14z" fill="none" stroke="#0b1c0f" stroke-width="5"/><path d="M20 52v34" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/><path class="cap2" d="M14 10h72v20H14z" fill="#fffdf2" stroke="#0b1c0f" stroke-width="5" stroke-linejoin="round"/><text x="50" y="27" text-anchor="middle" font-family="Bowlby One" font-size="18" fill="#d8412f">?</text></svg>`; return b; }));
  }
  // The band above drips into the next one
  function drip(prev, seed) {
    const n = 7, w = 1200 / n; let d = 'M0 0'; for (let i = 0; i < n; i++) { const l = 26 + ((seed * 37 + i * 53) % 60), a = i * w, q = w * (.2 + ((seed + i * 3) % 4) * .05); d += `L${a.toFixed(0)} 12Q${(a + (w - q) / 2).toFixed(0)} 10 ${(a + (w - q) / 2).toFixed(0)} 24V${l}a${(q / 2).toFixed(0)} ${(q / 2).toFixed(0)} 0 0 0 ${q.toFixed(0)} 0V24Q${(a + (w + q) / 2).toFixed(0)} 10 ${(a + w).toFixed(0)} 12`; }
    const s = document.createElement('span'); s.className = 'drip'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<svg viewBox="0 -4 1200 130" preserveAspectRatio="none"><path d="${d}V-10H0Z" fill="${prev}" stroke="#16321c" stroke-width="5" vector-effect="non-scaling-stroke"/></svg>`; return s;
  }
  // ---- news: what came out, and how long ago ----
  const words = { en: new Intl.RelativeTimeFormat('en', { numeric: 'always' }), nl: new Intl.RelativeTimeFormat('nl', { numeric: 'always' }) };
  function ago(at) {
    const min = Math.max(0, (Date.now() - new Date(at)) / 60000), [n, unit] = min < 60 ? [min, 'minute'] : min < 1440 ? [min / 60, 'hour'] : min < 10080 ? [min / 1440, 'day'] : min < 43200 ? [min / 10080, 'week'] : min < 525600 ? [min / 43830, 'month'] : [min / 525960, 'year'];
    return words[lang].format(-Math.max(1, Math.floor(n)), unit);
  }
  const time = (n) => h('time', { datetime: n.at, title: new Date(n.at).toLocaleString(lang === 'nl' ? 'nl-BE' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' }) }, ago(n.at));
  setInterval(() => document.querySelectorAll('time[datetime]').forEach((e) => { e.textContent = ago(e.dateTime); }), 30000);
  const tint = (id) => PROJECTS.find((p) => p.id === id)?.band || (id === 'game' ? '#d8412f' : '#5f9e2f');
  const jarOf = (n, i) => h('li', { class: 'njar', style: `--c:${tint(n.on)};--i:${i}` }, h('a', { href: n.url },
    h('span', { class: 'top', 'aria-hidden': 'true' }), h('span', { class: 'ntag' }, h('span', { class: 'when' }, time(n), Date.now() - new Date(n.at) < 3 * 864e5 && h('b', {}, T[lang].fresh)), h('strong', {}, n[lang][0]), h('span', {}, n[lang][1])), h('i', { 'aria-hidden': 'true' }), h('i', { 'aria-hidden': 'true' }), h('i', { 'aria-hidden': 'true' })));
  let more = false;
  function news() {
    const t = T[lang], top = NEWS.find((n) => n.big) || NEWS[0], f = $('#fresh');
    f.href = top.url; f.replaceChildren(h('b', {}, t.out), h('span', {}, top[lang][0]), time(top));
    $('#news .fill').replaceChildren(h('div', { class: 'news-in' }, h('h1', {}, t.newsT), h('p', {}, t.newsP), h('ol', { class: 'newsrow', 'aria-label': t.newsT }, ...NEWS.slice(0, more ? NEWS.length : 8).map(jarOf)), !more && NEWS.length > 8 && h('button', { type: 'button', class: 'btn older', onclick: () => { more = true; news(); } }, t.older)));
    // The front page shows one jar per project, three at most
    const some = NEWS.filter((n, i) => NEWS.findIndex((m) => m.url === n.url) === i).slice(0, 3);
    $('#latest .fill').replaceChildren(drip('#14213d', 3), h('div', { class: 'news-in' }, h('div', { class: 'row' }, h('h2', {}, t.latest), h('a', { href: '#news' }, t.all)), h('ol', { class: 'newsrow' }, ...some.map(jarOf))));
  }
  // ---- the shelves: one tab per kind ----
  const thing = (id) => ({ url: '#' + id, ...EXTRAS[id], ...PROJECTS.find((p) => p.id === id), ...TILES[id], id }), TOTAL = new Set(SHELVES.flatMap((s) => s.items)).size;
  const shelfOf = (id) => SHELVES.find((s) => s.items.includes(id));
  // The street: one shop per kind, with its own world behind the glass
  function doors() {
    const t = T[lang];
    $('#doors .fill').replaceChildren(h('div', { class: 'street' }, ...SHELVES.map((s, i) => {
      const glass = h('span', { class: 'glass' }), who = h('span', { class: 'keeper', 'aria-hidden': 'true' }); place(who, 'peek-' + s.peek); live(glass, s.id === 'software' ? 'display' : s.id);
      return h('a', { class: `shop s${i}`, href: '#' + s.id, style: `--band:${s.band};--lit:${s.tab}` },
        h('span', { class: 'roof', 'aria-hidden': 'true' }), h('span', { class: 'attic', 'aria-hidden': 'true' }, ...[0, 1, 2].map(() => h('i', {}))),
        h('span', { class: 'sign' }, h('strong', {}, s[lang][0])), h('span', { class: 'awn', 'aria-hidden': 'true' }),
        h('span', { class: 'front' }, glass, h('span', { class: 'entry', 'aria-hidden': 'true' }, who, h('b', {}, t.enter))),
        h('span', { class: 'plaque' }, h('span', {}, s[lang][1]), h('small', {}, s.items.map((x) => thing(x).name).join(', '))));
    })));
  }
  function premium() {
    const p = PREMIUM[lang], buy = (x, q, cls) => h('a', { class: 'btn ' + cls, href: `${PREMIUM.url}?wanted=true&${q}=true` }, h('span', {}, x[0]), h('small', {}, `${x[1]} (${x[2]})`));
    $('#premium .fill').replaceChildren(h('div', { class: 'prem' }, h('div', { class: 'offer' }, h('h2', {}, p.title), h('p', {}, p.lead), h('div', { class: 'buys' }, buy(p.year, 'yearly', ''), buy(p.month, 'monthly', 'second')), h('p', { class: 'fine' }, p.small)),
      h('div', { class: 'how' }, h('h3', {}, p.how), h('ol', {}, ...p.steps.map((x) => h('li', {}, x))), h('a', { href: PREMIUM.app }, p.have))));
  }
  // A backdrop that only runs while you see it, for parts that are drawn again in another language
  const loose = new Set();
  function live(el, name) { loose.add(el); running.set(el, { back: stageScene(el, name).frame }); watch.observe(el); return el; }
  const clear = () => { loose.forEach((el) => { watch.unobserve(el); running.delete(el); }); loose.clear(); };
  // Letters that hop when you come in or touch them; read out as one word
  const hop = (word) => { const e = h('h1', { 'aria-label': word, class: 'hop' }); e.append(...[...word].map((c, i) => h('span', { 'aria-hidden': 'true', style: `--i:${i}` }, c === ' ' ? '\u00a0' : c))); return e; };
  function screen(p) {
    if (!p.film) return h('img', { src: `img/${p.img}.webp`, alt: '', decoding: 'async' });
    const v = h('video', { src: `clips/${p.film}.mp4`, poster: `clips/${p.film}.webp`, loop: '', playsinline: '', preload: 'none', 'aria-hidden': 'true', tabindex: '-1' }); v.muted = true; seen.observe(v); return v;
  }
  const when = (id) => { const n = NEWS.find((x) => x.on === id || ((id === 'rip' || id === 'rip3d') && x.url === id + '/')); return n && h('small', {}, T[lang].upd + ' ', time(n)); };
  const look3 = (p, i) => `--band:${p.band};--on:${p.ink};--i:${i}` + (p.pos ? `;--pos:${p.pos}` : '');
  const bits = (cls, n = 1) => Array.from({ length: n }, () => h('i', { class: cls }));
  const TILE = {
    // An arcade machine per game
    games: (id, i) => { const p = thing(id); return h('li', {}, h('a', { class: 'pcard cab' + (p.pan ? ' pan' : ''), href: p.url, style: look3(p, i) },
      h('span', { class: 'marquee' }, h('strong', {}, p.name)), h('span', { class: 'bezel' }, h('span', { class: 'art' }, screen(p))),
      h('span', { class: 'panel2', 'aria-hidden': 'true' }, h('i', { class: 'stick' }), ...bits('kn', 4)),
      h('span', { class: 'belly' }, h('span', {}, p[lang]), when(id), h('span', { class: 'slots', 'aria-hidden': 'true' }, ...bits('slot', 2))))); },
    // A pocket in the binder per app
    pokemon: (id, i) => { const p = thing(id); return h('li', {}, h('a', { class: 'pcard pocket' + (p.pan ? ' pan' : ''), href: p.url, style: look3(p, i) },
      h('span', { class: 'sheet' }, h('strong', {}, p.name), h('span', { class: 'art' }, screen(p)), h('span', { class: 'ctext' }, h('span', {}, p[lang]), when(id))), h('span', { class: 'sleeve2', 'aria-hidden': 'true' }))); },
  };
  function shelfPages() {
    $('#shelfpage').querySelectorAll('video').forEach((v) => seen.unobserve(v));
    $('#shelfpage').replaceChildren(...SHELVES.filter((s) => s.items.length > 1).map((s) => {
      const el = h('section', { class: 'spagewrap in-' + s.id, style: `--band:${s.band}` }, h('div', { class: 'spage' }, h('div', { class: 'shead' }, hop(s[lang][0]), h('p', {}, s[lang][1])), h('ul', { class: 'pcards' }, ...s.items.map(TILE[s.id])))); el.dataset.shelf = s.id; el.hidden = true; return live(el, s.id);
    }));
  }
  // The brine runs off the page when you open another tab
  function wipe(c) { const w = $('#wipe'); if (calm.matches || !w) return; w.replaceChildren(drip(c, 4)); w.style.setProperty('--c', c); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
  const ICONS = { top: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', games: 'M7 8h10a4 4 0 0 1 4 4.500 4 4 0 0 1-7 3h-4a4 4 0 0 1-7-3A4 4 0 0 1 7 8zM8 10.500v3M6.500 12h3M16 11v.01M18 13v.01', pokemon: 'M9 4h10v14H9zM9 7 4 8.500 7.500 21l6-1.700M12 8h4v4h-4z', software: 'M3 5h18v11H3zM9 20h6M12 16v4', news: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-3 2M7.500 9h6M7.500 12.500h6M7.500 16h4', progress: 'M5 20V11M12 20V4M19 20v-6M3 20h18' };
  const tabIcon = (id) => { const e = document.createElement('i'); e.className = 'ti'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[id]}"/></svg>`; return e; };
  const SIGNS = {
    discord: '<path d="M8 12q16-8 32 0 7 12 6 24-6 4-11 5l-3-5M8 12Q1 24 2 36q6 4 11 5l3-5m-4-2q12 6 24 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="25" r="4" fill="currentColor"/><circle cx="31" cy="25" r="4" fill="currentColor"/>',
    mail: '<path d="M4 10h40v29H4zM5 12l19 16 19-16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    itch: '<path d="M10 17h28q7 0 7 12t-6 12q-4 0-8-7H17q-4 7-8 7-6 0-6-12t7-12zM15 22v8m-4-4h8M24 17V7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="34" cy="26" r="3.4" fill="currentColor"/>',
  };
  function contact() {
    const list = CONTACT.filter((c) => c.url);
    $('#contact').replaceChildren(...(list.length ? [h('h2', {}, T[lang].mailT), h('p', {}, T[lang].mailP), h('div', { class: 'ways' }, ...list.map((c) => { const a = h('a', { href: c.url, class: 'way ' + c.id }, h('span', {}, h('strong', {}, c[lang][0]), h('small', {}, c[lang][1]))); a.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 48 48" aria-hidden="true">${SIGNS[c.id]}</svg>`); return a; }))] : []));
  }
  // ---- how it was made, and who made it ----
  const open = new Set();
  function story(id) {
    const s = STORIES[id], t = T[lang]; if (!s) return null;
    const d = h('details', { class: 'story' }, h('summary', {}, t.made), ...['why', 'hard', 'fix'].flatMap((k) => [h('h4', {}, t[k]), h('p', {}, s[lang][k])]), h('h4', {}, t.built), h('p', { class: 'with' }, s.with.join(', ')));
    d.open = open.has(id); d.addEventListener('toggle', () => { if (d.open) { open.add(id); VISITS.tell('story/' + id); } else open.delete(id); }); return d;
  }
  function feedback(p) {
    const t = T[lang], ways = CONTACT.filter((c) => c.url && t.by[c.id]);
    return ways.length && h('p', { class: 'tell' }, t.tell + ' ', ...ways.flatMap((c, i) => [i ? document.createTextNode(' \u00b7 ') : null, h('a', { href: c.id === 'mail' ? `${c.url}?subject=${encodeURIComponent(t.about + ' ' + p.name)}` : c.url }, t.by[c.id])]));
  }
  function about() {
    const a = ABOUT[lang], face = h('div', { class: 'face' }); place(face, 'mascot');
    $('#about .fill').replaceChildren(drip('#fff3c4', 5), h('div', { class: 'about-in' }, face, h('div', { class: 'tells' }, h('h2', {}, a.title), ...a.says.map((x) => h('p', {}, x)), h('a', { class: 'btn', href: '#contact' }, a.talk))));
    $('#counts').textContent = VISITS.on ? T[lang].counts : '';
  }
  function draw() {
    const t = T[lang];
    document.documentElement.lang = lang; document.title = t.title;
    document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t[e.dataset.t]; });
    $('#lang').lang = lang === 'nl' ? 'en' : 'nl'; $('#mascot').setAttribute('aria-label', t.poke); $('#tabs').setAttribute('aria-label', t.nav);
    const c = $('#contents'); if (c) c.textContent = t.contents(TOTAL);
    $('#tabs').replaceChildren(...[['top', t.tabHome, '#dfe88f'], ...SHELVES.map((s) => [s.id, s[lang][0], s.tab]), ['news', t.tabNews, '#ffd35c'], ['progress', t.tabBoard, '#a5d8d6']].map(([id, name, c]) => h('a', { href: '#' + id, style: `--tab:${c}` }, tabIcon(id), h('span', {}, name))));
    running.forEach((_, el) => { if (el.tagName === 'ARTICLE') { watch.unobserve(el); running.delete(el); } });
    $('#projects').replaceChildren(...PROJECTS.map((p, n) => {
      const toy = h('div', { class: 'toy ' + p.id });
      const buddy = h('button', { type: 'button', class: 'buddy', 'aria-label': `Mister Pickle: ${p.name}`, onclick: () => speak(buddy, p.says[lang]) });
      place(buddy, 'peek-' + p.id);
      const run = TOYS[p.id]?.(toy, lang);
      const el = h('article', { style: `--band:${p.band};--on:${p.ink}`, id: p.id }, h('div', { class: 'in' },
        h('div', { class: 'label' }, buddy, h('h2', {}, p.name), h('p', { class: 'platform' }, p.platform[lang]), NEWS.some((n) => n.on === p.id) && h('p', { class: 'since' }, t.upd + ' ', time(NEWS.find((n) => n.on === p.id))), h('p', {}, p.text[lang]),
          h('h3', {}, t.inside), h('ul', {}, ...p.points[lang].map((x) => h('li', {}, x))),
          p.links.length ? h('div', { class: 'links' }, ...p.links.map((l, i) => h('a', { class: i ? 'btn second' : 'btn', href: l.url }, l[lang]))) : h('p', { class: 'soon' }, t.soon), p.note && h('p', { class: 'fan' }, p.note[lang]), story(p.id), feedback(p)),
        TOYS[p.id] && h('div', { class: 'try' }, h('h3', {}, t.taste), toy), photos(p)));
      el.prepend(drip('#fffdf2', n + 1));
      const view = stageScene(el, p.id); running.set(el, typeof run === 'function' ? Object.assign(() => run(), { back: view.frame }) : { ...run, back: view.frame }); watch.observe(el);
      return el;
    }));
    clear(); news(); doors(); premium(); BOARD.set(lang, { h, time, place }); shelfPages(); about(); contact(); shelf(); DILLY.set(lang);
  }
  $('#lang').addEventListener('click', () => { lang = lang === 'nl' ? 'en' : 'nl'; try { localStorage.setItem('pickle.lang', lang); } catch { /* blocked */ } draw(); route(); });
  draw();

  const hero = $('.hero'), jar = $('#mascot'); let hops = 0;
  const sky = stageScene(hero, 'hero'); hero.classList.toggle('night', !!sky.night); running.set(hero, { back: sky.frame }); watch.observe(hero);
  const foot = $('footer'); running.set(foot, { back: stageScene(foot, 'foot').frame }); watch.observe(foot);
  place(jar, 'hero').then(() => { $('#contents').textContent = T[lang].contents(TOTAL); });
  jar.addEventListener('click', () => { jar.classList.remove('jump'); void jar.offsetWidth; jar.classList.add('jump'); speak(jar, T[lang].hello[hops++ % 4]); });

  for (const [id, sc] of [['doors', 'street'], ['premium', 'premium'], ['about', 'garden'], ['news', 'news'], ['progress', 'bench']]) running.set($('#' + id), { back: stageScene($('#' + id), sc).frame });
  watch.observe($('#doors')); { const T = SCENES.hour(); document.body.classList.toggle('late', T < 6.5 || T >= 20.5); }
  // ---- one thing at a time: home, a shelf, a project, the news or the game ----
  function route() {
    let id = location.hash.slice(1), was = document.body.dataset.view + '/' + document.body.dataset.at; const spot = id === 'contact' || id === 'about' || id === 'premium' ? id : '';
    if (id === 'contact' && document.body.dataset.view) return;
    let shelf = SHELVES.find((s) => s.id === id); if (shelf?.items.length === 1) id = shelf.items[0];
    const p = PROJECTS.find((x) => x.id === id), view = id === 'game' ? 'game' : p ? 'project' : shelf ? 'shelf' : id === 'news' || id === 'progress' ? id : 'home';
    // Coming from the Pokémon shelf, Rip Room keeps you there; every project has one shelf
    if (p) shelf = shelfOf(p.id); if (view === 'game') shelf = SHELVES[0];
    Object.assign(document.body.dataset, { view, at: p?.id || shelf?.id || view }); document.body.classList.toggle('playing', view === 'game');
    const tab = shelf ? shelf.id : view === 'news' || view === 'progress' ? view : 'top'; document.querySelectorAll('#tabs a').forEach((a) => { if (a.hash === '#' + tab) { a.setAttribute('aria-current', 'page'); a.parentElement.scrollTo({ left: a.offsetLeft - 60 }); } else a.removeAttribute('aria-current'); });
    document.querySelectorAll('#projects > article').forEach((a) => { a.hidden = a.id !== p?.id; });
    document.querySelectorAll('.spagewrap').forEach((e) => { e.hidden = view !== 'shelf' || e.dataset.shelf !== shelf.id; });
    const sub = $('#sub'); sub.hidden = !p || shelf.items.length < 2; sub.setAttribute('aria-label', shelf?.[lang][0] || '');
    if (!sub.hidden) sub.replaceChildren(...shelf.items.map((i) => { const x = thing(i), a = h('a', { href: x.url }, x.name); if (i === p.id) a.setAttribute('aria-current', 'page'); return a; }));
    const name = view === 'game' ? 'Out of the Jar' : p?.name || shelf?.[lang][0] || (view === 'news' ? T[lang].tabNews : view === 'progress' ? T[lang].tabBoard : ''); document.title = name ? `${name}: Mister Pickle Studios` : T[lang].title;
    if (view === 'game') VISITS.tell('see/out-of-the-jar'); else if (view === 'shelf') VISITS.tell('see/' + shelf.id);
    if (view === 'game') PickleGame.show($('#game'), lang); else PickleGame.hide();
    if (was !== view + '/' + document.body.dataset.at && was !== 'undefined/undefined') wipe(p?.band || shelf?.band || (view === 'news' ? '#ffb81f' : view === 'progress' ? '#5fb0ad' : '#5f9e2f'));
    if (was !== view + '/' + document.body.dataset.at) scrollTo({ top: 0, behavior: 'instant' });
    if (spot) document.getElementById(spot).scrollIntoView();
  }
  watch.observe($('#latest')); watch.observe($('#premium')); watch.observe($('#news')); watch.observe($('#progress')); watch.observe($('#about'));
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href]'); if (a && !a.getAttribute('href').startsWith('#')) VISITS.tell('open/' + (a.closest('article')?.id || a.closest('section, footer, header')?.id || 'footer') + '/' + a.getAttribute('href').replace(/^(https?:\/\/|mailto:)/, '').replace(/\?.*/, '').replace(/\/$/, '')); });
  addEventListener('hashchange', route);
  route();
})();
