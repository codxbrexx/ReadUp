import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const children = [];
let shuttingDown = false;

function tryConnect(port, host) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function isPortOpen(port) {
  return (await tryConnect(port, '127.0.0.1')) || (await tryConnect(port, '::1'));
}

async function waitForPort(port, label, timeoutMs = 45_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isPortOpen(port)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for ${label} on port ${port}`);
}

function runSyncLike(cmd, args, cwd, envOverrides = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd, stdio: 'inherit', env: { ...process.env, ...envOverrides } });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(' ')} exited with code ${code}`));
    });
    child.on('error', reject);
  });
}

function spawnManaged(name, cmd, args, cwd) {
  const child = spawn(cmd, args, { cwd, stdio: 'inherit', detached: true });
  children.push(child);
  child.on('exit', (code) => {
    if (!shuttingDown && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
      shutdown(code ?? 1);
    }
  });
  return child;
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed && child.pid) {
      try {
        process.kill(-child.pid, 'SIGTERM');
      } catch {
        child.kill('SIGTERM');
      }
    }
  }
  setTimeout(() => process.exit(exitCode), 400);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

async function main() {
  const tscBin = path.join(root, 'node_modules', '.bin', 'tsc');

  console.log('[dev] Building shared workspace packages...');
  await runSyncLike(tscBin, ['-p', 'tsconfig.build.json'], path.join(root, 'packages', 'reading-engine'));
  await runSyncLike(tscBin, ['-p', 'tsconfig.json'], path.join(root, 'packages', 'types'));

  const authUp = await isPortOpen(9099);
  const firestoreUp = await isPortOpen(8080);
  const missingEmulators = [
    ...(!authUp ? ['auth'] : []),
    ...(!firestoreUp ? ['firestore'] : []),
  ];
  if (missingEmulators.length > 0) {
    console.log(`[dev] Starting Firebase emulator(s): ${missingEmulators.join(', ')}...`);
    spawnManaged(
      'emulators',
      'node',
      [path.join(root, 'scripts', 'start-emulators.mjs'), '--only', missingEmulators.join(',')],
      root,
    );
    if (!firestoreUp) await waitForPort(8080, 'Firestore emulator');
    if (!authUp) await waitForPort(9099, 'Firebase Auth emulator');
  } else {
    console.log('[dev] Firebase emulators already running.');
  }

  console.log('[dev] Seeding local Firestore database...');
  await runSyncLike(
    path.join(root, 'apps', 'api', 'node_modules', '.bin', 'ts-node'),
    ['--transpile-only', 'src/seed/seed.ts'],
    path.join(root, 'apps', 'api'),
    {
      FIRESTORE_EMULATOR_HOST: process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080',
      FIREBASE_AUTH_EMULATOR_HOST: process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099',
    },
  );

  const apiUp = await isPortOpen(3001);
  const webUp = await isPortOpen(3000);

  if (apiUp) {
    console.log('[dev] API is already running on http://localhost:3001/api (reusing).');
  } else {
    console.log('[dev] Starting API on http://localhost:3001/api...');
    spawnManaged(
      'api',
      path.join(root, 'apps', 'api', 'node_modules', '.bin', 'nest'),
      ['start', '--watch'],
      path.join(root, 'apps', 'api'),
    );
  }

  if (webUp) {
    console.log('[dev] Web is already running on http://localhost:3000 (reusing).');
  } else {
    console.log('[dev] Starting Web on http://localhost:3000...');
    spawnManaged(
      'web',
      path.join(root, 'apps', 'web', 'node_modules', '.bin', 'next'),
      ['dev', '--port', '3000'],
      path.join(root, 'apps', 'web'),
    );
  }

  if (children.length === 0) {
    console.log('[dev] All services are already running.');
  }
}

main().catch((err) => {
  console.error('[dev] Startup failed:', err instanceof Error ? err.message : err);
  shutdown(1);
});

