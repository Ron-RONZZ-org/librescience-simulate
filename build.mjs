import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const version = pkg.version;
mkdirSync('dist', { recursive: true });

const result = await build({
  entryPoints: ['src/index.js'],
  bundle: true,
  format: 'iife',
  globalName: 'LibreScienceSimulate',
  minify: true,
  target: ['es2022'],
  legalComments: 'none',
  outfile: join('dist', `lssim-${version}.js`),
  metafile: true,
});

const bytes = Object.values(result.metafile.outputs).reduce((n, o) => n + o.bytes, 0);
copyFileSync('contract.json', 'dist/contract.json');
writeFileSync('dist/VERSION', version + '\n');
console.log(`built dist/lssim-${version}.js (${bytes} bytes)`);
