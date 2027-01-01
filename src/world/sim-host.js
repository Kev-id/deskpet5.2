// Pure Node.js host for world-sim.js inside Electron's utilityProcess.
// Features coalescing single-frame ACK backpressure per screen MessagePort so
// frames never queue up unboundedly when a view window is busy.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// gc is a snapshot, ge is a sequence of one-shot field commands. Keep their
// order within a season, with the same bound as the simulation queue.
function mergeDelta(pending, delta) {
  if (!pending) return { ...delta };
  const events = pending.ge;
  Object.assign(pending, delta);
  if (events && (!('gc' in delta) || delta.gc?.sid === events.sid)) {
    if (!delta.ge) pending.ge = events;
    else if (events.sid === delta.ge.sid) {
      pending.ge = { sid: events.sid, e: events.e.concat(delta.ge.e).slice(-80) };
    }
  } else if (!delta.ge) delete pending.ge;
  return pending;
}

const ACK_TIMEOUT_MS = 250;

function createDomStubs() {
  const noop = () => {};
  const ctx2d = new Proxy(
    {
      measureText: t => ({ width: String(t || '').length * 10 }),
      getImageData: (_x, _y, w, h) => ({
        data: new Uint8ClampedArray((w | 0) * (h | 0) * 4),
        width: w | 0,
        height: h | 0,
      }),
      createImageData: (w, h) => ({
        data: new Uint8ClampedArray((w | 0) * (h | 0) * 4),
        width: w | 0,
        height: h | 0,
      }),
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
      getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
      canvas: { width: 100, height: 100 },
    },
    { get: (target, prop) => (prop in target ? target[prop] : noop) },
  );

  const mkEl = () => ({
    width: 100,
    height: 100,
    style: {},
    getContext: () => ctx2d,
    getBoundingClientRect: () => ({ width: 100, height: 100, left: 0, top: 0 }),
    setAttribute: noop,
    appendChild: noop,
    toDataURL: () => 'data:image/png;base64,',
  });

  return {
    document: { createElement: mkEl, getElementById: mkEl, querySelector: mkEl },
    Image: class Image {
      constructor() {
        this.width = 0;
        this.height = 0;
      }
    },
    matchMedia: () => ({ matches: false }),
    devicePixelRatio: 1,
  };
}

function createSimSandbox(deskIO) {
  const stubs = createDomStubs();
  const sandbox = { ...stubs, deskIO };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  return sandbox;
}

// Compile the trusted bundle once per instance in the host V8 realm. Parameters
// keep its browser facade and top-level declarations local even in parallel tests.
// No wrapper lines are prepended, so generated source map offsets still match.
function runSimulation(code, scope) {
  const names = Object.keys(scope);
  const init = vm.compileFunction(code, names, { filename: 'world-sim.js' });
  init.call(scope, ...names.map(name => scope[name]));
  return scope.__w;
}

// Single-frame coalescing backpressure channel for a view MessagePort.
function createPortChannel(port, nowFn = () => Date.now()) {
  let inFlight = false;
  let closed = false;
  let sentAt = 0;
  let pending = null;

  function flush() {
    if (!pending) return;
    const payload = pending;
    pending = null;
    inFlight = true;
    sentAt = nowFn();
    port.postMessage(payload);
  }

  function push(frameDelta) {
    if (closed || !frameDelta || typeof frameDelta !== 'object') return;
    if (inFlight && nowFn() - sentAt < ACK_TIMEOUT_MS) {
      pending = mergeDelta(pending, frameDelta);
      return;
    }
    inFlight = true;
    sentAt = nowFn();
    const payload = pending ? mergeDelta(pending, frameDelta) : frameDelta;
    pending = null;
    port.postMessage(payload);
  }

  function ack() {
    inFlight = false;
    flush();
  }

  function close() {
    if (closed) return;
    closed = true;
    if (typeof port.removeListener === 'function') port.removeListener('message', ack);
    else port.onmessage = null;
    pending = null;
    inFlight = false;
    try { port.close(); } catch {}
  }

  if (typeof port.on === 'function') {
    port.on('message', ack);
  } else {
    port.onmessage = ack;
  }
  if (typeof port.start === 'function') port.start();

  return { push, ack, close, isInFlight: () => inFlight, hasPending: () => !!pending };
}

function bootInUtilityProcess() {
  const parentPort = process.parentPort;
  if (!parentPort) return;

  const handlers = Object.create(null);
  const viewChannels = new Map();

  const deskIO = {
    on(ch, fn) {
      handlers[ch] = fn;
    },
    send(ch, ...args) {
      if (ch === 'frame' && viewChannels.size > 0 && args[0] && typeof args[0] === 'object') {
        const frames = args[0];
        const fallback = {};
        let hasFallback = false;
        for (const id in frames) {
          const channel = viewChannels.get(String(id));
          if (channel) {
            channel.push(frames[id]);
          } else {
            fallback[id] = frames[id];
            hasFallback = true;
          }
        }
        parentPort.postMessage({ type: 'msg', ch: 'frame', args: [hasFallback ? fallback : null, args[1]] });
        return;
      }
      parentPort.postMessage({ type: 'msg', ch, args });
    },
  };

  parentPort.on('message', e => {
    const data = e.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'msg') {
      const fn = handlers[data.ch];
      if (fn) fn(...(data.args || []));
    } else if (data.type === 'view-port') {
      const port = e.ports && e.ports[0];
      if (!port) return;
      const key = String(data.id);
      const old = viewChannels.get(key);
      if (old) old.close();
      viewChannels.set(key, createPortChannel(port));
    } else if (data.type === 'view-port-close') {
      const key = String(data.id);
      const old = viewChannels.get(key);
      if (old) {
        old.close();
        viewChannels.delete(key);
      }
    }
  });

  const simPath = path.join(__dirname, 'world-sim.js');
  const code = fs.readFileSync(simPath, 'utf8');
  const sandbox = createSimSandbox(deskIO);
  runSimulation(code, sandbox);
}

if (require.main === module) {
  bootInUtilityProcess();
}

module.exports = { runSimulation, createDomStubs, createSimSandbox, createPortChannel };
