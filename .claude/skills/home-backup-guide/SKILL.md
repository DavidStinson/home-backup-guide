---
name: home-backup-guide
description: Use when editing the home backup power guide (site/) or its tools and tests: changing a fact, source, appliance, setup or rule, changing a section or style, adding a check, reviewing screenshots, or debugging a failing `npm run check` or `npm run mutate`.
---

# Home backup guide

The site is plain ES modules with no build step. `site/index.html` loads `site/ui/main.js`, which imports the rest.

| Folder | Holds | Rule |
|---|---|---|
| `site/domain/` | the facts (`sources.js`, `catalog.js`), the types (`units.js`, `appliances.js`, `setups.js`, `answers.js`) and the rules (`recommend.js`) | pure: no DOM, no time, no I/O. Every number is a `Cited` value from `facts.js`. |
| `site/ui/` | rendering and words: `copy.js` holds every sentence about a result, `format.js` every number format, `view.js` the configurator's states | DOM code lives here and only here |
| `test/` | `node:test` with fast-check; `logic-check.test.js` holds scenarios worked out by hand from the sources | its numbers never change to make a test pass |
| `tools/` | `check.mjs` (every gate), `layout-check.js` and `page-check.js` (run in the page), `shoot.mjs` (section screenshots) | |

Prose on the page cites its sources with `data-cite="<id> <id>"`; `main.js` turns those into each section's "Sources:" line and the footer list.

## The loop

1. Write the test or check first and run it **red** for the right reason: `npm test`, or `npm run check -- --quick --no-shots` for a page check.
2. Change the site.
3. `npm run check` until it prints ALL PASS (types, lint, tests, then five widths and dark mode).
4. When you changed a file in the `mutate` list of `stryker.config.json`: `npm run mutate`. The break threshold is 100, so every surviving mutant gets a killing test, or, when no input can tell it apart, a `// Stryker disable next-line <Mutator>: <reason>` comment.
5. For anything visible: `node tools/shoot.mjs` and read the screenshots in `.check/sections/` at real size.
6. Commit by type (Conventional Commits) on a branch.

## References

- `references/design-decisions.md`: the design calls David made, the ones an agent made that wait for him, and the taste queue. Read before changing how the page looks, reads or behaves.
- `references/checks.md`: what each gate covers, the layout rules (G-numbers), the tooling gotchas (TS 7 with Stryker, oxlint), and `shoot.mjs`. Read when a check fails or before adding one.
- `references/drawings.md`: the setup drawings, from image-model master to served WebP, what checks hold them, and a worked example of redrawing one. Read before touching `art/`, `site/img/`, `setup-art.js` or `tools/images.mjs`.
- `references/add-a-fact.md`: worked example of adding an appliance end to end, with the general shape for any fact. Read before touching `sources.js` or `catalog.js`.
