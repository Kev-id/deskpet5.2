const { contextBridge, ipcRenderer } = require('electron');
const on = ch => f => ipcRenderer.on(ch, (_e, ...a) => f(...a));
contextBridge.exposeInMainWorld('pet', {
  onCursor: on('cursor'), onState: on('state'), onPlace: on('place'), onGoto: on('goto'),
  hover: v => ipcRenderer.send('hover', v),
  menu: () => ipcRenderer.send('menu'),
  cross: m => ipcRenderer.send('cross', m),
});
