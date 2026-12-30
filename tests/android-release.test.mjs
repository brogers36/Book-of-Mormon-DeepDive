import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import {
  readVersion, bumpGradleVersion, parseBadging, parseCertSha256,
  listCoreFiles, webFileHashes, sha256,
  hasSaveBackupBridge, assertSaveBackupBridge, installNativeSource
} from '../tools/release-android.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function git(args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    return null;
  }
}

test('a version bump moves versionCode up by one and keeps versionName in step', () => {
  const sample = 'android {\n  defaultConfig {\n    versionCode 23\n    versionName "1.0.0-beta-23"\n  }\n}\n';
  const bumped = bumpGradleVersion(sample);
  const v = readVersion(bumped);
  assert.equal(v.versionCode, 24);
  assert.equal(v.versionName, '1.0.0-beta-24');
  assert.equal(readVersion(sample).versionCode, 23, 'the input text must not change');
  assert.throws(() => readVersion('android {}'), /Cannot read versionCode/);
});

test('build tool output gives the package version and the signing certificate', () => {
  const badging = "package: name='com.brogers36.deepdive' versionCode='24' versionName='1.0.0-beta-24' compileSdkVersion='37'\n";
  assert.deepEqual(parseBadging(badging), { packageName: 'com.brogers36.deepdive', versionCode: 24, versionName: '1.0.0-beta-24' });
  const cert = 'Signer #1 certificate SHA-256 digest: ' + 'ab'.repeat(32) + '\n';
  assert.equal(parseCertSha256(cert), 'ab'.repeat(32));
  const v2 = 'V2 Signer: certificate DN: CN=Book of Mormon DeepDive\nV2 Signer: certificate SHA-256 digest: ' + 'CD'.repeat(32) + '\n';
  assert.equal(parseCertSha256(v2), 'cd'.repeat(32));
  assert.throws(() => parseCertSha256('no digest here'), /certificate SHA-256/);
});

test('the release tool hashes every web file listed in CORE', () => {
  const core = listCoreFiles(root);
  assert.ok(core.includes('index.html'));
  assert.ok(core.includes('verse-search.js'));
  assert.ok(core.includes('verse-search-es.js'));
  assert.ok(!core.some(p => p === '' || p.endsWith('.pdf')), 'CORE must hold only shell files');
  const hashes = webFileHashes(root);
  assert.deepEqual(Object.keys(hashes).sort(), core.slice().sort());
  assert.equal(hashes['index.html'], sha256(readFileSync(join(root, 'index.html'))));
});

test('the tracked Android activity keeps the DeepDiveNative.saveBackup bridge', () => {
  const stored = join(root, 'tools/android/MainActivity.java');
  assert.ok(existsSync(stored), 'the Android MainActivity source must be tracked in tools/android/');
  const java = readFileSync(stored, 'utf8');
  assert.ok(hasSaveBackupBridge(java), 'tools/android/MainActivity.java needs the DeepDiveNative.saveBackup bridge');
  assert.doesNotThrow(() => assertSaveBackupBridge(java));
  const noAnnotation = java.replace(/@JavascriptInterface\s*\n\s*public void saveBackup/, 'public void saveBackup');
  assert.equal(hasSaveBackupBridge(noAnnotation), false, 'saveBackup must stay a @JavascriptInterface method');
  assert.throws(() => assertSaveBackupBridge(noAnnotation, 'MainActivity.java'), /saveBackup bridge/);
  assert.equal(hasSaveBackupBridge(java.replace('"DeepDiveNative"', '"OtherBridge"')), false, 'the JS bridge name must stay DeepDiveNative');
  assert.equal(hasSaveBackupBridge(java.replace(/new ActivityResultContracts\.CreateDocument\("application\/json"\)/, 'null')), false, 'saveBackup must use the system CreateDocument JSON Save dialog');
  assert.equal(hasSaveBackupBridge('class MainActivity {}'), false);

  /* When the local Android project exists, its copy must match the tracked file. */
  const local = join(root, 'mobile/android/app/src/main/java/com/brogers36/deepdive/MainActivity.java');
  if (existsSync(local)) {
    const localJava = readFileSync(local, 'utf8');
    assert.ok(hasSaveBackupBridge(localJava), 'mobile/ MainActivity.java is missing the saveBackup bridge; run tools/release-android.mjs or copy tools/android/MainActivity.java');
    assert.equal(localJava, java, 'mobile/ MainActivity.java must match the tracked copy in tools/android/MainActivity.java');
  }
});

test('release install copies the tracked MainActivity into the Android project and fails without the bridge', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'deepdive-native-'));
  try {
    const stored = join(root, 'tools/android/MainActivity.java');
    const tmpStored = join(tmp, 'tools/android/MainActivity.java');
    const targetDir = join(tmp, 'mobile/android/app/src/main/java/com/brogers36/deepdive');
    const target = join(targetDir, 'MainActivity.java');
    mkdirSync(dirname(tmpStored), { recursive: true });
    mkdirSync(targetDir, { recursive: true });
    copyFileSync(stored, tmpStored);
    writeFileSync(target, 'package com.brogers36.deepdive;\npublic class MainActivity {}\n');

    installNativeSource(tmp);
    assert.equal(readFileSync(target, 'utf8'), readFileSync(stored, 'utf8'), 'the project copy must match the tracked source');

    writeFileSync(tmpStored, 'package com.brogers36.deepdive;\npublic class MainActivity {}\n');
    writeFileSync(target, 'keep');
    assert.throws(() => installNativeSource(tmp), /saveBackup bridge/);
    assert.equal(readFileSync(target, 'utf8'), 'keep', 'broken source must not overwrite the project copy');

    copyFileSync(stored, tmpStored);
    rmSync(join(tmp, 'mobile/android'), { recursive: true, force: true });
    assert.throws(() => installNativeSource(tmp), /Missing mobile\/android/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('a web file change needs a new version and a matching built APK', () => {
  const gradleFile = join(root, 'mobile/android/app/build.gradle');
  if (!existsSync(join(root, '.git')) || !existsSync(gradleFile)) return; /* CI checkout has no Android project */
  const releaseDir = join(root, 'release');
  const current = readVersion(readFileSync(gradleFile, 'utf8'));
  const webNow = webFileHashes(root);
  const sameWeb = (a, b) => !!a && !!b && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => a[k] === b[k]);

  const metas = existsSync(releaseDir)
    ? readdirSync(releaseDir).filter(f => /^deepdive-android-beta-\d+\.json$/.test(f))
      .map(f => JSON.parse(readFileSync(join(releaseDir, f), 'utf8')))
      .sort((a, b) => a.versionCode - b.versionCode)
    : [];

  if (metas.length) {
    const latest = metas[metas.length - 1];
    const apkPath = join(releaseDir, latest.apk);
    assert.ok(existsSync(apkPath), 'release APK missing: ' + latest.apk);
    assert.equal(sha256(readFileSync(apkPath)), latest.sha256, 'APK checksum differs from its release metadata');
    const builtNow = metas.find(m => m.versionCode === current.versionCode);
    if (sameWeb(webNow, latest.web) && latest.versionCode === current.versionCode) return;
    assert.ok(
      current.versionCode > latest.versionCode,
      'Web files changed since beta ' + latest.versionCode + '. Bump versionCode/versionName in mobile/android/app/build.gradle and run tools/release-android.mjs.'
    );
    assert.ok(
      builtNow && sameWeb(webNow, builtNow.web),
      'versionCode is ' + current.versionCode + ' but release/deepdive-android-beta-' + current.versionCode + '.json is missing or does not match the current web files. Run tools/release-android.mjs.'
    );
    return;
  }

  /* Older checkouts have APKs but no metadata yet. Compare against git. */
  if (!existsSync(releaseDir)) return;
  const apks = readdirSync(releaseDir).map(f => (f.match(/^deepdive-android-beta-(\d+)\.apk$/) || [])[1]).filter(Boolean).map(Number);
  if (!apks.length) return;
  const latestBeta = Math.max(...apks);
  const status = git(['status', '--porcelain']);
  let changed = [];
  const dirty = status == null ? [] : status.split('\n').filter(Boolean).filter(l => !l.startsWith('??')).map(l => l.slice(3).trim().replace(/^"|"$/g, ''));
  if (dirty.length) changed = dirty;
  else {
    let base = null;
    const parent = git(['rev-parse', '--verify', '--quiet', 'HEAD^']);
    if (parent) base = parent.trim();
    if (base) {
      const diff = git(['diff', '--name-only', base, 'HEAD']);
      changed = diff ? diff.split('\n').filter(Boolean) : [];
    }
  }
  const webChanged = changed.filter(f => listCoreFiles(root).includes(f) && f !== 'index.html');
  if (!webChanged.length) return;
  assert.ok(
    current.versionCode > latestBeta,
    'Web files changed (' + webChanged.join(', ') + ') since beta ' + latestBeta + '. Bump versionCode/versionName in mobile/android/app/build.gradle and run tools/release-android.mjs.'
  );
});
