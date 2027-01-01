// Tea-snail pet mode: single transparent overlay window traversing adjacent screens.
const path = require('path');
const { Menu, screen, ipcMain } = require('electron');
const { startPetClock } = require('./tick-scheduler');
const { cfg: appCfg } = require('./config');
const { appRoot, all, byId, overlay, popOn } = require('./window');

function portals(d) {
  const out = [];
  const a = d.bounds;
  const A = d.workArea;
  for (const o of all()) {
    if (o.id === d.id) continue;
    const b = o.bounds;
    const B = o.workArea;
    const near = (p, q) => Math.abs(p - q) <= 2;
    const X = [Math.max(A.x, B.x), Math.min(A.x + A.width, B.x + B.width)];
    const Y = [Math.max(A.y, B.y), Math.min(A.y + A.height, B.y + B.height)];
    const add = (edge, [lo, hi]) => {
      if (hi - lo > 160) out.push({ to: o.id, edge, lo: lo + 60, hi: hi - 60 });
    };
    if (near(a.y + a.height, b.y)) add(0, X);
    if (near(a.x + a.width, b.x)) add(1, Y);
    if (near(a.y, b.y + b.height)) add(2, X);
    if (near(a.x, b.x + b.width)) add(3, Y);
  }
  return out;
}

function nextHop(from, to) {
  const seen = new Set([from]);
  const queue = [[from, null]];
  while (queue.length) {
    const [id, first] = queue.shift();
    if (id === to) return first;
    for (const p of portals(byId(id))) {
      if (!seen.has(p.to)) {
        seen.add(p.to);
        queue.push([p.to, first ?? p.to]);
      }
    }
  }
  return to;
}

function createSnail({ refresh, commonMenu }) {
  const cfg = appCfg.snail;
  let cur = byId(cfg.where) ? cfg.where : screen.getPrimaryDisplay().id;
  cfg.paused = false;

  const win = overlay('snail-preload.js');

  function place(arrive) {
    if (!win || win.isDestroyed()) return;
    let d = byId(cur);
    if (!d) {
      d = screen.getPrimaryDisplay();
      cur = d.id;
    }
    const a = d.workArea;
    win.setBounds({ x: a.x, y: a.y, width: a.width, height: a.height });
    const ps = cfg.where === 'all'
      ? portals(d).map(p => {
          const o = p.edge % 2 ? a.y : a.x;
          return { ...p, lo: p.lo - o, hi: p.hi - o };
        })
      : [];
    win.webContents.send('place', { w: a.width, h: a.height, portals: ps, arrive });
  }

  function changed() {
    win.webContents.send('state', cfg);
    refresh();
  }

  function menu() {
    const pick = (key, label, v, after) => ({
      label,
      type: 'radio',
      checked: cfg[key] === v,
      click: () => {
        cfg[key] = v;
        changed();
        if (after) after();
      },
    });
    const primary = screen.getPrimaryDisplay().id;
    const move = id => {
      place();
      if (id !== cur) win.webContents.send('goto', id);
    };
    const t = [
      { label: '大小', submenu: [pick('scale', '小', 0.18), pick('scale', '中', 0.3), pick('scale', '大', 0.55)] },
      { label: '速度', submenu: [pick('speed', '慢', 22), pick('speed', '中', 45), pick('speed', '快', 90)] },
    ];
    if (all().length > 1) {
      t.push({
        label: '屏幕',
        submenu: [
          pick('where', '所有屏幕串门', 'all', () => place()),
          { type: 'separator' },
          ...all().map((d, i) => pick(
            'where',
            `只在屏幕 ${i + 1}：${d.label || d.size.width + '×' + d.size.height}${d.id === primary ? '（主屏）' : ''}`,
            d.id,
            () => move(d.id),
          )),
        ],
      });
    }
    t.push(
      { type: 'separator' },
      pick('follow', '四处逛', false),
      pick('follow', '跟着鼠标', true),
      { type: 'separator' },
      {
        label: '原地休息',
        type: 'checkbox',
        checked: cfg.paused,
        click: () => {
          cfg.paused = !cfg.paused;
          clock.reschedule();
          changed();
        },
      },
      ...commonMenu(),
    );
    return Menu.buildFromTemplate(t);
  }

  const clock = startPetClock({
    cursor: () => screen.getCursorScreenPoint(),
    state: () => ({ rest: cfg.paused }),
    tick(c) {
      if (win.isDestroyed()) return;
      const a = byId(cur)?.workArea;
      if (!a) return;
      let hop = null;
      if (cfg.follow && cfg.where === 'all') {
        const t = screen.getDisplayNearestPoint(c).id;
        if (t !== cur) hop = nextHop(cur, t);
      }
      win.webContents.send('cursor', c.x - a.x, c.y - a.y, hop);
    },
  });

  const cross = (_e, m) => {
    if (cfg.where !== 'all' && m.to !== cfg.where) m = { to: cfg.where };
    const from = byId(cur)?.workArea;
    const to = byId(m.to);
    if (!from || !to) return place({});
    cur = to.id;
    if (m.edge == null) return place({});
    const b = to.workArea;
    const side = m.edge % 2;
    place({ edge: (m.edge + 2) % 4, c: m.c + (side ? from.y - b.y : from.x - b.x) });
  };
  const hover = (_e, on) => win.setIgnoreMouseEvents(!on);
  const pop = () => popOn(win, menu());

  ipcMain.on('cross', cross);
  ipcMain.on('hover', hover);
  ipcMain.on('menu', pop);
  win.loadFile(path.join(appRoot, 'snail.html'));
  win.webContents.on('did-finish-load', () => {
    place();
    changed();
    win.showInactive();
  });

  return {
    menu,
    win,
    layout() {
      if (byId(cfg.where)) cur = cfg.where;
      place();
    },
    stop() {
      clock.dispose();
      ipcMain.removeListener('cross', cross);
      ipcMain.removeListener('hover', hover);
      ipcMain.removeListener('menu', pop);
      win.destroy();
    },
  };
}

module.exports = { createSnail };
