// Windows only: a file of the game is held by another program, and the installer still puts the new version in. node test/busy.mjs <installed exe> <installer> <its version>
import { spawn, spawnSync, execSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [exe, setup, want] = process.argv.slice(2), dir = path.dirname(exe), wait = (s) => new Promise((r) => setTimeout(r, s * 1000)), version = () => { try { return execSync(`powershell -NoProfile -Command "(Get-Item '${exe}').VersionInfo.ProductVersion"`).toString().trim(); } catch { return ''; } };
const file = path.join(dir, 'LICENSES.chromium.html'), sign = path.join(os.tmpdir(), 'held'); fs.rmSync(sign, { force: true }); console.log('before:', version());
const p = spawn('powershell', ['-NoProfile', '-Command', `$f=[IO.File]::Open('${file}','Open','Read','Read'); Set-Content '${sign}' 1; Start-Sleep 600`], { stdio: 'inherit' }); for (let i = 0; i < 30 && !fs.existsSync(sign); i++) await wait(1); if (!fs.existsSync(sign)) throw new Error('could not hold the file');
let ok = false; try {
  // First: is this really the case that players had?
  const un = path.join(os.tmpdir(), 'old-uninstaller.exe'); fs.copyFileSync(path.join(dir, 'Uninstall Rip Room 3D.exe'), un); const r = spawnSync(un, ['/S', '/KEEP_APP_DATA', '/currentuser', '--updated', `_?=${dir}`], { windowsVerbatimArguments: true, timeout: 120000 }); console.log('the old uninstaller says', r.status); if (r.status !== 2) throw new Error('not the case that we wanted to test');
  const s = spawnSync(path.resolve(setup), ['/S'], { timeout: 240000 }); console.log('the installer says', s.status, s.error?.code || ''); ok = s.status === 0 && version().startsWith(want) && fs.existsSync(path.join(dir, 'resources', 'app.asar')); console.log('after:', version());
} finally { p.kill(); } process.exit(ok ? 0 : 1);
