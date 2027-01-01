// node --expose-gc tests/soak/winter-bench.mjs [bundle-dir] [save.json|-] [frames] [soak]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { serialize } from 'node:v8';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../../', import.meta.url));
const [folder = 'app', save = '-', frames = '2000', soak = '10000'] = process.argv.slice(2);
const dir = path.resolve(root, folder);
const host = createRequire(import.meta.url)(path.join(dir, 'world-sim-host.js'));
const code = fs.readFileSync(path.join(dir, 'world-sim.js'), 'utf8');
const world = save === '-' ? null : JSON.parse(fs.readFileSync(path.resolve(root, save), 'utf8'));
const ids = Object.keys(world?.win?.scr || {});
const screens = [1536, 1920].map((width, i) => {
  const height = i ? 1080 : 864, x = i ? 1536 : 0;
  const id = ids.find(key => world.win.scr[key].w === width);
  return { id: id ? Number(id) : i + 1, b: { x, y: 0, width, height },
    x0: x, x1: x + width, y0: 0, y1: height, top: 0, fl: height, cm: 40, primary: !i };
});
let seed = 523;
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const handlers = {};
const io = {
  on: (ch, fn) => { handlers[ch] = fn; },
  send(ch, v) {
    if (ch === 'err') throw Error(v);
    if (ch === 'loaded' && world) assert.equal(v, 0);
  },
};
const scope = host.createSimSandbox(io);
if (host.runSimulation) host.runSimulation(code, scope);
else vm.runInNewContext(code, scope, { filename: 'world-sim.js' });
const w = scope.__w;
handlers.init({ screens, rule: {}, rm: {}, odds: {}, pace: 3, lively: 1.8,
  snow: 'thick', season: true, world, text: 'winter' });
if (!world) {
  w.Se.call('winter');
  w.run(.04, false);
  w.Wn.do('deep');
}
w.cursor(640, 360);
w.idle = 301;
let coreMs = 0, calls = 0;
for (const { Snow } of w.WS) {
  Snow.start({ kind: 'all', size: .85, puff: 1, life: 3600 });
  Snow.S.t = 40;
  const original = Snow.w.moveLyingSnow;
  Snow.w.moveLyingSnow = function () {
    const t = performance.now();
    const result = original.call(this);
    coreMs += performance.now() - t;
    calls++;
    return result;
  };
}
function fillMarks() {
  for (const { Win, Snow } of w.WS) {
    for (let x = 8; x < Snow.W - 8 && Win.marks.length < 420; x += 2) Win.mark(x, 'foot', 1, x % 4);
  }
}
function sample(i) {
  global.gc?.();
  const { heapUsed, arrayBuffers } = process.memoryUsage();
  const sizes = w.WS.map(({ Snow, Win }) => ({
    flakes: Snow.flakes.length, marks: Win.marks.length, balls: Snow.w.balls.list.length,
    grains: Snow.w.grains.count, events: Snow.w.events.length, men: Snow.men.size,
  }));
  assert.equal(sizes.length, 2);
  assert.ok(sizes.every(s => s.marks <= 420 && s.events < 32 && s.flakes < 10000));
  return { i, heapUsed, arrayBuffers, sizes };
}
for (let i = 0; i < 300; i++) { w.run(.04, false); w.frame(); }
fillMarks();
w.frame();
const memory = [sample(0)];
coreMs = calls = 0;
let runMs = 0, frameMs = 0, bytes = 0, flakes = 0;
for (let i = 0; i < +frames; i++) {
  const start = performance.now();
  w.run(.04, false);
  const t = performance.now();
  const data = w.frame();
  runMs += t - start;
  frameMs += performance.now() - t;
  for (const delta of Object.values(data)) bytes += serialize(delta).length;
  for (const ws of w.WS) flakes += ws.Snow.flakes.length;
}
const perf = { node: process.version, folder, frames: +frames, runMs, frameMs,
  totalMs: runMs + frameMs, coreMs, calls, bytesPerTick: bytes / frames, flakesPerTick: flakes / frames };
console.log(JSON.stringify(perf));
memory.push(sample(+frames));
for (let i = 1; i <= +soak; i++) {
  if (i % 25 === 0) {
    for (const { Snow } of w.WS) {
      const b = Snow.w.balls.add(100, 400, 500, 0, 0);
      Snow.w.balls.breakApart(b, 'size', Snow.w.events);
    }
  }
  w.run(.04, false);
  w.frame();
  if (i % 2000 === 0 || i === +soak) memory.push(sample(+frames + i));
}
console.log(JSON.stringify({ gc: !!global.gc, memory }));
