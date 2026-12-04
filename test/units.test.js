// The unit constructors are the only way to make a Watts, KilowattHours, Hours or Dollars value.
// They accept finite numbers from zero up and refuse everything else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watts, kwh, hours, dollars, range } from '../site/domain/units.js';

const constructors = { watts, kwh, hours, dollars };

for (const [name, make] of Object.entries(constructors)) {
  test(`${name} accepts zero, whole numbers and fractions`, () => {
    assert.equal(make(0), 0);
    assert.equal(make(1500), 1500);
    assert.equal(make(13.5), 13.5);
  });

  test(`${name} refuses negative, NaN and infinite numbers`, () => {
    for (const bad of [-1, -0.01, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      assert.throws(() => make(bad), RangeError, `${name}(${bad}) should throw`);
    }
  });
}

test('range keeps low and high', () => {
  assert.deepEqual(range(watts(100), watts(200)), { low: 100, high: 200 });
  assert.deepEqual(range(kwh(5), kwh(5)), { low: 5, high: 5 });
});

test('range refuses low above high', () => {
  assert.throws(() => range(dollars(10), dollars(9)), RangeError);
});
