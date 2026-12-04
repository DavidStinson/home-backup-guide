# Home backup guide

A one-page guide that helps one reader, a first-time buyer who isn't technical, work out what kind of backup power fits her home. She reads it on a laptop first and a phone second. It explains kinds of setup and points her to one or two; real products appear only as dated examples.

## Philosophy

- **Facts are sacred.** Every number is a cited value naming a source in `site/domain/sources.js`, and every sentence of fact on the page carries `data-cite`. Change a fact only with a source.
- **Three kinds of claim, labeled apart.** Sourced facts, typical figures, and advice. Advice never reads as fact.
- **Checks hold independent truth.** The numbers in `test/logic-check.test.js` are worked out by hand from the sources, never copied from the code. A test's expected value never changes to make it pass.
- **The rules are pure.** `site/domain/` has no DOM, time or I/O. Every sentence about a result lives in `site/ui/copy.js`.
- **No build step, no runtime dependencies.** The site is plain ES modules in `site/`. The dev dependencies in `package.json` are the agreed set; ask David before adding one.
- **Verified means `npm run check` prints ALL PASS**, and `npm run mutate` holds 100 after a change to the rules or the words.
- **Look before calling a design done.** `node tools/shoot.mjs`, then read the section screenshots.

## Decision heuristics

- When a change makes the page harder to follow for someone buying backup power for the first time, it is wrong even if it looks better.
- Plan around what she told the page. A question she skips counts as "not sure", never as a yes or a no, and the page suggests nothing until she picks an outage length.
- Name things the way she would ("Comes on by itself"), and keep the industry term as the secondary label ("automatic transfer switch").
- When a source is missing, say less. A range she can trust beats a precise number nobody stated.
- Write the test first, run it red, then change the page.

## Where things are

Implementation patterns (the checks, adding a fact, the design decisions and the taste queue) live in the hub skill at `.claude/skills/home-backup-guide/SKILL.md`. Read it before editing the site, the tests or the tools. The design and spec are in `docs/plans/`; the research behind the facts is in `docs/research/`.
