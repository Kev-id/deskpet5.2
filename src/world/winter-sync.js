// A delta may be coalesced or replayed on a newly attached port. Each key is
// independently replaceable. Never overwrite a buffer once returned to the host.
const WinterSync = (() => {
  const channels = {
    w1: ['Snow', 'packH', 'putH'], w2: ['Snow', 'packF', 'putF'],
    w3: ['Snow', 'packB', 'putB'], w4: ['Man', 'pack', 'put'],
    w5: ['Ice', 'pack', 'put'], w6: ['Win', 'pack', 'put'],
    wm: ['Win', 'packMarks', 'putMarks'],
  };
  const keys = [...Object.keys(channels), 'w7', 'w8', 'w9'];
  function clear(frame) {
    frame.w0 = '';
    for (const key of keys) frame[key] = '';
  }
  function write(scene, frame, screen, uri, feet, water) {
    const { x0, y0, w, h } = screen;
    // A scene is rebuilt on display changes.
    frame.w0 = scene.header ??= JSON.stringify([x0, y0, w, h, uri]);
    for (const key in channels) {
      const [part, pack] = channels[key];
      frame[key] = scene[part][pack]();
    }
    frame.w7 = scene.Fr.packG();
    frame.w8 = scene.Fr.packD();
    frame.w9 = JSON.stringify([scene.Hw.packB(), feet, water]);
  }
  function read(scene, delta, state) {
    const full = 'w0' in delta;
    let dirty = false;
    for (const key in channels) {
      if (!full && !(key in delta)) continue;
      const [part, , put] = channels[key];
      scene[part][put](state[key]);
      dirty = true;
    }
    if (full || 'w7' in delta || 'w8' in delta) {
      scene.Fr.put(full ? state.w7 : delta.w7, state.w8);
      dirty = true;
    }
    return dirty;
  }

  // Same decimal precision as the old CSV. Larger virtual screens (including
  // application zoom) need 32-bit coordinates. Empty strings reset both ends.
  function flakes(list, width, height) {
    if (!list.length) return '';
    const Type = Math.max(width, height) < 3100 ? Int16Array : Int32Array;
    const data = new Type(list.length * 6);
    let i = 0;
    for (const p of list) {
      data[i++] = Math.round(p.x * 10);
      data[i++] = Math.round(p.y * 10);
      data[i++] = Math.round(p.y0);
      data[i++] = Math.round(p.z * 1000);
      data[i++] = Math.round(p.r * 10 * 10);
      data[i++] = Math.round(p.p * 10);
    }
    return data;
  }

  function unpackFlakes(data, list) {
    list.length = data ? data.length / 6 : 0;
    for (let j = 0, i = 0; j < list.length; j++) {
      const p = list[j] ??= {};
      p.x = data[i++] / 10;
      p.y = data[i++] / 10;
      p.y0 = data[i++];
      p.z = data[i++] / 1000;
      p.r = data[i++] / 10 / 10;
      p.p = data[i++] / 10;
    }
  }

  // SnowCore's ceiling can change under a rolling ball independently of depth.
  // Compare rendered tenths and allocate only when a visible column changed.
  function heightCache() {
    let last, field, version, hadBalls;
    return (f, balls) => {
      if (field === f && version === f.version && !balls && !hadBalls) return last;
      version = f.version;
      field = f;
      hadBalls = balls;
      let next = last?.length === f.columns ? last : new Int32Array(f.columns);
      for (let i = 0; i < f.columns; i++) {
        const h = Math.round(Math.min(f.depth[i] - f.packed[i] * f.give, f.ceiling[i]) * 10);
        if (next[i] === h) continue;
        if (next === last) next = last.slice();
        next[i] = h;
      }
      return last = next;
    };
  }
  return { clear, write, read, flakes, unpackFlakes, heightCache };
})();
