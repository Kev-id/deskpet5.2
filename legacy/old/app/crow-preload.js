const { contextBridge, ipcRenderer } = require('electron');
const on = ch => f => ipcRenderer.on(ch, (_e, a) => f(a));
contextBridge.exposeInMainWorld('crow', {
  onOrigin: on('origin'), onPose: on('pose'), ready: () => ipcRenderer.send('crow-ready'),
  btn: v => ipcRenderer.send('crow-btn', v), menu: () => ipcRenderer.send('crow-menu'),
});
