// The window around the game. F11 or Alt+Enter: full screen.
const { app, BrowserWindow, shell, protocol, session, ipcMain } = require('electron'), path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, 'dist');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' }, PHOTOS = ['https://tcgplayer-cdn.tcgplayer.com/*', 'https://images.scrydex.com/*', 'https://assets.tcgdex.net/*'];
app.setPath('userData', path.join(app.getPath('appData'), 'Mister Pickle Studios', 'Rip Room 3D')); app.commandLine.appendSwitch('force_high_performance_gpu');
protocol.registerSchemesAsPrivileged([{ scheme: 'riproom', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
if (!app.requestSingleInstanceLock() && !process.env.RIP_SECOND) app.quit();
else app.whenReady().then(() => {
  protocol.handle('riproom', async (r) => { const p = path.normalize(path.join(ROOT, decodeURIComponent(new URL(r.url).pathname))); if (!p.startsWith(ROOT + path.sep)) return new Response('', { status: 403 }); try { return new Response(await fs.promises.readFile(p), { headers: { 'content-type': TYPE[path.extname(p)] || 'application/octet-stream' } }); } catch { return new Response('', { status: 404 }); } });
  const s = session.defaultSession; s.setPermissionRequestHandler((w, k, ok) => ok(['pointerLock', 'fullscreen', 'clipboard-sanitized-write'].includes(k)));
  // Photos on their way to a 3D pack have to be readable for the game, and stay in the cache
  s.webRequest.onHeadersReceived({ urls: PHOTOS }, (d, ok) => { const h = d.responseHeaders; for (const k of Object.keys(h)) if (/^(access-control-allow-origin|cache-control)$/i.test(k)) delete h[k]; h['access-control-allow-origin'] = ['*']; if (d.statusCode === 200) h['cache-control'] = ['public, max-age=2592000']; ok({ responseHeaders: h }); });
  const w = new BrowserWindow({ width: 1440, height: 860, minWidth: 1000, minHeight: 640, backgroundColor: '#0d1a12', autoHideMenuBar: true, show: false, icon: path.join(ROOT, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false } });
  w.removeMenu(); w.once('ready-to-show', () => { w.maximize(); w.show(); }); w.loadURL('riproom://game/index.html');
  const full = () => w.setFullScreen(!w.isFullScreen()), mine = (e) => e.senderFrame?.url.startsWith('riproom://game/'); ipcMain.on('full', (e) => mine(e) && full()); ipcMain.on('quit', (e) => mine(e) && app.quit()); ipcMain.on('lock', (e) => mine(e) && w.webContents.executeJavaScript("document.getElementById('gl').requestPointerLock()?.catch?.(()=>APP.ask())", true).catch(() => 0));
  w.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { full(); e.preventDefault(); } });
  w.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; }); w.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('riproom://game/')) e.preventDefault(); });
  app.on('second-instance', () => { if (w.isMinimized()) w.restore(); w.focus(); });
});
app.on('window-all-closed', () => app.quit());
