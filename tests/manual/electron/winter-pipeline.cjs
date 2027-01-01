// Run with Electron after npm run build. No production settings or world files.
const { app, BrowserWindow, MessageChannelMain, utilityProcess } = require('electron');
const path = require('node:path');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { once } = require('node:events');
const dir = path.resolve(__dirname, '../../../app');
const profile = fs.mkdtempSync(path.join(app.getPath('temp'), 'deskpet-test-'));
app.setPath('userData', profile);
let sim, win;
const errors = [];
function finish(error) {
  if (error) console.error(error);
  if (sim) sim.kill();
  if (win) win.destroy();
  app.exit(error ? 1 : 0);
}
setTimeout(() => finish(Error('winter pipeline timed out: ' + errors)), 30000);
app.whenReady().then(async () => {
  win = new BrowserWindow({ show: false, width: 1024, height: 768,
    webPreferences: { preload: path.join(dir, 'world-preload.js'), backgroundThrottling: false } });
  const wc = win.webContents;
  wc.on('console-message', details => {
    if (details.level === 'error') errors.push(details.message);
  });
  await win.loadFile(path.join(dir, 'world-view.html'));
  wc.send('w-origin', { x: 0, y: 0, w: 1024, h: 768, z: 1 });
  sim = utilityProcess.fork(path.join(dir, 'world-sim-host.js'));
  const send = (ch, ...args) => sim.postMessage({ type: 'msg', ch, args });
  const [ready] = await once(sim, 'message');
  assert.equal(ready.ch, 'sim-ready');
  const { port1, port2 } = new MessageChannelMain();
  wc.postMessage('w-sim-port', null, [port2]);
  sim.postMessage({ type: 'view-port', id: 1 }, [port1]);
  sim.on('message', m => { if (m.ch === 'err') errors.push(m.args[0]); });
  send('init', { screens: [{id:1,b:{x:0,y:0,width:1024,height:768},
    x0:0,y0:0,x1:1024,y1:768,top:0,fl:768,cm:40,primary:true}],
    rule:{},odds:{},rm:{},pace:3,lively:1.8,season:true,snow:'thick',w3:{snow:[0,1]} });
  send('cmd','season','winter');
  const tick = async () => {
    await new Promise(r => setTimeout(r, 42));
    send('tick',400,360);
  };
  for (let i=0;i<5;i++) await tick();
  send('cmd','do','w_deep');
  send('cmd','do','w_snow');
  for (let i=0;i<200;i++) {
    await tick();
    if (i%10===9 && await wc.executeJavaScript('WV.w?.Snow.flakes.length > 0')) break;
  }
  const result = await wc.executeJavaScript(`(() => {
    const v=window.__v(), snow=WV.w?.Snow;
    return { heights: v.w1?.constructor.name, flakes: v.w2?.constructor.name,
      count: snow?.flakes.length, finite: snow?.flakes.every(p=>Number.isFinite(p.x+p.y+p.r)),
      slope: Math.max(...(snow?.f.depth||[])), width: document.getElementById('wa').width }
  })()`);
  console.log(JSON.stringify({ result, errors }));
  assert.deepEqual(errors, []);
  assert.equal(result.heights,'Int32Array');
  assert.equal(result.flakes,'Int16Array');
  assert.ok(result.count > 0 && result.finite && result.slope > 1 && result.width === 1024);
}).then(() => finish(), finish);
