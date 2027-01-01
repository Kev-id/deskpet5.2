// Unified cross-platform render budget & compositor layer manager (macOS / Windows / Linux).
// Single source of truth for DPR caps, frame pacing, and hiding empty GPU layers.
const RenderBudget = (() => {
  const MAX_DPR = 1.0;
  const FRAME_INTERVAL_MS = 48;    // ~20fps hand-drawn animation ceiling
  const CALM_FIELD_INTERVAL = 1 / 8; // 8fps gentle background grass sway

  function dpr() {
    const raw = typeof devicePixelRatio !== 'undefined' && devicePixelRatio ? devicePixelRatio : 1;
    return Math.min(raw, MAX_DPR);
  }

  function syncCanvasBuffer(canvas, needed, width, height) {
    if (!canvas) return false;
    if (!needed) {
      if (canvas.width !== 1) canvas.width = 1;
      if (canvas.height !== 1) canvas.height = 1;
      if (canvas.style && canvas.style.display !== 'none') {
        canvas.style.display = 'none';
      }
      return false;
    }
    const w = Math.max(1, Math.ceil(width));
    const h = Math.max(1, Math.ceil(height));
    let resized = false;
    if (canvas.width !== w || canvas.height !== h) {
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      resized = true;
    }
    if (canvas.style && canvas.style.display !== '') {
      canvas.style.display = '';
    }
    return resized;
  }

  // Geometry is expressed in CSS pixels, buffers in physical pixels.
  function place(canvas, left, top, width, height, ratio = dpr()) {
    syncCanvasBuffer(canvas, true, width * ratio, height * ratio);
    const style = canvas.style;
    const box = { left, top, width, height };
    for (const key in box) {
      const value = box[key] + 'px';
      if (style[key] !== value) style[key] = value;
    }
  }

  function hide(...canvases) {
    for (const canvas of canvases) syncCanvasBuffer(canvas, false);
  }

  // Bottom-aligned cache. Preserve the layer's device pixel grid even at
  // fractional zoom and redraw only for a new revision or a new resolution.
  function createStrip() {
    let canvas, revision, scale;
    return function blit(target, width, bottom, height, key, paint) {
      const ratio = target.getTransform().a;
      const w = Math.ceil(width * ratio);
      const h = Math.max(1, Math.ceil(height * ratio));
      if (!canvas) canvas = document.createElement('canvas');
      const resized = syncCanvasBuffer(canvas, true, w, h);
      if (resized || scale !== ratio || revision !== key) {
        const ctx = canvas.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.setTransform(ratio, 0, 0, ratio, 0, h - bottom * ratio);
        paint(ctx);
        revision = key;
        scale = ratio;
      }
      target.drawImage(canvas, 0, bottom - h / ratio, w / ratio, h / ratio);
    };
  }

  function hasNonEmptyChildren(getEl, ids) {
    for (const id of ids) {
      const el = getEl(id);
      if (!el) continue;
      if (el.style && el.style.display === 'none') continue;
      if (el.firstChild || (el.innerHTML && el.innerHTML.length > 0)) return true;
    }
    return false;
  }

  function syncSvgLayers(getEl, layerGroups) {
    for (const [svgId, childIds] of Object.entries(layerGroups)) {
      const svg = getEl(svgId);
      if (!svg || !svg.style) continue;
      const active = hasNonEmptyChildren(getEl, childIds);
      const nextDisplay = active ? '' : 'none';
      if (svg.style.display !== nextDisplay) svg.style.display = nextDisplay;
    }
  }

  return {
    MAX_DPR,
    FRAME_INTERVAL_MS,
    CALM_FIELD_INTERVAL,
    dpr,
    syncCanvasBuffer,
    place, hide, createStrip,
    syncSvgLayers,
  };
})();

if (typeof module !== 'undefined') module.exports = RenderBudget;
