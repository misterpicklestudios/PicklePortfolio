(function () {
  'use strict';
  const T = {
    en: { jar: 'Mystery jar', tabA: 'Projects', tabB: 'Play', title: 'Mister Pickle Studios: games and handy apps', lead: 'Small games and handy apps, kept fresh in brine. Try a piece of each one right here on the shelf.', go: 'Open the jar', soon: 'Download coming soon', other: 'Nederlands', shot: 'Show photo:', big: 'Enlarge photo:', close: 'Close', poke: 'Mister Pickle, tap to make him jump', contents: (n) => `Contents: ${n} projects`, inside: 'What’s in it', nav: 'Projects', taste: 'Try it here', hello: ['Hello! Mind the brine.', 'Again! Again!', 'I am a professional.', 'You found the good jar.'],
      endT: 'More is still pickling', end: 'New projects land on this shelf when they are ready. Everything here is free to try.', up: 'Back to the jar', foot: 'Pokémon, Nintendo, Roblox, Spotify, Discord and Windows are trademarks of their owners and are not affiliated with Mister Pickle Studios.' },
    nl: { jar: 'Geheime pot', tabA: 'Projecten', tabB: 'Spelen', title: 'Mister Pickle Studios: games en handige apps', lead: 'Kleine games en handige apps, vers gehouden in pekel. Proef van elk een stukje, gewoon hier op de plank.', go: 'Open de pot', soon: 'Download volgt binnenkort', other: 'English', shot: 'Toon foto:', big: 'Vergroot foto:', close: 'Sluiten', poke: 'Mister Pickle, tik om hem te laten springen', contents: (n) => `Inhoud: ${n} projecten`, inside: 'Wat zit erin', nav: 'Projecten', taste: 'Probeer het hier', hello: ['Hallo! Let op de pekel.', 'Nog eens! Nog eens!', 'Ik ben een professional.', 'Je hebt de goede pot gevonden.'],
      endT: 'Er ligt nog meer in te maken', end: 'Nieuwe projecten komen op deze plank zodra ze klaar zijn. Alles hier is gratis te proberen.', up: 'Terug naar de pot', foot: 'Pokémon, Nintendo, Roblox, Spotify, Discord en Windows zijn merken van hun eigenaars en horen niet bij Mister Pickle Studios.' },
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
  const pic = (s) => h('img', { src: `img/${s.file}.webp`, width: s.w, height: s.h, alt: s[lang], loading: 'lazy', decoding: 'async' });
  function enlarge(s) {
    const d = h('dialog', { 'aria-label': s[lang] }, h('button', { type: 'button', class: 'x', 'aria-label': T[lang].close, onclick: () => d.close() }, '×'), pic(s), h('p', {}, s[lang]));
    d.addEventListener('click', (e) => { if (e.target.tagName !== 'P') d.close(); }); d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  }
  const zoom = (s) => h('button', { type: 'button', class: 'zoom', 'aria-label': `${T[lang].big} ${s[lang]}`, onclick: () => enlarge(s) }, pic(s));
  function photos(p) {
    if (p.type === 'phones') return h('div', { class: 'phones' }, ...p.shots.map((s) => h('figure', {}, zoom(s), h('figcaption', {}, s[lang]))));
    const main = h('figure', {});
    const show = (s, b) => { main.replaceChildren(zoom(s), h('figcaption', {}, s[lang])); b?.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); };
    show(p.shots[0]);
    return h('div', { class: 'wide' + (p.shots.length > 1 ? '' : ' one') }, main, p.shots.length > 1 && h('div', { class: 'thumbs' }, ...p.shots.map((s, i) => {
      const small = pic(s); small.alt = '';
      return h('button', { type: 'button', 'aria-pressed': i === 0, 'aria-label': `${T[lang].shot} ${s[lang]}`, onclick: (e) => show(s, e.currentTarget) }, small, h('span', {}, s[lang]));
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
  const running = new Map();
  const watch = new IntersectionObserver((es) => es.forEach((e) => { e.target.classList.toggle('alive', e.isIntersecting); if (e.isIntersecting) e.target.classList.add('met'); }), { rootMargin: '-8% 0px' });
  setInterval(() => running.forEach((f, el) => { if (typeof f === 'function' && el.classList.contains('alive') && !document.hidden) f(); }), 1000);
  let last = 0;
  (function loop(now) { running.forEach((f, el) => { if (f.back && el.classList.contains('alive')) f.back(now); }); if (now - last > 45) { last = now; running.forEach((f, el) => { if (f.frame && el.classList.contains('alive')) f.frame(); }); } requestAnimationFrame(loop); })(0);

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
  function draw() {
    const t = T[lang];
    document.documentElement.lang = lang; document.title = t.title;
    document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t[e.dataset.t]; });
    $('#lang').lang = lang === 'nl' ? 'en' : 'nl'; $('#mascot').setAttribute('aria-label', t.poke); $('nav').setAttribute('aria-label', t.nav);
    const c = $('#contents'); if (c) c.textContent = t.contents(PROJECTS.length);
    $('nav').replaceChildren(...PROJECTS.map((p) => h('a', { href: '#' + p.id }, p.name)));
    running.forEach((_, el) => { if (el.tagName === 'ARTICLE') { watch.unobserve(el); running.delete(el); } });
    $('#projects').replaceChildren(...PROJECTS.map((p, n) => {
      const toy = h('div', { class: 'toy ' + p.id });
      const buddy = h('button', { type: 'button', class: 'buddy', 'aria-label': `Mister Pickle: ${p.name}`, onclick: () => speak(buddy, p.says[lang]) });
      place(buddy, 'peek-' + p.id);
      const run = TOYS[p.id]?.(toy, lang);
      const el = h('article', { style: `--band:${p.band};--on:${p.ink}`, id: p.id }, h('div', { class: 'in' },
        h('div', { class: 'label' }, buddy, h('h2', {}, p.name), h('p', { class: 'platform' }, p.platform[lang]), h('p', {}, p.text[lang]),
          h('h3', {}, t.inside), h('ul', {}, ...p.points[lang].map((x) => h('li', {}, x))),
          p.links.length ? h('div', { class: 'links' }, ...p.links.map((l, i) => h('a', { class: i ? 'btn second' : 'btn', href: l.url }, l[lang]))) : h('p', { class: 'soon' }, t.soon)),
        TOYS[p.id] && h('div', { class: 'try' }, h('h3', {}, t.taste), toy), photos(p)));
      if (n) el.prepend(drip(PROJECTS[n - 1].band, n));
      const view = stageScene(el, p.id); running.set(el, typeof run === 'function' ? Object.assign(() => run(), { back: view.frame }) : { ...run, back: view.frame }); watch.observe(el);
      return el;
    }));
    shelf(); DILLY.set(lang);
  }
  $('#lang').addEventListener('click', () => { lang = lang === 'nl' ? 'en' : 'nl'; try { localStorage.setItem('pickle.lang', lang); } catch { /* blocked */ } draw(); mark(); route(); });
  draw();

  const hero = $('.hero'), jar = $('#mascot'); let hops = 0;
  const sky = stageScene(hero, 'hero'); hero.classList.toggle('night', !!sky.night); running.set(hero, { back: sky.frame }); watch.observe(hero);
  const foot = $('footer'); running.set(foot, { back: stageScene(foot, 'foot').frame }); watch.observe(foot);
  // The menu shows where you are
  const here = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) document.querySelectorAll('nav a').forEach((a) => { if (a.hash === '#' + e.target.id) { a.setAttribute('aria-current', 'true'); const n = a.parentElement; n.scrollTo({ left: a.offsetLeft - n.offsetLeft - 60, behavior: 'smooth' }); } else a.removeAttribute('aria-current'); }); }), { rootMargin: '-45% 0px -50%' }); const mark = () => { here.disconnect(); here.observe(hero); document.querySelectorAll('#projects > article').forEach((a) => here.observe(a)); }; mark();
  place(jar, 'hero').then(() => { $('#contents').textContent = T[lang].contents(PROJECTS.length); });
  jar.addEventListener('click', () => { jar.classList.remove('jump'); void jar.offsetWidth; jar.classList.add('jump'); speak(jar, T[lang].hello[hops++ % 4]); });

  // ---- two tabs: the projects, and the game at #game ----
  function route() {
    const play = location.hash === '#game', was = document.body.classList.contains('playing');
    document.body.classList.toggle('playing', play);
    document.querySelectorAll('.tabs a').forEach((a, i) => { if (play === !!i) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = play ? 'Out of the Jar: Mister Pickle Studios' : T[lang].title;
    if (play) PickleGame.show($('#game'), lang); else PickleGame.hide();
    if (play !== was) scrollTo({ top: 0, behavior: 'instant' });
  }
  addEventListener('hashchange', () => { route(); if (location.hash.length > 1 && location.hash !== '#game') document.getElementById(location.hash.slice(1))?.scrollIntoView(); });
  route();
  if (location.hash && location.hash !== '#game') document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
