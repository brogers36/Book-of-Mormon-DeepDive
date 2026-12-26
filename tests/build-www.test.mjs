import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, readdirSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const script = join(root, 'tools', 'build-www.mjs');
const sw = readFileSync(join(root, 'sw.js'), 'utf8');

function swList(name) {
  const m = sw.match(new RegExp(name + '\\s*=\\s*(\\[[^\\]]*\\])'));
  assert.ok(m, 'sw.js must define ' + name);
  return JSON.parse(m[1].replace(/'/g, '"'));
}
function walk(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full, base));
    else out.push(full.slice(base.length + 1).split('\\').join('/'));
  }
  return out.sort();
}

test('build-www copies the CORE list plus the PDF into a clean folder', () => {
  const out = mkdtempSync(join(tmpdir(), 'deepdive-www-'));
  try {
    execFileSync(process.execPath, [script, out], { cwd: root });
    const expected = [...new Set([...swList('CORE'), ...swList('EXTRA')])]
      .filter(p => p !== './')
      .map(p => p.replace(/^\.\//, ''))
      .sort();
    assert.deepEqual(walk(out), expected);
    assert.ok(expected.includes('book-of-mormon.pdf'));
    assert.ok(expected.includes('index.html'));
    assert.equal(statSync(join(out, 'book-of-mormon.pdf')).size, statSync(join(root, 'book-of-mormon.pdf')).size);
    for (const skip of ['sw.js', 'tests', 'tools', 'shots', 'README.md', 'PLAY.md', '.git']) {
      assert.ok(!existsSync(join(out, skip)), 'must not copy ' + skip);
    }
    writeFileSync(join(out, 'stale.txt'), 'old');
    execFileSync(process.execPath, [script, out], { cwd: root });
    assert.ok(!existsSync(join(out, 'stale.txt')), 'a rebuild must clean the folder');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('build-www refuses the repo folder and a folder that is not a build', () => {
  assert.throws(() => execFileSync(process.execPath, [script, root], { cwd: root, stdio: 'pipe' }));
  const out = mkdtempSync(join(tmpdir(), 'deepdive-keep-'));
  try {
    writeFileSync(join(out, 'keep.txt'), 'keep');
    assert.throws(() => execFileSync(process.execPath, [script, out], { cwd: root, stdio: 'pipe' }));
    assert.ok(existsSync(join(out, 'keep.txt')), 'must not delete a folder that is not a build');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
