const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, screen } = require('electron');
const path = require('path');
const zlib = require('zlib');
const fs = require('fs');
const http = require('http');
const { spawn } = require('child_process');

const isDev = process.env.NODE_ENV === 'development';

let mainWindow = null;
let nudgeWindow = null;
let tray = null;
let isQuitting = false;

/* ---------- Backend process management ---------- */
let backendProc = null;
let backendStartedByUs = false;
const BACKEND_URL = 'http://127.0.0.1:8765';

function httpGetJson(url, timeout = 1500) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { timeout }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch { resolve(null); }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
  });
}

function isBackendUp(timeout = 800) {
  return new Promise((resolve) => {
    const req = http.get(`${BACKEND_URL}/api/health`, { timeout }, (res) => {
      res.on('data', () => {});
      res.on('end', () => resolve(res.statusCode === 200));
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
}

function waitForBackend(maxMs = 10000) {
  return new Promise((resolve) => {
    const start = Date.now();
    const tick = async () => {
      if (await isBackendUp()) return resolve(true);
      if (Date.now() - start > maxMs) return resolve(false);
      setTimeout(tick, 350);
    };
    tick();
  });
}

function resolveBackendCmd() {
  const backendDir = path.join(__dirname, '..', 'backend');
  const venvPy = path.join(backendDir, '.venv', 'Scripts', 'python.exe');
  const runPy = path.join(backendDir, 'run.py');
  if (fs.existsSync(venvPy) && fs.existsSync(runPy)) {
    return { cmd: venvPy, args: ['run.py'], cwd: backendDir };
  }
  const prodExe = path.join(process.resourcesPath || '', 'backend', 'nexora-backend.exe');
  if (fs.existsSync(prodExe)) {
    return { cmd: prodExe, args: [], cwd: path.dirname(prodExe) };
  }
  return { cmd: 'python', args: ['run.py'], cwd: backendDir };
}

async function startBackend() {
  if (await isBackendUp()) {
    console.log('[NEXORA] Backend already running — reusing existing instance');
    return;
  }
  const { cmd, args, cwd } = resolveBackendCmd();
  console.log('[NEXORA] Starting backend:', cmd);
  try {
    backendProc = spawn(cmd, args, {
      cwd,
      windowsHide: true,
      detached: process.platform !== 'win32',
      stdio: 'ignore',
      env: { ...process.env, PYTHONUNBUFFERED: '1', NEXORA_RELOAD: isDev ? '1' : '0' },
    });
    backendStartedByUs = true;
    backendProc.on('exit', (code) => {
      console.log('[NEXORA] Backend exited:', code);
      backendProc = null;
      backendStartedByUs = false;
    });
  } catch (err) {
    console.error('[NEXORA] Backend spawn failed:', err);
  }
  const ok = await waitForBackend(12000);
  console.log('[NEXORA] Backend ready:', ok);
}

function killProcessTree(pid) {
  if (!pid) return;
  if (process.platform === 'win32') {
    try { spawn('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true }); } catch (e) {}
  } else {
    try { process.kill(-pid, 'SIGTERM'); } catch { try { process.kill(pid, 'SIGTERM'); } catch {} }
  }
}

function stopBackend() {
  if (!backendProc || !backendStartedByUs) return;
  killProcessTree(backendProc.pid);
  console.log('[NEXORA] Backend stopped');
  backendProc = null;
  backendStartedByUs = false;
}

/* ---------- Icon (generated PNG) ---------- */
function crc32(buf) {
  let c;
  const table = crc32.table || (crc32.table = (() => {
    const t = [];
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })());
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}
function makePng(size) {
  const cx = size / 2, cy = size / 2, r = size * 0.46;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  let p = 0;
  for (let y = 0; y < size; y++) {
    raw[p++] = 0;
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      let R = 0, G = 0, B = 0, A = 0;
      if (dist <= r) {
        const t = (x + y) / (size * 2);
        R = Math.round(154 + (84 - 154) * t);
        G = Math.round(91 + (35 - 91) * t);
        B = Math.round(255 + (212 - 255) * t);
        const ex = dx / (size * 0.10), ey = dy / (size * 0.22);
        if (ex * ex + ey * ey < 1) { R = 248; G = 240; B = 255; }
        A = Math.round(255 * Math.min(1, (r - dist) * 2));
      }
      raw[p++] = R; raw[p++] = G; raw[p++] = B; raw[p++] = A;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const idat = zlib.deflateSync(raw);
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}
function getIcon(size) { return nativeImage.createFromBuffer(makePng(size)); }

/* ---------- Main window ---------- */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1672,
    height: 941,
    minWidth: 1280,
    minHeight: 720,
    frame: false,
    backgroundColor: '#cfc3f7',
    show: false,
    icon: getIcon(256),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());

  mainWindow.on('close', (e) => {
    if (!isQuitting) { e.preventDefault(); mainWindow.hide(); }
  });
  mainWindow.on('closed', () => { mainWindow = null; });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

function showMainWindow() {
  if (!mainWindow) { createWindow(); return; }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

/* ---------- Nudge popup ---------- */
function showNudgeWindow(fresh = true) {
  if (nudgeWindow && !nudgeWindow.isDestroyed()) {
    if (fresh) nudgeWindow.webContents.reload();
    nudgeWindow.show();
    nudgeWindow.focus();
    return;
  }

  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const w = 480, h = 360;

  nudgeWindow = new BrowserWindow({
    width: w,
    height: h,
    x: width - w - 24,
    y: height - h - 24,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    backgroundColor: '#cfc3f7',
    show: false,
    icon: getIcon(128),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  nudgeWindow.setAlwaysOnTop(true, 'floating');
  nudgeWindow.once('ready-to-show', () => nudgeWindow.showInactive());
  nudgeWindow.on('closed', () => { nudgeWindow = null; });

  if (isDev) {
    nudgeWindow.loadURL('http://localhost:5173/?preview=nudge');
  } else {
    nudgeWindow.loadFile(path.join(__dirname, '../dist/index.html'), {
      query: { preview: 'nudge' },
    });
  }
}

/* ---------- Auto nudge polling ---------- */
let nudgePollTimer = null;
let lastAutoShownKey = '';

function startNudgePolling() {
  if (nudgePollTimer) clearInterval(nudgePollTimer);
  nudgePollTimer = setInterval(async () => {
    try {
      const res = await httpGetJson(`${BACKEND_URL}/api/nudges/next`);
      const n = res?.nudge;
      if (!n || !n.due_now) return;
      const key = `${n.id}:${n.next_due}`;
      if (key === lastAutoShownKey) return;
      lastAutoShownKey = key;
      console.log('[NEXORA] Auto-showing due nudge:', n.label || n.id);
      showNudgeWindow(true);
    } catch {}
  }, 15000);
}

function stopNudgePolling() {
  if (nudgePollTimer) clearInterval(nudgePollTimer);
  nudgePollTimer = null;
}

/* ---------- Tray ---------- */
function createTray() {
  try {
    tray = new Tray(getIcon(32));
    tray.setToolTip('NEXORA — Breathe · Focus · Thrive');
    const menu = Menu.buildFromTemplate([
      { label: 'Open NEXORA', click: () => showMainWindow() },
      { label: 'Show test nudge', click: () => showNudgeWindow(true) },
      { type: 'separator' },
      { label: 'Quit NEXORA', click: () => { isQuitting = true; app.quit(); } },
    ]);
    tray.setContextMenu(menu);
    tray.on('click', () => showMainWindow());
    tray.on('double-click', () => showMainWindow());
    console.log('[NEXORA] Tray created');
  } catch (err) {
    console.error('[NEXORA] Tray failed:', err);
    setTimeout(() => showNudgeWindow(true), 1500);
  }
}

/* ---------- IPC ---------- */
ipcMain.on('window:minimize', (e) => BrowserWindow.fromWebContents(e.sender)?.minimize());
ipcMain.on('window:maximize', (e) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (!w) return;
  w.isMaximized() ? w.unmaximize() : w.maximize();
});
ipcMain.on('window:close', (e) => BrowserWindow.fromWebContents(e.sender)?.close());
ipcMain.on('nudge:show', () => showNudgeWindow(true));

/* ---------- Lifecycle ---------- */
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  console.log('[NEXORA] Another instance is already running — exiting this one.');
  app.quit();
} else {
  app.on('second-instance', () => showMainWindow());

  app.whenReady().then(async () => {
    app.setAppUserModelId('com.nexora.app');
    await startBackend();
    createWindow();
    createTray();
    startNudgePolling();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
      else showMainWindow();
    });
  });

  app.on('before-quit', () => {
    isQuitting = true;
    stopNudgePolling();
    stopBackend();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}