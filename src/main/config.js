// Default configuration, atomic userData persistence, and legacy 4.2 -> 5.2 migration.
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

const ODDS = {
  wP: 35, wT: 12, wB: 25, wO: 18, wS: 10,
  pj: 60, pc: 40, pt: 15, pb: 50, pm: 85, wk: 3.5, ch: 70,
};

const RULE = {
  sa: 60, aw: 50, srain: 30, bow: 50, sfire: 25, butt: 30, frog: 60, small: 50,
  hive: 25, sturn: 80, wax: 75, hang: 40, corner: 30, fwd: 60, lick: 85, dig: 20,
  hunt: 50, grab: 55, come: 40, smell: 60, half: 50, re: 70, cb: 40, snap: 30,
  cs: 50, shake: 40, eats: 70, all: 20, ignore: 55, purple: 25, pool: 10, sun: 10,
  fall: 20, worm: 40, hide: 35, preen: 50, visit: 50,
  spring: 25, summer: 25, autumn: 25, winter: 25,
};

const RM = { fe: 60, hive: 300, veg: 60, shell: 60 };
const TEXT = '我们比宗教恢弘得多，我们有一个世界';
const TEXT0 = '愿你取得神明的注视';

const cfg = {
  pet: 'world',
  snail: { scale: 0.18, speed: 22, paused: false, follow: false, where: 'all' },
  world: {
    size: 1, pace: 1, lively: 1, season: true, snow: 'mid', allday: false,
    v5: 1, v52: 1, off: [], text: TEXT,
    rm: { ...RM }, rule: { ...RULE }, odds: { ...ODDS }, draws: {}, w3: {},
  },
};

const at = f => path.join(app.getPath('userData'), f);
const put = (f, o) => {
  try {
    fs.writeFileSync(at(f) + '.tmp', JSON.stringify(o));
    fs.renameSync(at(f) + '.tmp', at(f));
  } catch {}
};
const get = f => {
  try {
    return JSON.parse(fs.readFileSync(at(f), 'utf8'));
  } catch {
    return null;
  }
};
const drop = f => {
  for (const x of [f, f + '.tmp']) {
    try { fs.unlinkSync(at(x)); } catch {}
  }
};
const copy = (a, b) => {
  try {
    fs.copyFileSync(at(a), at(b) + '.tmp');
    fs.renameSync(at(b) + '.tmp', at(b));
  } catch {}
};
const save = () => put('settings.json', cfg);

const okDraw = s => (
  s && typeof s === 'object' &&
  ['flat', 'norm', 't', 'beta', 'fix'].includes(s.d) &&
  ['a', 'b', 'm', 'w', 'nu', 'sk', 'al', 'be'].every(k => Number.isFinite(s[k])) &&
  s.b >= s.a
);

const okW = v => (
  Array.isArray(v) && v.length > 1 && v.length < 9 &&
  v.every(x => Number.isFinite(x) && x >= 0)
);

function migrateLegacy42() {
  const me = app.getPath('userData');
  const old = ['DeskPet', 'deskpet']
    .map(n => path.join(app.getPath('appData'), n))
    .find(d => d !== me && fs.existsSync(path.join(d, 'settings.json')));
  if (old && !fs.existsSync(at('settings.json'))) {
    try { fs.mkdirSync(me, { recursive: true }); } catch {}
    for (const f of ['settings.json', 'world.json']) {
      try { fs.copyFileSync(path.join(old, f), at(f)); } catch {}
    }
  }
}

function loadSettings(validPets, allDisplays) {
  const o = get('settings.json');
  if (!o) return;
  const W = cfg.world;
  if (o.pet in validPets) cfg.pet = o.pet;
  Object.assign(cfg.snail, o.snail);
  const n = o.world || {};
  Object.assign(W.odds, o.crow && o.crow.odds, n.odds);
  Object.assign(W.rule, n.rule);
  if (o.world && !n.v5 && W.rule.purple === 50) W.rule.purple = 25;
  Object.assign(W.rm, n.rm);
  for (const k of ['size', 'pace', 'lively', 'text', 'season', 'snow', 'allday']) {
    if (n[k] != null) W[k] = n[k];
  }
  if (o.world && !n.v52 && W.text === TEXT0) W.text = TEXT;
  for (const k in n.draws || {}) if (okDraw(n.draws[k])) W.draws[k] = n.draws[k];
  for (const k in n.w3 || {}) if (okW(n.w3[k])) W.w3[k] = n.w3[k];
  if (Array.isArray(n.off)) {
    W.off = n.off;
  } else if (n.where != null && n.where !== 'all' && allDisplays().some(d => d.id === n.where)) {
    W.off = allDisplays().map(d => d.id).filter(id => id !== n.where);
  }
}

module.exports = {
  ODDS, RULE, RM, TEXT, TEXT0, cfg,
  at, put, get, drop, copy, save,
  okDraw, okW, migrateLegacy42, loadSettings,
};
