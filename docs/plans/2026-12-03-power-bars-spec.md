# Power Bars in the Suggestion Card: Spec

What and why: `2026-12-03-power-bars-design.md` (approved, H-114). This spec is the how.

## Summary

Every assessment gets a `power` field that compares her picks' load with the setup's steady and startup watts. `assess` builds its two power reasons from that field, so the bars and the rules come from one comparison. The card renders a line and a bar for each comparison, under the setup's name, whenever it names a setup.

## Current state

- `assess(setup, answers, load)` in `site/domain/recommend.js` compares `load.runW` with `setup.continuousW.value`, and `load.startW` with `setup.startW.value`. It returns `Fits` or `RuledOut` (with reasons `run-power-too-low` and `start-power-too-low`) and discards the numbers when a setup fits.
- `fitsBody(f)` and the `nothing-fits` branch in `site/ui/configurator.js` render the card. Bars elsewhere (`runtime-chart.js`) set their width with an inline `style`.
- Watts are written by `formatWatts` in `site/ui/format.js`.

## Invariants

- The bars use the numbers the rules judged. Nothing in `ui/` recomputes load or limits.
- A bar is amber exactly when the matching power reason is on that setup. One predicate, `exceeds`, decides both.
- A bar never draws wider than its track.
- The text carries every number. The bars are `aria-hidden`.

## Dependencies

None new.

## Alternatives considered

### Option 1: each assessment carries its power comparison (recommended)

```js
// configurator.js
fitsBody(view.primary)            // f.power.run, f.power.start
powerLines(view.closest.power)    // the nothing-fits card
```

`assess` computes `power` once and builds both reasons from it. The UI reads `f.power` and does no arithmetic beyond a bar's width.

### Option 2: the recommendation carries the load, and the UI compares

```js
powerLines(view.load, view.primary.setup)  // UI reads setup.continuousW / startW itself
```

This is smaller in the domain, but the UI would repeat the comparison the rules make, and the amber state could drift from the reasons if a rule changes, for example if a setup gets a derated limit.

Option 1 wins on keeping the comparison in one place.

## Types and contracts

```js
// site/domain/setups.js: a load against one of a setup's limits, in watts
/** @typedef {{ readonly needW: number, readonly haveW: number }} PowerUse */
/** @typedef {{ readonly run: PowerUse, readonly start: PowerUse }} Power */

/** @param {Setup} setup @param {Load} load @returns {Power} */
export function powerFor(setup, load) {
  return {
    run: { needW: load.runW, haveW: setup.continuousW.value },
    start: { needW: load.startW, haveW: setup.startW.value },
  };
}

/** @param {PowerUse} u */
export const exceeds = u => u.needW > u.haveW;
```

```js
// site/domain/recommend.js
// RuledOut and Fits each gain:  readonly power: Power
// In assess, at the top:
const power = powerFor(setup, load);
if (exceeds(power.start)) reasons.push({ kind: 'start-power-too-low', needW: power.start.needW, haveW: power.start.haveW });
if (exceeds(power.run)) reasons.push({ kind: 'run-power-too-low', needW: power.run.needW, haveW: power.run.haveW });
// Both returns include `power`.
```

```js
// site/ui/view.js: how far a bar fills, 0 to 1
/** @param {PowerUse} u */
export const barShare = u => Math.min(1, u.needW / u.haveW);
```

Every setup's `haveW` is positive (data test below), so this never divides by zero.

```js
// site/ui/copy.js: the words after each bold label
/** @param {PowerUse} u @param {' ' | ', '} joiner  what goes before "of its" when within the limit */
const limitText = (u, joiner) => exceeds(u) ? `, more than its ${formatWatts(u.haveW)}` : `${joiner}of its ${formatWatts(u.haveW)}`;
/** @param {PowerUse} u */
export const runPowerText = u => `your picks use about ${formatWatts(u.needW)}${limitText(u, ' ')}`;
/** @param {PowerUse} u */
export const startPowerText = u => `about ${formatWatts(u.needW)} for a second or two${limitText(u, ', ')}`;
```

The exact strings the tests fix:

- Run, within: `your picks use about 2,239 W of its 4,000 W`
- Run, over: `your picks use about 2,239 W, more than its 1,800 W`
- Start, within: `about 2,739 W for a second or two, of its 8,000 W`
- Start, over: `about 2,739 W for a second or two, more than its 1,500 W`

```js
// site/ui/configurator.js: DOM only, held by page-check
/** @param {Power} p */
function powerLines(p) {
  return h('div', { class: 'pw' },
    powerRow('Running:', runPowerText(p.run), p.run),
    powerRow('Startup load:', startPowerText(p.start), p.start));
}
// powerRow(label, text, use):
//   h('div', { class: 'pw-row' },
//     h('p', { class: 'pw-num' }, h('b', {}, label), ' ', text),
//     h('span', { class: exceeds(use) ? 'pw-bar over' : 'pw-bar', 'aria-hidden': 'true', 'data-share': String(barShare(use)) },
//       h('i', { style: `width:${String(barShare(use) * 100)}%` })))
```

`powerLines(f.power)` goes after the `h3` in `fitsBody`, and after the `h3` in the `nothing-fits` branch, using `view.closest.power`. "Also worth a look" is unchanged.

CSS (`styles.css`, the configurator block): `.pw`, `.pw-row`, `.pw-num` at `--t-note`, `.pw-bar` 12 px high on `--no-soft` with radius 6, `.pw-bar i` filled `--bar`, `.pw-bar.over i` filled `--warn`. These are the values the approved rendering used.

## Call stack

```txt
change on #fitForm
  -> parseAnswers -> viewOf -> recommend(answers, catalog)
     -> loadOf(picks)
     -> assess(setup, answers, load) for each setup
        -> powerFor(setup, load) -> Power
        -> exceeds(power.start / power.run) -> power reasons
        -> Fits | RuledOut, each with power
  -> render(view)
     -> suggested: fitsBody(primary) -> powerLines(primary.power)
     -> nothing-fits: powerLines(closest.power)
     -> incomplete: prompt only, no bars
```

There is no failure path. The data is static and checked at build. No async, retry or network.

## Files

| File | Change |
|---|---|
| `site/domain/setups.js` | `PowerUse`, `Power`, `powerFor`, `exceeds` |
| `site/domain/recommend.js` | `power` on `Fits` and `RuledOut`; the reasons come from it |
| `site/ui/view.js` | `barShare` |
| `site/ui/copy.js` | `runPowerText`, `startPowerText` |
| `site/ui/configurator.js` | `powerLines`, `powerRow`; called in both card branches |
| `site/styles.css` | `.pw*` rules |
| `test/setups.test.js` (or the file that tests `runtimeFor`) | `powerFor`, `exceeds` |
| `test/recommend.test.js` | `power` on both statuses; the existing deepEqual at line 63 gains `power` |
| `test/view.test.js` | `barShare`; the four sentences |
| `test/logic-check.test.js` | the hand-worked scenario |
| `test/data.test.js` | every setup's `continuousW` and `startW` are above zero |
| `tools/page-check.js` | rule 11 |
| `.claude/skills/home-backup-guide/references/checks.md` | rule 11 in the page-check summary |
| `.claude/skills/home-backup-guide/references/design-decisions.md` | H-114 |

## Test plan (red, then green, one function at a time)

1. **`powerFor` and `exceeds`** (setups tests). `powerFor` on a fixture setup (1,500 steady, 3,000 start) and a load (run 2,000, start 2,500) gives `{ run: { needW: 2000, haveW: 1500 }, start: { needW: 2500, haveW: 3000 } }`. `exceeds` is true for 2,000 over 1,500, false for 2,500 under 3,000, and false at equal values (1,500 of 1,500). The equal case pins `>` against `>=`, and the rules already treat equal as enough.
2. **`assess` carries power** (recommend tests). A fitting setup and a ruled-out setup each carry `power` equal to `powerFor(setup, load)`. The power reasons still appear with the same needW and haveW. Update the deepEqual at line 63 to include `power`.
3. **Hand-worked scenario** (logic-check). Fridge, internet, phones, microwave; a day; some setting up is OK; gas not sure; RAV4 maybe; budget skipped. The primary is `portable-transfer`, with `power` `{ run: { needW: 2239, haveW: 4000 }, start: { needW: 2739, haveW: 8000 } }`. The RAV4 outlet's `power.start` is `{ needW: 2739, haveW: 1500 }`. The numbers come from the comment in the design doc.
4. **`barShare`** (view tests). 2,239 of 4,000 gives 0.55975. 2,239 of 1,800 gives 1, capped. 0 of 1,500 gives 0.
5. **The sentences** (view tests). The four exact strings above, with the no-break spaces.
6. **Data** (data test). Every setup's `continuousW.value > 0` and `startW.value > 0`.
7. **Page-check rule 11.** Answer the scenario in step 3. The card shows two `.pw-row`, with labels "Running:" and "Startup load:". Each `.pw-bar`'s fill width over its track width is within 1% of its `data-share`, and neither bar is `.over`. Then answer a nothing-fits case where the closest is over on power, and expect at least one `.pw-bar.over` with its fill at full width and its line containing "more than its". Running the rule red needs the DOM to be missing, so write it before `powerLines` exists.
8. **Gates.** `npm run check` ALL PASS, and `npm run mutate` at 100%. Look at `node tools/shoot.mjs --widths 1400,390` and `--dark` at real size.

## Risks and open questions

- Resolved: the amber state is reachable. Kettle, microwave and induction burner, with some setting up OK, gas no, RAV4 no and a budget under $5,000, gives nothing-fits with the closest at `portable-transfer`. Its running is 1,500 + 1,500 + 1,800 = 4,800 W against 4,000 W, which is over, and its startup is 4,800 W against 8,000 W, which is within. Rule 11 uses this case.
