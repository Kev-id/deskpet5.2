// Probability row renderers, SVG histogram plots, and distribution parameter editor.
window.PanelLuckEditor = (() => {
  const { Q, DN, DT, IDLE } = window.PanelLuckSchema;
  const cp = o => JSON.parse(JSON.stringify(o));

  const itemById = id => {
    const [i, j] = id.split('_');
    return Q[i][1][j];
  };

  const defaultValue = (q, st) => {
    if (q[0] === 'q') return cp(q[4]);
    if (q[0] === 'w') return [...q[4]];
    return st.def.rule[q[2]] ?? st.def.odds[q[2]];
  };

  const currentValue = (q, st) => {
    if (q[0] === 'p') return st.rule[q[2]] ?? st.odds[q[2]];
    if (q[0] === 'w') return q[3] === '*' ? IDLE.map(k => st.odds[k]) : st.w3[q[3]] || q[4];
    return st.draws[q[3]] || (q.s ??= cp(q[4]));
  };

  const applyValue = (q, v, st, io) => {
    if (q[0] === 'p') {
      (q[2] in st.rule ? st.rule : st.odds)[q[2]] = v;
      io.set('odd', q[2], v);
    } else if (q[0] === 'w') {
      if (q[3] === '*') {
        v.forEach((x, i) => {
          st.odds[IDLE[i]] = x;
          io.set('odd', IDLE[i], x);
        });
      } else {
        st.w3[q[3]] = v;
        io.set('w3', q[3], String(v) === String(q[4]) ? null : v);
      }
    } else {
      const same = JSON.stringify(v) === JSON.stringify(q[4]);
      if (same) {
        delete st.draws[q[3]];
        q.s = cp(q[4]);
      } else {
        st.draws[q[3]] = v;
      }
      io.set('draw', q[3], same ? null : v);
    }
  };

  const fmt = (v, s) => (
    s.n
      ? String(Math.round(v))
      : (s.b - s.a >= 20 || (s.st === undefined && s.b - s.a > 9) ? Math.round(v) : Math.round(v * 10) / 10) + ''
  );

  const say = (s, u) => (s.d === 'fix' ? `固定 ${fmt(s.m, s)} ${u}` : `${fmt(s.a, s)}–${fmt(s.b, s)} ${u}`);

  const plot = (s, big) => {
    const W = big ? 460 : 92;
    const H = big ? 120 : 26;
    const k = s.n ? s.b - s.a + 1 : big ? 48 : 24;
    const B = Dist.bars(s, k);
    if (!B) {
      const x = ((s.m - s.a) / (s.b - s.a || 1)) * W;
      return `<svg class="pl" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="M0 ${H - 0.5}H${W}" class="ax"/><rect x="${Math.max(0, x - 3)}" y="${H * 0.15}" width="6" height="${H * 0.85}" class="br"/></svg>`;
    }
    const m = Math.max(...B);
    const g = s.n ? Math.min(big ? 14 : 4, (W / k) * 0.25) : big ? 1 : 0.6;
    const bars = B.map((v, i) => {
      const h = (v / m) * (H - (big && s.n ? 24 : 3));
      const rect = `<rect x="${((i * W) / k + g / 2).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(W / k - g).toFixed(1)}" height="${h.toFixed(1)}" class="br"/>`;
      const label = big && s.n ? `<text x="${(((i + 0.5) * W) / k).toFixed(1)}" y="${(H - h - 5).toFixed(1)}">${Math.round(v * 100)}%</text>` : '';
      return rect + label;
    }).join('');
    return `<svg class="pl" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="M0 ${H - 0.5}H${W}" class="ax"/>${bars}</svg>`;
  };

  const rangeField = (id, k, n, a, b, st, v, t) => (
    `<label>${n}<output>${t}</output><input type="range" data-q="${id}" data-k="${k}" min="${a}" max="${b}" step="${st}" value="${v}"></label>`
  );

  const editor = (id, q, st) => {
    const s = currentValue(q, st);
    const d0 = q[4];
    const sp = d0.b - d0.a;
    const lo = Math.max(0, Math.floor(d0.a - sp));
    const hi = Math.ceil(d0.b + sp * 1.5);
    const step = s.n ? 1 : s.st || (sp >= 20 ? 1 : 0.1);
    const u = q[2];
    const F = v => fmt(v, s) + ' ' + u;
    const shapes = Object.keys(DN)
      .map(k => `<button data-shape="${id}|${k}" aria-pressed="${s.d === k}">${DN[k]}</button>`)
      .join('');
    const meanText = fmt(Dist.mean(s), { ...s, n: 0, st: 0.1, a: 0, b: sp >= 20 ? 99 : 1 });

    let params = s.d === 'fix'
      ? rangeField(id, 'm', '就是这个数', s.a, s.b, step, s.m, F(s.m))
      : rangeField(id, 'a', '最少', lo, hi, step, s.a, F(s.a)) + rangeField(id, 'b', '最多', lo, hi, step, s.b, F(s.b));
    if (s.d === 'norm' || s.d === 't') {
      params += rangeField(id, 'm', '中心在哪', s.a, s.b, step, s.m, F(s.m));
      params += rangeField(id, 'w', '胖还是瘦', (s.b - s.a) / 60, (s.b - s.a) / 1.5, (s.b - s.a) / 120, s.w, fmt(s.w, { a: 0, b: sp >= 20 ? 99 : 1, st: 0.1 }) + ' ' + u);
    }
    if (s.d === 't') {
      params += rangeField(id, 'nu', '尾巴多长（自由度，越小越长）', 1, 30, 0.5, s.nu, s.nu);
      const skText = s.sk < -0.02 ? '往少 ' + Math.round(-s.sk * 100) + '%' : s.sk > 0.02 ? '往多 ' + Math.round(s.sk * 100) + '%' : '两边一样';
      params += rangeField(id, 'sk', '尾巴往哪边拖', -1, 1, 0.05, s.sk, skText);
    }
    if (s.d === 'beta') {
      params += rangeField(id, 'al', '参数 α（大了往多的那头靠）', 0.3, 8, 0.1, s.al, s.al);
      params += rangeField(id, 'be', '参数 β（大了往少的那头靠）', 0.3, 8, 0.1, s.be, s.be);
      params += '<p class="nt">两个都小于 1，就是两头多、中间少。</p>';
    }

    return `<div class="ed"><div class="shp" role="group" aria-label="怎么抽">${shapes}</div><div class="edb"><div class="big">${plot(s, 1)}<div class="sc"><span>${F(s.a)}</span><span>平均 ${meanText} ${u}</span><span>${F(s.b)}</span></div><p class="try"><button data-try="${id}">试抽 10 次</button><span id="try_${id}"></span></p></div><div class="prm">${params}</div></div><p class="nt">${DT[s.d]}　<button class="lk" data-def="${id}">恢复原来的</button></p></div>`;
  };

  const renderRow = (id, q, st, openId) => {
    const [k, n] = q;
    const v = currentValue(q, st);
    if (k === 'p') {
      return `<div class="rw"><span>${n}</span><input type="range" aria-label="${n}" data-p="${id}" min="0" max="100" step="${v % 5 ? 1 : 5}" value="${v}"><output>${v}${q[3] || '%'}</output></div>`;
    }
    if (k === 'w') {
      const t = v.reduce((a, b) => a + b, 0) || 1;
      const bar = v.map((x, i) => `<b style="flex:${x}" class="c${i}">${x / t > 0.09 ? q[2][i] : ''}</b>`).join('');
      const sliders = q[2].map((m, i) => `<label>${m}<output>${Math.round((v[i] / t) * 100)}%</output><input type="range" data-w="${id}|${i}" min="0" max="100" step="1" value="${v[i]}"></label>`).join('');
      return `<div class="wt"><span>${n}</span><div class="bar">${bar}</div><div class="ws">${sliders}</div></div>`;
    }
    return `<div class="qq"><button class="qh" data-open="${id}" aria-expanded="${openId === id}"><span>${n}</span>${plot(v)}<em>${DN[v.d].replace(/（.*/, '')}</em><output>${say(v, q[2])}</output></button>${openId === id ? editor(id, q, st) : ''}</div>`;
  };

  return { cp, itemById, defaultValue, currentValue, applyValue, fmt, say, plot, renderRow };
})();
