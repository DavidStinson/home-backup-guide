// dailyUse words how long a day the guide counts an appliance as running, for its tile and its notes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyUse, useText } from '../site/domain/appliances.js';
import { fixtureAppliance } from './fixtures.js';

test('under an hour reads in minutes', () => {
  assert.equal(dailyUse(0.25), '15\u00a0minutes a day');
  assert.equal(dailyUse(0.5), '30\u00a0minutes a day');
});

test('one hour is singular, more are plural', () => {
  assert.equal(dailyUse(1), '1\u00a0hour a day');
  assert.equal(dailyUse(12), '12\u00a0hours a day');
});

test('a whole day reads as all day', () => {
  assert.equal(dailyUse(24), 'all day');
});

// useText is the tile's words: full charges for a device counted by its charges, its daily time otherwise.
test('a device counted by its charges reads in full charges, one singular and more plural', () => {
  const phone = fixtureAppliance({ id: 'phones', runW: 23, hoursPerDay: 50 / 23, countedBy: { kind: 'charges', perDay: 2 } });
  const laptop = fixtureAppliance({ id: 'laptop', runW: 153, hoursPerDay: 110 / 153, countedBy: { kind: 'charges', perDay: 1 } });
  assert.equal(useText(phone), '2\u00a0full charges a day');
  assert.equal(useText(laptop), '1\u00a0full charge a day');
});

test('anything else reads in its daily time', () => {
  assert.equal(useText(fixtureAppliance({ id: 'fan', runW: 40, hoursPerDay: 10 })), '10\u00a0hours a day');
  assert.equal(useText(fixtureAppliance({ id: 'fridge', runW: 700 })), 'all day');
});
