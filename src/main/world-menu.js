// Tray and per-entity context menu builders for the World pet mode.
const { Menu } = require('electron');
const T = require('../table.js');

const S = { type: 'separator' };

const WHO = {
  crow: ['crow'], fe: ['crow'], mound: ['crow'], veg: ['veg'], snail: ['snail'],
  worm: ['worm'], hive: ['bee'], comb: ['bee'], frog: ['frog'], water: ['rain'],
  hay: ['hay', 'butt', 'fire'], fire: ['fire', 'butt'], hop: ['hop'],
  puff: ['grass'], leaf: ['leaf'], drag: ['hay'], win: ['snow', 'man', 'crow'],
};

function createWorldMenus({
  getInfo,
  getRest,
  getHidden,
  setRest,
  hide,
  tellLive,
  cmd,
  doIt,
  openPanel,
  commonMenu,
}) {
  const item = ([k, label]) => ({
    label,
    enabled: !getRest() && T.can(k, getInfo()),
    click: () => doIt(k),
  });

  const seasonItem = k => {
    const info = getInfo();
    return {
      label: `现在来：${T.SE[k][0]}（${T.SE[k][1]}）`,
      enabled: !getRest() && !!info.se && (info.se.k !== k || info.se.ph === 'out'),
      click: () => cmd('season', k),
    };
  };

  const menu = () => {
    const info = getInfo();
    return Menu.buildFromTemplate([
      { label: '打开七月流火…', click: () => openPanel() },
      S,
      {
        label: '全部休息',
        type: 'checkbox',
        checked: getRest(),
        click: () => { setRest(!getRest()); tellLive(); },
      },
      {
        label: '先藏起来',
        type: 'checkbox',
        checked: getHidden(),
        click: () => { hide(!getHidden()); tellLive(); },
      },
      S,
      ...['spring', 'summer', 'autumn', 'winter'].map(seasonItem),
      ...(info.se && info.se.k && info.se.ph !== 'out'
        ? [{ label: `让${T.SE[info.se.k][0]}过去`, enabled: !getRest(), click: () => cmd('season', '') }]
        : []),
      ...commonMenu(),
    ]);
  };

  const menuOf = k => {
    const info = getInfo();
    const s = info.se || {};
    const sea = s.w ? 'winter' : s.k || '';
    const L = [];
    let more = [];

    for (const w of WHO[k] || []) {
      const g = (sea ? T.SEACT[sea] : []).filter(x => x[0] === w);
      const src = s.w ? g : g.length ? g : T.ACT[w] ? [[w, ...T.ACT[w]]] : [];
      for (const [, , A] of src) {
        const a = A.filter(x => x[0] !== 'leave' && x[0] !== 'purple' && !(x[0] === 'crow' && k === 'crow'));
        if (L.length && a.length) L.push(S);
        L.push(...a.filter(x => !x[2]).map(item));
        more.push(...a.filter(x => x[2]).map(item));
        if (w === 'crow' && !s.w) {
          more.push(S, ...A.filter(x => x[0] === 'leave' || x[0] === 'purple').map(item));
        }
      }
    }

    if (!L.length && !more.length) return menu();
    return Menu.buildFromTemplate([
      ...L,
      ...(more.length ? [{ label: '更多', submenu: more }] : []),
      S,
      { label: '打开七月流火…', click: () => openPanel(k === 'win' || L.length ? 'do' : '') },
    ]);
  };

  return { menu, menuOf };
}

module.exports = { createWorldMenus };
