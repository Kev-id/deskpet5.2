// Control panel router, state coordinator, DOM event delegation, and IPC subscription.
(() => {
  const $ = id => document.getElementById(id);
  const io = window.pn;
  const { Q } = window.PanelLuckSchema;
  const { cp, itemById, defaultValue, currentValue, applyValue, fmt, say, plot } = window.PanelLuckEditor;
  const { NAV, PAGES, seaOf } = window.PanelPages;

  let st = null;
  let pg = 'now';
  let openId = '';
  let grp = 0;
  let lastHtml = '';
  let toastTimer = 0;
  let redrawTimer = 0;
  let pointerDown = 0;
  const moreSet = new Set();

  const toast = s => {
    $('ts').textContent = s;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('ts').textContent = ''; }, 2600);
  };

  const draw = keep => {
    if (!st) return;
    const y = $('ct').scrollTop;
    const f = document.activeElement;
    const fk = f && f.dataset
      ? Object.entries(f.dataset).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('')
      : '';
    const sea = seaOf(st);
    document.body.dataset.sea = sea;
    $('nv').innerHTML = NAV.map(([k, n]) => `<button data-pg="${k}" aria-current="${k === pg ? 'page' : 'false'}">${n}</button>`).join('');
    const h = `<h1>${PAGES[pg][0]}</h1>` + PAGES[pg][1]({ st, grp, openId, moreSet });
    if (h !== lastHtml || !keep) {
      lastHtml = h;
      $('ct').innerHTML = h;
      $('ct').scrollTop = keep ? y : 0;
      if (fk) {
        try { $('wd').querySelector(fk)?.focus({ preventScroll: true }); } catch {}
      }
    }
    $('sn').textContent = SE[sea][0];
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !st) return;
    const d = b.dataset;

    if (d.pg) { pg = d.pg; draw(); }
    else if ('sea' in d) {
      if (d.sea === seaOf(st) && st.info.se.ph !== 'out') return;
      io.act('season', d.sea);
      toast(d.sea ? `${SE[d.sea][0]}，来了` : '这一季慢慢过去');
    } else if (d.more) {
      if (moreSet.has(d.more)) moreSet.delete(d.more);
      else moreSet.add(d.more);
      draw(1);
    } else if (d.act) {
      io.act('do', d.act);
      toast('好：' + (b.firstChild.textContent || ''));
    } else if (d.go) {
      pg = 'do';
      draw();
      $('g_' + d.go)?.scrollIntoView({ block: 'start' });
    } else if (d.e || (d.sw && d.sw.startsWith('E:'))) {
      const k = d.e || d.sw.slice(2);
      st.info.E[k] = st.info.E[k] ? 0 : 1;
      io.act('E', [k, st.info.E[k]]);
      draw(1);
    } else if (d.sw) {
      const [k, a] = d.sw.split(':');
      const v = b.getAttribute('aria-checked') !== 'true';
      if (k === 'scr') {
        const s = st.screens.find(x => x.id == a);
        if (s) s.on = v;
      } else {
        st[k] = v;
      }
      io.set(k, a ?? null, v);
      draw(1);
    } else if ('seg' in d) {
      const [k, a] = d.seg.split(':');
      const v = JSON.parse(d.v);
      if (k === 'rm') st.rm[a] = v;
      else st[k] = v;
      io.set(k, a ?? null, v);
      if (k !== 'pet') draw(1);
    } else if (d.cmd) {
      io.act(d.cmd);
    } else if (d.grp) {
      grp = +d.grp;
      openId = '';
      draw(1);
    } else if (d.open) {
      openId = openId === d.open ? '' : d.open;
      draw(1);
    } else if (d.shape) {
      const [id, k] = d.shape.split('|');
      const q = itemById(id);
      const s = cp(currentValue(q, st));
      s.d = k;
      s.m = Math.min(s.b, Math.max(s.a, s.m));
      applyValue(q, s, st, io);
      draw(1);
    } else if (d.back) {
      Q.forEach(([, L], i) => {
        if (d.back === '2' || i === grp) {
          for (const q of L) applyValue(q, defaultValue(q, st), st, io);
        }
      });
      draw(1);
      toast(d.back === '2' ? '全部恢复了' : '这一类恢复了');
    } else if (d.def) {
      const q = itemById(d.def);
      applyValue(q, defaultValue(q, st), st, io);
      draw(1);
    } else if (d.try) {
      const s = currentValue(itemById(d.try), st);
      $('try_' + d.try).textContent = Array.from({ length: 10 }, () => fmt(Dist.draw(s), s)).join('　');
    }
  });

  document.addEventListener('input', e => {
    const t = e.target;
    const d = t.dataset;
    if (t.id === 'tx') {
      st.text = t.value;
      io.set('text', null, t.value);
      return;
    }
    if (d.p) {
      const q = itemById(d.p);
      applyValue(q, +t.value, st, io);
      t.nextElementSibling.textContent = t.value + (q[3] || '%');
    } else if (d.w) {
      const [id, i] = d.w.split('|');
      const q = itemById(id);
      const v = [...currentValue(q, st)];
      v[i] = +t.value;
      applyValue(q, v, st, io);
      const sum = v.reduce((a, b) => a + b, 0) || 1;
      const w = t.closest('.wt');
      w.querySelectorAll('.bar b').forEach((b, idx) => {
        b.style.flex = v[idx];
        b.textContent = v[idx] / sum > 0.09 ? q[2][idx] : '';
      });
      w.querySelectorAll('.ws output').forEach((o, idx) => {
        o.textContent = Math.round((v[idx] / sum) * 100) + '%';
      });
    } else if (d.q) {
      const q = itemById(d.q);
      const s = cp(currentValue(q, st));
      const v = +t.value;
      const g = s.n ? 0 : (s.b - s.a) * 0.02 || 0.1;
      s[d.k] = v;
      if (d.k === 'a' && s.b < v + g) s.b = v + g;
      if (d.k === 'b' && s.a > v - g) s.a = Math.max(0, v - g);
      s.m = Math.min(s.b, Math.max(s.a, s.m));
      applyValue(q, s, st, io);
      clearTimeout(redrawTimer);
      redrawTimer = setTimeout(() => { if (!pointerDown) draw(1); }, 180);
      const h = t.closest('.qq');
      h.querySelector('.big .pl').outerHTML = plot(s, 1);
      h.querySelector('.qh .pl').outerHTML = plot(s);
      h.querySelector('.qh output').textContent = say(s, q[2]);
    }
  });

  document.addEventListener('pointerdown', () => { pointerDown = 1; });
  document.addEventListener('pointerup', () => {
    if (pointerDown) {
      pointerDown = 0;
      if (document.activeElement?.dataset?.q) setTimeout(() => draw(1));
    }
  });

  // Periodic live updates from main process; skip full redraw while dragging sliders or typing.
  io.on((k, v) => {
    if (!st) return;
    if (k === 'page') {
      pg = v;
      draw();
      return;
    }
    Object.assign(st, v);
    if (!pointerDown && pg !== 'luck' && document.activeElement?.id !== 'tx') draw(1);
    else $('sn').textContent = SE[seaOf(st)][0];
  });

  io.get().then(o => {
    st = o;
    if (o.page) pg = o.page;
    draw();
  });
})();
