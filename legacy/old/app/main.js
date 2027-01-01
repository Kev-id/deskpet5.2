const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage } = require('electron');
const path = require('path'), fs = require('fs');
const mac = process.platform === 'darwin';
const ODDS = { wP: 35, wT: 12, wB: 25, wO: 18, wS: 10, pj: 60, pc: 40, pt: 15, pb: 50, pm: 85, wk: 3.5, ch: 70 };
const cfg = { pet: 'crow', snail: { scale: 0.18, speed: 22, paused: false, follow: false, where: 'all' }, crow: { size: 0.45, paused: false, where: 'all', odds: { ...ODDS } }, snail2: { size: 0.6, speed: 20, paused: false, where: 'all' } };
const file = () => path.join(app.getPath('userData'), 'settings.json');
const save = () => { try { fs.writeFileSync(file(), JSON.stringify(cfg)); } catch {} };
let tray, pet = null, odds = null;

if (!app.requestSingleInstanceLock()) app.quit();
if (mac) app.dock.hide();

const all = () => screen.getAllDisplays();
const byId = id => all().find(d => d.id === id);
const nameOf = (d, i) => `屏幕 ${i + 1}：${d.label || d.size.width + '×' + d.size.height}${d.id === screen.getPrimaryDisplay().id ? '（主屏）' : ''}`;
function overlay(preload) {
  const win = new BrowserWindow({
    width: 800, height: 600, show: false, frame: false, transparent: true, hasShadow: false,
    resizable: false, movable: false, focusable: false, acceptFirstMouse: true, skipTaskbar: true, alwaysOnTop: true, enableLargerThanScreen: true,
    webPreferences: { preload: path.join(__dirname, preload), backgroundThrottling: false },
  });
  win.setAlwaysOnTop(true, 'floating');
  win.setVisibleOnAllWorkspaces(true, { skipTransformProcessType: true });
  win.setIgnoreMouseEvents(true);
  return win;
}
const KINDS = { crow: () => crow(), snail: () => snail(), snail2: () => snail2() };
const refresh = () => { save(); if (tray && pet) { tray.setTitle(cfg.pet === 'crow' ? '🐦‍⬛' : '🐌'); tray.setContextMenu(pet.menu()); } };
const common = () => [{ type: 'separator' }, { label: '换角色', submenu: [
  { label: '乌鸦', type: 'radio', checked: cfg.pet === 'crow', click: () => swap('crow') },
  { label: '茶壶蜗牛', type: 'radio', checked: cfg.pet === 'snail', click: () => swap('snail') },
  { label: '蜗牛二号', type: 'radio', checked: cfg.pet === 'snail2', click: () => swap('snail2') }] },
{ type: 'separator' }, { label: '退出', click: () => app.quit() }];
function swap(k) {
  if (pet && cfg.pet === k) return refresh();
  if (pet) pet.stop();
  cfg.pet = k; pet = KINDS[k](); refresh();
}

// ---------------- 乌鸦、蜗牛二号：每块屏幕一个透明窗口，位置由 *-brain.js 统一算 ----------------
const brain = require('./crow-brain.js'), brain2 = require('./snail2-brain.js');
function host(brain, c, kind, menu) {
  const wins = new Map(); // 屏幕 id → { win, ready, on, over }
  let last = performance.now(), skip = 0;
  function layout() {
    const list = all();
    for (const [id, o] of wins) if (!list.some(d => d.id === id)) { o.win.destroy(); wins.delete(id); }
    for (const d of list) {
      let o = wins.get(d.id);
      if (!o) { o = { id: d.id, win: overlay(kind + '-preload.js'), ready: false, on: null, over: false }; wins.set(d.id, o); o.win.loadFile(path.join(__dirname, kind + '.html')); }
      const a = d.workArea; o.win.setBounds({ x: a.x, y: a.y, width: a.width, height: a.height });
      o.origin = o.win.getBounds(); if (o.ready) o.win.webContents.send('origin', o.origin);
    }
    const only = c.where !== 'all' && list.find(d => d.id === c.where), p = screen.getPrimaryDisplay().id;
    // cm：每厘米多少点。自带屏幕按 14 寸 MacBook Pro 算，外接屏幕系统不给尺寸，按常见的 40 算
    brain.screens((only ? [only] : list).map(d => { const a = d.workArea; return { id: d.id, b: d.bounds, x0: a.x, x1: a.x + a.width, y0: a.y, y1: a.y + a.height, top: a.y, fl: a.y + a.height, cm: d.internal ? d.bounds.width / 30.2 : 40, primary: d.id === p }; }), !only);
  }
  const of = e => [...wins.values()].find(o => !o.win.isDestroyed() && o.win.webContents === e.sender);
  const pop = o => { if (o && !o.win.isDestroyed()) menu().popup({ window: o.win }); };
  let lastWin = null;
  const H = {
    'crow-ready': e => { const o = of(e); if (!o) return; o.ready = true; o.on = null; e.sender.send('origin', o.origin); o.win.showInactive(); },
    'crow-btn': (e, v, b) => { if (v === 'down') { lastWin = of(e); brain.down(b); } else if (v === 'up') brain.up(); else if (brain.pressed) brain.cancel(); },
    'crow-menu': e => { brain.cancel(); pop(of(e)); },
  };
  for (const k in H) ipcMain.on(k, H[k]);
  brain.set({ onMenu: () => setImmediate(() => pop(lastWin)) });
  layout();
  const timer = setInterval(() => {
    const t = performance.now(), dt = t - last; last = t;
    const m = screen.getCursorScreenPoint(); brain.cursor(m.x, m.y);
    const s = brain.step(dt); if (!s) return;
    const over = brain.pressed || brain.hit(), r = s.sh && s.sh.length ? 700 : 230 * s.S, x = s.p ? s.p[0] : s.x, y = s.p ? s.p[1] : s.y;
    skip ^= 1; const calm = skip && !brain.pressed && (kind === 'crow' ? s.p && /看|歪头|站|休息/.test(brain.label) : brain.still && !s.sh.length); // 不动时每秒画 30 次就够
    for (const o of wins.values()) {
      if (!o.ready || o.win.isDestroyed()) continue;
      const b = o.origin, vis = s.only != null ? s.only === o.id : x > b.x - r && x < b.x + b.width + r && y > b.y - r && y < b.y + b.height + r;
      if (vis) { if (!calm || !o.on) o.win.webContents.send('pose', s); } else if (o.on !== false) o.win.webContents.send('pose', null);
      o.on = vis;
      const h = vis && over; if (h !== o.over) { o.over = h; o.win.setIgnoreMouseEvents(!h); }
    }
  }, 1000 / 60);
  return { menu, layout, wins, stop() { clearInterval(timer); for (const k in H) ipcMain.removeListener(k, H[k]); for (const o of wins.values()) o.win.destroy(); wins.clear(); if (odds) odds.close(); } };
}
const radio = (label, on, f) => ({ label, type: 'radio', checked: on, click: () => { f(); refresh(); } });
const screenMenu = (c, layout) => all().length < 2 ? [] : [{ label: '屏幕', submenu: [
  radio('所有屏幕都去', c.where === 'all', () => { c.where = 'all'; layout(); }), { type: 'separator' },
  ...all().map((d, i) => radio('只在' + nameOf(d, i), c.where === d.id, () => { c.where = d.id; layout(); }))] }];
const restMenu = (c, brain) => [{ type: 'separator' }, { label: '原地休息', type: 'checkbox', checked: c.paused, click: () => { brain.set({ paused: c.paused = !c.paused }); refresh(); } }, ...common()];
function crow() {
  const c = cfg.crow; brain.set({ ...c.odds, size: c.size, paused: c.paused = false });
  const size = (l, v) => radio(l, c.size === v, () => brain.set({ size: c.size = v }));
  const act = (l, k) => ({ label: l, enabled: !c.paused, click: () => brain.force(k) });
  const h = host(brain, c, 'crow', () => Menu.buildFromTemplate([
    { label: '大小', submenu: [size('小', 0.3), size('中', 0.45), size('大', 0.7)] },
    { label: '现在就做', submenu: [act('啄地板', 'peck'), act('咬住拽', 'tug'), act('回头看', 'back'), act('歪头', 'tilt'), act('爬侧边', 'climb'), act('跨屏幕跳', 'jump')] },
    { label: '调动作几率…', click: openOdds }, ...screenMenu(c, () => h.layout()), ...restMenu(c, brain)]));
  return h;
}
function snail2() {
  const c = cfg.snail2; brain2.set({ size: c.size, speed: c.speed, paused: c.paused = false });
  const size = (l, v) => radio(l, c.size === v, () => brain2.set({ size: c.size = v })), speed = (l, v) => radio(l, c.speed === v, () => brain2.set({ speed: c.speed = v }));
  const h = host(brain2, c, 'snail2', () => Menu.buildFromTemplate([
    { label: '大小', submenu: [size('小', 0.4), size('中', 0.6), size('大', 0.9)] },
    { label: '爬行速度', submenu: [speed('慢', 20), speed('中', 40), speed('快', 80)] },
    ...screenMenu(c, () => h.layout()), ...restMenu(c, brain2)]));
  return h;
}
function openOdds() {
  if (odds) { odds.show(); odds.focus(); return; }
  odds = new BrowserWindow({ width: 420, height: 590, useContentSize: true, resizable: false, minimizable: false, fullscreenable: false, title: '乌鸦的动作几率', webPreferences: { preload: path.join(__dirname, 'settings-preload.js') } });
  odds.setMenuBarVisibility(false); odds.loadFile(path.join(__dirname, 'settings.html')); odds.on('closed', () => { odds = null; });
  if (mac) app.focus({ steal: true });
}
ipcMain.handle('odds-get', () => cfg.crow.odds);
ipcMain.handle('odds-reset', () => { Object.assign(cfg.crow.odds, ODDS); brain.set(ODDS); save(); return cfg.crow.odds; });
ipcMain.on('odds-set', (_e, k, v) => { if (k in ODDS && Number.isFinite(v)) { cfg.crow.odds[k] = v; brain.set({ [k]: v }); save(); } });

// ---------------- 茶壶蜗牛：和 1.2 版一样，一个窗口跟着换屏 ----------------
function snail() {
  const cfg = appCfg.snail; let cur = byId(cfg.where) ? cfg.where : screen.getPrimaryDisplay().id; cfg.paused = false;
  const win = overlay('snail-preload.js');
// 屏幕 d 的哪些边挨着别的屏幕。edge：0 下 1 右 2 上 3 左；lo/hi 是沿这条边的全局坐标范围
function portals(d) {
  const out = [], a = d.bounds, A = d.workArea;
  for (const o of all()) {
    if (o.id === d.id) continue;
    const b = o.bounds, B = o.workArea, near = (p, q) => Math.abs(p - q) <= 2;
    const X = [Math.max(A.x, B.x), Math.min(A.x + A.width, B.x + B.width)];
    const Y = [Math.max(A.y, B.y), Math.min(A.y + A.height, B.y + B.height)];
    const add = (edge, [lo, hi]) => { if (hi - lo > 160) out.push({ to: o.id, edge, lo: lo + 60, hi: hi - 60 }); };
    if (near(a.y + a.height, b.y)) add(0, X);
    if (near(a.x + a.width, b.x)) add(1, Y);
    if (near(a.y, b.y + b.height)) add(2, X);
    if (near(a.x, b.x + b.width)) add(3, Y);
  }
  return out;
}
// 从 from 走到 to，下一步该去哪个屏幕
function nextHop(from, to) {
  const seen = new Set([from]), queue = [[from, null]];
  while (queue.length) {
    const [id, first] = queue.shift();
    if (id === to) return first;
    for (const p of portals(byId(id))) if (!seen.has(p.to)) { seen.add(p.to); queue.push([p.to, first ?? p.to]); }
  }
  return to;
}
function place(arrive) {
  if (!win || win.isDestroyed()) return;
  let d = byId(cur);
  if (!d) { d = screen.getPrimaryDisplay(); cur = d.id; }
  const a = d.workArea;
  win.setBounds({ x: a.x, y: a.y, width: a.width, height: a.height });
  const ps = cfg.where === 'all' ? portals(d).map(p => {
    const o = p.edge % 2 ? a.y : a.x;
    return { ...p, lo: p.lo - o, hi: p.hi - o };
  }) : [];
  win.webContents.send('place', { w: a.width, h: a.height, portals: ps, arrive });
}
  function changed() { win.webContents.send('state', cfg); refresh(); }
function menu() {
  const pick = (key, label, v, after) => ({ label, type: 'radio', checked: cfg[key] === v, click: () => { cfg[key] = v; changed(); if (after) after(); } });
  const primary = screen.getPrimaryDisplay().id;
  const move = id => { place(); if (id !== cur) win.webContents.send('goto', id); };
  const t = [
    { label: '大小', submenu: [pick('scale', '小', 0.18), pick('scale', '中', 0.3), pick('scale', '大', 0.55)] },
    { label: '速度', submenu: [pick('speed', '慢', 22), pick('speed', '中', 45), pick('speed', '快', 90)] },
  ];
  if (all().length > 1) t.push({ label: '屏幕', submenu: [
    pick('where', '所有屏幕串门', 'all', () => place()), { type: 'separator' },
    ...all().map((d, i) => pick('where', `只在屏幕 ${i + 1}：${d.label || d.size.width + '×' + d.size.height}${d.id === primary ? '（主屏）' : ''}`, d.id, () => move(d.id))),
  ] });
  t.push({ type: 'separator' }, pick('follow', '四处逛', false), pick('follow', '跟着鼠标', true), { type: 'separator' },
    { label: '原地休息', type: 'checkbox', checked: cfg.paused, click: () => { cfg.paused = !cfg.paused; changed(); } },
    ...common());
  return Menu.buildFromTemplate(t);
}

  const timer = setInterval(() => {
    if (win.isDestroyed() || !byId(cur)) return;
    const c = screen.getCursorScreenPoint(), a = byId(cur).workArea;
    let hop = null;
    if (cfg.follow && cfg.where === 'all') {
      const t = screen.getDisplayNearestPoint(c).id;
      if (t !== cur) hop = nextHop(cur, t);
    }
    win.webContents.send('cursor', c.x - a.x, c.y - a.y, hop);
  }, 33);

  const cross = (_e, m) => {
    if (cfg.where !== 'all' && m.to !== cfg.where) m = { to: cfg.where }; // 半路上被固定到了某个屏幕
    const from = byId(cur)?.workArea, to = byId(m.to);
    if (!from || !to) return place({});
    cur = to.id;
    if (m.edge == null) return place({});
    const b = to.workArea, side = m.edge % 2;
    place({ edge: (m.edge + 2) % 4, c: m.c + (side ? from.y - b.y : from.x - b.x) });
  };
  const hover = (_e, on) => win.setIgnoreMouseEvents(!on), pop = () => menu().popup({ window: win });
  ipcMain.on('cross', cross); ipcMain.on('hover', hover); ipcMain.on('menu', pop);
  win.loadFile(path.join(__dirname, 'snail.html'));
  win.webContents.on('did-finish-load', () => { place(); changed(); win.showInactive(); });
  return { menu, win, layout() { if (byId(cfg.where)) cur = cfg.where; place(); }, stop() { clearInterval(timer); ipcMain.removeListener('cross', cross); ipcMain.removeListener('hover', hover); ipcMain.removeListener('menu', pop); win.destroy(); } };
}
const appCfg = cfg;

app.whenReady().then(() => {
  try { const o = JSON.parse(fs.readFileSync(file(), 'utf8')); if (o.pet in KINDS) cfg.pet = o.pet; Object.assign(cfg.snail2, o.snail2); Object.assign(cfg.snail, o.snail); const d = cfg.crow.odds; Object.assign(cfg.crow, o.crow); cfg.crow.odds = Object.assign(d, o.crow && o.crow.odds); } catch {}
  if (mac) tray = new Tray(nativeImage.createEmpty());
  swap(cfg.pet);
  for (const e of ['display-metrics-changed', 'display-added', 'display-removed']) screen.on(e, () => { pet.layout(); refresh(); });
});
app.on('window-all-closed', () => {});
