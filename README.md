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

The script exits with code 1 when a quote, its link, or a Spanish link fails. A GitHub Action runs it every Monday (`.github/workflows/source-check.yml`).

`tests/cache-version.test.mjs` fails when a web asset changes without a new cache name in `sw.js` or a new `?v=` number in `index.html`. Bump one of them before you commit.

The script exits with code 1 when an English quote or its link fails. Lines that start with `ES?` list Spanish quotes that differ from the official Spanish page.

## Come Follow Me

`come-follow-me.js` holds the weekly Come Follow Me lessons for 2026 (Old Testament) and 2027 (New Testament), with the DeepDive topics and Book of Mormon search words for each week. The section shows the lesson for today's date, links to the official lesson on ChurchofJesusChrist.org, and opens the related topics and searches in the app. Add the next year's manual to `YEARS` when the Church publishes it, and keep the `?v=` number in `index.html` and the cache name in `sw.js` current after a change.

## Savior study (Savior in the Religious Sense)

`#savior` presents the attached report *Savior in the Religious Sense* (2 October 2026) as an explorable section. `savior-study.js` holds the report text, the 125-language data table (one row per language: language, region, form, transliteration, literal gloss, strategy, source, confidence, IPA, breakdown), the outlier table, and the references. The hub opens each report part. Every part, list, and language card has a **← Go back** button at the top and at the bottom; it returns to the list you came from.

- The report text and language data are in English. Buttons, filters, and menus follow the app language (EN and ES).
- The counts and bars in **Corpus overview** are calculated from the 125 rows. The original report's figures are not included.
- To change an entry, edit its row in `savior-study.js`, bump the `?v=` number on its script tag in `index.html`, and bump `CACHE` in `sw.js`.

## Privacy and offline use

`privacy.html` is the privacy policy (English and Spanish). The footer of the app links to it. The privacy policy URL for the store is `https://brogers36.github.io/Book-of-Mormon-DeepDive/privacy.html`.

The service worker caches the app shell (`CORE`) at install, then `book-of-mormon.pdf` (`EXTRA`). If the PDF download fails, the app still installs and tries again on the next online visit. Only full (200) responses are cached, so a partial PDF answer cannot replace the cached PDF.

`node tools/build-www.mjs [outDir]` builds the `www/` folder for the Android wrapper. It copies each file in the `CORE` list of `sw.js` and the `EXTRA` list (`book-of-mormon.pdf`). The default `www/` folder is in `.gitignore`.

See `PLAY.md` for the plan to wrap the app for Google Play.
