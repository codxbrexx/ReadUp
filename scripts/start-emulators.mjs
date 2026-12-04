import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const firebaseBin = path.join(root, 'node_modules', '.bin', 'firebase');
const cacheDir = path.join(os.homedir(), '.cache', 'firebase', 'emulators');

function parseOnlyFlag() {
  const idx = process.argv.indexOf('--only');
  const raw = idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : 'auth,firestore';
  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s === 'auth' || s === 'firestore');
  return items.length > 0 ? Array.from(new Set(items)) : ['auth', 'firestore'];
}

function findCachedFirestoreJar() {
  if (!fs.existsSync(cacheDir)) return null;
  const jars = fs
    .readdirSync(cacheDir)
    .filter((name) => /^cloud-firestore-emulator-v.*\.jar$/.test(name))
    .sort()
    .reverse();
  return jars.length > 0 ? path.join(cacheDir, jars[0]) : null;
}

const children = [];
let stopping = false;

function shutdown(signal, exitCode) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (!child.killed && child.pid) {
      try {
        process.kill(-child.pid, signal);
      } catch {
        child.kill(signal);
      }
    }
  }
  if (typeof exitCode === 'number') {
    setTimeout(() => process.exit(exitCode), 250);
  }
}

process.on('SIGINT', () => shutdown('SIGINT', 0));
process.on('SIGTERM', () => shutdown('SIGTERM', 0));

function attachHandlers(name, child) {
  child.on('error', (err) => {
    console.error(`[emulators:${name}] failed to start:`, err.message);
    shutdown('SIGTERM', 1);
  });
  child.on('exit', (code) => {
    if (!stopping) {
      shutdown('SIGTERM', code ?? 0);
    }
  });
}

const only = parseOnlyFlag();
const wantsAuth = only.includes('auth');
const wantsFirestore = only.includes('firestore');

const expectedJar = path.join(cacheDir, 'cloud-firestore-emulator-v1.19.8.jar');
const cachedJar = findCachedFirestoreJar();
const canUseFirebaseCliForAll = !wantsFirestore || fs.existsSync(expectedJar) || !cachedJar;

if (canUseFirebaseCliForAll) {
  const emu = spawn(
    firebaseBin,
    [
      'emulators:start',
      '--project',
      'demo-readup',
      '--only',
      only.join(','),
      '--import=./.firebase-data',
      '--export-on-exit',
    ],
    { cwd: root, stdio: 'inherit', detached: true },
  );
  children.push(emu);
  attachHandlers('cli', emu);
} else {
  // Fallback when a different cached Firestore emulator JAR version is present.
  // Keep Auth import/export flags via Firebase CLI and wire explicit error cleanup for both children.
  console.log(`Using cached Firestore emulator: ${path.basename(cachedJar)}`);
  const firestore = spawn('java', ['-jar', cachedJar, '--host=127.0.0.1', '--port=8080'], {
    cwd: root,
    stdio: 'inherit',
    detached: true,
  });
  children.push(firestore);

  if (wantsAuth) {
    const auth = spawn(
      firebaseBin,
      [
        'emulators:start',
        '--project',
        'demo-readup',
        '--only',
        'auth',
        '--import=./.firebase-data',
        '--export-on-exit',
      ],
      { cwd: root, stdio: 'inherit', detached: true },
    );
    children.push(auth);
    attachHandlers('auth', auth);
  }

  attachHandlers('firestore', firestore);
}
