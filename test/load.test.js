// loadOf adds up what a set of appliances draws. Expected values are summed by hand in the comments.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { loadOf } from '../site/domain/appliances.js';
import { applianceArb } from './arbitraries.js';
import { fixtureAppliance } from './fixtures.js';

const a = fixtureAppliance({ id: 'fridge', runW: 100, startW: 600, avgW: 40 });
const b = fixtureAppliance({ id: 'window-ac', runW: 500, startW: 1500, avgW: 400 });
const c240 = fixtureAppliance({ id: 'central-ac', runW: 3000, startW: 9000, avgW: 2000, volts: 240 });

test('no appliances draw nothing', () => {
  assert.deepEqual(loadOf([]), { avgW: 0, steadyW: 0, bursts: [], runW: 0, startW: 0, needs240: false, wiredIn: false, forbids: { extensionCord: [], generatorOrInverter: [] }, lraA: 0 });
});

test('average and running watts are plain sums', () => {
  const load = loadOf([a, b]);
  assert.equal(load.avgW, 440); // 40 + 400
  assert.equal(load.runW, 600); // 100 + 500
});

test('all-day picks add to the steady draw; part-day picks become bursts at full power, in pick order', () => {
  const burner = fixtureAppliance({ id: 'induction-burner', runW: 1800, hoursPerDay: 1 });
  const lamps = fixtureAppliance({ id: 'lamps', runW: 240, hoursPerDay: 12 });
  const load = loadOf([burner, a, lamps]);
  assert.equal(load.steadyW, 40); // the fridge's average
  assert.deepEqual(load.bursts, [{ runW: 1800, hours: 1 }, { runW: 240, hours: 12 }]);
  assert.equal(load.avgW, 235);   // 1,800 x 1 / 24 = 75, + 40, + 240 x 12 / 24 = 120
});

test('startup is everything running plus the single biggest surge', () => {
  // running 100 + 500 = 600; surges are 600 - 100 = 500 and 1,500 - 500 = 1,000; 600 + 1,000 = 1,600
  assert.equal(loadOf([a, b]).startW, 1600);
});

test('one 240-volt appliance makes the load need 240 volts', () => {
  assert.equal(loadOf([a, b]).needs240, false);
  assert.equal(loadOf([a, c240]).needs240, true);
});

test('one appliance wired into the house makes the load need a setup that feeds circuits', () => {
  const furnace = fixtureAppliance({ id: 'furnace-fan', runW: 600, connects: 'wired-in' });
  assert.equal(loadOf([a, b]).wiredIn, false);
  assert.equal(loadOf([a, furnace]).wiredIn, true);
});

test('the load names the picks whose maker forbids an extension cord or backup power', () => {
  const blanket = fixtureAppliance({ id: 'electric-blanket', runW: 150, name: 'Electric blanket', makerForbids: ['extension-cord', 'generator-or-inverter'] });
  const cordOnly = fixtureAppliance({ id: 'kettle', runW: 1500, name: 'Kettle', makerForbids: ['extension-cord'] });
  assert.deepEqual(loadOf([a, b]).forbids, { extensionCord: [], generatorOrInverter: [] });
  assert.deepEqual(loadOf([a, blanket, cordOnly]).forbids, { extensionCord: ['Electric blanket', 'Kettle'], generatorOrInverter: ['Electric blanket'] });
});

test('the load keeps the largest locked-rotor current of any central air conditioner picked', () => {
  // A central AC's start is rated in locked-rotor amps on its label, not in watts.
  const ac3 = fixtureAppliance({ id: 'central-ac', runW: 3850, lraA: 83.3, volts: 240 });
  const ac4 = fixtureAppliance({ id: 'central-ac', runW: 5200, lraA: 127.7, volts: 240 });
  assert.equal(loadOf([a]).lraA, 0);
  assert.equal(loadOf([a, ac3]).lraA, 83.3);
  assert.equal(loadOf([ac4, a, ac3]).lraA, 127.7);
});

test('property: adding an appliance never lowers any part of the load', () => {
  fc.assert(fc.property(fc.array(applianceArb, { maxLength: 6 }), applianceArb, (list, extra) => {
    const before = loadOf(list), after = loadOf([...list, extra]);
    return after.avgW >= before.avgW && after.runW >= before.runW && after.startW >= before.startW
      && (!before.needs240 || after.needs240);
  }));
});

test('property: startup is never below running', () => {
  fc.assert(fc.property(fc.array(applianceArb, { maxLength: 8 }), list => {
    const load = loadOf(list);
    return load.startW >= load.runW;
  }));
});

test('property: the order of appliances does not matter', () => {
  fc.assert(fc.property(fc.array(applianceArb, { maxLength: 8 }), list => {
    assert.deepEqual(loadOf(list.toReversed()), loadOf(list));
  }));
});
