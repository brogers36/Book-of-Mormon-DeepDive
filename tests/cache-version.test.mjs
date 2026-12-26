import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function git(args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    return null;
  }
}

const cacheName = s => (s.match(/CACHE\s*=\s*'([^']+)'/) || [])[1];

/* Returning users keep the old files until the cache name or a ?v= number
   changes. This test fails while an edited web asset has neither. */
test('a web asset change comes with a cache bump or a script ?v= bump', () => {
  if (!existsSync(join(root, '.git'))) return;
  const headSw = git(['show', 'HEAD:sw.js']);
  const status = git(['status', '--porcelain']);
  if (headSw == null || status == null) return; // no git baseline to compare with
  const changed = status.split('\n').filter(Boolean).filter(l => !l.startsWith('??')).map(l => l.slice(3).trim().replace(/^"|"$/g, ''));
  if (!changed.length) return; // clean tree after a commit
  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  const core = [...sw.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
  const watched = changed.filter(f => core.includes(f) && f !== 'index.html');
  if (!watched.length) return;
  const index = readFileSync(join(root, 'index.html'), 'utf8');
  const headIndex = git(['show', 'HEAD:index.html']);
  const versions = s => (s.match(/\?v=\d+/g) || []).join(',');
  const cacheChanged = cacheName(sw) !== cacheName(headSw);
  const vChanged = headIndex != null && versions(index) !== versions(headIndex);
  assert.ok(
    cacheChanged || vChanged,
    'Bump the CACHE name in sw.js or a ?v= number in index.html when these change: ' + watched.join(', ')
  );
});
