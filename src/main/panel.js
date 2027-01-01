// Control panel BrowserWindow management and panel IPC routes (pn-*).
const path = require('path');
const { app, BrowserWindow, ipcMain } = require('electron');
const { ODDS, RULE, TEXT, cfg, save, okDraw, okW } = require('./config');
const { mac, appRoot } = require('./window');

function createPanelController({ getPet, swap }) {
  let panel = null;
  let panelPage = '';
  const wait = {};
  const later = (k, f, ms) => {
    clearTimeout(wait[k]);
    wait[k] = setTimeout(f, ms);
  };

  const W = cfg.world;
  const isPanel = e => panel && !panel.isDestroyed() && e.sender === panel.webContents;
  const push = o => {
    const pet = getPet();
    if (pet && pet.set) pet.set(o);
  };

  const tell = (k, v) => {
    if (panel && !panel.isDestroyed()) panel.webContents.send('pn-info', k, v);
  };

  function openPanel(page) {
    if (panel && !panel.isDestroyed()) {
      if (page) tell('page', page);
      if (panel.isMinimized()) panel.restore();
      panel.show();
      panel.focus();
      if (mac) app.focus({ steal: true });
      return;
    }
    panelPage = page || '';
    const w = (panel = new BrowserWindow({
      width: 880,
      height: 640,
      minWidth: 560,
      minHeight: 440,
      useContentSize: true,
      show: false,
      fullscreenable: false,
      maximizable: true,
      title: '七月流火',
      backgroundColor: '#F8F5EC',
      webPreferences: { preload: path.join(appRoot, 'panel-preload.js') },
    }));
    w.setMenuBarVisibility(false);
    w.loadFile(path.join(appRoot, 'panel.html'));
    w.once('ready-to-show', () => {
      w.show();
      if (mac) app.focus({ steal: true });
    });
    w.on('closed', () => {
      if (panel === w) panel = null;
    });
  }

  function closePanel() {
    if (panel && !panel.isDestroyed()) panel.close();
  }

  ipcMain.handle('pn-get', e => {
    const pet = getPet();
    if (!isPanel(e) || !pet || !pet.state) return null;
    const page = panelPage;
    panelPage = '';
    return { ...pet.state(), page, def: { rule: RULE, odds: ODDS } };
  });

  ipcMain.on('pn-set', (e, k, a, v) => {
    if (!isPanel(e)) return;
    const pet = getPet();
    if (k === 'odd') {
      if (!Number.isFinite(v)) return;
      for (const g of ['odds', 'rule']) {
        if (Object.hasOwn(W[g], a)) {
          W[g][a] = v;
          push({ [g]: { [a]: v } });
        }
      }
      later('save', save, 400);
    } else if (k === 'draw' || k === 'w3') {
      const g = k === 'draw' ? W.draws : W.w3;
      if (v == null) delete g[a];
      else if (k === 'draw' ? okDraw(v) : okW(v)) g[a] = v;
      else return;
      later('draw', () => push({ draws: W.draws, w3: W.w3 }), 120);
      later('save', save, 400);
    } else if (k === 'text') {
      W.text = String(v).slice(0, 45).trim() || TEXT;
      push({ text: W.text });
      later('save', save, 400);
    } else if (k === 'login') {
      app.setLoginItemSettings({ openAtLogin: !!v });
    } else if (k === 'pet') {
      if (v === 'snail') swap('snail');
    } else if (pet && pet.change) {
      pet.change(k, a, v);
      save();
    }
  });

  ipcMain.on('pn-act', (e, k, a) => {
    if (!isPanel(e)) return;
    const pet = getPet();
    if (k === 'quit') app.quit();
    else if (pet && pet.act) pet.act(k, a);
  });

  return {
    openPanel,
    closePanel,
    tell,
    getPanel: () => panel,
  };
}

module.exports = { createPanelController };
