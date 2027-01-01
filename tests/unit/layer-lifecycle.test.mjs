import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const source = path => fs.readFileSync(new URL('../../src/' + path, import.meta.url), 'utf8');

test('bottom strip repaints only on dirtiness, scale or size changes', () => {
  let paints = 0, draws = 0, ratio = 1;
  const ctx = { clearRect() {}, setTransform() {} };
  const document = { createElement: () => ({ style: {}, getContext: () => ctx }) };
  const budget = vm.runInNewContext(source('world/render-budget.js') + '\nRenderBudget', { document });
  const target = { getTransform: () => ({ a: ratio }), drawImage: () => draws++ };
  const strip = budget.createStrip();
  const draw = (key, h = 60) => strip(target, 800, 900, h, key, () => paints++);
  draw(1);
  for (let i = 0; i < 80; i++) draw(1);
  assert.equal(paints, 1);
  assert.equal(draws, 81);
  draw(2);
  draw(2, 80);
  ratio = 1.25;
  draw(2, 80);
  assert.equal(paints, 4);
});

function fakeContext() {
  const live = new Map();
  const gl = {
    live, canvas: { width: 800, height: 560 },
    getExtension: () => true, isContextLost: () => false,
    getShaderParameter: () => true,
    getProgramParameter: (_, key) => key === 'ACTIVE_UNIFORMS' ? 0 : true,
  };
  for (const type of ['Texture', 'Framebuffer', 'Buffer', 'Shader', 'Program']) {
    gl['create'+type] = () => {
      const handle = {};
      live.set(handle, type);
      return handle;
    };
    gl['delete'+type] = handle => {
      assert.equal(live.get(handle), type);
      live.delete(handle);
    };
  }
  return new Proxy(gl, { get: (obj, key) => obj[key] ?? (/^[A-Z]/.test(key) ? key : () => {}) });
}

test('fire releases ping-pong buffers, uploads, shader programs and quad on resize and restart', () => {
  const { Flame, Burn } = vm.runInNewContext(source('parts/field/fire.js') + '\n;({Flame,Burn})');
  const gl = fakeContext();
  const canvas = { getContext: () => gl };
  for (let i = 0; i < 3; i++) {
    assert.ok(Flame.start(canvas));
    Flame.size(900, 560);
    const count = gl.live.size;
    Flame.size(800, 560);
    assert.equal(gl.live.size, count);
    Burn.init(800, 18);
    Burn.fuel(() => 1);
    assert.ok(Burn.ignite(400, 6));
    Burn.step(.05);
    const data = Burn.pack();
    Flame.step(.02, .02, data);
    Flame.show(.02, data, canvas, [0, 0, 800, 560]);
    assert.equal(gl.live.size, count + 4);
    assert.ok(Burn.hot);
    Burn.douse(400, 800);
    for (let k=0; k<12; k++) Burn.step(.05);
    assert.equal(Burn.hot, 0);
    Flame.dispose();
    Flame.dispose();
    assert.equal(gl.live.size, 0);
    assert.equal(Flame.ok, false);
  }
  gl.getShaderParameter = () => false;
  assert.throws(() => Flame.start(canvas));
  assert.equal(gl.live.size, 0);
  gl.getShaderParameter = () => true;
  Flame.start(canvas);
  gl.createFramebuffer = () => null;
  assert.throws(() => Flame.size(900, 560));
  assert.equal(gl.live.size, 0);
});
