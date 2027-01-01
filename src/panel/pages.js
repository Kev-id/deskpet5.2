// Control panel page renderers (now, who, do, odd, luck, etc) and reusable UI controls.
window.PanelPages = (() => {
  const { renderIcon: ic } = window.PanelIcons;
  const { Q } = window.PanelLuckSchema;
  const { renderRow } = window.PanelLuckEditor;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const mins = s => (s > 5400 ? `约 ${(s / 3600).toFixed(1)} 小时` : s >= 60 ? `${Math.round(s / 60)} 分钟` : '不到 1 分钟');

  const WL = [
    ['veg', '菜'], ['snail', '蜗牛'], ['crow', '乌鸦'], ['worm', '蚯蚓'], ['bee', '蜜蜂'],
    ['frog', '青蛙'], ['hop', '蚂蚱'], ['pool', '水坑'], ['sun', '阳光'], ['rain', '下雨'],
  ];

  const KEEP = [
    ['10 秒', 10], ['1 分钟', 60], ['5 分钟', 300], ['30 分钟', 1800], ['一直留着', -1],
  ];

  const NAV = [
    ['now', '现在'], ['who', '有谁'], ['do', '现在就做'],
    ['odd', '脾气'], ['luck', '抽卡'], ['etc', '其他'],
  ];

  const seg = (n, L, k, v, t = '') => (
    `<div class="ln"><span>${n}${t ? `<i>${t}</i>` : ''}</span><div class="sg" role="group" aria-label="${n}">${L.map(([x, y]) => `<button data-seg="${k}" data-v="${esc(JSON.stringify(y))}" aria-pressed="${y === v}">${x}</button>`).join('')}</div></div>`
  );

  const sw = (n, on, k, t = '', dis) => (
    `<div class="ln"><span>${n}${t ? `<i>${t}</i>` : ''}</span><button class="sw" role="switch" data-sw="${k}" aria-checked="${!!on}" aria-label="${n}"${dis ? ' disabled' : ''}></button></div>`
  );

  const chip = ([k, n], st) => {
    const ok = !st.rest && can(k, st.info);
    return `<button class="ch" data-act="${k}"${ok ? '' : ' disabled'}>${esc(n)}${ok ? '' : `<i>${why(k, st.info, st.rest)}</i>`}</button>`;
  };

  const chips = (id, L, st, moreSet) => {
    const a = L.filter(x => !x[2]);
    const b = L.filter(x => x[2]);
    const extra = b.length
      ? (moreSet.has(id)
        ? b.map(x => chip(x, st)).join('') + `<button class="mr" data-more="${id}">收起</button>`
        : `<button class="mr" data-more="${id}">更多 ${b.length} 个</button>`)
      : '';
    return `<div class="chs">${a.map(x => chip(x, st)).join('')}${extra}</div>`;
  };

  const seaOf = st => (st.info.se || {}).k || '';

  const PAGES = {
    now: ['现在', ctx => {
      const { st } = ctx;
      const s = st.info.se || {};
      const k = seaOf(st);
      const N = st.info.now || [];
      const el = s.len ? Math.min(100, Math.max(0, (1 - s.left / s.len) * 100)) : 0;
      const desc = k
        ? (s.ph === 'in'
          ? `${SE[k][1]}天正在来`
          : s.ph === 'out'
            ? `${SE[k][1]}天正在过去`
            : s.left > 0
              ? `${SE[k][1]}天，还剩${mins(s.left).startsWith('约') ? '' : ' '}${mins(s.left)}`
              : `${SE[k][1]}天，等草垛烧完就换季`)
        : (st.season ? `大约 ${mins(s.left || 0).replace('约 ', '')}后抽季节` : '季节关着，一直是平常日子');

      return `<div class="hero"><div><p class="k">眼下${st.rest ? '（都在休息）' : ''}</p><h2 class="se">${SE[k][0]}</h2><p>${desc}</p></div>${k && s.ph !== 'out' ? '<button class="ch" data-sea="">马上结束</button>' : ''}</div>`
        + (k && s.ph === 'on' ? `<div class="pg" role="img" aria-label="这一季过了 ${Math.round(el)}%"><b style="width:${el.toFixed(1)}%"></b></div>` : '')
        + `<h3>换一季</h3><div class="ss">${['spring', 'summer', 'autumn', 'winter'].map(q => `<button data-sea="${q}" class="s_${q}" aria-pressed="${q === k}"${st.rest ? ' disabled' : ''}><span class="se">${SE[q][0]}</span><small>${SE[q][1]}</small></button>`).join('')}</div>`
        + `<h3>台上有谁</h3>${N.length ? `<div class="cast">${N.map(([q, n, t]) => `<button data-go="${q}">${ic(q)}<span><b>${esc(n)}</b><i>${esc(t)}</i></span></button>`).join('')}</div>` : '<p class="tip">现在谁都不在，过一会儿就有人来。</p>'}`;
    }],

    who: ['有谁', ctx => {
      const { st } = ctx;
      const E = st.info.E;
      const one = ['veg', 'snail', 'crow'].filter(k => E[k]).length === 1;
      const cards = WL.map(([k, n]) => (
        `<button class="wc" role="switch" data-e="${k}" aria-checked="${!!E[k]}"${one && E[k] && ['veg', 'snail', 'crow'].includes(k) ? ' disabled title="至少留一个"' : ''}>${ic(k)}<b>${n}</b></button>`
      )).join('');
      return `<p class="tip">关掉谁，谁就不会来，跟它有关的事也不会发生。菜、蜗牛、乌鸦至少留一个。</p><div class="who">${cards}</div>${sw('青蛙叫出声', E.snd, 'E:snd', '', !E.frog)}`;
    }],

    do: ['现在就做', ctx => {
      const { st, moreSet } = ctx;
      const k = seaOf(st);
      const win = st.info.se && st.info.se.w;
      const S = win ? SEACT.winter : k ? SEACT[k] : [];
      const C = win ? [] : ['rain', 'veg', 'crow', 'snail', 'worm', 'bee', 'frog'];
      const seasonal = S.length
        ? `<section class="sb"><h3><span class="se">${SE[win ? 'winter' : k][0]}</span>才有的</h3>${S.map(([q, n, L], i) => `<div class="gp"${q === 'crow' ? '' : ` id="g_${q}"`}>${ic(q)}<div><h4>${n}</h4>${chips('s' + k + i, L, st, moreSet)}</div></div>`).join('')}</section>`
        : '';
      const common = C.map(q => `<div class="gp" id="g_${q === 'rain' && k && k !== 'autumn' ? 'rain0' : q}">${ic(q)}<div><h4>${ACT[q][0]}</h4>${chips(q, ACT[q][1], st, moreSet)}</div></div>`).join('');
      const tip = win ? '<p class="tip">冬天别的都歇着，只有这些能做。</p>' : '<p class="tip">扔草垛、烟头、点火，都落在鼠标所在的那块屏幕。</p>';
      return seasonal + common + tip;
    }],

    odd: ['脾气', ctx => {
      const { st } = ctx;
      return seg('热闹程度', [['安静', 0.5], ['普通', 1], ['热闹', 1.8]], 'lively', st.lively)
        + seg('节奏', [['慢', 0.5], ['正常', 1], ['快', 3]], 'pace', st.pace)
        + sw('季节随机来', st.season, 'season', '关掉就一直是平常日子')
        + sw('不分昼夜', st.allday, 'allday', '晚上也当白天过')
        + seg('积雪', [['薄', 'thin'], ['普通', 'mid'], ['厚', 'thick']], 'snow', st.snow)
        + `<h3>东西掉地上留多久</h3>`
        + [['羽毛', 'fe'], ['蜂巢碎块', 'hive'], ['枯菜', 'veg'], ['蜗牛碎壳', 'shell']].map(([n, k]) => seg(n, KEEP, 'rm:' + k, st.rm[k])).join('');
    }],

    luck: ['抽卡', ctx => {
      const { st, grp, openId } = ctx;
      const tabs = Q.map(([g], i) => `<button data-grp="${i}" aria-pressed="${i === grp}">${g}</button>`).join('');
      const rows = Q[grp][1].map((q, j) => renderRow(grp + '_' + j, q, st, openId)).join('');
      return `<p class="tip">带小图的可以点开，换一种抽法。横着越靠右数越大，越高越容易抽到。</p><div class="tb" role="group" aria-label="哪一类">${tabs}</div>${rows}<p class="end"><button class="ch" data-back="1">这一类恢复原来的</button><button class="ch" data-back="2">全部恢复</button></p>`;
    }],

    etc: ['其他', ctx => {
      const { st } = ctx;
      const screenSwitches = st.screens.length > 1
        ? `<h3>在哪些屏幕上</h3>` + st.screens.map(s => sw(s.name, s.on, 'scr:' + s.id, '', s.on && s.last)).join('')
        : '';
      return seg('大小', [['超级迷你', 0.35], ['迷你', 0.5], ['小', 0.7], ['中', 1], ['大', 1.4]], 'size', st.size)
        + screenSwitches
        + sw('全部休息', st.rest, 'rest')
        + sw('先藏起来', st.hidden, 'hidden')
        + sw('开机自动打开', st.login, 'login')
        + `<h3>紫芽浮出来的字</h3><label class="tx"><input type="text" id="tx" maxlength="45" value="${esc(st.text)}" aria-label="紫芽浮出来的字"></label>`
        + seg('换桌宠', [['七月流火', 'world'], ['茶壶蜗牛', 'snail']], 'pet', 'world')
        + `<p class="end"><button class="ch" data-cmd="reset">重新开局</button><button class="ch rd" data-cmd="wipe">清空存档…</button><button class="ch" data-cmd="quit">退出桌宠</button></p>`;
    }],
  };

  return { NAV, PAGES, seaOf };
})();
