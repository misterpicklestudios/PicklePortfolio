const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', { lock: () => ipcRenderer.send('lock'), full: () => ipcRenderer.send('full'), quit: () => ipcRenderer.send('quit') });
