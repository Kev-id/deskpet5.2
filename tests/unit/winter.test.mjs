import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import host from '../../src/world/sim-host.js';

const source = fs.readFileSync(new URL('../../app/world-sim.js', import.meta.url), 'utf8');
function winter(width = 1536) {
  const world = host.runSimulation(source, host.createSimSandbox(null));
  world.screens([{ id: 1, b: { x: 0, y: 0, width, height: 864 },
    x0: 0, x1: width, y0: 0, y1: 864, top: 0, fl: 864, cm: 40, primary: true }]);
  world.reset();
  world.Se.call('winter');
  world.run(.04, false);
  world.Wn.do('deep');
  world.WS[0].Ice.clear();
  return world;
}

test('breaking balls and changing seasons release the old objects while the world is live', () => {
  const script = fileURLToPath(new URL('../soak/winter-retention.mjs', import.meta.url));
  execFileSync(process.execPath, ['--expose-gc', script], { timeout: 30000 });
});

test('display hotplug, redraw and winter save/load rebuild independent snapshots', () => {
  const w = winter();
  w.WS[0].Man.now(520, 3);
  w.WS[0].Snow.shell(210, 730);
  const first = w.frame()[1];
  const screen = w.get().scr[0];
  w.screens([screen, { ...screen, id: 2, primary: false, x0: 1536, x1: 3456,
    b: { ...screen.b, x: 1536, width: 1920 } }]);
  const pair = w.frame();
  assert.ok(pair[1].w1.length < pair[2].w1.length);
  assert.equal(w.WS[0].Man.m.rs.length, 3);
  assert.ok(w.WS[0].Win.shells().length);
  w.screens([screen]);
  const save = JSON.parse(JSON.stringify(w.save()));
  assert.ok(w.load(save));
  w.redraw();
  assert.equal(w.frame()[1].w1.length, first.w1.length);
  w.Se.call('spring');
  w.run(.04, false);
  assert.equal(w.frame()[1].w0, '');
});

test('a queued winter crow arrival survives a spring switch before the first tick', () => {
  const w = winter();
  const save = JSON.parse(JSON.stringify(w.save()));
  save.crow = true;
  save.E.crow = 1;
  assert.ok(w.load(save));
  assert.ok(w.Wn.on);
  w.Se.call('spring');
  w.run(.04, false);
  assert.equal(w.WS.length, 0);
  assert.ok(w.save().crow);
});

test('flake records retain CSV precision, negative positions and large coordinates', () => {
  for (const width of [1536, 5120]) {
    const { Snow } = winter(width).WS[0];
    const p = { x: width - .23, y: 742.99, y0: 731.56, z: .4238, r: 1.234, p: 6.76 };
    Snow.flakes.push(p, { ...p, x: -5.3 });
    const data = structuredClone(Snow.packF());
    assert.equal(data.byteLength, width > 3100 ? 48 : 24);
    Snow.putF(data);
    assert.deepEqual(Snow.flakes[0], { x: width - .2, y: 743, y0: 732, z: .424, r: 1.23, p: 6.8 });
    assert.equal(Snow.flakes[1].x, -5.3);
    Snow.putF('');
    assert.equal(Snow.packF(), '');
  }
});

test('height snapshots are immutable across ACK coalescing and include settling and ball ceilings', () => {
  const w = winter();
  const { Snow, Man } = w.WS[0];
  const f = Snow.f;
  f.depth[80] = 90;
  f.version++;
  const first = w.frame()[1].w1;
  const old = first.slice();
  assert.equal(w.frame()[1]?.w1, undefined);
  Man.step(.2);
  const next = Snow.packH();
  assert.notEqual(next[80], old[80]);
  assert.deepEqual(first, old);
  const ball = Snow.shell(240, 400);
  f.ceiling[80] = 1;
  assert.equal(Snow.packH()[80], 10);
  Snow.w.balls.remove(ball);
  f.ceiling[80] = Infinity;
  assert.equal(Snow.packH()[80], next[80]);
  w.redraw();
  assert.deepEqual(w.frame()[1].w1, next);
});

test('footprints age locally and expire without stale pixels or unbounded history', () => {
  const { Win } = winter().WS[0];
  for (let i = 0; i < 600; i++) Win.mark(40 + 2 * i, 'foot', 1, i % 2);
  assert.equal(Win.marks.length, 420);
  const data = Win.packMarks();
  Win.step(.1);
  assert.equal(Win.packMarks(), data);
  assert.ok(!Win.pack().includes('"k":['));
  for (const mark of Win.marks) mark.t = 241;
  Win.step(.1);
  assert.notEqual(Win.packMarks(), data);
  for (let i = 0; i < 75; i++) Win.step(.1);
  assert.equal(Win.packMarks(), '');
});

test('rolling, breaking and tapping a shell drains events and preserves its core', () => {
  const { Snow, Win } = winter().WS[0];
  const b = Snow.shell(200, 780, 0, 0, 0, 600);
  assert.ok(Snow.down(b.x, b.y));
  Snow.move(230, 780);
  for (let i = 0; i < 8; i++) Snow.step(.016);
  assert.ok(b.x > 200);
  Snow.up(230, 780);
  assert.ok(!Snow.w.balls.grip);
  Snow.w.balls.breakApart(b, 'size', Snow.w.events);
  Snow.step(.016);
  assert.equal(Snow.w.events.length, 0);
  const shell = Win.shells().at(-1);
  assert.ok(shell && shell !== b);
  Win.K.smash = 0;
  Win.K.crack = 100;
  assert.equal(Win.tap(shell), 1);
  assert.equal(shell.cr, 1);
  Win.K.smash = 100;
  assert.equal(Win.tap(shell), 2);
  assert.ok(!Win.shells().includes(shell));
});

test('click snowman, detach head, replace it and throw it across bands', () => {
  const { Man } = winter().WS[0];
  const m = Man.now(600, 3);
  Man.step(.01);
  assert.ok(Man.down(...Man.at().c[0]));
  Man.up();
  Man.step(.01);
  const center = Man.at().c[2];
  assert.equal(Man.can(...center), 'head');
  assert.ok(Man.down(...center));
  Man.move(600, 210);
  assert.equal(m.hd.st, 'hand');
  Man.move(...center);
  Man.up();
  assert.equal(m.hd.st, 'on');
  assert.ok(Man.down(...Man.at().c[2]));
  Man.move(740, 230);
  Man.up();
  assert.equal(m.hd.st, 'air');
  Man.step(.016);
  assert.ok(m.hd.y > 230);
});

test('ice snapshot invalidates on slip, shine decay, chipping and thaw', () => {
  const { Ice, Snow } = winter().WS[0];
  Ice.add('pond', 500, { st: 'ice' });
  const data = Ice.pack();
  const b = Snow.shell(530, Snow.H - 18, 150);
  Ice.pre();
  Ice.post(.04);
  assert.ok(b.x > 530 && b.vx > 100);
  assert.notEqual(Ice.pack(), data);
  const shine = Ice.pack();
  for (let i = 0; i < 30; i++) Ice.step(.04);
  assert.notEqual(Ice.pack(), shine);
  assert.equal(Ice.chip(520), 1);
  assert.ok(JSON.parse(Ice.pack()).sh.length);
  Ice.thaw();
  assert.equal(JSON.parse(Ice.pack()).P[0].st, 'thaw');
});
