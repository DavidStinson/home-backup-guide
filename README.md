# Home backup power guide

A one-page guide to backup power for a home in Texas: how long a battery lasts, what starts a motor, how a setup connects to the house, what each kind costs, how to find an installer, and the red flags in a sales pitch. A short set of questions at the top suggests one or two kinds of setup.

The site in `site/` is plain HTML, CSS and JavaScript modules with no build step. Serve the repo root and open `/site/`:

```sh
npm run serve    # http://127.0.0.1:8766/site/
```

## Checks

```sh
npm install
npx playwright install chromium
npm run check    # types, lint, tests, then the page at five widths and dark mode
npm run mutate   # mutation testing of the rules and the page's words
```

`npm run check` prints ALL PASS or lists each failure. Every fact cites a source, listed in the page's footer.
