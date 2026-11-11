import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FUNCTIONS_DIR = join(ROOT_DIR, 'functions');

function assertBuilt(relativePath) {
  const fullPath = join(ROOT_DIR, relativePath);
  if (!existsSync(fullPath)) {
    throw new Error(
      `Missing built artifact "${relativePath}". Run the monorepo API build first.`,
    );
  }
}

function resetDir(dirPath) {
  rmSync(dirPath, { recursive: true, force: true });
  mkdirSync(dirPath, { recursive: true });
}

function copyFilteredDir(srcDir, destDir) {
  cpSync(srcDir, destDir, {
    recursive: true,
    filter: (source) => !source.endsWith('.map') && !source.endsWith('.tsbuildinfo'),
  });
}

function writeVendorPackage(packageDir, vendorName) {
  const sourcePkgPath = join(ROOT_DIR, packageDir, 'package.json');
  const sourcePkg = JSON.parse(readFileSync(sourcePkgPath, 'utf8'));
  const vendorDir = join(FUNCTIONS_DIR, 'vendor', vendorName);

  resetDir(vendorDir);
  copyFilteredDir(join(ROOT_DIR, packageDir, 'dist'), join(vendorDir, 'dist'));

  const vendorPkg = {
    name: sourcePkg.name,
    version: sourcePkg.version ?? '1.0.0',
    private: true,
    main: sourcePkg.main ?? 'dist/index.js',
    types: sourcePkg.types ?? 'dist/index.d.ts',
    dependencies: {},
  };

  writeFileSync(join(vendorDir, 'package.json'), `${JSON.stringify(vendorPkg, null, 2)}\n`);
}

function main() {
  assertBuilt('packages/reading-engine/dist/index.js');
  assertBuilt('packages/types/dist/index.js');
  assertBuilt('apps/api/dist/app.module.js');
  assertBuilt('apps/api/dist/app.module.d.ts');
  assertBuilt('apps/api/dist/setup-app.js');
  assertBuilt('apps/api/dist/setup-app.d.ts');

  const apiDestDir = join(FUNCTIONS_DIR, 'dist', 'api');
  resetDir(apiDestDir);
  copyFilteredDir(join(ROOT_DIR, 'apps/api/dist'), apiDestDir);

  writeVendorPackage('packages/reading-engine', 'readup-reading-engine');
  writeVendorPackage('packages/types', 'readup-types');

  console.log('Prepared self-contained Cloud Functions bundle in functions/dist/api and functions/vendor.');
}

main();
