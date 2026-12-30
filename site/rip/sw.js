// The newest version when online; the game and the photos you have seen when offline.
const SHELL = 'riproom-shell', PHOTOS = 'riproom-photos', HOSTS = ['tcgplayer-cdn.tcgplayer.com', 'images.scrydex.com', 'assets.tcgdex.net'];
const FILES = ['./', 'rip.css', 'odds.js', 'tree.js', 'core.js', 'text.js', 'shop.js', 'sync.js', 'cloud.js', 'crew.js', 'ui.js', 'stage.js', 'data/index.json', 'icon.svg', 'icon-192.png', 'app.webmanifest', '../fonts/bowlby-one.woff2', '../fonts/figtree.woff2', '../brand/icon.svg'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then((c) => Promise.all(FILES.map((f) => c.add(new Request(f, { cache: 'reload' })).catch(() => 0))))); });
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
let puts = 0;
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (HOSTS.includes(url.hostname)) e.respondWith(caches.open(PHOTOS).then(async (c) => {
    const hit = await c.match(url.href); if (hit) return hit; const res = await fetch(url.href, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(e.request));
    if (res.ok) { c.put(url.href, res.clone()).catch(() => 0); if (++puts % 60 === 0) c.keys().then((k) => k.slice(0, Math.max(0, k.length - 2500)).forEach((x) => c.delete(x))); } return res;
  }));
  else if (url.origin === location.origin) e.respondWith(fetch(e.request).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(url.pathname, copy)).catch(() => 0); } return res; }).catch(async () => (await caches.match(url.pathname, { ignoreSearch: true })) || (e.request.mode === 'navigate' && (await caches.match(new URL('./', location).pathname))) || Response.error()));
});
