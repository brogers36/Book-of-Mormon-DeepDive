import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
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
const readAt = (ref, file) => git(['show', ref + ':' + file]);

/* Work out what changed and what to compare it with. On a dirty tree (a local
   edit before commit) the baseline is HEAD. On a clean tree (CI, after a
   commit) the baseline is the pull request base, or the parent commit. */
function changedSince() {
  const status = git(['status', '--porcelain']);
  const dirty = status == null ? [] : status.split('\n').filter(Boolean)
    .filter(l => !l.startsWith('??'))
    .map(l => l.slice(3).trim().replace(/^"|"$/g, ''));
  if (dirty.length) return { base: 'HEAD', changed: dirty };
  let base = null;
  if (process.env.GITHUB_BASE_REF) {
    const remote = git(['rev-parse', '--verify', '--quiet', 'origin/' + process.env.GITHUB_BASE_REF]);
    if (remote) {
      const mergeBase = git(['merge-base', 'HEAD', remote.trim()]);
      if (mergeBase) base = mergeBase.trim();
    }
  }
  if (!base) {
    const parent = git(['rev-parse', '--verify', '--quiet', 'HEAD^']);
    if (!parent) return null; /* first commit: nothing to compare */
    base = parent.trim();
  }
  const diff = git(['diff', '--name-only', base, 'HEAD']);
  return { base, changed: diff ? diff.split('\n').filter(Boolean) : [] };
}

/* Returning users keep the old files until the cache name or a ?v= number
   changes. This test fails while an edited web asset has neither. */
test('a web asset change comes with a cache bump or a script ?v= bump', () => {
  if (!existsSync(join(root, '.git'))) return;
  const change = changedSince();
  if (!change) return;
  const baseSw = readAt(change.base, 'sw.js');
  const baseIndex = readAt(change.base, 'index.html');
  if (baseSw == null || baseIndex == null) return;
  const sw = readFileSync(join(root, 'sw.js'), 'utf8');
  const core = [...sw.matchAll(/'(?:\.\/)?([^']+)'/g)].map(m => m[1]).filter(f => /^[\w.-]+$/.test(f));
  const watched = change.changed.filter(f => core.includes(f) && f !== 'index.html');
  if (!watched.length) return;
  const index = readFileSync(join(root, 'index.html'), 'utf8');
  const versions = s => (s.match(/\?v=\d+/g) || []).join(',');
  const cacheChanged = cacheName(sw) !== cacheName(baseSw);
  const vChanged = versions(index) !== versions(baseIndex);
  assert.ok(
    cacheChanged || vChanged,
    'Bump the CACHE name in sw.js or a ?v= number in index.html when these change: ' + watched.join(', ')
  );
});

test('the GitHub workflows run the tests and pin every action to a full commit hash', () => {
  const dir = join(root, '.github', 'workflows');
  assert.ok(existsSync(dir), 'missing .github/workflows');
  const files = readdirSync(dir).filter(f => /\.ya?ml$/.test(f));
  assert.ok(files.includes('test.yml'), 'missing the test workflow');
  assert.ok(files.includes('source-check.yml'), 'missing the source check workflow');
  for (const file of files) {
    const yaml = readFileSync(join(dir, file), 'utf8');
    const uses = [...yaml.matchAll(/uses:\s*([^\s#]+)/g)].map(m => m[1]);
    assert.ok(uses.length > 0, file + ' should use actions');
    for (const u of uses) {
      assert.match(u, /@[0-9a-f]{40}$/, file + ' action must be pinned to a full commit hash: ' + u);
    }
  }
  const tests = readFileSync(join(dir, 'test.yml'), 'utf8');
  assert.match(tests, /node --test tests\/\*\.test\.mjs/);
  assert.match(tests, /fetch-depth:\s*0/, 'the cache test needs history to compare commits');
  assert.match(tests, /pull_request:/);
  assert.match(tests, /push:/);
  assert.match(tests, /npm ci/);
  assert.match(tests, /node tests-e2e\/smoke\.mjs/);
  const sources = readFileSync(join(dir, 'source-check.yml'), 'utf8');
  assert.match(sources, /node tools\/check-sources\.mjs/);
  assert.match(sources, /node tools\/check-verses\.mjs/, 'the weekly source check must check every verse');
});
