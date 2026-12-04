# Home Backup Guide: Tech Spec

Date: 2026-12-03. Elaborates `2026-12-03-home-backup-guide-design.md` (the design doc). Product decisions live there; this spec covers how to build it.

## Summary

A static one-page site in `~/code/projects/home-backup-guide/site/`, published as is. A pure domain layer (appliance load math, setup types, recommendation rules, facts) lives in native ES modules that both the page and Node's built-in test runner import. A thin UI layer renders the configurator, the run-time comparison and the footer from that domain. `npm run check` runs the Node tests first, then the RAV4-style browser checks.

## Context and current state

- The new repo has one commit: the design doc, on branch `docs/design-plan`. `main` has no commits.
- The RAV4 project (`~/code/projects/rav4-trim-guide`) is the precedent. Its site is classic scripts sharing one global scope (`data.js`, then `visuals.js`, then `app.js`). Its checks are scripts injected into the page by `tools/check.mjs` (Playwright plus axe). Its outage calculator (`rav4-site/visuals.js`, `VIS.outageDemo`) sums averaged appliance watts against the outlet's 1,500 W limit and divides an estimated 13.5 kWh of usable energy by the total.
- The RAV4 logic can only be tested through the DOM, because it lives inside closures in `visuals.js`.

## Goals

- Build the page outline and configurator from the design doc.
- Make the recommendation rules testable in Node without a browser, against expected values worked out by hand from sources.
- Make it impossible for a fact to appear on the page without a source and a checked date.
- Keep the RAV4 bar: no build step, no runtime dependencies, WCAG 2.2 AA, five widths plus dark mode, ALL PASS before every commit.

## Non-goals

- Saving her answers between visits or putting them in the URL. Nothing is stored, so the page has no persisted-state boundary.
- Ranking specific products. Examples are illustrations of a setup type (design doc).
- Sharing code with the RAV4 project (design doc).
- Any server, analytics or fetch at runtime.

## Invariants

1. Every fact the page renders carries a `SourceId` that exists in `SOURCES`, and every cited source appears in the footer.
2. The domain layer is pure. It does no DOM access, no `Date.now()` and no I/O. Time enters as a parameter.
3. `parseAnswers` and `recommend` are total. Every form state parses to `complete` or `incomplete`, and every complete `Answers` value returns a `Recommendation`, including "nothing fits."
4. Every setup type the configurator can name has at least one example and one section anchor on the page.
5. Expected values in tests come from hand calculations written in the test file's comments, never from the site's own data. A test's numbers never change to make the page pass.

## Design constraints

- The reader uses a laptop first, then a phone. Plain language and large type (RAV4 CLAUDE.md heuristics carry over).
- No build step. GitHub Pages serves `site/` as plain files.
- The configurator stays usable by keyboard and screen reader (accessible-state-transitions rules 3 and 4).

### Dependencies

- **Runtime:** none.
- **Dev, agreed in the design doc:** `playwright` 1.65.0, `@axe-core/playwright` 4.14.0, `pixelmatch` 8.0.0, `pngjs` 7.0.0.
- **Dev, agreed 2026-12-03 for code correctness:** `typescript` 7.0.2 (strict type checking of the JavaScript through JSDoc, `tsc --noEmit`), `oxlint` 1.96.0 with `oxlint-tsgolint` 7.0.2009 (linting, including type-aware rules), `fast-check` 4.11.0 (property tests through `fc.assert` in `node:test`), `@stryker-mutator/core` 10.1.1 with `@stryker-mutator/tap-runner` 10.1.1 (mutation testing of `site/domain/`). Versions are the npm latest on 2026-12-03, all exact-pinned. Nothing beyond this set without asking David.
- **Built in, no dependency:** `node:test` and `node:assert` (Node 24) for the logic tests.
- **Not used, and why:** zod. The site may not have runtime dependencies. It has two runtime boundaries. Form values from the DOM go through `parseAnswers`, with `in`-based predicates over static maps (the pattern the global CLAUDE.md names for a runtime string indexing a static map). The installer checklist's ticks, saved in the browser since H-105, go through `parseTicked` in `ui/ticked.js`: `JSON.parse` inside a try, then only the ids on the list are kept, and anything else loads as nothing ticked (`ticked.test.js`). zod would add a runtime dependency for one string array, so it stays out. A richer saved shape reopens the decision.

## Alternatives considered

### Option 1: Mirror the RAV4 structure

Classic scripts in one global scope: `data.js` (appliances, setups, sources), `visuals.js` (configurator and run-time demo, each a `VIS.*` returning `{html, init}`), `app.js` (rendering). Checks are injected into the page.

#### Usage (caller's view)

```js
// visuals.js: the rules live inside the demo's closure
VIS.configurator = () => ({ html: `...`, init(root){
  const set = () => { const on = checked(root); const w = on.reduce(...); /* rules inline */ root.querySelector('#fitSum').innerHTML = ... };
  root.addEventListener('change', set); set();
}});

// tools/logic-check.js, injected into the page by check.mjs
window.logicCheck = () => {
  click('#ap-fridge'); click('#ap-cpap'); choose('outage', 'day');
  return text('#fitSum').includes('portable power station') ? [] : ['fridge + CPAP for a day should suggest a portable power station'];
};
```

#### Contracts, call stack, and trade-offs

Call stack: input event → `set()` closure → DOM string. Tests reach the rules only by clicking through Playwright.

- **For:** proven in this family of projects, one less concept, the RAV4 skill's patterns transfer word for word.
- **Against:** the rules (the part most likely to be wrong) can only be tested through the DOM, slowly and with string matching. Rule logic and copy mix in one closure. The global scope means name collisions across files. Hand-worked scenarios turn into click scripts.

### Option 2: Pure domain modules plus a thin UI (ES modules)

`site/domain/*.js` are native ES modules with no DOM access. `site/ui/*.js` import them and own the DOM. The page loads `<script type="module" src="ui/main.js">`. Node imports the same domain files directly in `node:test`.

#### Usage (caller's view)

Quickstart for a contributor:

```js
import { recommend } from './domain/recommend.js';
import { parseAnswers } from './domain/answers.js';

const parsed = parseAnswers(new FormData(form));
// parsed.status: 'incomplete' (names what's missing) | 'complete'
const rec = parsed.status === 'complete' ? recommend(parsed.answers) : parsed;
// rec.status: 'incomplete' | 'suggested' | 'nothing-fits'
```

Call site 1, the configurator UI:

```js
// ui/configurator.js
form.addEventListener('change', () => {
  const parsed = parseAnswers(new FormData(form));
  renderRecommendation(resultRegion, parsed.status === 'complete' ? recommend(parsed.answers) : parsed);
  // writes into a live region that exists before the first write
});
```

Call site 2, the run-time comparison section, which shares the same load:

```js
// ui/runtime-chart.js
// needs only the appliances, so it updates before the outage length is picked
renderRuntimeChart(chartEl, loadFor(appliances), outageOrNull);   // one row per setup from runtimeFor
```

Call site 3, a logic test:

```js
// test/recommend.test.js
test('fridge, CPAP and Wi-Fi for a day suggests a portable power station', () => {
  const rec = recommend(answersFor({ appliances: ['fridge', 'cpap', 'wifi'], outage: 'day', switchover: 'manual-ok' }));
  assert.equal(rec.status, 'suggested');
  assert.equal(rec.primary.setup.type, 'portable');
});
```

#### Contracts, call stack, and trade-offs

Contracts are the ones in "Types, interfaces, and APIs" below. Call stack: `change` event → `parseAnswers(FormData)` → `recommend(answers)` → `loadFor` + `assess` per setup → `Recommendation` → `renderRecommendation` → live region text.

- **For:** the rules get fast, direct tests with hand-worked expected values (invariant 5). The run-time chart and the configurator share one load calculation, so they can't disagree. Copy stays in the UI and rules stay in the domain (functional core, imperative shell). Still no build step: browsers and GitHub Pages serve ES modules as is.
- **Against:** it departs from the RAV4 layout, so the hub skill needs its own worked example rather than a copy. Modules need an HTTP server locally (`file://` blocks them), which `npm run serve` already provides.

## Recommendation

Option 2. The recommendation rules are the riskiest code on the page, and Option 2 is the only one that tests them directly against hand-worked numbers. The cost is a different file layout from RAV4, which the hub skill documents once.

## Proposed design

Option 2 as sketched. The rest of this spec details it.

## Usage (caller's view)

See Option 2's usage. Unchanged.

## Domain model and types

Types are written as TypeScript. The implementation is JavaScript with JSDoc `@typedef`s carrying the same shapes, checked by `tsc` under `strict`, `checkJs`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. Brands are created only by the smart constructors in `units.js` (`watts(n)`, `kwh(n)`, `hours(n)`, `dollars(n)`), which reject non-finite and negative numbers. The JSDoc cast inside each constructor is the one allowed cast, with a `SAFETY:` comment. Data files build values through these constructors (`runW: cited(watts(150), 'typical', 'doe-appliance-energy')`).

```ts
// domain/units.ts (JSDoc in units.js)
type Watts = number & { readonly __brand: 'Watts' };      // power, instantaneous
type KilowattHours = number & { readonly __brand: 'KWh' }; // energy
type Hours = number & { readonly __brand: 'Hours' };
type Dollars = number & { readonly __brand: 'Dollars' };
type Range<T> = { readonly low: T; readonly high: T };     // low <= high, checked by facts tests
```

Brand only where confusion is realistic. Watts vs. kWh is the classic mix-up in this domain, so both are branded.

```ts
// domain/facts.ts: the citation model
type SourceId = string & { readonly __brand: 'SourceId' };
type CheckedMonth = `${number}-${'01'|'02'|'03'|'04'|'05'|'06'|'07'|'08'|'09'|'10'|'11'|'12'}`; // '2026-12'

type Source = {
  readonly id: SourceId;
  readonly publisher: string;   // 'Toyota', 'IRS', 'TDLR'
  readonly title: string;
  readonly url: string;
  readonly checked: CheckedMonth;
};

type FactKind = 'sourced' | 'typical';  // advice is plain copy in index.html and carries no source
type Cited<T> = { readonly value: T; readonly kind: FactKind; readonly source: SourceId };
```

```ts
// domain/appliances.ts
type ApplianceId = 'fridge' | 'freezer' | 'cpap' | 'wifi' | 'phones' | 'lamps' | 'laptop' | 'fan'
  | 'tv' | 'microwave' | 'window-ac' | 'central-ac' | 'space-heater';   // final list waits on sourced wattages

type Appliance = {
  readonly id: ApplianceId;
  readonly name: string;                 // buyer's words: 'Refrigerator'
  readonly runW: Cited<Watts>;           // while running
  readonly startW: Cited<Watts>;         // brief surge when a motor starts; equals runW for no motor
  readonly avgW: Cited<Watts>;           // average over a day, for energy (fridges cycle)
  readonly volts: 120 | 240;
};

type Load = {
  readonly avgW: Watts;        // sum of avgW
  readonly runW: Watts;        // sum of runW: everything running at once
  readonly startW: Watts;      // runW plus the largest single (startW - runW): one motor starting while the rest run
  readonly needs240: boolean;  // any selected appliance is 240 V
};
```

`Load.startW` uses the standard sizing method: motors rarely start at the same instant, so the worst case is everything running plus the biggest single surge.

```ts
// domain/setups.ts
type SetupType = 'portable' | 'portable-transfer' | 'essential-battery' | 'whole-home-battery'
  | 'standby-generator' | 'rav4-outlet';

type Energy =
  | { readonly kind: 'battery'; readonly usableKwh: Cited<Range<KilowattHours>> }  // at the outlet, after conversion losses
  | { readonly kind: 'fuel'; readonly fuel: 'natural-gas' };                       // runs as long as gas flows

type Setup = {
  readonly type: SetupType;
  readonly name: string;                    // 'Portable power station'
  readonly anchor: string;                  // section id the result links to
  readonly energy: Energy;
  readonly continuousW: Cited<Watts>;       // what it can supply steadily (low end of the type)
  readonly startW: Cited<Watts>;            // surge it can supply (low end of the type)
  readonly has240: boolean;
  readonly switchover: 'automatic' | 'manual';
  readonly price: Cited<Range<Dollars>>;    // installed, typical
  readonly examples: readonly Example[];    // invariant 4: at least one
};

type Example = {
  readonly name: string;                    // product name as the maker writes it
  readonly usableKwh?: Cited<KilowattHours>;
  readonly continuousW: Cited<Watts>;
  readonly price: Cited<Dollars>;
  readonly url: string;
};
```

Setups are compared at the low end of each type's capability on purpose. Saying "a portable unit can start this" should be true of the ordinary unit she'd find, not the biggest one.

```ts
// domain/answers.ts
type OutageLength = 'hours' | 'day' | 'days' | 'week';      // no "not sure" (decided 2026-12-03)
type Answers = {                             // complete: both required answers given
  readonly appliances: readonly [ApplianceId, ...ApplianceId[]];   // at least one
  readonly outage: OutageLength;
  readonly switchover: 'automatic' | 'manual-ok' | 'unsure';
  readonly gas: 'yes' | 'no' | 'unsure';
  readonly rav4: 'yes' | 'no' | 'maybe';
  readonly budget: BudgetBracket;           // brackets wait on sourced price ranges
};
type MissingAnswer = 'appliances' | 'outage';
type ParsedForm =
  | { readonly status: 'incomplete'; readonly missing: readonly [MissingAnswer, ...MissingAnswer[]]; readonly appliances: readonly ApplianceId[] }
  | { readonly status: 'complete'; readonly answers: Answers };
const OUTAGE_HOURS = { hours: 6, day: 24, days: 72, week: 168 } satisfies Record<OutageLength, number>;
```

Outage length has no default and no "not sure." Nothing is selected at first, and the page asks for it before suggesting anything. Absence is handled at the edge (`parseAnswers` returns `incomplete`), so `recommend` only ever sees complete answers. `incomplete` still carries the appliances, because the run-time chart needs only the load.

```ts
// domain/recommend.ts: the assessment is a discriminated union, not a bag of flags
type Reason =
  | { readonly kind: 'start-power-too-low'; readonly needW: Watts; readonly haveW: Watts }
  | { readonly kind: 'no-240v' }
  | { readonly kind: 'needs-gas' }                 // gas === 'no'
  | { readonly kind: 'not-automatic' }             // switchover === 'automatic' and setup is manual
  | { readonly kind: 'no-rav4' }                   // rav4 === 'no'
  | { readonly kind: 'over-budget'; readonly lowestPrice: Dollars };

type Assessment =
  | { readonly status: 'ruled-out'; readonly setup: Setup; readonly reasons: readonly Reason[] }   // non-empty
  | { readonly status: 'fits'; readonly setup: Setup; readonly runtime: Runtime; readonly caveats: readonly Caveat[] };

type Runtime =
  | { readonly kind: 'hours'; readonly hours: Range<Hours> }
  | { readonly kind: 'while-gas-flows' };

type Caveat =
  | { readonly kind: 'check-gas' }                 // generator kept with gas === 'unsure'
  | { readonly kind: 'short-of-outage' }           // fits but runtime.hours.high < outage hours
  | { readonly kind: 'car-must-be-on' };           // the RAV4 outlet

type Recommendation =
  | { readonly status: 'suggested'; readonly primary: Fits; readonly alsoConsider: Fits | null; readonly ruledOut: readonly RuledOut[] }
  | { readonly status: 'nothing-fits'; readonly closest: RuledOut; readonly ruledOut: readonly RuledOut[] };

type Fits = Extract<Assessment, { status: 'fits' }>;
type RuledOut = Extract<Assessment, { status: 'ruled-out' }>;
```

Copy is not part of the domain. `Reason` and `Caveat` carry numbers, and `ui/copy.js` turns each `kind` into a sentence with an exhaustive switch ending in `assertNever`.

## Types, interfaces, and APIs

```ts
// domain/answers.js
export function parseAnswers(form: FormData): ParsedForm;
// No appliance or no outage length gives 'incomplete' naming what's missing. Unknown values for the
// optional questions become their safe default ('unsure', 'maybe', 'skip'); unknown appliance ids are
// dropped; an unknown outage value counts as missing. Uses `in`-based predicates over OUTAGE_HOURS and
// the other static maps. Never throws.

// domain/appliances.js
export const APPLIANCES: readonly Appliance[];
export function loadFor(ids: readonly ApplianceId[]): Load;    // pure; [] gives all zeros

// domain/setups.js
export const SETUPS: readonly Setup[];                          // display order
export function runtimeFor(setup: Setup, load: Load): Runtime;  // shared by assess and the run-time chart

// domain/recommend.js
export function assess(setup: Setup, answers: Answers, load: Load): Assessment;
export function recommend(answers: Answers): Recommendation;    // complete answers only

// domain/facts.js
export const SOURCES: readonly Source[];
export function citedSources(): readonly Source[];                 // every source some fact or example cites, in footer order
export function staleSources(now: CheckedMonth, maxMonths: number): readonly Source[];   // now is a parameter (invariant 2)

// domain/assert-never.js
export function assertNever(x: never): never;                     // throws: reaching it is a defect

// ui/*.js: DOM only, no rules
export function mountConfigurator(form: HTMLFormElement, result: HTMLElement, onAnswers: (a: Answers) => void): void;
type ConfiguratorView = Extract<ParsedForm, { status: 'incomplete' }> | Recommendation;   // statuses don't overlap
export function renderRecommendation(region: HTMLElement, view: ConfiguratorView): void;   // 'incomplete' renders the prompt
export function renderRuntimeChart(el: HTMLElement, load: Load, outage: OutageLength | null): void;   // marks "covers the outage" only when known
export function renderFooter(el: HTMLElement): void;
```

### The rules, one sentence each

`assess` collects every reason that applies, so the page can say all of them, not only the first.

1. If `load.startW > setup.startW`, rule it out: `start-power-too-low`.
2. If `load.needs240` and `!setup.has240`, rule it out: `no-240v`.
3. If the setup burns gas and `gas === 'no'`, rule it out: `needs-gas`. With `gas === 'unsure'`, keep it with the `check-gas` caveat.
4. If `switchover === 'automatic'` and the setup is manual, rule it out: `not-automatic`.
5. If the setup is `rav4-outlet` and `rav4 === 'no'`, rule it out: `no-rav4`.
6. If the setup's lowest price is above the budget bracket's top, rule it out: `over-budget`.
7. A battery's run time (`runtimeFor`) is `usableKwh * 1000 / load.avgW` hours at each end of the range. If the high end falls short of `OUTAGE_HOURS[outage]`, the setup still fits but gets the `short-of-outage` caveat.

`recommend` then:

1. Sorts the fitting setups: ones that cover the whole outage come before ones that don't, then lowest `price.low` first.
2. `primary` is the first. `alsoConsider` is the standby generator when the outage is `days` or `week` and it fits (design doc rule), otherwise the second fitting setup, otherwise `null`.
3. With no fitting setup, returns `nothing-fits` with `closest`: the ruled-out setup with the fewest reasons, then the lowest price.

Propane is not a setup type. The generator section carries a note that a standby generator can run from a propane tank where there's no gas line (decided 2026-12-03). The `needs-gas` reason's sentence points to that note.

## Seams, boundaries, and integration modules

| Seam | Crosses it | Rule |
|---|---|---|
| DOM form → domain | `FormData` strings | `parseAnswers` is the only reader. UI code never passes raw strings inward. |
| Domain → DOM | `Recommendation`, `Assessment`, `Source[]` | Plain data. The UI owns every sentence, number format and element. |
| Domain → Node tests | the same module exports | Tests import `site/domain/*.js` directly. No test-only exports. |
| Page → browser checks | rendered DOM | Checks read the page as a visitor would. They never import the domain. |

There are no integration modules: the page does no I/O. Data files are code literals, so their shape is checked by the facts tests rather than parsed at runtime.

## Call stacks and data flow

### Current flow

None. This is a new project.

### Proposed flow

```txt
user ticks "Refrigerator" (native checkbox in a fieldset)
  -> 'change' event on <form id="fit">
  -> ui/configurator.js: parseAnswers(new FormData(form))        strings -> ParsedForm
  -> 'incomplete': renderRecommendation writes the prompt ("Pick how long an outage to plan for"); stop
  -> 'complete': domain/recommend.js: recommend(parsed.answers)
       -> domain/appliances.js: loadFor(answers.appliances)      ApplianceId[] -> Load
       -> domain/setups.js: runtimeFor(setup, load) inside assess
       -> for each SETUPS: assess(setup, answers, load)          -> Assessment
       -> sort, pick primary and alsoConsider                    -> Recommendation
  -> ui/configurator.js: renderRecommendation(#fitResult, rec or the incomplete prompt)
       -> ui/copy.js: sentence per Reason/Caveat (switch + assertNever)
       -> writes text into #fitResult (role="status", present and empty at load)
  -> either way: ui/runtime-chart.js: renderRuntimeChart(#runtimeChart, loadFor(appliances), outage or null)
```

Page load:

```txt
<script type="module" src="ui/main.js">
  -> renderFooter(#sources)        citedSources() -> list items
  -> mountConfigurator(...)        nothing is picked at load, so it renders the 'incomplete' prompt once, without announcing
  -> renderRuntimeChart(...)
```

### Failure flow

- **Expected states are values, not errors:** a missing answer → `incomplete` naming it, and nothing fits → `nothing-fits`. Both render guidance.
- **Bad form values** can't fail. `parseAnswers` defaults the optional ones and treats a bad outage value as missing.
- **Defects** (an `ApplianceId` with no entry, an unhandled `Reason.kind`) throw. The browser check fails on any page error, so a defect can't ship silently. No `Result` type: the domain has no expected failure that crosses a module boundary.

### Retry / cancellation / idempotency flow

Not applicable. The page makes no requests, and `recommend` is pure and synchronous.

### Observability flow

None at runtime, by design (no analytics). Build-time observability is the check runner: `.check/results.json`, screenshots, and the new WARN lines for stale sources.

### Accessibility of the transition

The form stays on screen when the result changes, so focus doesn't move (accessible-state-transitions rule 3).

- `#fitResult` is `role="status"` and sits in the DOM, empty, before the first write.
- It announces only the first sentence, the suggestion ("Suggested: a portable power station"), and only when the primary setup type changes. The details render in a separate, non-live block. Re-announcing on every tick would read a paragraph per checkbox.
- The controls are native checkboxes and radios in `fieldset`s with `legend`s, styled as chips (rule 4). The RAV4 page's `aria-pressed` buttons are not reused, because a native radio group gets arrow-key behavior for free.

## Files to add / change / delete

All paths are relative to `~/code/projects/home-backup-guide/`.

| File | Owns |
|---|---|
| `site/index.html` | Markup and all advice copy, in the order of the design doc's page outline. Loads `styles.css` and `ui/main.js`. `<meta name="robots" content="noindex">`. |
| `site/styles.css` | Styles. The type scale and color properties are copied from RAV4 `styles.css` `:root`, including dark mode. |
| `site/domain/units.js` | Unit typedefs, `Range`, the smart constructors that create brands. |
| `site/domain/facts.js` | `SOURCES`, `citedSources`, `staleSources`, `CheckedMonth` parsing. |
| `site/domain/appliances.js` | `APPLIANCES`, `loadFor`. |
| `site/domain/setups.js` | `SETUPS` with examples, including `rav4-outlet` using the RAV4 project's Toyota-sourced 1,500 W limit and 13.5 kWh estimate. |
| `site/domain/answers.js` | `Answers`, `OUTAGE_HOURS`, budget brackets, `parseAnswers`. |
| `site/domain/recommend.js` | `assess`, `recommend`. |
| `site/domain/assert-never.js` | `assertNever`. |
| `site/ui/main.js` | Entry: mounts each piece. Nothing runs at import except this file. |
| `site/ui/configurator.js` | Form wiring, `renderRecommendation`, announce-on-change. |
| `site/ui/runtime-chart.js` | Section 3's comparison: one row per setup for the current load. |
| `site/ui/copy.js` | Every sentence built from domain values, and number formats ("About 9 to 18 hours"). |
| `site/ui/footer.js` | `renderFooter`. |
| `site/img/*.svg` | Drawings of each setup type and the connection ladder. |
| `test/units.test.js` | The smart constructors accept and reject the right numbers. |
| `test/load.test.js` | `loadFor` behavior, examples and properties. |
| `test/arbitraries.js` | fast-check arbitraries for appliances, setups and answers, built through the smart constructors and `parseAnswers`. Shared by the property tests. |
| `test/answers.test.js` | `parseAnswers` behavior. |
| `test/recommend.test.js` | `assess` and `recommend` behavior, with fixture setups and appliances defined in the test. |
| `test/logic-check.test.js` | The design doc's "logic check": real-data scenarios with expected results worked out by hand in comments. |
| `test/facts.test.js` | Invariants 1 and 4 and `Range` ordering over the real data. |
| `tools/check.mjs` | Copied from RAV4. Runs `tsc --noEmit`, then `oxlint --type-aware`, then `node --test`, stopping at the first failing step, then the browser at 390, 700, 1100, 1400 and 1500 px plus 1400 dark. Prints WARN lines for `staleSources(now, 6)` without failing. Drops the year loop. |
| `tools/lib/site.mjs` | Copied. `PAGE = 'site/index.html'`. |
| `tools/layout-check.js` | Adapted from RAV4: keeps the generic checks (no horizontal overflow, nav fits at 1024 px and up, minimum text size). Drops the slider checks. |
| `tools/page-check.js` | In the page: ticks known answers and confirms the rendered suggestion, that `#fitResult` exists before the first write, and that every setup's `anchor` resolves to a section. |
| `tools/shoot.mjs`, `tools/shot-diff.mjs` | Copied, with paths changed. |
| `package.json` | Pinned dev dependencies. Scripts: `check`, `serve`, `test` (`node --test test/`), `types` (`tsc --noEmit`), `lint` (`oxlint --type-aware`), `mutate` (Stryker, run at milestones, not in `check`). |
| `tsconfig.json` | `allowJs`, `checkJs`, `noEmit`, `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `lib: ["ES2024", "DOM"]`. Includes `site/`, `test/` and `tools/`. |
| `.oxlintrc.json` | Correctness and suspicious categories as errors, plus `eqeqeq`, `no-implicit-coercion` and the type-aware `switch-exhaustiveness-check`. |
| `stryker.config.json` | Mutates `site/domain/**/*.js`, using the TAP runner over `node --test --test-reporter=tap`. `thresholds.break` is set to the first full run's score, and it only goes up. |
| `.gitignore` | `node_modules/`, `.check/`, `.DS_Store`. |
| `CLAUDE.md` | Philosophy and decision heuristics, adapted from RAV4's. Points to the hub skill. |
| `README.md` | Run, check, where the facts come from. |
| `.claude/skills/home-backup-guide/SKILL.md` | Hub: file table, the loop, references. |
| `.claude/skills/home-backup-guide/references/checks.md` | The two check layers and how to add a scenario. |
| `.claude/skills/home-backup-guide/references/add-a-fact.md` | Worked example: adding one appliance end to end (source, `APPLIANCES` entry, hand-worked scenario, page check). Ends with the general shape. |
| `.claude/skills/home-backup-guide/references/design-decisions.md` | Decision log, seeded from the design doc's decisions table. |

Nothing in the RAV4 repo changes.

## RGR TDD test plan

Seams under test: the domain module exports (Node) and the rendered page (browser). One batch per function: watch it go red, then make it green.

0. **Smart constructors** (`watts`, `kwh`, `hours`, `dollars`): finite non-negative numbers pass; `NaN`, `Infinity` and negatives throw.
1. **`parseAnswers`** (tracer bullet: form strings to domain).
   - A full valid form gives `complete` with the exact `Answers`.
   - No outage picked gives `incomplete` with `missing: ['outage']`. No appliance gives `['appliances']`. Neither gives both, in that order.
   - An unknown outage value counts as missing. A missing budget gives `'skip'`.
   - Unknown appliance ids are dropped, and a repeated id appears once.
   - Property: any form built from known values parses to `complete`, and parsing never throws for any string values.
2. **`loadFor`**, with literal fixture appliances defined in the test:
   - `[]` gives all zeros and `needs240: false`.
   - Two appliances: `avgW` and `runW` are the hand-summed values.
   - `startW` is `runW` plus the single largest surge. Fixture: A runs 100 and starts at 600, B runs 500 and starts at 1,500, so 600 + max(500, 1,000) = 1,600.
   - Any 240 V appliance sets `needs240`.
   - Properties: adding an appliance never lowers `avgW`, `runW` or `startW`; `startW >= runW` always; order of ids doesn't change the result.
3. **`assess`**, one test per rule (1 to 7) with a fixture setup sitting exactly at and one past each threshold. Plus: several reasons all appear together, gas `'unsure'` keeps a generator with `check-gas`, and a short run time gives `short-of-outage` without ruling the setup out.
4. **`recommend`**:
   - Ordering: covers-the-outage before not, then cheapest.
   - The generator becomes `alsoConsider` for `days` and `week` when it fits.
   - Everything ruled out gives `nothing-fits`, with `closest` chosen by fewest reasons, then price.
   - Properties: `primary` is never a ruled-out setup; `primary` and `alsoConsider` are never the same; adding an appliance never turns a ruled-out setup into a fitting one; requiring automatic switchover never suggests a manual setup.
5. **`logic-check.test.js`**: real-data scenarios, each with its arithmetic in a comment, written after the sources are in. At minimum:
   - Fridge, CPAP and Wi-Fi for a day with plugging in OK → portable.
   - Central AC for a week with gas → standby generator primary.
   - Central AC for a week with no gas → whole-home battery with `short-of-outage`, or `nothing-fits` if the numbers say so.
   - Getting the RAV4 with a small load → the RAV4 outlet appears.
   - Automatic required → no portable and no RAV4.
6. **`citedSources` and `staleSources`**: fixture sources plus an injected `now`. Exactly at 6 months isn't stale; one month past is.
7. **`facts.test.js`** over the real data: every `Cited.source` resolves, every setup has at least one example and an `anchor`, every `Range` has `low <= high`, and every `startW >= runW`.
8. **Browser (`page-check.js`)**, written red before the markup:
   - At load, no outage length is selected and the result asks for one.
   - Picking a fridge and "about a day" renders a suggestion.
   - Ticking the central AC changes the suggestion to a non-portable type.
   - `#fitResult` is in the DOM, empty, before the first change.
   - Every result link resolves to a section.
   - axe and the layout check pass at every width and in dark mode.
9. **`copy.js`**: `tsc` and oxlint's `switch-exhaustiveness-check` make a missing `Reason` or `Caveat` sentence a check failure. The test only asserts that each sentence includes its numbers (for example, `start-power-too-low` names both wattages).
10. **Mutation run** (`npm run mutate`) after slices 0 to 7 are green, and again at each later milestone. A surviving mutant in `site/domain/` is a missing assertion: add it, or mark the line with a `Stryker disable` comment that gives the reason.

Static gates in every `npm run check`: `tsc --noEmit` and `oxlint --type-aware` with zero errors. A type or lint error fails the run before any test runs.

Not tested: CSS appearance, which is covered by screenshots and design review (`shoot.mjs`), as in RAV4.

## Risks and open questions

Decided 2026-12-03: TypeScript, oxlint, fast-check and Stryker as dev dependencies; propane is a note under the generator section; outage length has no "not sure" and no default.

1. **Verify the toolchain at setup.** Confirm these before writing domain code, and record any surprise in the hub skill's `checks.md`:
   - TypeScript 7 (the native compiler) checks JSDoc with `checkJs` as this spec assumes: `@typedef`, `@template`, branded intersections and `satisfies`.
   - `oxlint --type-aware` runs `switch-exhaustiveness-check` on JSDoc-typed JavaScript.
   - Stryker's TAP runner works with `node --test --test-reporter=tap`. If it doesn't, fall back to Stryker's command runner (no per-test coverage, so slower, but the domain is small).
2. **Budget brackets.** Bracket values and labels wait on the sourced price ranges.
3. **Appliance list.** The final appliance list and their running, startup and average watts all need sources.
4. **Sourcing work comes before content.** The design doc's open items stay open: the 25D credit status, local code rules for batteries, the RAV4 outlet limits, the example products and the installer shortlist. The domain code can be built and tested on fixtures first. `SETUPS` and `APPLIANCES` real values land with their sources, then `logic-check.test.js` gets written against them.
5. **Publishing.** Creating the GitHub repo and turning on Pages under DavidStinson needs David's account (see the RAV4 deploy memory). It's not part of the build.
6. **Departing from RAV4's layout.** ES modules instead of shared globals means RAV4 habits (a top-level `const` visible everywhere) don't carry over. The hub skill's file table states it.
