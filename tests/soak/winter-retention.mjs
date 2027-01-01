// Compare retained balls independently of V8 code caches and random weather.
// node --expose-gc tests/soak/winter-retention.mjs [bundle-dir]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { setImmediate } from 'node:timers/promises';

const root = fileURLToPath(new URL('../../', import.meta.url));
const folder = process.argv[2] || 'app';
const dir = path.resolve(root, folder);
const host = createRequire(import.meta.url)(path.join(dir, 'world-sim-host.js'));
const code = fs.readFileSync(path.join(dir, 'world-sim.js'), 'utf8');
function createWorld() {
  const scope = host.createSimSandbox(null);
  if (host.runSimulation) host.runSimulation(code, scope);
  else vm.runInNewContext(code, scope, { filename: 'world-sim.js' });
  return scope.__w;
}
const w = createWorld();
w.screens([{ id: 1, b: { x:0, y:0, width:800, height:600 },
  x0:0,x1:800,y0:0,y1:600,fl:600,top:0,cm:40,primary:true }]);
w.reset();
w.Se.call('winter');
w.run(.04, false);
const { Snow } = w.WS[0];
const refs = [];
function breakBall() {
  const ball = Snow.w.balls.add(200, 300, 200, 0, 0);
  refs.push(new WeakRef(ball));
  Snow.w.balls.breakApart(ball, 'size', Snow.w.events);
  Snow.step(.016);
  assert.equal(Snow.w.events.length, 0);
  assert.equal(Snow.w.balls.list.length, 0);
}
for (let i = 0; i < 256; i++) breakBall();
// WeakRef targets live at least through their creating job.
for (let i = 0; i < 3; i++) {
  await setImmediate();
  global.gc();
}
const retained = refs.filter(ref => ref.deref()).length;
// Keep the whole world alive through the final observation.
assert.equal(w.WS[0].Snow, Snow);
console.log(JSON.stringify({ folder, broken: refs.length, retained }));
if (host.runSimulation) assert.equal(retained, 0);

function leaveWinter() {
  const world = createWorld();
  world.screens(w.get().scr.map(screen => ({ ...screen })));
  world.reset();
  world.Se.call('winter');
  world.run(.04, false);
  const snow = new WeakRef(world.WS[0].Snow);
  world.Se.call('spring');
  world.run(.04, false);
  world.frame();
  return { world, snow };
}
const spring = leaveWinter();
await setImmediate();
global.gc();
assert.equal(spring.world.Se.k, 'spring');
const winterRetained = !!spring.snow.deref();
console.log(JSON.stringify({ folder, winterRetained }));
if (host.runSimulation) assert.equal(winterRetained, false);
