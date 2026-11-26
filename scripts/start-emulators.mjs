import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const firebaseBin = path.join(root, 'node_modules', '.bin', 'firebase');
const cacheDir = path.join(os.homedir(), '.cache', 'firebase', 'emulators');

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
function shutdown(signal) {
  for (const child of children) {
    if (!child.killed && child.pid) {
      try {
        process.kill(-child.pid, signal);
      } catch {
        child.kill(signal);
      }
    }
  }
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

const expectedJar = path.join(cacheDir, 'cloud-firestore-emulator-v1.19.8.jar');
const cachedJar = findCachedFirestoreJar();

if (fs.existsSync(expectedJar) || !cachedJar) {
  const emu = spawn(
    firebaseBin,
    [
      'emulators:start',
      '--project',
      'demo-readup',
      '--only',
      'auth,firestore',
      '--import=./.firebase-data',
      '--export-on-exit',
    ],
    { cwd: root, stdio: 'inherit', detached: true },
  );
  children.push(emu);
  emu.on('exit', (code) => process.exit(code ?? 0));
} else {
  console.log(`Using cached Firestore emulator: ${path.basename(cachedJar)}`);
  const firestore = spawn('java', ['-jar', cachedJar, '--host=127.0.0.1', '--port=8080'], {
    cwd: root,
    stdio: 'inherit',
    detached: true,
  });
  const auth = spawn(
    firebaseBin,
    ['emulators:start', '--project', 'demo-readup', '--only', 'auth'],
    { cwd: root, stdio: 'inherit', detached: true },
  );
  children.push(firestore, auth);

  const onExit = (code) => {
    shutdown('SIGTERM');
    process.exit(code ?? 0);
  };
  firestore.on('exit', onExit);
  auth.on('exit', onExit);
}

