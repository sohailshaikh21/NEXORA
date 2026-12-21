const http = require('http');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const BACKEND_PORT = 8765;
const BACKEND_URL = `http://127.0.0.1:${BACKEND_PORT}`;
const HEALTH_URL = `${BACKEND_URL}/api/health`;

const PROJECT_ROOT = path.join(__dirname, '..');
const DEV_BACKEND_DIR = path.join(PROJECT_ROOT, 'backend');

// Official python.org installs are code-signed and allowed by
// Windows Smart App Control. PyInstaller builds and venv launchers
// are not, so we always prefer a signed base interpreter.
const MACHINE_PYTHON = [
  'C:\\Python314\\python.exe',
  'C:\\Python313\\python.exe',
  'C:\\Python312\\python.exe',
  'C:\\Python311\\python.exe',
  'C:\\Python310\\python.exe',
];

let backendProc = null;
let backendStartedByUs = false;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function healthCheck(timeout = 800) {
  return new Promise((resolve) => {
    const req = http.get(HEALTH_URL, { timeout }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode === 200));
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForBackend(maxMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    if (await healthCheck()) return true;
    await delay(350);
  }
  return false;
}

function userPythonCandidates() {
  const base = path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Python');
  const found = [];
  try {
    for (const entry of fs.readdirSync(base)) {
      if (/^Python\d+$/i.test(entry)) {
        found.push(path.join(base, entry, 'python.exe'));
      }
    }
  } catch {
    /* base dir missing */
  }
  return found.sort().reverse();
}

function firstExisting(paths) {
  for (const p of paths) {
    if (!p) continue;
    try {
      if (fs.existsSync(p)) return p;
    } catch {
      /* ignore */
    }
  }
  return null;
}

function resolveBasePython() {
  if (process.env.NEXORA_PYTHON && fs.existsSync(process.env.NEXORA_PYTHON)) {
    return process.env.NEXORA_PYTHON;
  }
  return firstExisting([...userPythonCandidates(), ...MACHINE_PYTHON]);
}

function buildPythonPath(dirs) {
  const parts = dirs.filter(Boolean);
  if (process.env.PYTHONPATH) parts.push(process.env.PYTHONPATH);
  return parts.join(path.delimiter);
}

function resolveDevLaunch() {
  const runPy = path.join(DEV_BACKEND_DIR, 'run.py');
  if (!fs.existsSync(runPy)) {
    throw new Error(`Backend entry not found: ${runPy}`);
  }

  const venvPython = path.join(DEV_BACKEND_DIR, '.venv', 'Scripts', 'python.exe');
  const sitePackages = path.join(DEV_BACKEND_DIR, '.venv', 'Lib', 'site-packages');

  const base = resolveBasePython();
  let cmd = base;
  let source = 'signed base python';
  if (!cmd && fs.existsSync(venvPython)) {
    cmd = venvPython;
    source = 'venv python (base python not found)';
  }
  if (!cmd) {
    cmd = 'python';
    source = 'PATH python';
  }

  return {
    cmd,
    args: [runPy],
    cwd: DEV_BACKEND_DIR,
    source,
    env: {
      ...process.env,
      PYTHONUNBUFFERED: '1',
      NEXORA_RELOAD: '1',
      PYTHONPATH: buildPythonPath([
        fs.existsSync(sitePackages) ? sitePackages : null,
        DEV_BACKEND_DIR,
      ]),
    },
  };
}

function resolvePackagedLaunch(app) {
  const backendDir = path.join(process.resourcesPath, 'backend');
  const runPy = path.join(backendDir, 'run.py');
  const bundledPython = path.join(backendDir, 'python', 'python.exe');
  const bundledSite = path.join(backendDir, 'python', 'Lib', 'site-packages');

  if (!fs.existsSync(runPy)) {
    throw new Error(`Bundled backend entry not found: ${runPy}`);
  }

  let cmd = null;
  let source = '';
  if (fs.existsSync(bundledPython)) {
    cmd = bundledPython;
    source = 'bundled embeddable python';
  } else {
    const system = resolveBasePython();
    if (system) {
      cmd = system;
      source = 'system python (bundled runtime missing)';
      console.warn(
        `[NEXORA] Bundled Python not found at ${bundledPython}; falling back to ${system}`,
      );
    }
  }

  if (!cmd) {
    throw new Error(
      `No usable Python interpreter. Expected a bundled runtime at ${bundledPython} ` +
        'or a signed system python.exe.',
    );
  }

  return {
    cmd,
    args: [runPy],
    cwd: backendDir,
    source,
    env: {
      ...process.env,
      PYTHONUNBUFFERED: '1',
      NEXORA_RELOAD: '0',
      NEXORA_DATA_DIR: app.getPath('userData'),
      PYTHONPATH: buildPythonPath([
        fs.existsSync(bundledSite) ? bundledSite : null,
        backendDir,
      ]),
    },
  };
}

function openBackendLog(logPath) {
  try {
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    return fs.createWriteStream(logPath, { flags: 'a' });
  } catch (err) {
    console.error('[NEXORA] Could not open backend log:', err.message);
    return null;
  }
}

async function startBackend({ isDev, app }) {
  if (await healthCheck()) {
    console.log('[NEXORA] Backend already running — reusing existing instance');
    return { reused: true, ready: true };
  }

  const plan = isDev ? resolveDevLaunch() : resolvePackagedLaunch(app);
  const logPath = path.join(app.getPath('userData'), 'backend.log');
  const logStream = openBackendLog(logPath);
  console.log(`[NEXORA] Starting backend via ${plan.source}: ${plan.cmd}`);
  if (logStream) {
    logStream.write(
      `\n[${new Date().toISOString()}] starting via ${plan.source}\n${plan.cmd} ${plan.args.join(' ')}\n`,
    );
  }

  backendProc = spawn(plan.cmd, plan.args, {
    cwd: plan.cwd,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: plan.env,
    detached: process.platform !== 'win32',
  });
  backendStartedByUs = true;

  const writeLog = (chunk) => {
    if (logStream) logStream.write(chunk);
  };
  backendProc.stdout.on('data', writeLog);
  backendProc.stderr.on('data', writeLog);

  backendProc.on('error', (err) => {
    console.error('[NEXORA] Backend spawn failed:', err.message);
    if (logStream) logStream.write(`spawn error: ${err.message}\n`);
    backendProc = null;
    backendStartedByUs = false;
  });

  backendProc.on('exit', (code) => {
    console.log('[NEXORA] Backend exited with code', code);
    if (logStream) {
      logStream.write(`\n[${new Date().toISOString()}] exited ${code}\n`);
      logStream.end();
    }
    backendProc = null;
    backendStartedByUs = false;
  });

  const ready = await waitForBackend(isDev ? 20000 : 45000);
  console.log('[NEXORA] Backend ready:', ready, 'log:', logPath);
  if (!ready) stopBackend();
  return { reused: false, ready, logPath };
}

function killProcessTree(pid) {
  if (!pid) return;
  if (process.platform === 'win32') {
    try {
      spawn('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true });
    } catch {
      /* ignore */
    }
  } else {
    try {
      process.kill(-pid, 'SIGTERM');
    } catch {
      try {
        process.kill(pid, 'SIGTERM');
      } catch {
        /* ignore */
      }
    }
  }
}

function stopBackend() {
  if (!backendProc || !backendStartedByUs) return;
  killProcessTree(backendProc.pid);
  console.log('[NEXORA] Backend stopped');
  backendProc = null;
  backendStartedByUs = false;
}

module.exports = {
  BACKEND_URL,
  BACKEND_PORT,
  startBackend,
  stopBackend,
  waitForBackend,
  isBackendUp: healthCheck,
};
