// Shared by the Node simulation's hit masks and the browser's sprite bakers.
const Raster = (() => {
  function size(canvas, width, height) {
    const w = Math.max(1, Math.floor(width)), h = Math.max(1, Math.floor(height));
    const resized = canvas.width !== w || canvas.height !== h;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    return resized;
  }

  // Painters must balance save/restore, especially when clipping walls and bites.
  function begin(canvas, w, h, read = false) {
    const fresh = size(canvas, w, h);
    const g = canvas.getContext('2d', read ? {willReadFrequently:true} : undefined);
    if (!fresh) {
      g.setTransform(1,0,0,1,0,0);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0,0,canvas.width,canvas.height);
      g.beginPath();
    }
    return g;
  }

  // Only the outgoing slow growth channels are sampled. Keep interaction geometry
  // and stage boundaries (including strict > comparisons) at simulation precision.
  const samples = new WeakMap();
  const stages = {
    t: [.03,.1,.2,.42,.66,.7,.97],
    b: [.36,.56,.84],
    w: [.05,.1,.22,.3,.45,.47,.5,.78,.86,.88]
  };
  function changed(key,a,b,step) {
    if (a === b) return false;
    return !a || !b || a === 1 || b === 1 || Math.abs(a-b) >= step ||
      stages[key].some(v => Math.min(a,b) <= v && Math.max(a,b) >= v);
  }
  function plant(owner,o) {
    const prev = samples.get(owner);
    if (!prev || o.mouth || o.flex || o.lay || o.brk || o.bx || o.tilt || o.stub ||
        changed('t',prev.t,o.t,.005) || changed('b',prev.b,o.b,.005) ||
        changed('w',prev.w,o.w,.007)) {
      samples.set(owner,{t:o.t,b:o.b,w:o.w});
    } else Object.assign(o,prev);
    return o;
  }

  // Full viewport for airborne objects, wall plants and crossfades. Otherwise
  // round the upper extent outwards, so breathing doesn't resize the canvas.
  function plantBand(v, height, origin, zoom, wet, fading) {
    if (fading || v.tp?.length) return height;
    // Seeds and stem fragments use screen-local coordinates. Allow for the
    // rotating tuft, stretch on impact and the full length of a broken stem.
    let band = 0;
    for (const s of v.sd) band = Math.max(band,height-(s[1]-32)*zoom+2);
    for (const b of v.bt) band = Math.max(band,height-(b[2]-8-Math.abs(b[5]||0))*zoom+2);
    for (const p of v.pl) {
      if (p.fr || p.o.wall || p.rt || p.o.tilt || p.o.brk || p.o.lay || p.o.bx) return height;
      const up = wet.has(p.id) ? 340 : p.o.b ? 100*(p.o.boltH+.5) : 150;
      const top = (p.y+p.oy-origin-up*Math.abs(p.sy))*zoom;
      band = Math.max(band, height-top+4);
    }
    return Math.min(height, Math.max(64,Math.ceil(band/64)*64));
  }

  // Paths are already in device space. Transform just the gradient for this lens.
  const lenses = new WeakMap();
  function lens(g,y,ry,palette,strength,stops) {
    let cache = lenses.get(g);
    if (!cache) lenses.set(g, cache = new Map());
    let entry = cache.get(palette);
    if (!entry || entry.strength !== strength) {
      const gradient = g.createLinearGradient(0,-1,0,1);
      stops(gradient);
      cache.set(palette, entry = {strength,gradient});
    }
    g.save();
    g.translate(0,y);
    g.scale(1,ry);
    g.fillStyle = entry.gradient;
    g.fill();
    g.restore();
  }
  return {size,begin,plant,plantBand,lens};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Raster;
