// Display queries, transparent overlay window factory, and cross-platform menu popup.
const path = require('path');
const { BrowserWindow, screen } = require('electron');

const mac = process.platform === 'darwin';
const appRoot = path.resolve(__dirname, '..');

const all = () => screen.getAllDisplays();
const byId = id => all().find(d => d.id === id);
const nameOf = (d, i) => (
  `屏幕 ${i + 1}：${d.label || d.size.width + '×' + d.size.height}` +
  `${d.id === screen.getPrimaryDisplay().id ? '（主屏）' : ''}`
);

function overlay(preloadFile) {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    show: false,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    movable: false,
    focusable: false,
    acceptFirstMouse: true,
    skipTaskbar: true,
    alwaysOnTop: true,
    enableLargerThanScreen: true,
    webPreferences: {
      preload: path.join(appRoot, preloadFile),
      backgroundThrottling: false,
      autoplayPolicy: 'no-user-gesture-required',
    },
  });
  win.setAlwaysOnTop(true, 'floating');
  win.setVisibleOnAllWorkspaces(true, { skipTransformProcessType: true });
  win.setIgnoreMouseEvents(true);
  return win;
}

// Windows: unfocusable windows won't dismiss context menus on blur; borrow focus temporarily.
function popOn(w, m) {
  if (mac) return m.popup({ window: w });
  w.setFocusable(true);
  w.setSkipTaskbar(true);
  w.focus();
  m.popup({
    window: w,
    callback: () => {
      if (w.isDestroyed()) return;
      w.setFocusable(false);
      w.setSkipTaskbar(true);
      w.setAlwaysOnTop(true, 'floating');
    },
  });
}

module.exports = { mac, appRoot, all, byId, nameOf, overlay, popOn };
