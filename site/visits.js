// Counts visits with GoatCounter: no cookies, no profiles. Put the code of the account here (the part before .goatcounter.com).
// Empty = nothing is loaded and nothing is counted. In the dashboard: "see/..." is what people scrolled to, "open/..." what they clicked.
(function () {
  'use strict';
  const CODE = globalThis.VISITS_CODE ?? (location.hostname.endsWith('github.io') ? 'misterpickle' : ''); // only on the real site, not in tests, on itch.io or on Windows
  const queue = [], done = new Set();
  const send = (path) => { if (globalThis.goatcounter?.count) goatcounter.count({ path, title: path, event: true }); else queue.push(path); };
  globalThis.VISITS = { on: !!CODE, tell(path) { if (!CODE || done.has(path)) return; done.add(path); send(path); } };
  if (!CODE) return;
  const s = document.createElement('script'); s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  s.onload = () => queue.splice(0).forEach(send); document.head.append(s);
})();
