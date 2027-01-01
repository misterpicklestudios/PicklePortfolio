// Things that always look the same share their shapes, so nothing stays behind when they go
import assert from 'node:assert';
const none = { shapes: 0 };
export default async ({ app, binder, set, run, test, scene, draw, pickle, hold, gone, parcelMesh, envelopes, furniture, FURN, B }) => {
  app.mode = 'binder'; await run(binder.open(set, 'master', 0)); await test('binder: a page turned', 20, (i) => run(binder.turn(i % 2 ? -1 : 1)), none); await run(binder.close());
  await test('binder: opened and closed', 10, async () => { await run(binder.open(set, 'master', 0)); await run(binder.close()); }, none);
  const show = async (o) => { scene.add(o); draw(); o.removeFromParent(); };
  await test('friend: comes and goes', 12, async (i) => { for (let h = 0; h < 6; h++) await show(pickle(i, h, 'Friend')); }, none);
  await test('friend: leaves the room, with the name above the head', 12, async (i) => { const g = pickle(i, i, 'Friend ' + i); scene.add(g); draw(); gone(g); assert.equal(g.parent, null); }, { shapes: 0, pictures: 0 }); gone(undefined);
  const g = pickle(1, 1, 'Friend'); scene.add(g); for (const t of ['parcel1', 'mail', 'rip', 'book']) await test(`friend: takes ${t}, puts it down`, 10, async () => { hold(g, t); draw(); hold(g, ''); draw(); }, { shapes: 0, pictures: 0 }); g.removeFromParent();
  await test('parcel: comes and goes, all sizes', 10, async (i) => { for (let k = 0; k < 4; k++) await show(parcelMesh(k, 'Label ' + i)); }, none); await test('parcel: gone, with what is written on it', 10, async (i) => { for (let k = 0; k < 4; k++) { const m = parcelMesh(k, 'Label ' + i); scene.add(m); draw(); B.release(m); } }, { shapes: 0, pictures: 0 }); await test('post: a pile that changes', 10, async (i) => { for (let n = 1; n < 16; n++) await show(envelopes(n)); void i; }, none);
  await test('extra desk: comes and goes', 10, () => show(furniture('bench')), none); await test('furniture: every piece moved once', 5, async () => { for (const t of Object.keys(FURN)) await show(furniture(t)); }, none);
};
