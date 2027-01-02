// The window around the game. F11 or Alt+Enter: full screen.
const { app, BrowserWindow, shell, protocol, session, ipcMain, crashReporter, powerMonitor, autoUpdater } = require('electron'), path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, 'dist');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' }, PHOTOS = ['https://tcgplayer-cdn.tcgplayer.com/*', 'https://images.scrydex.com/*', 'https://assets.tcgdex.net/*'];
app.setPath('userData', path.join(app.getPath('appData'), 'Mister Pickle Studios', 'Rip Room 3D')); app.commandLine.appendSwitch('force_high_performance_gpu');
// When the graphics card gives up, the game may draw again as soon as the card is back, also the second time. What went wrong is written down on this computer only: trouble.txt and the folder Crashpad, next to the save
app.disableDomainBlockingFor3DAPIs(); app.commandLine.appendSwitch('disable-gpu-process-crash-limit'); crashReporter.start({ uploadToServer: false });
const LOG = path.join(app.getPath('userData'), 'trouble.txt'), note = (x) => { try { if (fs.existsSync(LOG) && fs.statSync(LOG).size > 2e5) fs.renameSync(LOG, LOG + '.old'); fs.mkdirSync(path.dirname(LOG), { recursive: true }); fs.appendFileSync(LOG, `${new Date().toISOString()} ${app.getVersion()} ${x}\n`); } catch { /* the game goes on without */ } };
protocol.registerSchemesAsPrivileged([{ scheme: 'riproom', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
if (!app.requestSingleInstanceLock() && !process.env.RIP_SECOND) app.quit();
else app.whenReady().then(() => {
  protocol.handle('riproom', async (r) => { const p = path.normalize(path.join(ROOT, decodeURIComponent(new URL(r.url).pathname))); if (!p.startsWith(ROOT + path.sep)) return new Response('', { status: 403 }); try { return new Response(await fs.promises.readFile(p), { headers: { 'content-type': TYPE[path.extname(p)] || 'application/octet-stream' } }); } catch { return new Response('', { status: 404 }); } });
  const s = session.defaultSession; s.setPermissionRequestHandler((w, k, ok) => ok(['pointerLock', 'fullscreen', 'clipboard-sanitized-write'].includes(k)));
  // Photos on their way to a 3D pack have to be readable for the game, and stay in the cache
  s.webRequest.onHeadersReceived({ urls: PHOTOS }, (d, ok) => { const h = d.responseHeaders; for (const k of Object.keys(h)) if (/^(access-control-allow-origin|cache-control)$/i.test(k)) delete h[k]; h['access-control-allow-origin'] = ['*']; if (d.statusCode === 200) h['cache-control'] = ['public, max-age=2592000']; ok({ responseHeaders: h }); });
  const w = new BrowserWindow({ width: 1440, height: 860, minWidth: 1000, minHeight: 640, backgroundColor: '#0d1a12', autoHideMenuBar: true, show: false, icon: path.join(ROOT, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false } });
  // The save. What the page writes goes to this program first, and Chromium puts it on the disk when it likes: a minute later or more, and what is written while the window closes it forgets altogether.
  // So before closing, the page saves, and everything goes to the disk; and also every minute, and when the computer goes to sleep or shuts down
  const wait = (ms) => new Promise((r) => { setTimeout(r, ms); }); let hung = false; w.on('unresponsive', () => { hung = true; }); w.on('responsive', () => { hung = false; });
  // A page that has crashed is not asked, and one that hangs gets a second. A slow computer once needed more than six
  const keep = async () => { let heard = 0; if (!w.webContents.isCrashed()) heard = await Promise.race([w.webContents.executeJavaScript('void globalThis.APP?.save()').then(() => 1, () => 1), new Promise((r) => { w.webContents.once('render-process-gone', r); }), wait(hung ? 1000 : 8000)]); await wait(200); s.flushStorageData(); await wait(400); return heard; };
  // A page that gives no answer is stopped first: with a busy computer the whole program stood still for up to ten seconds while it threw such a page away
  const stop = async () => { if (w.isDestroyed() || w.webContents.isCrashed()) return; await Promise.race([new Promise((r) => { w.webContents.once('render-process-gone', r); w.webContents.forcefullyCrashRenderer(); }), wait(1000)]); };
  // You see the window go at once. Starting the game again while it still saves brings the same window back, and a moment later it starts anew: by itself, or through the installer when a new version is ready
  let closing = null, kept = false, renew = () => false; const shut = async () => { const me = closing = {}; w.hide(); const heard = await keep().catch(() => 1); if (closing !== me) return; kept = true; if (!heard) await stop().catch(() => 0); if (!w.isDestroyed()) w.destroy(); app.quit(); };
  w.on('close', (e) => { if (kept) return; e.preventDefault(); if (!closing) shut(); });
  app.on('second-instance', () => { if (kept || w.isDestroyed()) return void (renew() || app.relaunch()); closing = null; if (w.webContents.isCrashed()) w.webContents.reload(); if (!w.isVisible()) w.show(); if (w.isMinimized()) w.restore(); w.focus(); });
  setInterval(() => s.flushStorageData(), 6e4); powerMonitor.on('suspend', () => void keep()); for (const e of ['query-session-end', 'session-end']) w.on(e, () => void keep());
  w.removeMenu(); w.once('ready-to-show', () => { w.maximize(); w.show(); }); w.loadURL('riproom://game/index.html');
  const full = () => w.setFullScreen(!w.isFullScreen()), mine = (e) => e.senderFrame?.url.startsWith('riproom://game/'); ipcMain.on('full', (e) => mine(e) && full()); ipcMain.on('quit', (e) => mine(e) && app.quit()); ipcMain.on('lock', (e) => mine(e) && w.webContents.executeJavaScript("document.getElementById('gl').requestPointerLock()?.catch?.(()=>APP.ask())", true).catch(() => 0));
  // The page itself stopped: open it again, with the save of at most ten seconds ago. Three times in five minutes, then it stays closed
  const died = []; w.webContents.on('render-process-gone', (e, d) => { note(`page ${d.reason} ${d.exitCode}`); if (d.reason === 'clean-exit' || w.isDestroyed() || closing) return; const now = Date.now(); while (died.length && now - died[0] > 3e5) died.shift(); if (died.push(now) <= 3) setTimeout(() => !w.isDestroyed() && w.webContents.reload(), 500); else app.quit(); });
  app.on('child-process-gone', (e, d) => { if (d.reason !== 'clean-exit') note(`${d.type} ${d.reason} ${d.exitCode}`); }); w.on('unresponsive', () => note('no answer')); ipcMain.on('trouble', (e, x) => mine(e) && note(String(x).slice(0, 300)));
  // Is there anything to see of the window? Asked again at everything that may change it. A window behind another one still counts as seen
  let seen = true; for (const e of ['minimize', 'hide', 'restore', 'show', 'maximize', 'unmaximize', 'focus', 'resize']) w.on(e, () => { const x = w.isVisible() && !w.isMinimized(); if (x !== seen) w.webContents.send('seen', seen = x); });
  w.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { full(); e.preventDefault(); } });
  w.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; }); w.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('riproom://game/')) e.preventDefault(); });
  // New versions: looks when the game starts and every half hour, downloads in the background, and installs when you say so or when you quit
  const up = { state: '', version: '', pct: 0, now: app.getVersion() }, tell = (x) => { Object.assign(up, x); if (!w.isDestroyed()) w.webContents.send('update', up); }; ipcMain.on('updates', (e) => mine(e) && tell({}));
  if (app.isPackaged && process.platform === 'win32') {
    const { autoUpdater: U } = require('electron-updater'), look = () => { if (up.state !== 'load' && up.state !== 'ready') U.checkForUpdates().catch(() => 0); }; U.autoDownload = true; U.autoInstallOnAppQuit = true; U.disableDifferentialDownload = true;
    U.on('update-available', (i) => tell({ state: 'load', version: i.version, pct: 0 })); U.on('download-progress', (p) => { const n = Math.round(p.percent); if (n !== up.pct) tell({ pct: n }); }); U.on('update-downloaded', (i) => tell({ state: 'ready', version: i.version }));
    // Not found or no internet: silent. Found but not in: then the player gets a button to the page
    U.on('error', (e) => { console.warn(String(e)); if (up.version) tell({ state: 'fail' }); }); // The installer starts before the game closes, and does not wait long for it: so save first, and then close without waiting
    let going = false; renew = () => { if (up.state !== 'ready') return false; if (!going) { going = true; U.quitAndInstall(true, true); } return true; }; autoUpdater.on('before-quit-for-update', () => { kept = true; if (!w.isDestroyed()) w.destroy(); }); ipcMain.on('update', async (e) => { if (!mine(e) || up.state !== 'ready' || going) return; going = true; await keep().catch(() => 0); U.quitAndInstall(true, true); setTimeout(() => { going = false; }, 5000); }); setTimeout(look, 3000); setInterval(look, 18e5);
  }
});
app.on('window-all-closed', () => app.quit());
