#!/usr/bin/env node
/* Build the www/ folder for the Android wrapper (Capacitor).
   Copies the files in the CORE list of sw.js, plus the EXTRA list
   (book-of-mormon.pdf), into the output folder. Nothing else goes in.

   Usage: node tools/build-www.mjs [outDir]
   Default outDir: www (inside the repo). */
import { readFileSync, existsSync, mkdirSync, rmSync, copyFileSync, statSync, readdirSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sw = readFileSync(join(root, 'sw.js'), 'utf8');

function swList(name) {
  const m = sw.match(new RegExp(name + '\\s*=\\s*(\\[[^\\]]*\\])'));
  if (!m) throw new Error('sw.js has no ' + name + ' list');
  return JSON.parse(m[1].replace(/'/g, '"'));
}

const out = resolve(process.argv[2] || join(root, 'www'));
if (out === root || root.startsWith(out + sep) || out === dirname(out)) {
  throw new Error('Refusing to build into ' + out + ': it is the repo, a parent folder or the disk root');
}
if (out === join(root, '.git') || out.startsWith(join(root, '.git') + sep)) {
  throw new Error('Refusing to build into .git');
}
/* Clean the output folder, but only if it is empty or looks like an older build. */
if (existsSync(out)) {
  const entries = readdirSync(out);
  if (entries.length && !entries.includes('index.html')) {
    throw new Error('Refusing to clean ' + out + ': it is not empty and has no index.html');
  }
  rmSync(out, { recursive: true, force: true });
}
mkdirSync(out, { recursive: true });

const files = [...new Set([...swList('CORE'), ...swList('EXTRA')])]
  .filter(p => p !== './')
  .map(p => p.replace(/^\.\//, ''));

let bytes = 0;
for (const rel of files) {
  const src = join(root, rel);
  if (!existsSync(src) || !statSync(src).isFile()) throw new Error('Missing file: ' + rel);
  copyFileSync(src, join(out, rel));
  bytes += statSync(src).size;
}
console.log('Built ' + out + ': ' + files.length + ' files, ' + (bytes / 1048576).toFixed(2) + ' MB');
