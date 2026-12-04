# Run Times With Part-Day Picks First: Spec

What and why: `2026-12-04-part-day-first-design.md` (approved, H-116). This spec is the how.

## Current state

- `loadOf(appliances)` in `site/domain/appliances.js` sums `avgW`, `runW` and the start surge into a `Load`.
- `runtimeFor(setup, load)` in `site/domain/setups.js` returns `usableKwh × 1000 / load.avgW` at each end of the capacity range, or `while-gas-flows` for a generator.
- `recommend` marks a fit `short-of-outage` when `runtime.hours.high` is under the outage's hours. `runtime-chart.js` calls `runtimeFor` for every setup.
- Every appliance has `hoursPerDay`; a part-day one's `avgW` is `runW × hoursPerDay / 24` (held by `data.test.js`).

## Invariants

- A load with no part-day picks gets exactly today's run time.
- Front-loading never gives a longer time than spreading the use evenly: within any day, `min(t, h) ≥ h·t/24` for `t ≤ 24`.
- The run time is `sup { t : E(t) ≤ capacity }`, where `E(t)` is the energy used by time `t`.

## Dependencies

None new.

## Alternatives considered

1. **`Load` carries the profile (chosen).** `loadOf` splits the picks into a steady draw and a list of bursts; `runtimeFor` keeps its signature. One aggregation point, and the chart and the rules stay unchanged at the call sites.
2. **`runtimeFor` takes the appliances.** Avoids widening `Load`, but every caller would pass the picks and the catalog lookups twice, and `recommend` already holds a `Load`.

## Types and contracts

```js
// site/domain/appliances.js: Load gains
/** @typedef {{ readonly runW: number, readonly hours: number }} Burst  a part-day pick: full running watts for its daily hours */
// @property {number} steadyW                 the all-day picks' average, in watts
// @property {readonly Burst[]} bursts        one per part-day pick, in pick order
// loadOf: hoursPerDay < 24 -> bursts.push({ runW: a.runW.value, hours: a.hoursPerDay }); else steadyW += a.avgW.value
// avgW stays (the chart heading and the zero check use it).

// site/domain/setups.js
/**
 * Hours until `wh` runs out with the bursts run first each day.
 * E(t) = steadyW·t + Σ runW·(⌊t/24⌋·hours + min(t mod 24, hours)); returns sup { t : E(t) ≤ wh }.
 * @param {number} wh @param {Load} load @returns {number}
 */
function hoursUntilEmpty(wh, load) {
  const daily = load.steadyW * 24 + Σ runW·hours;          // > 0, guarded by the avgW check
  const days = Math.floor(wh / daily);
  let left = wh - days * daily, at = 0;
  // Walk one day in segments between burst ends (sorted, deduplicated, then 24).
  for (const end of [...burstEnds, 24]) {
    const w = load.steadyW + Σ runW of bursts with hours > at;
    if (w * (end - at) > left) return days * 24 + at + left / w;   // strict: a zero-watt stretch is passed through
    left -= w * (end - at); at = end;
  }
  return days * 24 + 24;                                      // unreachable while left < daily
}
// runtimeFor: hours(hoursUntilEmpty(low * 1000, load)), hours(hoursUntilEmpty(high * 1000, load))
```

The first segment always draws power (every burst starts at 0, and with no bursts `steadyW > 0`), so `left = 0` returns `days × 24`: the battery emptied exactly as the last day's bursts ended, and nothing goes without power until the next day's start.

`site/index.html`: the chart paragraph gains "It assumes you start everything as soon as the power goes out, so the things you use only part of the day come first."

## Call stack

```txt
change on #fitForm -> parseAnswers -> viewOf -> recommend
  -> loadOf(picks) -> Load { avgW, steadyW, bursts, runW, startW, ... }
  -> assess -> runtimeFor(setup, load) -> hoursUntilEmpty(low), hoursUntilEmpty(high) -> short-of-outage?
renderRuntimeChart -> loadOf -> runtimeFor per setup -> bars and text
```

No failure path beyond the existing zero-average `RangeError`.

## Files

| File | Change |
|---|---|
| `site/domain/appliances.js` | `Burst`, `Load.steadyW`, `Load.bursts`, built in `loadOf` |
| `site/domain/setups.js` | `hoursUntilEmpty`; `runtimeFor` uses it |
| `site/index.html` | the chart paragraph's new sentence |
| `test/fixtures.js` | `fixtureAppliance` takes `hoursPerDay` |
| `test/load.test.js` | the empty-load `deepEqual` gains `steadyW: 0, bursts: []` (the contract changed); a split test |
| `test/recommend.test.js` | the `runtimeFor` batch below |
| `test/logic-check.test.js` | the burner on the portable and the large battery; the blanket scenario's comments |
| `references/design-decisions.md` | H-116 |

## Test plan (red, then green, one function at a time)

1. **`loadOf` splits the picks.** A 24-hour pick adds its `avgW` to `steadyW`; a part-day pick adds `{ runW, hours }` to `bursts`; `avgW` still sums both.
2. **`runtimeFor`, worked by hand** (fixture setups, 1 kWh unless noted):
   - Steady only: 50 W → 20 h, the same as today.
   - Out during the first burst: 0.819 kWh, a 1,800 W burst for 1 h → 819 / 1,800 = 0.455 h.
   - Out after the first day's bursts: 3.277 kWh, 91.9 W steady plus a 150 W burst for 10 h → first 10 h use 2,419 Wh, then 858 / 91.9 = 9.336 h → 19.336 h.
   - Out during a later day's burst: 3.277 kWh, a 1,800 W burst for 1 h → 24 + 1,477 / 1,800 = 24.821 h.
   - Empty exactly as a day's bursts end: 3.6 kWh, a 1,800 W burst for 1 h → 48 h, not 25.
   - Two bursts of different lengths: 1 kWh, 1,000 W for 0.25 h and 100 W for 8 h, no steady → 250 + 25 = 275 Wh in the first 15 minutes; then 100 W: 725 / 100 = 7.25 h → 7.5 h (inside the 8 h burst).
   - Property: for any loads, the time is at most `wh / avgW`; with no bursts it equals `wh / avgW`.
3. **Logic check.** Burner alone: portable "less than an hour" (819 to 1,638 Wh at 1,800 W, 0.455 to 0.91 h); large battery "about 24 hours to 2 days" (24.82 h, then 4,800 Wh: two days of 1,800 Wh leave 1,200 Wh, 1,200 / 1,800 = 0.67 h, so 48.67 h). Blanket and fridge on the large battery: 19.3 to 28.5 h.
4. **Gates.** `npm run check` ALL PASS, `npm run mutate` 100%, screenshots of the card and the chart.

## Risks and open questions

- Suggestions with part-day picks may change; the logic check shows which. Hand-worked numbers change only where the rule changed.
