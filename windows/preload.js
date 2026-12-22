const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('FFApp', { quit: () => ipcRenderer.send('quit'), full: v => ipcRenderer.send('full', v), onFull: f => ipcRenderer.on('full', (_, v) => f(v)) });
