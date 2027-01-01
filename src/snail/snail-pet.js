const q = i => document.getElementById(i), P = [...document.querySelectorAll('.p')];
let S = 0.18, paused = false, follow = false, mx = 400, my = 0;
let p = 200, dir = 1, fl = 1, ph = 0, hide = 0, until = 0, last = performance.now(), over = false, crawling = false;
let left = 900, rest = 0; // 闲逛：还要爬多远、休息到什么时候
let SPEED = 22; // 每秒爬多少像素
let portals = [], hop = null;          // 通往隔壁屏幕的边；跟随鼠标时下一个要去的屏幕
let sink = 0, dive = null, wait = null; // 钻进边里的程度；正要去哪；等窗口搬好
let since = 0;                          // 上次换屏幕之后爬了多远

// 逆时针绕屏幕一圈：下边 → 右边 → 上边 → 左边。返回位置和旋转角
let route;
function track(L) {
  if (route && route.L === L && route.W === innerWidth && route.H === innerHeight) return route;
  const W = innerWidth, H = innerHeight, arc = L * Math.PI / 2;
  const legs = [[0, 0, 0, 1, 0, W], [0, 0, 0, 0, -1, H], [0, 0, 0, -1, 0, W], [0, 0, 0, 0, 1, H]];
  const start = [[L, H], [W, H - L], [W - L, 0], [0, L]], corner = [[W, H], [W, 0], [0, 0], [0, H]];
  const len = legs.map(l => Math.max(0, l[5] - 2 * L));
  const total = len.reduce((a, b) => a + b, 0) + 4 * arc;
  function at(s) {
    s = ((s % total) + total) % total;
    for (let i = 0; i < 4; i++) {
      const tx = legs[i][3], ty = legs[i][4], a0 = -i * Math.PI / 2;
      if (s <= len[i]) return { x: start[i][0] + tx * s, y: start[i][1] + ty * s, a: a0 };
      s -= len[i];
      if (s <= arc || i === 3) {
        // 拐角：头尾各贴一面墙滑过去，像靠墙的梯子
        const th = Math.min(s, arc) / L, nx = ty, ny = -tx; // n：朝屏幕里面
        return { x: corner[i][0] - tx * L * Math.cos(th) + nx * L * Math.sin(th),
                 y: corner[i][1] - ty * L * Math.cos(th) + ny * L * Math.sin(th), a: a0 - th };
      }
      s -= arc;
    }
  }
  // 离鼠标最近的边上的点
  function nearest(x, y) {
    let best = 0, bd = Infinity, s0 = 0;
    for (let i = 0; i < 4; i++) {
      const [sx, sy] = start[i], tx = legs[i][3], ty = legs[i][4];
      const s = Math.max(0, Math.min(len[i], (x - sx) * tx + (y - sy) * ty));
      const d = Math.hypot(x - sx - tx * s, y - sy - ty * s);
      if (d < bd) { bd = d; best = s0 + s; }
      s0 += len[i] + arc;
    }
    return best;
  }
  // 某条边上坐标 c（横边是 x，竖边是 y）对应的路程，以及反过来
  const s0 = i => len.slice(0, i).reduce((a, b) => a + b, 0) + i * arc;
  const pos = (i, c) => s0(i) + Math.max(0, Math.min(len[i], (c - start[i][i % 2]) * legs[i][3 + i % 2]));
  function where(s) {
    for (let i = 0; i < 4; i++) { const u = s - s0(i); if (u >= 0 && u <= len[i]) return { edge: i, c: start[i][i % 2] + u * legs[i][3 + i % 2] }; }
    return null;
  }
  return route = { L, W, H, total, at, nearest, pos, where };
}
function setSvg(el, name, value) {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}
function eye(g, l, c, ux, uy, bx, hx, hy) {
  const a = ux - hx * fl * S, b = uy - hy * S, d = Math.hypot(a, b) || 1, m = Math.min(1, d / 60);
  const lx = a / d * m * dir, ly = b / d * m;
  const ex = hx + lx * 5 + (bx - hx) * hide, ey = hy + ly * 4 + (-70 - hy) * hide;
  setSvg(g, 'transform', `translate(${ex.toFixed(2)} ${ey.toFixed(2)})`);
  setSvg(l, 'd', `M${bx} -60L${ex.toFixed(2)} ${ey.toFixed(2)}`);
  setSvg(c, 'cx', (lx * 6).toFixed(2)); setSvg(c, 'cy', (ly * 6).toFixed(2));
}
function step() {
  const t = performance.now(), dt = Math.min(100, t - last); last = t;
  const T = track(110 * S), scared = t < until;
  // Preserve the original 33 ms easing curves at idle and battery cadences.
  const elapsed = dt / 33;
  hide += ((scared ? 1 : 0) - hide) * (1 - 0.65 ** elapsed);
  p = ((p % T.total) + T.total) % T.total;
  if (wait && ((Math.abs(innerWidth - wait.w) < 3 && Math.abs(innerHeight - wait.h) < 3) || t > wait.t)) {
    const a = wait.arrive;
    if (a.edge != null) { p = T.pos(a.edge, a.c); dir = -dir; } else p = T.pos(0, innerWidth / 2);
    fl = dir; since = 0; rest = 0; left = 300 + Math.random() * 900; crawling = false;
    wait = null; dive = null;
  }
  if (dive) {
    sink = Math.min(1, sink + dt / 1300);
    if (sink === 1 && !dive.sent) { dive.sent = true; pet.cross(dive); }
  } else sink = Math.max(0, sink - dt / 1300);
  let go = false, room = Infinity;
  if (dive || sink > 0) {
    // 正在钻边，不走路
  } else if (follow) {
    let goal = T.nearest(mx, my), door = null;
    if (hop != null) {
      door = portals.find(o => o.to === hop);
      if (door) goal = T.pos(door.edge, Math.max(door.lo, Math.min(door.hi, door.edge % 2 ? my : mx)));
    }
    let gap = goal - p;
    if (gap > T.total / 2) gap -= T.total; else if (gap < -T.total / 2) gap += T.total;
    room = Math.abs(gap);
    if (room > 90 * S) crawling = true; else if (room < 20 * S) crawling = false;
    if (hop != null) {
      crawling = true;
      if (!door) { if (!paused) dive = { to: hop }; }
      else if (room < 3 && !paused) { const w = T.where(p); dive = { to: hop, edge: door.edge, c: w ? w.c : door.lo }; }
    }
    go = crawling && !dive;
    if (go && !paused && !scared && Math.sign(gap) !== dir && Math.abs(room - T.total / 2) > 40) dir = Math.sign(gap);
  } else if (t > rest) {
    if (left <= 0) { left = 300 + Math.random() * 1500; if (Math.random() < 0.25) dir = -dir; }
    go = true;
  }
  go = go && !paused && !scared;
  if (go) {
    ph += dt * 0.005;
    const d = Math.min(room, dt / 1000 * SPEED * (1 + Math.sin(ph) * 0.9));
    p += dir * d;
    since += d;
    if (!follow) {
      if ((left -= d) <= 0) rest = t + 3000 + Math.random() * 7000;
      // 路过挨着别的屏幕的边时，平均每爬 350 像素串一次门
      if (since > 500 && portals.length && Math.random() < d / 350) {
        const w = T.where(p), o = w && portals.find(o => o.edge === w.edge && w.c >= o.lo && w.c <= o.hi);
        if (o) dive = { to: o.to, edge: o.edge, c: w.c };
      }
    }
  }
  fl += (dir - fl) * (1 - 0.78 ** elapsed);
  const o = T.at(p), c = Math.cos(o.a), s = Math.sin(o.a);
  const ux = (mx - o.x) * c + (my - o.y) * s, uy = -(mx - o.x) * s + (my - o.y) * c; // 鼠标换算到蜗牛自己的方向
  const st = go ? Math.sin(ph) * 0.05 : 0;
  setSvg(q('mv'), 'transform', `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)}) rotate(${(o.a * 180 / Math.PI).toFixed(2)}) scale(${S}) translate(0 ${(sink * sink * (3 - 2 * sink) * 170).toFixed(2)})`);
  setSvg(q('fl'), 'transform', `scale(${(Math.abs(fl) < 0.05 ? 0.05 : fl).toFixed(3)} 1)`);
  setSvg(q('bd'), 'transform', `scale(${(1 + st).toFixed(3)} ${(1 - st * 0.6).toFixed(3)})`);
  setSvg(q('lid'), 'transform', `translate(0 ${(-hide * 9).toFixed(2)})`);
  setSvg(q('steam'), 'opacity', (0.5 + hide * 0.5).toFixed(2));
  setSvg(q('steam'), 'transform', `translate(0 ${(Math.sin(t / 500) * 3 - hide * 8).toFixed(2)})`);
  setSvg(q('mo'), 'd', hide > 0.5 ? 'M83 -42Q86 -47 89 -42' : 'M80 -44Q86 -38 92 -44');
  eye(q('e1'), q('s1'), P[0], ux, uy, 66, 58, -106); eye(q('e2'), q('s2'), P[1], ux, uy, 80, 90, -104);
  const h = Math.abs(ux) < 98 * S + 3 && uy > -120 * S - 3 && uy < 4;
  if (h !== over) { over = h; pet.hover(h); }
}
pet.onCursor((a, b, h) => { mx = a; my = b; hop = h; step(); });
pet.onPlace(m => { portals = m.portals; if (m.arrive) wait = { ...m, t: performance.now() + 1000 }; });
pet.onGoto(id => { dive = { to: id }; });
pet.onState(s => { S = s.scale; paused = s.paused; follow = s.follow; SPEED = s.speed; });
addEventListener('mousedown', e => { if (e.button === 0 && !e.ctrlKey) until = performance.now() + 1100; });
addEventListener('contextmenu', e => { e.preventDefault(); pet.menu(); });
