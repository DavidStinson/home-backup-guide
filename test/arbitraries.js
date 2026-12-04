// fast-check generators for domain values, built through the same fixture builders (and so the same
// unit constructors) as the example tests.
import fc from 'fast-check';
import { fixtureAppliance } from './fixtures.js';

export const applianceArb = fc
  .record({
    id: fc.constantFrom('fridge', 'freezer', 'phones', 'internet', 'fan', 'window-ac', 'central-ac'),
    runW: fc.integer({ min: 0, max: 5000 }),
    surge: fc.integer({ min: 0, max: 15000 }),
    avgShare: fc.double({ min: 0, max: 1, noNaN: true }),
    volts: fc.constantFrom(/** @type {const} */ (120), /** @type {const} */ (240)),
  })
  .map(({ id, runW, surge, avgShare, volts }) =>
    fixtureAppliance({ id, runW, startW: runW + surge, avgW: Math.round(runW * avgShare), volts }));
