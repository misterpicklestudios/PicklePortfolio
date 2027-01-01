// The small pictures of the furniture on the page "My room". Each is made once, from the real thing, and all of them at once makes the game stop for a moment: so one per picture of the game, from the top of the page down
const later = new Map(); let busy = false; // later: what still has to be made, and the empty picture on the page that waits for it
const paint = (o, c) => o.getContext('2d').drawImage(c, 0, 0);
export function iconSoon(app, t) {
  const o = document.createElement('canvas'), c = app.iconC.get(t); o.width = 260; o.height = 220; if (c) { paint(o, c); return o; }
  later.set(t, o); if (!busy) { busy = true; requestAnimationFrame(() => next(app)); } return o;
}
function next(app) {
  try {
    if (app.r.getContext().isContextLost()) return; // it would be a black picture for good
    for (const [t, o] of later) { later.delete(t); if (!o.isConnected || o.closest('[hidden]')) continue; /* you went to another page: next time */ paint(o, app.icon1(t)); break; }
  } finally { busy = later.size > 0; if (busy) requestAnimationFrame(() => next(app)); }
}
