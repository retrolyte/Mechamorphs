// Opens the game in its own window. Every file comes from this folder and nothing is loaded from the internet
const { app, BrowserWindow, protocol, net, ipcMain, Menu, powerSaveBlocker, session } = require('electron'), path = require('path'), { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, 'game');
protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.setName('Mechamorphs'); app.setPath('userData', path.join(app.getPath('appData'), 'Foldframe'));
for (const [k, v] of [['force_high_performance_gpu'], ['disable-component-update'], ['disable-background-networking'], ['ignore-gpu-blocklist'], ['autoplay-policy', 'no-user-gesture-required']]) v ? app.commandLine.appendSwitch(k, v) : app.commandLine.appendSwitch(k);
let win = null; if (!app.requestSingleInstanceLock()) app.quit(); else app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  protocol.handle('game', r => { const f = path.normalize(path.join(ROOT, decodeURIComponent(new URL(r.url).pathname))); return f === ROOT || f.startsWith(ROOT + path.sep) ? net.fetch(pathToFileURL(f).toString()) : new Response('', { status: 404 }); });
  session.defaultSession.setSpellCheckerEnabled(false); const ok = new Set(['pointerLock', 'fullscreen', 'keyboardLock']); session.defaultSession.setPermissionRequestHandler((_, p, done) => done(ok.has(p))); session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (r, done) => { let ok = false; try { const u = new URL(r.url); ok = /^wss?:$/.test(u.protocol) && u.pathname === '/ws' || /^https?:$/.test(u.protocol) && /^\/(health|rooms)$/.test(u.pathname) && (r.resourceType === 'xhr' || r.resourceType === 'fetch' || r.resourceType === 'other'); } catch { } done({ cancel: !ok }); }); // online play: only the game server's socket and its wake-up check
  Menu.setApplicationMenu(null); powerSaveBlocker.start('prevent-display-sleep');
  win = new BrowserWindow({ width: 1600, height: 900, minWidth: 900, minHeight: 560, fullscreen: true, show: false, backgroundColor: '#0c0f13', title: 'Mechamorphs', icon: path.join(__dirname, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, spellcheck: false } });
  const tell = () => win.webContents.send('full', win.isFullScreen()), full = v => win.setFullScreen(v);
  win.once('ready-to-show', () => win.show()); win.on('enter-full-screen', tell); win.on('leave-full-screen', tell); win.webContents.on('did-finish-load', tell); win.webContents.on('will-navigate', (e, url) => { if (!String(url || e.url).startsWith('game://foldframe/')) e.preventDefault(); }); win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11' || i.alt && i.key === 'Enter') { full(!win.isFullScreen()); e.preventDefault(); } else if (i.control && /^[wr+\-=0]$/i.test(i.key)) e.preventDefault(); });
  ipcMain.on('quit', () => app.quit()); ipcMain.on('full', (_, v) => full(!!v)); win.loadURL('game://foldframe/index.html?full');
});
app.on('window-all-closed', () => app.quit());
