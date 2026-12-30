#!/usr/bin/env node
/* Build, sign, publish, and verify a new Android beta APK.
   Usage: node tools/release-android.mjs [--no-bump]

   Steps:
   1. Bump versionCode by 1 and set versionName to 1.0.0-beta-<versionCode>
      in mobile/android/app/build.gradle (unless --no-bump is given).
   2. Build the web files into mobile/www with tools/build-www.mjs, copy them
      into the Android assets folder, and check every copied file.
   3. Copy the tracked tools/android/MainActivity.java into the Android
      project and fail if the DeepDiveNative.saveBackup bridge is missing.
   4. Build the signed release APK with Gradle (JDK 21 and Android SDK 37).
   5. Verify the APK signature with apksigner, and the package, versionCode,
      and versionName with aapt2. The signer must match the previous beta.
   6. Copy the APK to release/deepdive-android-beta-<N>.apk and save a small
      release metadata file with the APK hash and web file hashes.
   7. Create the GitHub pre-release android-beta-<N>, upload the APK, download
      it again, and compare its SHA-256 with the local file.

   Environment:
   - JAVA_HOME (or /tmp/android-tools/jdk), ANDROID_HOME (or /tmp/android-tools/sdk)
   - GITHUB_TOKEN, GH_TOKEN, or Book_of_Mormon_DeepDive (needs repo access)
   - GITHUB_REPOSITORY (default brogers36/Book-of-Mormon-DeepDive)

   Options:
   - --no-bump     keep the current versionCode (fails if the release exists)
   - --allow-dirty allow tracked uncommitted changes (not recommended)
   - --skip-upload build and verify only; do not create a GitHub release */
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GRADLE_FILE = join(root, 'mobile/android/app/build.gradle');
const NATIVE_JAVA = 'tools/android/MainActivity.java';
const MAIN_ACTIVITY = 'mobile/android/app/src/main/java/com/brogers36/deepdive/MainActivity.java';
const WWW_DIR = join(root, 'mobile/www');
const ASSETS_DIR = join(root, 'mobile/android/app/src/main/assets/public');
const APK_BUILT = join(root, 'mobile/android/app/build/outputs/apk/release/app-release.apk');
const RELEASE_DIR = join(root, 'release');
const REPO = process.env.GITHUB_REPOSITORY || 'brogers36/Book-of-Mormon-DeepDive';
const API = (process.env.GITHUB_API_URL || 'https://api.github.com').replace(/\/$/, '');
const UPLOADS = API.replace('api.github.com', 'uploads.github.com');

export function readVersion(gradleText) {
  const code = gradleText.match(/versionCode\s+(\d+)/);
  const name = gradleText.match(/versionName\s+"([^"]+)"/);
  if (!code || !name) throw new Error('Cannot read versionCode/versionName from build.gradle');
  return { versionCode: Number(code[1]), versionName: name[1] };
}

export function bumpGradleVersion(gradleText) {
  const { versionCode } = readVersion(gradleText);
  const next = versionCode + 1;
  let out = gradleText.replace(/versionCode\s+\d+/, 'versionCode ' + next)
    .replace(/versionName\s+"[^"]+"/, 'versionName "1.0.0-beta-' + next + '"');
  const check = readVersion(out);
  if (check.versionCode !== next || check.versionName !== '1.0.0-beta-' + next) {
    throw new Error('The version bump did not apply');
  }
  return out;
}

export function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

export function parseBadging(text) {
  const pkg = text.match(/package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/);
  if (!pkg) throw new Error('aapt2 badging has no package line');
  return { packageName: pkg[1], versionCode: Number(pkg[2]), versionName: pkg[3] };
}

export function parseCertSha256(text) {
  const m = text.match(/(?:Signer #\d+\s+|V\d+ Signer:\s+)certificate SHA-256 digest:\s*([0-9a-f]{64})/i);
  if (!m) throw new Error('apksigner output has no certificate SHA-256 digest');
  return m[1].toLowerCase();
}

/* Android WebView ignores blob downloads, so export needs the native bridge.
   Keep the JS interface method, its registration, and the Save dialog check. */
export function hasSaveBackupBridge(javaText) {
  const method = /@JavascriptInterface\s*(?:@\w+(?:\([^)]*\))?\s*)*public\s+void\s+saveBackup\s*\(\s*String\s+\w+\s*,\s*String\s+\w+\s*\)/.test(javaText);
  const bridgeClass = /class\s+BackupBridge\b/.test(javaText);
  const registered = /addJavascriptInterface\s*\(\s*new\s+BackupBridge\s*\(\s*\)\s*,\s*"DeepDiveNative"\s*\)/.test(javaText);
  const saveDialog = /new\s+ActivityResultContracts\.CreateDocument\s*\(\s*"application\/json"\s*\)/.test(javaText);
  return method && bridgeClass && registered && saveDialog;
}

export function assertSaveBackupBridge(javaText, label = NATIVE_JAVA) {
  if (!hasSaveBackupBridge(javaText)) {
    throw new Error(label + ' is missing the DeepDiveNative.saveBackup bridge. Keep the @JavascriptInterface saveBackup method, the addJavascriptInterface registration, and the CreateDocument JSON Save dialog.');
  }
}

export function installNativeSource(rootDir) {
  const src = join(rootDir, NATIVE_JAVA);
  const dst = join(rootDir, MAIN_ACTIVITY);
  if (!existsSync(src)) throw new Error('Missing ' + NATIVE_JAVA + ' (the tracked Android MainActivity source)');
  const java = readFileSync(src, 'utf8');
  assertSaveBackupBridge(java, NATIVE_JAVA);
  if (!existsSync(join(rootDir, 'mobile/android'))) {
    throw new Error('Missing mobile/android. Create the Android project first (see README), then run this tool again.');
  }
  mkdirSync(dirname(dst), { recursive: true });
  copyFileSync(src, dst);
  if (readFileSync(dst, 'utf8') !== java) throw new Error('Copied ' + MAIN_ACTIVITY + ' differs from ' + NATIVE_JAVA);
  assertSaveBackupBridge(readFileSync(dst, 'utf8'), MAIN_ACTIVITY);
  return { from: NATIVE_JAVA, to: MAIN_ACTIVITY };
}

export function listCoreFiles(rootDir) {
  const sw = readFileSync(join(rootDir, 'sw.js'), 'utf8');
  const core = sw.match(/const CORE\s*=\s*(\[[^\]]*\])/);
  if (!core) throw new Error('sw.js has no CORE list');
  return JSON.parse(core[1].replace(/'/g, '"'))
    .map(p => p.replace(/^\.\//, ''))
    .filter(p => p && p !== '');
}

export function webFileHashes(rootDir) {
  const out = {};
  for (const rel of listCoreFiles(rootDir)) {
    const p = join(rootDir, rel);
    if (!existsSync(p)) throw new Error('Missing web file: ' + rel);
    out[rel] = sha256(readFileSync(p));
  }
  return out;
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts });
  if (r.status !== 0) {
    throw new Error((cmd + ' ' + args.join(' ')).trim() + ' failed (' + r.status + ')\n' + (r.stdout || '') + (r.stderr || ''));
  }
  return r.stdout || '';
}

function step(msg) { console.log('\n==> ' + msg); }

function findTool(name) {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || '/tmp/android-tools/sdk';
  const buildTools = join(sdk, 'build-tools');
  if (existsSync(buildTools)) {
    const versions = readdirSync(buildTools).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
    for (const v of versions) {
      const p = join(buildTools, v, name);
      if (existsSync(p)) return p;
    }
  }
  throw new Error('Cannot find ' + name + ' under ' + buildTools);
}

function gradleEnv() {
  const javaHome = process.env.JAVA_HOME || '/tmp/android-tools/jdk';
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || '/tmp/android-tools/sdk';
  if (!existsSync(javaHome)) throw new Error('JAVA_HOME not found: ' + javaHome);
  if (!existsSync(sdk)) throw new Error('ANDROID_HOME not found: ' + sdk);
  return {
    ...process.env,
    JAVA_HOME: javaHome,
    ANDROID_HOME: sdk,
    ANDROID_SDK_ROOT: sdk,
    PATH: join(javaHome, 'bin') + ':' + process.env.PATH
  };
}

async function gh(path, opts = {}) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || process.env.Book_of_Mormon_DeepDive;
  if (!token) throw new Error('No GitHub token in GITHUB_TOKEN, GH_TOKEN, or Book_of_Mormon_DeepDive');
  const res = await fetch(API + path, {
    ...opts,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(opts.headers || {})
    }
  });
  return res;
}

async function uploadAsset(uploadUrl, file, name, token) {
  const data = readFileSync(file);
  const res = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Length': String(data.length)
    },
    body: data
  });
  const body = await res.text();
  if (!res.ok) throw new Error('Asset upload failed: HTTP ' + res.status + ' ' + body.slice(0, 300));
  return JSON.parse(body);
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const bump = !args.has('--no-bump');
  const skipUpload = args.has('--skip-upload');
  const allowDirty = args.has('--allow-dirty');

  if (!existsSync(GRADLE_FILE)) throw new Error('Missing ' + relative(root, GRADLE_FILE));
  if (!existsSync(join(root, 'mobile/node_modules'))) {
    throw new Error('Missing mobile/node_modules. Run "cd mobile && npm ci" first: Gradle needs the Capacitor plugin packages.');
  }
  const signing = join(root, 'mobile/android/keystore.properties');
  if (!existsSync(signing)) throw new Error('Missing mobile/android/keystore.properties (the signing key stays out of git)');
  if (!existsSync(join(root, 'mobile/android'))) {
    throw new Error('Missing mobile/android. Create the Android project first (see README), then run this tool again.');
  }
  const nativeSource = join(root, NATIVE_JAVA);
  if (!existsSync(nativeSource)) throw new Error('Missing ' + NATIVE_JAVA + ' (the tracked Android MainActivity source)');
  assertSaveBackupBridge(readFileSync(nativeSource, 'utf8'), NATIVE_JAVA);

  /* Refuse to release uncommitted web files: the release tag points at main. */
  if (!allowDirty && existsSync(join(root, '.git'))) {
    const dirty = spawnSync('git', ['status', '--porcelain', '--untracked-files=no'], { cwd: root, encoding: 'utf8' });
    if (dirty.status === 0 && dirty.stdout.trim()) {
      throw new Error('Tracked files have uncommitted changes. Commit and push them first, or pass --allow-dirty:\n' + dirty.stdout.trim());
    }
  }

  step('Version');
  let gradle = readFileSync(GRADLE_FILE, 'utf8');
  const before = readVersion(gradle);
  if (bump) {
    gradle = bumpGradleVersion(gradle);
    writeFileSync(GRADLE_FILE, gradle);
  }
  const version = readVersion(gradle);
  const tag = 'android-beta-' + version.versionCode;
  const apkName = 'deepdive-android-beta-' + version.versionCode + '.apk';
  console.log('Previous version: ' + before.versionCode + ' (' + before.versionName + ')');
  console.log('Release version:  ' + version.versionCode + ' (' + version.versionName + ')');
  if (bump && before.versionCode !== version.versionCode - 1) throw new Error('Version bump is not +1');
  if (version.versionName !== '1.0.0-beta-' + version.versionCode) {
    throw new Error('versionName ' + version.versionName + ' does not match versionCode ' + version.versionCode);
  }

  step('Build web files');
  run(process.execPath, [join(root, 'tools/build-www.mjs'), WWW_DIR], { cwd: root });
  mkdirSync(ASSETS_DIR, { recursive: true });
  for (const rel of listCoreFiles(root)) {
    const src = join(WWW_DIR, rel);
    const dst = join(ASSETS_DIR, rel);
    mkdirSync(dirname(dst), { recursive: true });
    copyFileSync(src, dst);
    if (sha256(readFileSync(src)) !== sha256(readFileSync(dst))) throw new Error('Copied asset differs: ' + rel);
  }
  const extra = readFileSync(join(root, 'sw.js'), 'utf8').match(/const EXTRA\s*=\s*(\[[^\]]*\])/);
  for (const rel of JSON.parse((extra ? extra[1] : '[]').replace(/'/g, '"')).map(p => p.replace(/^\.\//, '')).filter(Boolean)) {
    const src = join(WWW_DIR, rel), dst = join(ASSETS_DIR, rel);
    mkdirSync(dirname(dst), { recursive: true });
    copyFileSync(src, dst);
    if (sha256(readFileSync(src)) !== sha256(readFileSync(dst))) throw new Error('Copied asset differs: ' + rel);
  }
  console.log('Web files copied and checked in ' + relative(root, ASSETS_DIR));

  step('Install Android native source');
  installNativeSource(root);
  console.log('Copied ' + NATIVE_JAVA + ' to ' + MAIN_ACTIVITY + ' (saveBackup bridge present)');

  step('Build signed release APK');
  const env = gradleEnv();
  rmSync(APK_BUILT, { force: true });
  const gradleLog = spawnSync('./gradlew', ['assembleRelease', '--no-daemon'], {
    cwd: join(root, 'mobile/android'), env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']
  });
  if (gradleLog.status !== 0) {
    console.error((gradleLog.stdout || '').slice(-4000));
    console.error((gradleLog.stderr || '').slice(-4000));
    throw new Error('Gradle assembleRelease failed');
  }
  if (!existsSync(APK_BUILT)) throw new Error('APK not found after build: ' + APK_BUILT);
  console.log('Built ' + APK_BUILT);

  step('Verify signature and version');
  const apksigner = findTool('apksigner');
  const aapt2 = findTool('aapt2');
  const certOut = run(apksigner, ['verify', '--print-certs', APK_BUILT], { env });
  /* run() throws when apksigner exits non-zero, so this line means the
     signature verified. Version 0.9 prints "V2 Signer: certificate ...". */
  const cert = parseCertSha256(certOut);
  const badging = parseBadging(run(aapt2, ['dump', 'badging', APK_BUILT], { env }));
  if (badging.packageName !== 'com.brogers36.deepdive') throw new Error('Unexpected package: ' + badging.packageName);
  if (badging.versionCode !== version.versionCode || badging.versionName !== version.versionName) {
    throw new Error('APK version ' + badging.versionCode + '/' + badging.versionName + ' does not match build.gradle');
  }
  const prior = readdirSync(RELEASE_DIR).filter(f => /^deepdive-android-beta-\d+\.apk$/.test(f)).sort();
  if (prior.length) {
    const prevCert = parseCertSha256(run(apksigner, ['verify', '--print-certs', join(RELEASE_DIR, prior[prior.length - 1])], { env }));
    if (prevCert !== cert) throw new Error('Signing certificate differs from ' + prior[prior.length - 1]);
  }
  console.log('Package: ' + badging.packageName + ', version: ' + badging.versionCode + '/' + badging.versionName);
  console.log('Signer SHA-256: ' + cert);

  step('Save APK and metadata');
  mkdirSync(RELEASE_DIR, { recursive: true });
  const outApk = join(RELEASE_DIR, apkName);
  copyFileSync(APK_BUILT, outApk);
  const apkBytes = readFileSync(outApk);
  const digest = sha256(apkBytes);
  const metaPath = join(RELEASE_DIR, 'deepdive-android-beta-' + version.versionCode + '.json');
  const dirty = spawnSync('git', ['status', '--porcelain', '--untracked-files=no'], { cwd: root, encoding: 'utf8' });
  const meta = {
    versionCode: version.versionCode,
    versionName: version.versionName,
    apk: apkName,
    bytes: apkBytes.length,
    sha256: digest,
    signerSha256: cert,
    web: webFileHashes(root),
    gitClean: dirty.status === 0 ? !dirty.stdout.trim() : null
  };
  writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n');
  console.log(outApk + ' (' + apkBytes.length + ' bytes)');
  console.log('SHA-256: ' + digest);

  if (!skipUpload) {
    step('Create GitHub pre-release ' + tag);
    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || process.env.Book_of_Mormon_DeepDive;
    const existing = await gh('/repos/' + REPO + '/releases/tags/' + tag);
    if (existing.status === 200) throw new Error('Release ' + tag + ' already exists; bump the version or use --skip-upload');
    if (existing.status !== 404) throw new Error('Release lookup failed: HTTP ' + existing.status);

    let head = '';
    if (existsSync(join(root, '.git'))) {
      const r = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' });
      if (r.status === 0) head = r.stdout.trim();
    }
    const body = [
      'Android beta ' + version.versionCode + ' (' + version.versionName + ').',
      head ? 'Built from main commit ' + head + '.' : '',
      '',
      'APK SHA-256: `' + digest + '`',
      '',
      'Install: download `' + apkName + '` and open it on an Android phone. Keep an older beta if you need it; old releases stay available.'
    ].filter(Boolean).join('\n');
    const created = await gh('/repos/' + REPO + '/releases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tag_name: tag, target_commitish: 'main', name: 'Android beta ' + version.versionCode, body, prerelease: true, draft: false })
    });
    const createdText = await created.text();
    if (!created.ok) throw new Error('Release create failed: HTTP ' + created.status + ' ' + createdText.slice(0, 300));
    const rel = JSON.parse(createdText);
    console.log('Release id ' + rel.id + ': ' + rel.html_url);

    step('Upload APK asset');
    const uploadUrl = (rel.upload_url || '').replace(/\{[^}]*\}$/, '') || (UPLOADS + '/repos/' + REPO + '/releases/' + rel.id + '/assets');
    const asset = await uploadAsset(uploadUrl + '?name=' + encodeURIComponent(apkName), outApk, apkName, token);
    console.log('Asset id ' + asset.id + ' (' + asset.size + ' bytes)');

    step('Download the published asset and check the checksum');
    const dl = await fetch(asset.url, {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/octet-stream' }
    });
    if (!dl.ok) throw new Error('Asset download failed: HTTP ' + dl.status);
    const remote = Buffer.from(await dl.arrayBuffer());
    const remoteDigest = sha256(remote);
    if (remote.length !== apkBytes.length || remoteDigest !== digest) {
      throw new Error('Published APK checksum differs: local ' + digest + ', remote ' + remoteDigest);
    }
    const apiAsset = await gh('/repos/' + REPO + '/releases/assets/' + asset.id);
    const apiJson = await apiAsset.json();
    if (apiJson.digest && apiJson.digest !== 'sha256:' + digest) {
      throw new Error('GitHub digest differs: ' + apiJson.digest);
    }
    console.log('Published APK checksum matches local SHA-256: ' + digest);
    console.log('Release URL: ' + rel.html_url);
  }

  step('Done');
  console.log('Android beta ' + version.versionCode + ' is ready' + (skipUpload ? ' (upload skipped)' : ' and published'));
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  main().catch(err => { console.error('\nRELEASE FAILED: ' + (err && err.message || err)); process.exit(1); });
}
