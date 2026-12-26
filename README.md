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

The script exits with code 1 when an English quote or its link fails. Lines that start with `ES?` list Spanish quotes that differ from the official Spanish page.
