# Adding a fact

Worked example: adding a chest freezer's wattage as a new appliance. Any other fact follows the same shape.

## 1. Find the source and record it

Read the maker's or agency's page. Add it to `site/domain/sources.js` under the right group, with this month as `checked`:

```js
'energystar-freezer': { publisher: 'ENERGY STAR', title: 'Freezers: key product criteria', url: 'https://…', checked: '2026-12' },
```

## 2. Write the scenario test first

The figures below show the shape only; take real ones from the source. Work the numbers out by hand from the source, in a comment, and add the test to `test/logic-check.test.js`. Run `npm test` and watch it go red because the appliance doesn't exist yet.

```js
test('a chest freezer alone runs about N hours on a portable station', () => {
  // 90 W x 12 / 24 = 45 W average; 819.2 Wh / 45 W = 18.2 h; 1,638.4 / 45 = 36.4 h (1½ days).
  …
});
```

## 3. Add the data

- `site/domain/appliances.js`: add the id to `APPLIANCE_IDS`, in the order the configurator lists it.
- `site/domain/catalog.js`: add the entry. A value the source states is `cited(…, 'sourced', id)` (or `sourcedW`); a typical figure is `cited(…, 'typical', id)`; anything worked out is `estimate(value, [ids], basis)`, and the basis is a full sentence the page shows under "How these numbers were worked out". Numbers and units in a basis join with ` `.

The type check fails until every map keyed by `ApplianceId` has the new id.

Read the appliance's manual for how it may be powered. A wired-in appliance takes `connects: 'wired-in'`, which rules out the setups that only run plug-ins (the furnace fan). A manual that forbids an extension cord or a generator or inverter takes `makerForbids`, which rules out the RAV4 outlet or puts the maker's warning on every fit (the electric blanket, H-111).

Which figure to use, as David decided on 2026-12-03: running watts take the highest figure across the Honda, DR/Generac and Champion tables; starting watts take Honda's. A daily average uses the high end of a sourced range (the fridge uses ENERGY STAR's most power-hungry certified side-by-side). Copy stays brief: a fact earns a sentence only when it changes her decision.

## 4. Run everything

`npm run check` until ALL PASS, then `npm run mutate` if a rule changed. `data.test.js` confirms the citation names a source and the estimate has a basis. Look at the "How long it lasts" and configurator screenshots (`node tools/shoot.mjs`).

## The general shape

1. Source in `sources.js`, checked this month.
2. A test with hand-worked numbers, run red.
3. The value in `catalog.js` as `cited` or `estimate`; prose facts in `index.html` carry `data-cite`.
4. ALL PASS, mutation score 100, screenshots read.
5. Commit as `feat(data): …` or `fix(data): …`, naming the source in the body.
