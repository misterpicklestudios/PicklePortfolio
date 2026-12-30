const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', { lock: () => ipcRenderer.send('lock'), full: () => ipcRenderer.send('full'), quit: () => ipcRenderer.send('quit'), update: () => ipcRenderer.send('update'), updates: (f) => { ipcRenderer.on('update', (e, u) => f(u)); ipcRenderer.send('updates'); } });
