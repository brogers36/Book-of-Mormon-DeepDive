# Plan: publish DeepDive on Google Play

DeepDive is a website for now (installable web app). Google Play needs an Android
package (`.aab`) plus store items. This plan covers the steps.

## Decision: wrapper type

**Recommended: Capacitor wrapper with the web files bundled inside the app.**

- The app works offline from the first launch, even before any network request.
  Store reviewers often test with no network. A Trusted Web Activity (TWA) shows
  a blank page until the site has loaded and cached itself once.
- No Digital Asset Links file is needed.
- The PDF (`book-of-mormon.pdf`, 9 MB) ships inside the app, so "Open original
  PDF" works offline.

**Alternative: TWA with Bubblewrap.** Smaller download and the site updates
without a new store release. It needs the site online, `/.well-known/assetlinks.json`
with the Play signing key's SHA-256, and a `.nojekyll` file at the repo root so
GitHub Pages serves the `.well-known` folder. Pick this only if auto-updates
matter more than first-launch offline use.

The steps below use Capacitor.

## Phase 0: Accounts and basics

- [ ] Play Console account (one-time $25 fee).
- [ ] Privacy policy URL (live after push):
      `https://brogers36.github.io/Book-of-Mormon-DeepDive/privacy.html`
- [ ] New personal developer accounts must run a closed test with 12 testers
      for 14 days before production access. Recruit the testers now.
- [ ] Pick an app ID, for example `com.brogers36.deepdive`. Keep it forever.
- [ ] Choose the target Android API level that Google requires for new apps in
      the year of the release (Play Console shows the current minimum).

## Phase 1: Store listing items (can be done before the build)

- [x] App name: `Book of Mormon DeepDive` (23 characters; Play allows 30).
- [x] Short description (75 of 80 characters), Spanish and English, in `store/listing.md`.
- [x] Full description, Spanish and English, in `store/listing.md`.
- [x] App icon: `icon-512.png` (512x512, no alpha).
- [ ] Feature graphic: 1024x500, made from the existing icon and colours.
      (Not made yet.)
- [x] Phone screenshots: 5 English and 5 Spanish shots in
      `store/screenshots/en/` and `store/screenshots/es/` (1215x2160).
- [x] Category: Books & Reference (Education is the other choice).
- [x] Statements: no ads, no in-app purchases, no data collection.
- [ ] Developer contact email for the listing (not in this repo yet).

Draft description text and the content rating and data safety answers are in
`store/listing.md`.

## Phase 2: Android build (Capacitor)

Do the build on your computer (Android Studio is needed). Keep the keystore out
of the repo.

1. Install Node 22 and Android Studio.
2. Make a build folder outside the repo (for example `../deepdive-mobile`) and
   add Capacitor there:
   ```
   npm init -y
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init "Book of Mormon DeepDive" com.brogers36.deepdive --web-dir=www
   ```
3. From the repo folder, build `www/` with the copy script. It reads the `CORE`
   and `EXTRA` lists in `sw.js` and copies those files only. It cleans the
   output folder on each run:
   ```
   node tools/build-www.mjs ../deepdive-mobile/www
   ```
   With no argument it writes to `www/` inside the repo (listed in
   `.gitignore`). Do not copy `tests/`, `tools/`, `shots/`, `*.md`, `.git/`.
4. Edit `capacitor.config.json`: set `android.allowMixedContent` to false.
   Bump `versionCode` for every upload and `versionName` for each release
   (for example `1.0.0`).
5. Add the Android platform and open it:
   ```
   npx cap add android
   npx cap open android
   ```
6. Set the app label, theme colours (`#14233d`), and the adaptive icon from
   `icon-512.png`.
7. Set `minSdkVersion` to 23 or what Capacitor needs, and `targetSdkVersion` to
   the current Play requirement.
8. Check on a device with airplane mode on: home, search, context notes, study
   path, journal, and "Open original PDF" must all work.
9. Make an upload keystore and keep it safe (two backups, never in git):
   ```
   keytool -genkey -v -keystore deepdive-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   ```
10. Build the release bundle:
    ```
    cd android && ./gradlew bundleRelease
    ```
    The file is `android/app/build/outputs/bundle/release/app-release.aab`.

## Phase 3: Play Console setup

- [ ] Create the app, enroll in Play App Signing (keep the upload key).
- [ ] Upload the `.aab` to Internal testing first.
- [ ] App content forms:
  - Data safety: no data collected, no data shared. Data stored only on the
    device. No ads, no analytics. (Draft answers: `store/listing.md`.)
  - Ads: no ads.
  - Content rating: complete the questionnaire (no user content, no violence).
  - Target audience: not designed for children.
  - Government app: no. News app: no.
  - Financial features: no.
  - Privacy policy: paste the URL above.
- [ ] Store listing from Phase 1.
- [ ] Closed testing track: add 12 testers, run it for 14 days.

## Phase 4: Release and upkeep

- [ ] Apply for production after the closed test.
- [ ] Keep the Play update in step with site changes. Every wrapped release
      needs a new `versionCode` and the updated web files.
- [ ] In the store description and the app, keep "Not an official Church app".
      Keep the store screenshots free of Church logos.
- [ ] When you add a new web file, add it to `CORE` in `sw.js`. The `www/`
      copy script reads that list. Run `node --test tests/*.test.mjs` before
      each build.

## Beta APK builds (every web change)

Every new web change must go into the Android APK in the same task. Do not
leave the APK behind the website. The phone app has no service worker, so it
only gets new files when it is rebuilt.

1. Commit and push the tests and web changes: `node --test tests/*.test.mjs`.
2. Run the release tool with JDK 21 and Android SDK platform 37:
   ```
   node tools/release-android.mjs
   ```
   The tool bumps `versionCode` and `versionName` in
   `mobile/android/app/build.gradle`, builds `mobile/www`, copies the web files
   into the Android assets folder, builds and signs the release APK, checks it
   with `apksigner` and `aapt2`, copies it to
   `release/deepdive-android-beta-N.apk`, creates the GitHub pre-release
   `android-beta-N`, uploads the APK, and checks the published SHA-256.
   Keep the old releases for testers who have not updated yet.
3. Check on an Android emulator or phone: launch, English and Spanish search,
   backup export and restore, and offline use.

Keep `mobile/android/deepdive-beta.jks` and
`mobile/android/keystore.properties` safe and out of git. Every update must be
signed with the same key.

The Android Java source is tracked at `tools/android/MainActivity.java`. It
holds the `DeepDiveNative.saveBackup` bridge for backup export. The release
tool copies it into `mobile/android/app/src/main/java/com/brogers36/deepdive/MainActivity.java`
before each build and fails if the bridge is missing.

## Known risks

- The app name and topic text quote the Book of Mormon and Church leaders.
  Quotes stay short and link to official pages. Answer any Play review question
  with the "not an official Church app" note and the source links.
- `book-of-mormon.pdf` adds about 9 MB to the app download. That is acceptable
  for a study app, but note it in the listing.
- The Play Console test-rules and target API level change over time. Follow the
  values Play Console shows when you submit.
