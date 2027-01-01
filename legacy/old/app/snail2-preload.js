const { contextBridge, ipcRenderer } = require('electron');
const on = ch => f => ipcRenderer.on(ch, (_e, a) => f(a));
contextBridge.exposeInMainWorld('pet2', {
  onOrigin: on('origin'), onPose: on('pose'), ready: () => ipcRenderer.send('crow-ready'),
  btn: (v, b) => ipcRenderer.send('crow-btn', v, b), menu: () => ipcRenderer.send('crow-menu'),
});
