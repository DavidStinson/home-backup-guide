// How the page writes numbers. A number and its unit are joined by a no-break space (G13), and run
// times round down, so the page never promises more time than the math gives (G8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { formatWatts, formatDollars, formatDollarRange, formatDuration, formatHoursRange, formatKwh, formatKwhRange, formatAmps } from '../site/ui/format.js';
import { hours, range, dollars, kwh } from '../site/domain/units.js';

const NB = ' ';

test('watts use a thousands comma and a no-break space before W', () => {
  assert.equal(formatWatts(1500), `1,500${NB}W`);
  assert.equal(formatWatts(60), `60${NB}W`);
});

test('dollars use a thousands comma and no cents', () => {
  assert.equal(formatDollars(dollars(15000)), '$15,000');
  assert.equal(formatDollarRange(range(dollars(1200), dollars(3000))), '$1,200 to $3,000');
});

test('under an hour says so', () => {
  assert.equal(formatDuration(hours(0.6)), 'less than an hour');
});

test('hours round down, and one hour is singular', () => {
  assert.equal(formatDuration(hours(1.9)), `about 1${NB}hour`);
  assert.equal(formatDuration(hours(9.99)), `about 9${NB}hours`);
  assert.equal(formatDuration(hours(35.9)), `about 35${NB}hours`);
});

test('from 36 hours, days round down to the half day', () => {
  assert.equal(formatDuration(hours(36)), `about 1½${NB}days`);
  assert.equal(formatDuration(hours(47.9)), `about 1½${NB}days`);
  assert.equal(formatDuration(hours(48)), `about 2${NB}days`);
  assert.equal(formatDuration(hours(71)), `about 2½${NB}days`);
});

test('a range in one unit names the unit once', () => {
  assert.equal(formatHoursRange(range(hours(9.2), hours(14.8))), `about 9 to 14${NB}hours`);
  assert.equal(formatHoursRange(range(hours(50), hours(100))), `about 2 to 4${NB}days`);
});

test('a range across units names both', () => {
  assert.equal(formatHoursRange(range(hours(20), hours(40))), `about 20${NB}hours to 1½${NB}days`);
});

test('a range whose ends round the same reads as one figure', () => {
  assert.equal(formatHoursRange(range(hours(9.1), hours(9.8))), `about 9${NB}hours`);
  assert.equal(formatHoursRange(range(hours(0.2), hours(0.5))), 'less than an hour');
});

test('a range starting under an hour says so', () => {
  assert.equal(formatHoursRange(range(hours(0.5), hours(3))), `less than an hour to about 3${NB}hours`);
});

test('property: no plain space ever sits between a digit and a unit', () => {
  fc.assert(fc.property(fc.double({ min: 0, max: 2000, noNaN: true }), fc.double({ min: 0, max: 2000, noNaN: true }), (a, b) => {
    const text = formatHoursRange(range(hours(Math.min(a, b)), hours(Math.max(a, b))));
    return !/\d (hours?|days?)/.test(text);
  }));
});

test('kilowatt-hours show up to one decimal, with a no-break space', () => {
  assert.equal(formatKwh(13.5), `13.5${NB}kWh`);
  assert.equal(formatKwh(0.8192), `0.8${NB}kWh`);
  assert.equal(formatKwh(27), `27${NB}kWh`);
});

test('a kilowatt-hour range names the unit once, and one figure when both ends match', () => {
  assert.equal(formatKwhRange(range(kwh(5), kwh(15))), `5 to 15${NB}kWh`);
  assert.equal(formatKwhRange(range(kwh(13.5), kwh(13.5))), `13.5${NB}kWh`);
});

test('amps show up to one decimal', () => {
  assert.equal(formatAmps(127.7), `127.7${NB}amps`);
  assert.equal(formatAmps(48), `48${NB}amps`);
});

test('watts round to whole numbers', () => {
  assert.equal(formatWatts(242.33), `242${NB}W`);
});

test('exactly one hour reads as one hour', () => {
  assert.equal(formatDuration(hours(1)), `about 1${NB}hour`);
});
