# Book-of-Mormon-DeepDive

## Check quotes against their sources

Run this script with internet access:

```
node tools/check-sources.mjs
```

The script reads every quote in the "Scripture context check" notes from `search-context.js`. It checks two things:

- Each quote appears on the page it links to.
- Each Spanish quote appears on the official Spanish page (for Church pages in Spanish).

A point can set `esUrl` when its Spanish link is the English page (for example, when no Spanish page exists).

The script exits with code 1 when a quote, its link, or a Spanish link fails. A GitHub Action runs this check and the verse check below every Monday (`.github/workflows/source-check.yml`).

## Check every verse against the official text

Run this script with internet access:

```
node tools/check-verses.mjs
```

It reads every verse from the built-in PDF text and every verse from `verse-search-es.js`, then compares all 6,604 verses with the official Church page in each language. Usage: `--lang=eng`, `--lang=spa`, or `--lang=both` (the default). The English check compares words and ignores space around dashes and hyphens; the Spanish check compares the exact text. It exits with code 1 on any mismatch. The weekly GitHub Action runs it too.

When a weekly check fails, the action opens an issue titled "Weekly source check failed". Later failures add a comment to that issue. When both checks pass again, the action adds a comment and closes the issue. The same result appears in the run's job summary.

`tests/verse-search.test.mjs` holds a SHA-256 snapshot of both checked texts. When a text fix is on purpose, run `check-verses.mjs` first, then update the two hashes in that test. The Spanish text file `verse-search-es.js` is built from the official pages; do not edit it by hand.

`tests/cache-version.test.mjs` fails when a web asset changes without a new cache name in `sw.js` or a new `?v=` number in `index.html`. Bump one of them before you commit. On GitHub, `.github/workflows/test.yml` runs the whole test suite on every push and pull request, so the same test also checks commits. The workflow actions are pinned to full commit hashes.

The script exits with code 1 when an English quote or its link fails. Lines that start with `ES?` list Spanish quotes that differ from the official Spanish page.

## Come Follow Me

`come-follow-me.js` holds the weekly Come Follow Me lessons for 2026 (Old Testament) and 2027 (New Testament), with the DeepDive topics and Book of Mormon search words for each week. The section shows the lesson for today's date, links to the official lesson on ChurchofJesusChrist.org, and opens the related topics and searches in the app. Add the next year's manual to `YEARS` when the Church publishes it, and keep the `?v=` number in `index.html` and the cache name in `sw.js` current after a change.

## The Savior in different languages

`#savior` presents a comparative study of 125 languages and language varieties (2 October 2026) as an explorable section. `savior-study.js` holds the report text, the 125-language data table (one row per language: language, region, form, transliteration, literal gloss, strategy, source, confidence, IPA, breakdown), the outlier table, the references, and the study heading **The Savior in different languages**. `savior-study-es.js` holds the Spanish report text, notes, references, and the Spanish language name, literal gloss, and breakdown for each entry. The hub opens each part. Every part, list, and language card has a **← Go back** button at the top and at the bottom; it returns to the list you came from.

- The report text, language names, notes, and references are in English and Spanish. Buttons, filters, and menus follow the app language (EN and ES).
- The Data table list is sorted alphabetically by the language name the reader sees, for every filter and search.
- The counts and bars in **Corpus overview** are calculated from the 125 rows. The original report's figures are not included.
- To change an entry, edit its row in `savior-study.js` and its Spanish text in `savior-study-es.js`, bump the `?v=` numbers on their script tags in `index.html`, and bump `CACHE` in `sw.js`.

## Prophetic voices

`#linguistic` compares 29 voices in four groups: **Book of Mormon voices** (Nephi, Jacob, Alma, Mormon, Moroni, Lehi, King Benjamin, Abinadi, Captain Moroni, Helaman), **Women of scripture** (Sariah, Abish, Mary, the mothers of the stripling warriors), **Modern prophetic voices — men** (David O. McKay, Neal A. Maxwell, Thomas S. Monson, Russell M. Nelson, Jeffrey R. Holland, Dieter F. Uchtdorf, Dallin H. Oaks, Henry B. Eyring), and **Modern prophetic voices — women** (Sheri L. Dew, Chieko N. Okazaki, Elaine S. Dalton, Reyna I. Aburto, Tamara W. Runia, Emily Belle Freeman, Kristin M. Yee). Voices live in `V10_DATA.voices` in `index.html`; modern voices link to talks and writings on ChurchofJesusChrist.org. The Spanish voice cards use the `E.voices` array in `index.html` (same order as `V10_DATA.voices`).

## Research Studio examples

`#research` keeps the five lenses, the comparison studio, and the difficult questions. The topic list is labeled **Example topic**: the topics are examples, not the only topics. Zion and social justice and Imperfection and grace are no longer sections of their own. They are two worked examples inside **Examples of what the research lab can do**.

## Spiritual idiolects

`#idiolects` is a lesson based on the slides "Speaking the Language of the Spirit: Spiritual Idiolects". `spiritual-idiolects.js` holds the text, the opening definitions (idiolect, dialect, spiritual idiolect), and the five parts. The definition of idiolect is at the top of the section. Every part has a **← Go back** button at the top and at the bottom. UI labels, definitions, and all five lesson parts follow the app language (EN and ES). To change the text, edit `spiritual-idiolects.js`, bump the `?v=` number on its script tag in `index.html`, and bump `CACHE` in `sw.js`.

## Daily spiritual drop

`daily-drop.js` holds 30 short items (quick lessons, Book of Mormon facts, scriptures, and ideas to try) with English and Spanish text. Home shows one item each day in a pop-up, once per local calendar day (saved in `localStorage` as `deepdive-daily-seen`). The button **Today’s spiritual drop** on Home opens the same item again. The pop-up waits while a tutorial or another dialog is open.

## Release an Android beta

Run this script with JDK 21, Android SDK 37, the Android project (`mobile/`), and the signing key in place. The Android Java source is tracked at `tools/android/MainActivity.java`. The rest of `mobile/` (Gradle files, keystore, local paths) stays out of git. A fresh clone must create the Android project first (Capacitor `add android`), then install the Capacitor plugin packages once:

```
cd mobile && npm ci && cd ..
node tools/release-android.mjs
```

It does the whole release in one step:

1. Raises `versionCode` by 1 and sets `versionName` to `1.0.0-beta-<versionCode>` in `mobile/android/app/build.gradle`.
2. Builds `mobile/www` with `tools/build-www.mjs`, copies the web files into the Android assets folder, and compares every copied file.
3. Copies the tracked `tools/android/MainActivity.java` to `mobile/android/app/src/main/java/com/brogers36/deepdive/MainActivity.java` and fails if the `DeepDiveNative.saveBackup` bridge is missing.
4. Builds the signed release APK with `./gradlew assembleRelease --no-daemon`.
5. Checks the APK with `apksigner` and `aapt2`: package name, version, and a signing certificate that matches the previous beta.
6. Copies the APK to `release/deepdive-android-beta-<N>.apk` and writes `release/deepdive-android-beta-<N>.json` with the APK hash, signer, and web file hashes.
7. Creates the GitHub pre-release `android-beta-<N>`, uploads the APK, downloads it again, and checks that the SHA-256 matches the local file.

Options: `--skip-upload` builds and checks the APK only. `--no-bump` keeps the current version. `--allow-dirty` allows uncommitted tracked changes.

`tests/android-release.test.mjs` fails when a web file changes without a new version and a built APK (when `mobile/` and `release/` are present). It also checks that each release APK matches its recorded SHA-256, that `tools/android/MainActivity.java` keeps the `DeepDiveNative.saveBackup` bridge, and that the `mobile/` copy matches the tracked file when it is present.

## Browser smoke test

`tests-e2e/smoke.mjs` starts a local server, opens the real app in headless Chromium, and checks that the page loads with no errors, English phrase search finds Moroni 7:45, word forms highlight related words, backup export and restore work, the service worker caches the app for offline use, and Spanish search works.

Run it locally:

```
npm ci
npx playwright install chromium
node tests-e2e/smoke.mjs
```

The Tests workflow also runs it in a `smoke` job on every push and pull request.

## More results

The Topics study page and Search show the first results and add **Show more verses**, **Show more topics**, or **Show more PDF pages** buttons when more matches exist. English verse search also finds common forms of the same verb and noun: `say` finds `said` and `saith`, `come` finds `came`, `speak` finds `spake`, `believe` finds `believed`, `weep` finds `wept`, and `child` finds `children`. The groups are in `FORM_TABLE` in `verse-search.js`. Spanish search finds plural and singular pairs (`oraciones` finds `oración`), gender pairs (`hija` finds `hijo`), and common verb forms (`arrepentimiento` finds `arrepintieron`); the groups are in `FORM_TABLE_ES`, and simple plural pairs such as `ciudad`/`ciudades` and `luz`/`luces` work without a group. Spanish search still matches whole words only, so `fe` does not match `perfecto`. `TopicWeb.build` returns every matching topic; the page shows six at first.

## Backup and restore

The Journal section has **Export all data** and **Restore all data**. The backup file holds every key that starts with `bom-` or `deepdive-`: journal notes, saved verses, study paths and progress, and settings. Restore replaces those keys and reloads the page. On the website, **Export all data** downloads the file. In the Android app, it opens the system Save dialog through the `DeepDiveNative.saveBackup` bridge in `MainActivity.java` (tracked at `tools/android/MainActivity.java`), because Android WebView ignores blob downloads; **Restore all data** uses the system file picker. The smaller **Export journal** and **Import journal** buttons still work on notes only.

## Standard works in topics

Every study topic in `TOPICS` (in `index.html`) has references from the Bible, the Book of Mormon, the Doctrine and Covenants, and the Pearl of Great Price. `topic-web.js` reads citations from all four works, in English or Spanish (for example `John 3:16`, `D&C 19:16-19`, `Moses 4:2`, `Juan 3:16`, `DyC 19:16-19`, `Moisés 4:2`), and links each one to ChurchofJesusChrist.org in the app language. The full-text search scans only the extracted text of the Book of Mormon PDF that comes with the app (2013 English edition). In Spanish, the quiz is named **Prueba de conocimiento**.

## Connection map, Spanish topics, and Spanish search

- The connection map handles mouse clicks on stars, touch taps, and keyboard Enter or Space. Connected topics on the Topics study page stay visible; only the reflection questions sit inside the **Next: questions for deeper study** fold.
- In Spanish, topic names and common words (for example `oración`, `fe`, `caridad`, `pobres`, `gracia`) find their study topics and Spanish study guides. In Topics, `caridad`, `pobres`, and `gracia` open the Caridad y amor, Cuidar de los pobres, and Gracia y Expiación guides. Spanish full-text search reads the official Spanish verse text in `verse-search-es.js` and shows Spanish verses. It ignores accents and case and matches whole words, so `oracion` finds `oración` and `fe` does not match `perfecto`. `VerseSearch.translateQuery` still maps common Spanish words to English for PDF page matches and as a fallback when the Spanish text is not loaded. `SearchContext.match` also matches Spanish trigger words for the context notes.
- Topic connection reasons, map example chips, journal prefilled titles and prompts, the PDF page label, and the quiz heading follow the app language.

## Low-priority polish

- First-run tips open only on Home. Each section has its own **Tutorial** button, so tutorials no longer pop up on every section change. The background colour menu closes after a pick.
- Search snippets remove stray footnote letters, including `a` where an article cannot go. A context rule drops `a` before verbs, adjectives, abstract nouns, plural nouns, and numbers (for example `a miracles` becomes `miracles`, `should a happen` becomes `should happen`, `of a Christ` becomes `of Christ`, `is a true` becomes `is true`, `was a obedient` becomes `was obedient`, `in a bondage` becomes `in bondage`, `called a king men` becomes `called king men`, `a great a stumbling-block` becomes `a great stumbling-block`, and `a Moses` becomes `Moses` in `that a Moses was commanded`). Real articles stay, including before rare nouns and names: `a God`, `a Messiah`, `will raise up a Moses`, `out of the mouth of a Jew`, `a Mount`, `a pass`, `a still voice`, `a dried reed`, `a polished shaft`, `a live coal`, `a clear conscience`, `a feast`, `a direct course`, `a sin`, `a whisper`, `a writing of divorcement`, `a howling`, `a hen`, `a bed`, `a damned soul`, `a determined resolution`, `a wonderfully great army`, `a holy God`, `a knowledge`, `a love of God`, `a repentance granted`, `a witness`, `a wilderness`, `a cause`, `a search`, `a wonder`, `a separate people`, and `so great a number`, `so great a work`, `so great a crime`, `so great a slaughter`, `so great a miracle`. `shall a cry go forth`, `yea, a cry went forth`, `shall do a work`, `we a remnant`, and `he a shadow` also stay, while `the a love of God`, `given me a knowledge`, `to a search them`, `did a work`, `they shall a cry from the dust`, `and a howling`, and `they did a separate one` lose the marker. Real phrases such as `a hope in Christ`, `a God of miracles`, `with a firmness unshaken`, `with a steadfastness in Christ`, `a lowliness of heart`, and `a consciousness of guilt` stay. The cleaned text matches the official Book of Mormon text for articles in all 6,604 verses.
- The embedded PDF page text is repaired: soft hyphens and line-break hyphen splits are joined, run-together words are split, and verse text that the PDF text layer cut at footnote references or chapter starts is restored (for example Mosiah 6:3, Mosiah 17:2, Ether 1:6, Ether 12:2, 3 Nephi 9:1, and 2 Nephi 16:1). To change the page text, fix the `DATA` pages blob in `index.html` and bump the cache name in `sw.js`.
- Spanish map reasons quote Spanish words (`fe`, `caridad`) instead of English topic words such as `faith`.
- A map example chip, typed word, or reference keeps the topic dropdown in step with the web, and clears the old topic when the web is custom.
- In Spanish, the map chips `gracia`, `caridad`, and `pobres` open the built-in Gracia y Expiación, Caridad y amor, and Cuidar de los pobres study topics, like the Topics page does.
- When a click adds content lower on the page (map chips and stars, quiz answers, saved journal notes, built paths, path steps, voices, motifs, research results, and Come Follow Me weeks), the page brings that new content into view. In **Voices & language**, a voice or motif click scrolls to its detail panel. In **The Savior in different languages**, a filter change or **Clear filters** scrolls to the language rows. The map also has a **Details ↓** button in its toolbar.
- The map history has **Next →** beside **Back**. Lesson parts in Spiritual idiolects and ordered chapters in The Savior in different languages also show **Next →** beside **Go back**, except on the last part or chapter.
- Picking a background color in the light theme saves the color but stays in the light theme. Theme buttons keep the dark or light look.
- On small phones, the header buttons are at least 44 px tall.
- The quiz cycles four question wordings. A typed reference such as `John 3:16` or `Juan 3:16` gets reference-aware study questions instead of the generic theme questions.
- **Escape** leaves the map full screen. The **A− / A+** text size buttons scale Home text too, and the Home button is highlighted only when Home is active.
- Home tagline: "Explore scripture and the Book of Mormon your way" (Spanish: "Explora las Escrituras y el Libro de Mormón a tu manera").
- `privacy.html` puts the language of the app first and has Español / English buttons.
- Come Follow Me shows the course and year clearly (for example "Esta semana · 2027 · Nuevo Testamento") and groups weeks by year with the selected week year first.
- Spanish **Voces proféticas** translates modern talk titles, labels, and dates. The Spanish journal export file is named `diario-bom-deepdive.json`.

## Footer

The footer links to the LDS scriptures online on ChurchofJesusChrist.org (English or Spanish, following the app language). It also shows **© 2026 Brandon M. A. Rogers. All rights reserved.** and says that no part of the work may be used to train artificial intelligence (AI) models.

## Privacy and offline use

`privacy.html` is the privacy policy (English and Spanish). It shows the app language first and has language buttons. The footer of the app links to it. The privacy policy URL for the store is `https://brogers36.github.io/Book-of-Mormon-DeepDive/privacy.html`.

The service worker caches the app shell (`CORE`) at install, then `book-of-mormon.pdf` (`EXTRA`). If the PDF download fails, the app still installs and tries again on the next online visit. Only full (200) responses are cached, so a partial PDF answer cannot replace the cached PDF.

`node tools/build-www.mjs [outDir]` builds the `www/` folder for the Android wrapper. It copies each file in the `CORE` list of `sw.js` and the `EXTRA` list (`book-of-mormon.pdf`). The default `www/` folder is in `.gitignore`.

See `PLAY.md` for the plan to wrap the app for Google Play.
