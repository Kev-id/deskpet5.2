const GR = [['走一段停下来，做什么', [['wP', '啄地板'], ['wT', '咬住拽'], ['wB', '回头看'], ['wO', '歪头'], ['wS', '只站着']]],
  ['走到边上和松手后', [['pj', '跨屏幕跳', 0, 100, 5, '%'], ['pc', '爬侧边', 0, 100, 5, '%'], ['pt', '中途掉头', 0, 100, 5, '%'], ['pb', '松手后并脚跳', 0, 100, 5, '%'], ['pm', '认真观察', 0, 100, 5, '%']]],
  ['其他', [['wk', '每段走多久', 0.5, 20, 0.5, '秒'], ['ch', '最高爬到', 10, 100, 5, '%']]]];
const q = i => document.getElementById(i), five = GR[0][1].map(d => d[0]);
q('m').innerHTML = GR.map(([t, l]) => `<h2>${t}</h2>` + l.map(([k, n, a = 0, b = 100, s = 1]) => `<div><label for="${k}">${n}</label><input type="range" id="${k}" min="${a}" max="${b}" step="${s}"><output id="o${k}"></output></div>`).join('')).join('');
const show = () => { const sum = five.reduce((a, k) => a + +q(k).value, 0); for (const [, l] of GR) for (const [k, , , , , u] of l) q('o' + k).textContent = five.includes(k) ? (sum ? Math.round(q(k).value / sum * 100) : 0) + '%' : q(k).value + u; };
const fill = v => { for (const [, l] of GR) for (const [k] of l) q(k).value = v[k]; show(); };
cfg.get().then(fill);
document.addEventListener('input', e => { show(); cfg.set(e.target.id, +e.target.value); });
q('r').addEventListener('click', () => cfg.reset().then(fill));
