# Checks

`npm run check` (`tools/check.mjs`) runs three static gates in order and stops at the first failure: `tsc` (strict checkJs over `site/`, `test/` and `tools/`), `oxlint --type-aware`, and `node --test`. Then it serves the repo, opens headless Chromium at 390, 700, 1100, 1400 and 1500 px plus 1400 px dark, and in each takes a full-page screenshot to `.check/shots/`, runs axe (WCAG 2.2 A and AA), and runs `layout-check.js` and `page-check.js` in the page. It also ticks an item in the installer checklist, reloads, and checks the tick stayed and that unusable saved data loads as nothing ticked (H-105). At 1400 px with motion allowed, it opens a section's Sources and reads the running animations: the height must animate within 400 ms, with no delay and no linear curve except on fades, and closing must be shorter than opening (H-103). Durations and curves come from the `--dur-*` and `--ease-*` tokens in `styles.css`. `page-check.js` holds the page's behavior, one numbered rule each; rule 9 (H-103) checks each section's Sources button count, that it starts closed and hidden, and that it opens and closes; rule 10 (H-007) checks each setup card's drawing (see `drawings.md`); rule 11 (H-114) checks the power lines: none before every question is answered, then for fridge, internet, phones and microwave two lines labeled Running: and Startup load: with bars drawn within 1% of their share and none amber, and for kettle, microwave and induction burner under $5,000 a nothing-fits card with a full amber bar beside "more than its". Rule 12 (H-121) picks fridge, internet, phones and a week, and checks the RAV4's chart bar has a hatched part running from the end of its charge to the end of the bar, that its line and the RAV4 card both mention a full tank of gas, and that the note under the chart explains the hatching. Rule 13 (H-122) fails on any page text that names a mark by a light or dark shade ("dark line", "lighter part"), since the colors swap between the light and dark schemes. Rule 14 (H-124) checks that "How it connects to your house" lists its four ways with no numbered list, no marker before each, and no "step" in the section. Every file under `site/img/` must be at most 150 KB (`results.images`). Before the screenshot it scrolls the page to load every lazy picture. Any page error, `console.error` or failed load fails the run. Sources checked more than six months ago print a warning without failing. `--quick` checks 390 and 1400 only; `--no-shots` skips screenshots. Results land in `.check/results.json`.

## The layout rules

`tools/layout-check.js` holds these, each named by its rule in `designing-ui` (G) or its entry in `design-decisions.md` (H):

| Rule | Fails when |
|---|---|
| G2 | a hyphenated word in a heading, label or name can break at its hyphen. Wrap it in `<span class="nw">`, or build it with `keepHyphens()` from `ui/dom.js`. |
| G6 | a mark (check, cross, arrow) is typed as a character instead of drawn |
| G9 | a `:hover` rule sits outside `@media (hover: hover)` |
| G11 | text a reader needs is under 15px |
| G12 | running text ends on a line holding one word |
| H-101 | a box in the page is wider than the reading width (`--reading`), or text inside a box or a `.reading` column stops more than 1 px short of its container's right edge. Size the box to the text, not the text inside the box. |
| H-102 | a setup card sits beside another instead of below it |
| H-106 | the budget answers aren't one to a row under 600 px and three to a row from there up, or an answer's label breaks over two lines |
| H-107 | no appliance tile shows a time, a time doesn't end "a day", tiles several to a row differ in height, or a tile one to a row puts its time on a second line |
| G13 | a number and its unit are joined by a plain space. Use `&nbsp;` in HTML and ` ` (or the `NB` constant) in JS. |

G13 matches a number followed by a capitalized word, so a sentence like "bankrupt in 2025. A court approved" reads as a number and a unit. The page's fix was to reword the sentence. Keep the rule as it is: a check rule that proves wrong gets deleted, never loosened.

## Tests

- `data.test.js` checks the real data's shape and citations: every citation names a source, every source is cited by the catalog or the page, every estimate says how it was worked out.
- `logic-check.test.js` holds what the rules make of the real catalog, with each expected number worked out in a comment from the sources. When one fails, fix the data or the rule.
- The other files test one module each, on fixtures from `fixtures.js` and arbitraries from `arbitraries.js`.


## Mutation testing

`npm run mutate` runs Stryker over the pure files in `stryker.config.json`'s `mutate` list (the domain minus its data files, and the pure UI files), with the tap runner. A new pure file joins the list; DOM wiring stays out of it and is held by the page checks. The report goes to `reports/mutation/` (gitignored). Each equivalent mutant carries a disable comment that says why no input can detect it; read those before adding one.

## Screenshots

`node tools/shoot.mjs` answers the configurator (fridge, Wi-Fi, phones, a day, some setting up is OK, gas not sure, RAV4 maybe, budget skipped) and loads every lazy picture, and writes one screenshot per section to `.check/sections/<width>[-dark]/<id>.png`. Options: `--widths 1400,390` (the default) and `--dark`.

## When something fails

| Symptom | Cause | Fix |
|---|---|---|
| Stryker crashes with `ts.parseConfigFileTextToJson is not a function` | Stryker 10 reads `tsconfig.json` through a TypeScript function that TypeScript 7 no longer has | `stryker.config.json` lists `tsconfig.json` in `ignorePatterns`, so the file never reaches Stryker's sandbox. Keep it there. |
| `node --test test/` says "Cannot find module" | Node treats a folder argument as a file | Use the glob, as `npm test` does: `node --test "test/**/*.test.js"` |
| oxlint `no-unsafe-type-assertion` | a JSDoc cast such as `/** @type {X} */ (value)` | Narrow with a type predicate, `instanceof` or `in`, or use `@satisfies` |
| oxlint `consistent-function-scoping` in a test | a helper defined inside a test that captures nothing | Move it to module scope |
| `data.test.js`: "<id> is never cited" | a source in `sources.js` that nothing cites | Cite it with `data-cite` where the page uses it, or delete the source |
| tsc: a playwright `Page` is not assignable to axe's `Page` | two copies of `playwright-core`: `playwright` is pinned exactly, and `@axe-core/playwright` accepts any version, so npm installs the newest for it | `package.json` `overrides` gives axe `"playwright-core": "$playwright"`. Keep it when bumping Playwright; `npm ls playwright-core` should show one version. |
| oxlint `no-floating-promises` on every `test(...)` | `node:test`'s `test()` returns a promise that the runner awaits | `.oxlintrc.json` allows `test` from `node:test` as a known safe call. Every other promise still has to be handled. |
| tsc: a test passes a deliberately wrong value (an unknown kind, a made-up id) | the test checks a refusal the types already forbid | Put `// @ts-expect-error <why it is wrong on purpose>` on that line. Never loosen the production type. |
| a `// Stryker disable next-line` comment above `} catch {` doesn't take | the comment sits inside the `try` block, so it attaches to nothing in the catch | Break the line as `}`, then the comment, then `catch {`. A `disable`/`restore` pair around the whole `try` would also switch off the `try` block's own mutant. |
