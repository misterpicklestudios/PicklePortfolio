// The window around the game. F11 or Alt+Enter: full screen.
const { app, BrowserWindow, shell } = require('electron'), path = require('path');
app.setPath('userData', path.join(app.getPath('appData'), 'Mister Pickle Studios', 'Earth Is Hungry'));
if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  const w = new BrowserWindow({ width: 1280, height: 760, minWidth: 960, minHeight: 600, backgroundColor: '#0a1720', autoHideMenuBar: true, icon: path.join(__dirname, 'game/img/icon.png'), webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false } });
  w.removeMenu(); w.loadFile(path.join(__dirname, 'game/play/index.html'));
  w.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); } });
  w.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; }); w.webContents.on('will-navigate', (e) => e.preventDefault());
  app.on('second-instance', () => { if (w.isMinimized()) w.restore(); w.focus(); });
});
app.on('window-all-closed', () => app.quit());
