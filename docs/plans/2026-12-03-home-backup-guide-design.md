# Home Backup Power Guide: Design

Date: 2026-12-03. Status: approved in brainstorming, specified in `2026-12-03-home-backup-guide-spec.md`, and built on `feat/site`. Every open item below was resolved during the build, with sources on the page.

## Purpose

A one-page guide that helps one reader decide what kind of backup power fits her home. She reads it on a laptop first and a phone second, like the RAV4 trim guide.

The RAV4 guide was about four specific cars. This guide is about a category. It explains the ideas, points her toward one or two types of setup, and shows real products only as dated examples of each type. It is not a spec sheet for any product.

She doesn't yet know what outage she's planning for (a few hours vs. a week-long summer outage like Hurricane Beryl in 2024), so the guide has to help her work that out. The configurator is the page's backbone.

## What we know about her home

- City water, so no well pump.
- Unknown whether she has a natural gas line.
- Electrical panel likely from the late 1980s. Size (amps) and brand unknown.
- The garage gets very hot, with many 100°F+ days a year.
- She may buy the RAV4 Plug-in Hybrid, whose outlet can run appliances.

These facts shape the content (heat, panel checks, the gas question, the RAV4 option), but the configurator stays general and lets her answer "not sure" where that makes sense.

## Decisions

| Decision | Choice | Why |
| --- | --- | --- |
| What "generic" means | A standalone guide about the category, in its own folder and repo. Copy useful RAV4 tooling, share no code. | Two guides aren't enough to show what a shared framework should be. Extract one if a third guide appears. |
| What the configurator suggests | One or two types of setup, each with two or three dated real examples. | Examples are sourced facts we can re-check. A ranked "best model" would be an opinion dressed as a fact and would go stale. |
| Installers | A vetting checklist, how to search, and a short dated list of local companies whose credentials we confirmed. Labeled "not an endorsement." | It gives her a starting point while being honest that we can confirm licenses and certifications, not workmanship. |
| Layout | One long page with a table of contents, configurator near the top. | Same shape as the RAV4 page she already knows, one link to send, same on laptop and phone. |
| Photos | Simple drawings of each setup type, no product photos. | Keeps the page about types, and avoids using makers' photos without a clear right. |
| RAV4 comparison | The Plug-in RAV4's outlet is one of the setup types, using the same Toyota figures the RAV4 page cites. | She may buy it, and it's a real small backup she'd already own. |

## Page outline

1. **Opening.** One short paragraph on what backup power does and what this guide helps her decide.
2. **"What fits your home" configurator.** Its result links to the sections below.
3. **How long it lasts.** Capacity, usable vs. advertised energy, and a run-time view built on the RAV4 page's outage calculator pattern.
4. **Startup power.** Running vs. startup (surge) watts, and 120 V vs. 240 V.
5. **How it connects to your house.** The ladder: extension cords, a manual transfer switch or interlock kit with an inlet, an essential-circuits subpanel, whole-home with automatic switchover, smart panels. For each step: what it powers, whether it switches over on its own, whether the lights blink, rough cost, and whether it needs an electrician and a permit.
6. **Your options compared.** Each setup type with two or three dated examples, including standby generators and the Plug-in RAV4.
7. **Recharging.** Wall power, solar (and why grid-tied solar shuts off in an outage), a generator, a car.
8. **Heat, safety and where it goes.** Hot garages and heat derating, LFP vs. NMC, install location rules, the warning against backfeeding through a dryer outlet, and how to read her panel's label for size and brand (Federal Pacific and Zinsco panels have known problems).
9. **What it really costs.** Install, permits, a possible panel upgrade, lifespan and warranty terms, the federal tax credit's status, and lease and PPA fine print (rising payments, liens, company failure).
10. **Finding an installer.** Checklist, how to search, the dated local shortlist.
11. **Red flags in a sales pitch.**
12. **Sources.**

## Configurator

All questions fit on one screen. She has to pick at least one appliance and an outage length before the page suggests anything. The outage question has no "not sure" and nothing selected at first, so the page never plans around a guess she didn't make (decided 2026-12-03). The other questions allow "not sure" and can be skipped.

1. What do you want to keep running? She taps appliances (fridge, CPAP, phones and Wi-Fi, lights, fans, window AC, central AC, microwave and others). Each appliance carries a running and a startup wattage.
2. How long an outage: a few hours, a day, several days, a week or more?
3. Should it come on by itself, or is plugging things in during an outage fine?
4. Do you have natural gas? The question shows how to tell (a gas meter outside, a gas stove or water heater).
5. Are you getting the Plug-in RAV4? Yes, no, maybe.
6. Rough budget, or skip.

The setup types it can suggest:

- Portable power station
- Large portable unit connected through a transfer switch
- Installed battery for essential circuits
- Whole-home battery
- Standby generator (with a note that it can run from a propane tank where there's no gas line; propane is not its own option)
- The Plug-in RAV4's outlet

It suggests one or two, each with a plain reason built from her answers ("Central AC needs about 4,000 W to start, which only whole-home batteries or a generator can supply"), a rough price range, and a link to that type's examples.

Each rule can be stated in one sentence. Examples: a total startup draw above what portable units supply rules them out, and "a week or more" with natural gas always shows the generator for comparison. The thresholds and price ranges in this document are placeholders until each has a source.

## Facts and sources

Three kinds of claims, labeled differently on the page:

- **Sourced facts** carry a citation and a "checked [month]" date: example product specs and prices (makers' pages), the tax credit's status (IRS), install rules (fire and building codes as adopted locally), electrician licensing and installer credentials (TDLR license lookup, makers' installer finders), and the RAV4 figures (the Toyota sources the RAV4 page cites).
- **Typical figures** (appliance wattages, startup surges, installed-cost ranges) are labeled "typical" and cite where the range comes from.
- **Advice** (red flags, what to check) reads as advice, never as fact.

In `data.js`, every fact has a source and a checked date. The footer is built from that list, so a fact can't appear without a citation.

## Checks

Same approach as the RAV4 project: `npm run check` prints ALL PASS or each failure.

- Playwright at five widths plus dark mode, WCAG 2.2 AA via axe, the layout check, and any page error or failed load counts as a failure.
- `logic-check.test.js` replaces the RAV4 project's `year-check.js`. It runs in Node's built-in test runner against the rule modules directly (see the spec). It holds configurator scenarios worked out by hand from the sources, such as "fridge + CPAP + Wi-Fi, one day, plugging in is fine → portable power station, about N hours." Its numbers never change to make the page pass.
- `facts-check.js` confirms every fact has a source and a checked date, and every source appears in the footer. A fact older than six months prints a warning without failing the run, because staleness comes from the calendar rather than from a code change.

## Project setup

- Location: `~/code/projects/home-backup-guide`. The name covers generators as well as batteries.
- Its own GitHub repo under DavidStinson, published with GitHub Pages and marked `noindex`.
- No runtime dependencies and no build step. Dev dependencies, exact-pinned, and nothing more without asking: the RAV4 project's set (`playwright` 1.65.0, `@axe-core/playwright` 4.14.0, `pixelmatch` 8.0.0, `pngjs` 7.0.0), plus code-correctness tools agreed 2026-12-03: `typescript`, `oxlint` with `oxlint-tsgolint`, `fast-check`, and Stryker (`@stryker-mutator/core`, `@stryker-mutator/tap-runner`). The spec pins their versions.
- A project `CLAUDE.md` for philosophy and decision rules, and a hub skill at `.claude/skills/home-backup-guide/` with references for checks, adding a fact, and design decisions.
- Copied from the RAV4 project and then maintained separately: the check runner, `layout-check.js`, `shoot.mjs`, `shot-diff.mjs`, the base type scale and colors, and the outage calculator's pattern.

## Open items for the spec

- Source every threshold, price range and wattage before it goes on the page.
- Confirm the federal battery tax credit (25D) status for 2026 installs with IRS sources.
- Confirm which fire and building code rules apply to home batteries in her city and county.
- Confirm the Plug-in RAV4's outlet limits from the RAV4 project's sources.
- Pick the example products for each setup type and the installer shortlist.
