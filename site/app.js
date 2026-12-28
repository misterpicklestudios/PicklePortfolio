(function () {
  'use strict';
  const T = {
    nl: { title: 'Mister Pickle Studios: games en handige apps', lead: 'Kleine games en handige apps, ingelegd in België.', go: 'Bekijk de projecten', soon: 'Download volgt binnenkort', all: 'Alles is gratis te proberen.', other: 'English', shot: 'Toon foto:', poke: 'Mister Pickle, tik om hem te laten springen',
      foot: 'Pokémon, Nintendo, Roblox, Spotify, Discord en Windows zijn merken van hun eigenaars en horen niet bij Mister Pickle Studios.' },
    en: { title: 'Mister Pickle Studios: games and handy apps', lead: 'Small games and handy apps, pickled in Belgium.', go: 'See the projects', soon: 'Download coming soon', all: 'Everything is free to try.', other: 'Nederlands', shot: 'Show photo:', poke: 'Mister Pickle, tap to make him jump',
      foot: 'Pokémon, Nintendo, Roblox, Spotify, Discord and Windows are trademarks of their owners and are not affiliated with Mister Pickle Studios.' },
  };
  const $ = (s) => document.querySelector(s);
  let lang; try { lang = localStorage.getItem('pickle.lang'); } catch { /* blocked */ }
  if (!T[lang]) lang = (navigator.language || 'nl').toLowerCase().startsWith('nl') ? 'nl' : 'en';

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : el.setAttribute(k, v);
    el.append(...kids.filter(Boolean)); return el;
  }
  const img = (s, lazy) => h('img', { src: `img/${s.file}.webp`, width: s.w, height: s.h, alt: s[lang], loading: lazy ? 'lazy' : 'eager', decoding: 'async' });

  function photos(p) {
    if (p.type === 'phones') return h('div', { class: 'phones', tabindex: '0', role: 'group', 'aria-label': p.name }, ...p.shots.map((s) => img(s, true)));
    const main = h('figure', {}), caption = h('figcaption', {});
    const show = (s, b) => { main.replaceChildren(img(s, true), caption); caption.textContent = s[lang]; b?.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); };
    show(p.shots[0]);
    return h('div', { class: 'wide' }, main, p.shots.length > 1 && h('div', { class: 'thumbs' }, ...p.shots.map((s, i) => {
      const pic = img(s, true); pic.alt = '';
      return h('button', { type: 'button', 'aria-pressed': i === 0, 'aria-label': `${T[lang].shot} ${s[lang]}`, onclick: (e) => show(s, e.currentTarget) }, pic);
    })));
  }

  function draw() {
    const t = T[lang];
    document.documentElement.lang = lang; document.title = t.title;
    document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t[e.dataset.t]; });
    $('#lang').lang = lang === 'nl' ? 'en' : 'nl'; $('#mascot').setAttribute('aria-label', t.poke);
    $('#projects').replaceChildren(...PROJECTS.map((p) => h('article', { style: `--band:${p.band};--on:${p.ink}`, id: p.name.toLowerCase().replace(/\W+/g, '-') },
      h('div', { class: 'in' },
        h('div', { class: 'label' }, h('h2', {}, p.name), h('p', { class: 'platform' }, p.platform[lang]), h('p', {}, p.text[lang]),
          p.links.length ? h('div', { class: 'links' }, ...p.links.map((l, i) => h('a', { class: i ? 'btn second' : 'btn', href: l.url }, l[lang]))) : h('p', { class: 'soon' }, t.soon)),
        photos(p)))));
  }
  $('#lang').addEventListener('click', () => { lang = lang === 'nl' ? 'en' : 'nl'; try { localStorage.setItem('pickle.lang', lang); } catch { /* blocked */ } draw(); });
  draw();

  // Mister Pickle looks at the pointer, and jumps when you tap him
  fetch('brand/mascot.svg').then((r) => r.text()).then((s) => {
    const box = $('#mascot'); box.innerHTML = s; box.firstElementChild.setAttribute('aria-hidden', 'true');
    const eyes = box.querySelector('.pupils');
    addEventListener('pointermove', (e) => {
      const r = box.getBoundingClientRect(), dx = e.clientX - (r.left + r.width * 0.44), dy = e.clientY - (r.top + r.height * 0.37), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
      eyes.setAttribute('transform', `translate(${(dx / d * 9 * k - 4 * k).toFixed(1)} ${(dy / d * 13 * k - 3 * k).toFixed(1)})`);
    }, { passive: true });
    box.addEventListener('click', () => { box.classList.remove('jump'); void box.offsetWidth; box.classList.add('jump'); });
  }).catch(() => {});
})();
