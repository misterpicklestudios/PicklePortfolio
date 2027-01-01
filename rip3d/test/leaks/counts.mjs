// Every picture of a card is counted: who shows it and who is done with it. A count that never goes back is a picture that can never be cleaned up
const none = { held: 0 };
export default async ({ app, world, bench, desk, binder, set, ids, run, test, step, sleep }) => {
  app.mode = 'binder'; await test('count: binder opened again while it closes', 10, async () => { await run(binder.open(set, 'master', 0)); const c = binder.close(); await sleep(); const o = binder.open(set, 'master', 0); await run(o); await run(c); }, none); await run(binder.close());
  app.mode = 'desk'; const parcel = (r) => desk.parcel({ id: 'x', big: 1 }, async () => r), cards = { cards: ids.slice(0, 12).map((id) => [set.key, id]) };
  await test('count: a parcel with 12 cards', 10, () => run(parcel(cards)), none);
  await test('count: a parcel with 5 graded cards', 10, () => run(parcel({ slabs: ids.slice(0, 5).map((id) => ({ k: set.key, id, n: 'Name', g: 9, v: 1 })) })), none);
  await test('count: up from a parcel halfway', 10, async () => { void parcel(cards); await step(() => bench.root.children.length > 5); app.mode = 'walk'; desk.leave(); app.mode = 'desk'; await run(); }, none);
  world.addPacks(set, 60); const up = async () => { app.mode = 'walk'; desk.leave(); app.mode = 'desk'; await run(); };
  await test('count: a pack, card by card', 5, async () => { const n = world.left(); desk.lay(); await step(() => world.left() < n && !desk.torn, 4000); await up(); }, none);
  await test('count: up from a pack halfway', 5, async () => { desk.lay(); await step(() => desk.done.length > 2, 4000); await up(); }, none);
  await test('count: whole packs at once', 5, async () => { const n = world.left(); desk.auto = 3; void desk.whole(); await step(() => world.left() < n - 1, 4000); await up(); desk.auto = 0; }, none);
};
