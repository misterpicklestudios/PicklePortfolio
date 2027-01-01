// Cards nobody shows any more: only the last ones seen stay, and a card that is on show is never thrown away
import assert from 'node:assert';
export default async ({ B, scene, draw, run, world, set, cardPic, cardPic2 }) => {
  const now = performance.now.bind(performance); let on = 0; performance.now = () => now() + on; const l = world.files.get(set.id).cards, make = (i) => B.cardMesh(cardPic(set, l[0].c || l[0]) + '?' + i, cardPic2(set, l[0]), 'Card ' + i), stay = make('stay'), left = () => [...B.STORE.values()].filter((e) => e.n <= 0).length;
  scene.add(stay); draw(); await run(); const t = stay.userData.front.material.map; for (let i = 0; i < 300; i++) { const c = make(i); scene.add(c); draw(); B.release(c); on += 100; } await run(); draw();
  assert(left() <= 120, `${left()} cards are kept that nobody shows`); assert(left() >= 80); assert([...B.STORE.values()].some((e) => e.t === t && e.n === 1), 'the card on show was thrown away'); assert([...B.STORE.keys()].some((k) => k.endsWith('?299')), 'the last one is kept'); assert(![...B.STORE.keys()].some((k) => k.endsWith('?0'))); B.release(stay); performance.now = now;
};
