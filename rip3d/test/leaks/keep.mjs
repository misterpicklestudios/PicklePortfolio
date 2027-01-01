// Clearing the desk throws away what was only for the desk, and leaves alone what the room still uses
export default async ({ app, world, bench, desk, box, set, ids, run, test, scene, parcelMesh, furniture }) => {
  const room = [parcelMesh(1, 'In the room'), furniture('table')]; scene.add(...room); app.mode = 'desk'; const parcel = (r) => desk.parcel({ id: 'x', big: 1 }, async () => r);
  await test('desk: a parcel, the room keeps its cardboard', 10, () => run(parcel({})), { shapes: 0, sent: 10 });
  await test('desk: a parcel with a table, the room keeps its wood', 10, () => run(parcel({ furn: 'table' })), { shapes: 0, sent: 10 });
  await test('desk: a sealed product opened', 5, async () => { world.s.stock[box.key] = 1; app.mode = 'walk'; await run(desk.product(box)); desk.leave(); app.mode = 'desk'; }, { shapes: 0 });
  room.forEach((o) => o.removeFromParent()); void bench; void set; void ids;
};
