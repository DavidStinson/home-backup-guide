// The rules that rule setups in or out and pick a suggestion, on made-up setups and appliances.
// Each rule's test puts the load exactly at the setup's limit (fits) and one watt past it (ruled out).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { runtimeFor, powerFor, exceeds } from '../site/domain/setups.js';
import { assess, recommend } from '../site/domain/recommend.js';
import { loadOf } from '../site/domain/appliances.js';
import { fixtureAppliance, fixtureSetup } from './fixtures.js';
import { applianceArb } from './arbitraries.js';
import { watts } from '../site/domain/units.js';

/** @typedef {import('../site/domain/answers.js').Answers} Answers */
/** @typedef {import('../site/domain/appliances.js').Appliance} Appliance */
/** @typedef {import('../site/domain/setups.js').Setup} Setup */
/** @typedef {import('../site/domain/recommend.js').Catalog} Catalog */

/** @param {Partial<Answers>} o @returns {Answers} */
const answers = o => ({ appliances: ['fridge'], outage: 'one-day', switchover: 'manual-ok', gas: 'unsure', rav4: 'maybe', budget: 'skip', ...o });
/** @param {number} runW @param {number} startW @param {number} avgW @param {120|240} [volts] */
const load = (runW, startW, avgW, volts = 120) => loadOf([fixtureAppliance({ id: 'fridge', runW, startW, avgW, volts })]);

const portable = fixtureSetup({ type: 'portable', kwhLow: 1, kwhHigh: 2, continuousW: 1800, startW: 3600, priceLow: 800, priceHigh: 1500 });
const generator = fixtureSetup({ type: 'standby-generator', fuel: true, continuousW: 14000, startW: 30000, has240: true, switchover: 'automatic', priceLow: 12000, priceHigh: 20000 });
const homeBattery = fixtureSetup({ type: 'essential-battery', kwhLow: 10, kwhHigh: 13.5, continuousW: 5000, startW: 10000, has240: true, switchover: 'automatic', priceLow: 12000, priceHigh: 18000 });
const rav4 = fixtureSetup({ type: 'rav4-outlet', kwhLow: 13.5, continuousW: 1500, startW: 1500, priceLow: 0, priceHigh: 0 });

/** @param {import('../site/domain/recommend.js').Assessment} a */
const kinds = a => (a.status === 'ruled-out' ? a.reasons.map(r => r.kind) : []);

// --- runtimeFor ---

test('a battery runs for its usable energy divided by the average draw, at each end of its range', () => {
  // 1 kWh / 100 W = 10 hours; 2 kWh / 100 W = 20 hours. The energy it was worked from comes with it.
  assert.deepEqual(runtimeFor(portable, load(150, 150, 100)), { kind: 'hours', hours: { low: 10, high: 20 }, kwh: { low: 1, high: 2 } });
});

// Part-day picks run first: at full power from the moment the power goes out, for their daily hours,
// then again at the same time each day. All-day picks draw their average throughout.
/** @param {number} kwh @param {readonly Appliance[]} apps */
const hoursOn = (kwh, apps) => {
  const rt = runtimeFor(fixtureSetup({ type: 'portable', kwhLow: kwh, continuousW: 100000, startW: 100000, priceLow: 0, priceHigh: 0 }), loadOf(apps));
  return rt.kind === 'hours' ? rt.hours.low : Number.NaN;
};
/** @param {number} got @param {number} want */
const near = (got, want) => assert.ok(Math.abs(got - want) < 1e-9, `${String(got)} is not ${String(want)}`);
const burner = fixtureAppliance({ id: 'induction-burner', runW: 1800, hoursPerDay: 1 });

test('a battery that can\'t finish the first burst runs out during it', () => {
  near(hoursOn(0.819, [burner]), 0.455); // 819 Wh / 1,800 W
});

test('after the day\'s bursts, the all-day picks run on what is left', () => {
  const fridge = fixtureAppliance({ id: 'fridge', runW: 700, avgW: 91.9 });
  const blanket = fixtureAppliance({ id: 'electric-blanket', runW: 150, hoursPerDay: 10 });
  // The first 10 hours draw 91.9 + 150 = 241.9 W, 2,419 Wh. The 858 Wh left run the fridge 858 / 91.9 h.
  near(hoursOn(3.277, [fridge, blanket]), 10 + 858 / 91.9);
});

test('a battery that lasts past the first day runs out in a later day\'s burst', () => {
  near(hoursOn(3.277, [burner]), 24 + 1477 / 1800); // day one uses 1,800 Wh; 1,477 Wh left at hour 24
});

test('a battery that empties exactly as a day\'s bursts end lasts until the next day\'s start', () => {
  near(hoursOn(3.6, [burner]), 48); // two days of 1,800 Wh; nothing needs power from hour 25 to 48
});

test('bursts of different lengths each stop at their own hour', () => {
  const kettle = fixtureAppliance({ id: 'kettle', runW: 1000, hoursPerDay: 0.25 });
  const cooker = fixtureAppliance({ id: 'slow-cooker', runW: 100, hoursPerDay: 8 });
  // The first quarter hour draws 1,100 W, 275 Wh. Then 100 W: 725 Wh / 100 W = 7.25 h, inside the 8-hour burst.
  near(hoursOn(1, [kettle, cooker]), 7.5);
});

test('a battery can run out after a short burst and a long one have both ended, whatever order they were picked in', () => {
  const kettle = fixtureAppliance({ id: 'kettle', runW: 1000, hoursPerDay: 0.25 });
  const cooker = fixtureAppliance({ id: 'slow-cooker', runW: 100, hoursPerDay: 8 });
  const fridge = fixtureAppliance({ id: 'fridge', runW: 50 });
  // 1,500 Wh. The first quarter hour draws 1,150 W, 287.5 Wh, leaving 1,212.5. Hours 0.25 to 8 draw 150 W,
  // 1,162.5 Wh, leaving 50. Then the fridge's 50 W runs one more hour: 9 h.
  near(hoursOn(1.5, [kettle, cooker, fridge]), 9);
  near(hoursOn(1.5, [cooker, kettle, fridge]), 9);
});

test('property: running part-day picks first never lasts longer than spreading them over the day, and all-day picks match it', () => {
  const app = fc.record({ runW: fc.integer({ min: 1, max: 5000 }), hoursPerDay: fc.constantFrom(0.25, 1, 6, 8, 10, 12, 24) })
    .map(({ runW, hoursPerDay }) => fixtureAppliance({ id: 'fridge', runW, hoursPerDay }));
  fc.assert(fc.property(fc.array(app, { minLength: 1, maxLength: 5 }), fc.double({ min: 0.1, max: 60, noNaN: true }), (apps, kwh) => {
    const spread = (kwh * 1000) / loadOf(apps).avgW;
    const got = hoursOn(kwh, apps);
    return apps.every(a => a.hoursPerDay === 24) ? Math.abs(got - spread) < 1e-6 * spread : got <= spread + 1e-9;
  }));
});

// A plug-in hybrid: its battery, then its engine recharging the battery from the tank. The car draws its
// own power all the while it is on, as an all-day pick would.
test('a plug-in hybrid runs on its charge, then on its tank, with its own draw counted all along', () => {
  const car = fixtureSetup({ type: 'rav4-outlet', kwhLow: 1, tankKwh: 3, ownW: 50, continuousW: 1500, startW: 1500, priceLow: 0, priceHigh: 0 });
  // 1,000 Wh / (50 + 50) W = 10 h on the charge; 4,000 Wh / 100 W = 40 h with the tank.
  assert.deepEqual(runtimeFor(car, load(50, 50, 50)), { kind: 'charge-then-tank', hours: { low: 10, high: 10 }, withTank: { low: 40, high: 40 }, kwh: { low: 1, high: 1 }, tankKwh: 3 });
});

test('a plug-in hybrid\'s own draw adds to a burst, as an all-day pick does', () => {
  const car = fixtureSetup({ type: 'rav4-outlet', kwhLow: 1, tankKwh: 1, ownW: 200, continuousW: 100000, startW: 100000, priceLow: 0, priceHigh: 0 });
  // The burner's hour draws 1,800 + 200 = 2,000 W: 1,000 Wh lasts half an hour. With the tank, 2,000 Wh
  // lasts the hour; the 0 Wh left can't run the car's 200 W, so it stops at hour 1.
  const rt = runtimeFor(car, loadOf([burner]));
  assert.ok(rt.kind === 'charge-then-tank', 'a plug-in hybrid');
  near(rt.hours.low, 0.5);
  near(rt.withTank.low, 1);
});

test('a gas generator runs as long as gas flows', () => {
  assert.deepEqual(runtimeFor(generator, load(150, 150, 100)), { kind: 'while-gas-flows' });
});

test('a load that draws nothing on average is a defect in the data', () => {
  assert.throws(() => runtimeFor(portable, load(0, 0, 0)), /average/);
});

// --- powerFor and exceeds ---

test('a setup\'s power is her load against its steady and its startup limit', () => {
  const setup = fixtureSetup({ type: 'portable', kwhLow: 1, continuousW: 1500, startW: 3000, priceLow: 800, priceHigh: 800 });
  assert.deepEqual(powerFor(setup, load(2000, 2500, 100)), { run: { needW: 2000, haveW: 1500 }, start: { needW: 2500, haveW: 3000 } });
});

test('a load exceeds a limit only when it needs more than the limit gives', () => {
  assert.equal(exceeds({ needW: 2000, haveW: 1500 }), true);
  assert.equal(exceeds({ needW: 2500, haveW: 3000 }), false);
  assert.equal(exceeds({ needW: 1500, haveW: 1500 }), false);
});

test('every assessment carries its power, whether the setup fits or not', () => {
  const fit = assess(portable, answers({}), load(1800, 3600, 100));
  const out = assess(portable, answers({}), load(1801, 3601, 100));
  assert.deepEqual(fit.power, { run: { needW: 1800, haveW: 1800 }, start: { needW: 3600, haveW: 3600 } });
  assert.deepEqual(out.power, { run: { needW: 1801, haveW: 1800 }, start: { needW: 3601, haveW: 3600 } });
  assert.deepEqual(kinds(out), ['start-power-too-low', 'run-power-too-low']);
});

// --- assess: one rule at a time ---

test('a pick wired into the house rules out a setup with only outlets, and not one that feeds circuits', () => {
  const furnace = loadOf([fixtureAppliance({ id: 'furnace-fan', runW: 600, connects: 'wired-in' })]);
  const outletsOnly = fixtureSetup({ type: 'portable', kwhLow: 1, kwhHigh: 2, continuousW: 1800, startW: 3600, priceLow: 800, priceHigh: 1500, hookup: 'own-outlets' });
  const byCord = fixtureSetup({ type: 'rav4-outlet', kwhLow: 13.5, continuousW: 1500, startW: 1500, priceLow: 0, priceHigh: 0, hookup: 'extension-cord' });
  assert.deepEqual(kinds(assess(outletsOnly, answers({}), furnace)), ['outlets-only']);
  assert.deepEqual(kinds(assess(byCord, answers({}), furnace)), ['outlets-only']);
  assert.equal(assess(outletsOnly, answers({}), load(600, 600, 600)).status, 'fits');
  assert.equal(assess(homeBattery, answers({}), furnace).status, 'fits');
});

const blanket = fixtureAppliance({ id: 'electric-blanket', runW: 150, name: 'Electric blanket', makerForbids: ['extension-cord', 'generator-or-inverter'] });

test('a pick whose maker forbids an extension cord rules out only the setup that runs one', () => {
  const byCord = fixtureSetup({ type: 'rav4-outlet', kwhLow: 13.5, continuousW: 1500, startW: 1500, priceLow: 0, priceHigh: 0, hookup: 'extension-cord' });
  const ownOutlets = fixtureSetup({ type: 'portable', kwhLow: 1, kwhHigh: 2, continuousW: 1800, startW: 3600, priceLow: 800, priceHigh: 1500, hookup: 'own-outlets' });
  assert.deepEqual(assess(byCord, answers({}), loadOf([blanket])), { status: 'ruled-out', setup: byCord, reasons: [{ kind: 'no-extension-cord', names: ['Electric blanket'] }], power: { run: { needW: 150, haveW: 1500 }, start: { needW: 150, haveW: 1500 } } });
  assert.equal(assess(byCord, answers({}), load(150, 150, 150)).status, 'fits');
  assert.equal(assess(ownOutlets, answers({}), loadOf([blanket])).status, 'fits');
});

test('a pick whose maker forbids backup power adds its warning to every setup that fits', () => {
  const fit = assess(homeBattery, answers({}), loadOf([blanket]));
  assert.ok(fit.status === 'fits', 'fits');
  assert.deepEqual(fit.caveats, [{ kind: 'maker-forbids-backup', names: ['Electric blanket'] }]);
  const plain = assess(homeBattery, answers({}), load(150, 150, 150));
  assert.ok(plain.status === 'fits' && plain.caveats.length === 0, 'no warning without such a pick');
});

test('startup power: exactly the limit fits, one watt more is ruled out with both numbers', () => {
  assert.equal(assess(portable, answers({}), load(1000, 3600, 100)).status, 'fits');
  const out = assess(portable, answers({}), load(1000, 3601, 100));
  assert.equal(out.status, 'ruled-out');
  if (out.status === 'ruled-out') assert.deepEqual(out.reasons, [{ kind: 'start-power-too-low', needW: 3601, haveW: 3600 }]);
});

test('running power: exactly the limit fits, one watt more is ruled out with both numbers', () => {
  assert.equal(assess(portable, answers({}), load(1800, 1800, 100)).status, 'fits');
  const out = assess(portable, answers({}), load(1801, 1801, 100));
  assert.ok(out.status === 'ruled-out', 'should be ruled out');
  assert.deepEqual(out.reasons, [{ kind: 'run-power-too-low', needW: 1801, haveW: 1800 }]);
});

test('a 240-volt appliance rules out setups without 240 volts', () => {
  assert.deepEqual(kinds(assess(portable, answers({}), load(100, 100, 100, 240))), ['no-240v']);
  assert.equal(assess(homeBattery, answers({}), load(100, 100, 100, 240)).status, 'fits');
});

/** A central air load with the given locked-rotor current. @param {number} lraA */
const centralAir = lraA => loadOf([fixtureAppliance({ id: 'central-ac', runW: 5000, avgW: 5000, lraA, volts: 240 })]);

test('central air: a locked-rotor current at the setup\'s rating fits, one tenth of an amp more is ruled out', () => {
  const rated = fixtureSetup({ type: 'essential-battery', kwhLow: 10, continuousW: 10000, startW: 10000, has240: true, priceLow: 1, priceHigh: 1, motorStartA: 127.7 });
  assert.equal(assess(rated, answers({}), centralAir(127.7)).status, 'fits');
  const out = assess(rated, answers({}), centralAir(127.8));
  assert.ok(out.status === 'ruled-out', 'should be ruled out');
  assert.deepEqual(out.reasons, [{ kind: 'motor-start-too-low', needA: 127.8, haveA: 127.7 }]);
});

test('central air on a setup whose maker gives no motor-start rating fits, with a note to check', () => {
  const ac = loadOf([fixtureAppliance({ id: 'central-ac', runW: 5000, avgW: 5000, lraA: 127.7, volts: 240 })]);
  const out = assess(generator, answers({ gas: 'yes' }), ac);
  assert.ok(out.status === 'fits', 'should fit');
  assert.deepEqual(out.caveats, [{ kind: 'check-ac-start' }]);
});

test('no motor-start note without central air', () => {
  const out = assess(generator, answers({ gas: 'yes' }), load(1000, 1000, 500, 240));
  assert.ok(out.status === 'fits', 'should fit');
  assert.deepEqual(out.caveats, []);
});

test('a week or more adds a note that the gas can stop too; a shorter outage does not', () => {
  // H-120: a long outage can cut gas as well. The note is for the generator, and only for a week or more.
  const week = assess(generator, answers({ gas: 'yes', outage: 'week' }), load(100, 100, 100));
  assert.ok(week.status === 'fits', 'should fit');
  assert.deepEqual(week.caveats, [{ kind: 'gas-may-stop' }]);
  const unsure = assess(generator, answers({ gas: 'unsure', outage: 'week' }), load(100, 100, 100));
  assert.ok(unsure.status === 'fits', 'should fit');
  assert.deepEqual(unsure.caveats, [{ kind: 'check-gas' }, { kind: 'gas-may-stop' }]);
  const five = assess(generator, answers({ gas: 'yes', outage: 'five-days' }), load(100, 100, 100));
  assert.ok(five.status === 'fits', 'should fit');
  assert.deepEqual(five.caveats, []);
  const battery = assess(homeBattery, answers({ outage: 'week' }), load(100, 100, 1));
  assert.ok(battery.status === 'fits', 'should fit');
  assert.ok(!battery.caveats.some(c => c.kind === 'gas-may-stop'), 'no gas note on a battery');
});

test('a plug-in hybrid lasts the outage if its charge and a full tank do', () => {
  const car = fixtureSetup({ type: 'rav4-outlet', kwhLow: 1, tankKwh: 10, continuousW: 1500, startW: 1500, priceLow: 0, priceHigh: 0 });
  // 100 W: 10 h on the charge, 110 h with the tank. Three days is 72 h, covered; five days is 120 h, short.
  const three = assess(car, answers({ outage: 'three-days' }), load(100, 100, 100));
  assert.ok(three.status === 'fits', 'should fit');
  assert.deepEqual(three.caveats, [{ kind: 'car-must-be-on' }]);
  const five = assess(car, answers({ outage: 'five-days' }), load(100, 100, 100));
  assert.ok(five.status === 'fits', 'should fit');
  assert.deepEqual(five.caveats, [{ kind: 'short-of-outage' }, { kind: 'car-must-be-on' }]);
});

test('no gas rules out the gas generator; not sure keeps it with a note', () => {
  assert.deepEqual(kinds(assess(generator, answers({ gas: 'no' }), load(100, 100, 100))), ['needs-gas']);
  const unsure = assess(generator, answers({ gas: 'unsure' }), load(100, 100, 100));
  assert.ok(unsure.status === 'fits', 'should fit');
  assert.deepEqual(unsure.caveats, [{ kind: 'check-gas' }]);
  const yes = assess(generator, answers({ gas: 'yes' }), load(100, 100, 100));
  assert.ok(yes.status === 'fits', 'should fit');
  assert.deepEqual(yes.caveats, []);
});

test('wanting automatic switchover rules out setups she has to start by hand', () => {
  assert.deepEqual(kinds(assess(portable, answers({ switchover: 'automatic' }), load(100, 100, 100))), ['not-automatic']);
  assert.equal(assess(homeBattery, answers({ switchover: 'automatic' }), load(100, 100, 100)).status, 'fits');
  assert.equal(assess(portable, answers({ switchover: 'unsure' }), load(100, 100, 100)).status, 'fits');
});

test('the RAV4 outlet is ruled out only when she is not getting the RAV4, and always notes the car must be on', () => {
  assert.deepEqual(kinds(assess(rav4, answers({ rav4: 'no' }), load(100, 100, 100))), ['no-rav4']);
  for (const r of /** @type {const} */ (['yes', 'maybe'])) {
    const a = assess(rav4, answers({ rav4: r }), load(100, 100, 100));
    assert.ok(a.status === 'fits', `should fit for rav4 ${r}`);
    assert.deepEqual(a.caveats, [{ kind: 'car-must-be-on' }]);
  }
});

test('budget: a lowest price at the top of the bracket fits, above it is ruled out', () => {
  const at = fixtureSetup({ type: 'portable', kwhLow: 1, continuousW: 1800, startW: 3600, priceLow: 5000, priceHigh: 6000 });
  const above = fixtureSetup({ type: 'portable', kwhLow: 1, continuousW: 1800, startW: 3600, priceLow: 5001, priceHigh: 6000 });
  assert.equal(assess(at, answers({ budget: 'under-5000' }), load(100, 100, 100)).status, 'fits');
  const out = assess(above, answers({ budget: 'under-5000' }), load(100, 100, 100));
  assert.ok(out.status === 'ruled-out', 'should be ruled out');
  assert.deepEqual(out.reasons, [{ kind: 'over-budget', lowestPrice: 5001 }]);
  assert.equal(assess(above, answers({ budget: 'skip' }), load(100, 100, 100)).status, 'fits');
});

test('every reason that applies is listed, in rule order', () => {
  const a = assess(portable, answers({ switchover: 'automatic', budget: 'under-5000' }), load(2000, 5000, 100, 240));
  assert.deepEqual(kinds(a), ['start-power-too-low', 'run-power-too-low', 'no-240v', 'not-automatic']);
});

test('a battery that runs short of the outage still fits, with a note', () => {
  // 2 kWh / 100 W = 20 hours, short of a 24-hour outage
  const a = assess(portable, answers({ outage: 'one-day' }), load(150, 150, 100));
  assert.ok(a.status === 'fits', 'should fit');
  assert.deepEqual(a.caveats, [{ kind: 'short-of-outage' }]);
});

/** @param {number} kwh */
const batteryOf = kwh => fixtureSetup({ type: 'essential-battery', kwhLow: kwh, continuousW: 5000, startW: 10000, priceLow: 1, priceHigh: 1 });

test('five days is 120 hours: 12 kWh at 100 W covers it, 11.9 kWh falls short', () => {
  const covers = assess(batteryOf(12), answers({ outage: 'five-days' }), load(150, 150, 100));  // 120 h
  const short = assess(batteryOf(11.9), answers({ outage: 'five-days' }), load(150, 150, 100)); // 119 h
  assert.ok(covers.status === 'fits' && short.status === 'fits', 'both fit');
  assert.deepEqual(covers.caveats, []);
  assert.deepEqual(short.caveats, [{ kind: 'short-of-outage' }]);
});

// --- recommend ---

/** @param {readonly [Setup, ...Setup[]]} setups @param {readonly Appliance[]} appliances @returns {Catalog} */
const catalog = (setups, appliances = [fixtureAppliance({ id: 'fridge', runW: 150, startW: 150, avgW: 100 })]) => ({
  setups,
  // @ts-expect-error a test catalog holds only the appliances its answers name, not every ApplianceId; recommend looks up only those
  appliances: Object.fromEntries(appliances.map(x => [x.id, x])),
});

test('setups that cover the whole outage come first, then the cheapest', () => {
  // fridge averages 100 W; a day is 24 h. cheapShort: 2 kWh = 20 h (short). pricierFull: 3 kWh = 30 h.
  const cheapShort = fixtureSetup({ type: 'portable', kwhLow: 2, continuousW: 1800, startW: 3600, priceLow: 500, priceHigh: 600 });
  const pricierFull = fixtureSetup({ type: 'portable-transfer', kwhLow: 3, continuousW: 1800, startW: 3600, priceLow: 900, priceHigh: 1000 });
  const pricierStill = fixtureSetup({ type: 'essential-battery', kwhLow: 10, continuousW: 5000, startW: 10000, priceLow: 9000, priceHigh: 12000 });
  const rec = recommend(answers({ outage: 'one-day' }), catalog([cheapShort, pricierStill, pricierFull]));
  assert.ok(rec.status === 'suggested', 'should suggest');
  assert.equal(rec.primary.setup.type, 'portable-transfer');
  assert.equal(rec.alsoConsider?.setup.type, 'essential-battery');
});

test('for outages of 3 days or more, a fitting generator is the second choice', () => {
  // 72 h: battery 13.5 kWh / 100 W = 135 h covers it, as does the generator; both cost $12,000 at the
  // low end, so catalog order puts the battery first and the generator rule adds the generator second.
  const rec = recommend(answers({ outage: 'three-days', gas: 'yes' }), catalog([portable, homeBattery, generator]));
  assert.ok(rec.status === 'suggested', 'should suggest');
  assert.equal(rec.primary.setup.type, 'essential-battery');
  assert.equal(rec.alsoConsider?.setup.type, 'standby-generator');
});

test('the generator is not repeated when it is already the first choice', () => {
  // Only the generator covers a week: portable 2 kWh / 100 W = 20 h, battery 13.5 kWh / 100 W = 135 h < 168 h
  const rec = recommend(answers({ outage: 'week', gas: 'yes' }), catalog([portable, homeBattery, generator]));
  assert.ok(rec.status === 'suggested', 'should suggest');
  assert.equal(rec.primary.setup.type, 'standby-generator');
  assert.notEqual(rec.alsoConsider?.setup.type, 'standby-generator');
});

test('one fitting setup has nothing to also consider', () => {
  const rec = recommend(answers({}), catalog([portable]));
  assert.ok(rec.status === 'suggested', 'should suggest');
  assert.equal(rec.alsoConsider, null);
  assert.deepEqual(rec.ruledOut, []);
});

test('when nothing fits, the closest is the one with fewest reasons, then the cheapest', () => {
  const big = fixtureAppliance({ id: 'central-ac', runW: 4000, startW: 12000, avgW: 2500, volts: 240 });
  const rec = recommend(answers({ appliances: ['central-ac'], gas: 'no' }), catalog([portable, rav4, homeBattery, generator], [big]));
  assert.ok(rec.status === 'nothing-fits', 'nothing should fit');
  // homeBattery: start only (12,000 > 10,000). generator: gas only. Both have one reason; the battery's $12,000 ties the
  // generator's $12,000, so catalog order decides: homeBattery comes first.
  assert.equal(rec.closest.setup.type, 'essential-battery');
  assert.equal(rec.ruledOut.length, 4);
});

test('property: the suggestion is never a ruled-out setup, and the two choices differ', () => {
  fc.assert(fc.property(fc.array(applianceArb, { minLength: 1, maxLength: 5 }).map(xs => xs.map((x, i) => ({ ...x, id: `a${i}`, avgW: { ...x.avgW, value: watts(x.avgW.value + 1) } }))),
    fc.constantFrom('one-day', 'three-days', 'five-days', 'week'), fc.constantFrom('automatic', 'manual-ok', 'unsure'), fc.constantFrom('yes', 'no', 'unsure'),
    (apps, outage, switchover, gas) => {
      // @ts-expect-error each generated appliance gets a made-up id (a0, a1, ...) so repeats stay distinct; these are not ApplianceIds on purpose
      const rec = recommend(answers({ appliances: apps.map(a => a.id), outage, switchover, gas }), catalog([portable, rav4, homeBattery, generator], apps));
      if (rec.status !== 'suggested') return true;
      if (rec.alsoConsider && rec.alsoConsider.setup === rec.primary.setup) return false;
      if (switchover === 'automatic' && rec.primary.setup.switchover === 'manual') return false;
      return rec.primary.status === 'fits';
    }));
});

test('property: adding an appliance never turns a ruled-out setup into a fitting one', () => {
  const withAvg = applianceArb.map(x => ({ ...x, avgW: { ...x.avgW, value: watts(x.avgW.value + 1) } }));
  fc.assert(fc.property(fc.array(withAvg, { minLength: 1, maxLength: 4 }), withAvg, (list, extra) => {
    const a = answers({});
    for (const s of [portable, rav4, homeBattery, generator]) {
      const before = assess(s, a, loadOf(list)), after = assess(s, a, loadOf([...list, extra]));
      if (before.status === 'ruled-out' && after.status === 'fits') return false;
    }
    return true;
  }));
});

test('for a long outage the generator is the second choice even when cheaper setups also cover it', () => {
  // 72 h at 100 W needs 7.2 kWh. a: 8 kWh = 80 h, $1,000. b: 9 kWh = 90 h, $2,000. Both cover it and cost less
  // than the generator, so only the long-outage rule puts the generator second.
  const a = fixtureSetup({ type: 'portable', kwhLow: 8, continuousW: 1800, startW: 3600, priceLow: 1000, priceHigh: 1200 });
  const b = fixtureSetup({ type: 'portable-transfer', kwhLow: 9, continuousW: 1800, startW: 3600, priceLow: 2000, priceHigh: 2500 });
  const days = recommend(answers({ outage: 'three-days', gas: 'yes' }), catalog([a, b, generator]));
  assert.ok(days.status === 'suggested');
  assert.equal(days.primary.setup.type, 'portable');
  assert.equal(days.alsoConsider?.setup.type, 'standby-generator');
  // A week is 168 h, 16.8 kWh at 100 W: give both batteries 20 kWh (200 h) so both cover it too.
  const big = fixtureSetup({ type: 'portable', kwhLow: 20, continuousW: 1800, startW: 3600, priceLow: 1000, priceHigh: 1200 });
  const big2 = fixtureSetup({ type: 'portable-transfer', kwhLow: 20, continuousW: 1800, startW: 3600, priceLow: 2000, priceHigh: 2500 });
  const week = recommend(answers({ outage: 'week', gas: 'yes' }), catalog([big, big2, generator]));
  assert.ok(week.status === 'suggested');
  assert.equal(week.alsoConsider?.setup.type, 'standby-generator');
  // Five days, 120 h, is a long outage too: both 200-hour batteries cover it, and the generator is still second.
  const five = recommend(answers({ outage: 'five-days', gas: 'yes' }), catalog([big, big2, generator]));
  assert.ok(five.status === 'suggested');
  assert.equal(five.alsoConsider?.setup.type, 'standby-generator');
  // A one-day outage doesn't trigger the rule: the next cheapest is second.
  const day = recommend(answers({ outage: 'one-day', gas: 'yes' }), catalog([a, b, generator]));
  assert.ok(day.status === 'suggested');
  assert.equal(day.alsoConsider?.setup.type, 'portable-transfer');
});

test('a run time exactly as long as the outage covers it', () => {
  // 2.4 kWh / 100 W = 24 h, exactly a day
  const exact = fixtureSetup({ type: 'portable', kwhLow: 2.4, continuousW: 1800, startW: 3600, priceLow: 800, priceHigh: 900 });
  const a = assess(exact, answers({ outage: 'one-day' }), load(150, 150, 100));
  assert.ok(a.status === 'fits');
  assert.deepEqual(a.caveats, []);
});

test('a generator with a check-the-gas note still counts as covering the outage', () => {
  // cheapShort: 1 kWh / 100 W = 10 h, short of a day, and cheaper than the generator
  const cheapShort = fixtureSetup({ type: 'portable', kwhLow: 1, continuousW: 1800, startW: 3600, priceLow: 500, priceHigh: 600 });
  const rec = recommend(answers({ outage: 'one-day', gas: 'unsure' }), catalog([cheapShort, generator]));
  assert.ok(rec.status === 'suggested');
  assert.equal(rec.primary.setup.type, 'standby-generator');
});

test('when nothing fits and reasons tie, the cheaper setup is closest even if listed later', () => {
  const big = fixtureAppliance({ id: 'central-ac', runW: 4000, startW: 12000, avgW: 2500, volts: 240 });
  const pricey = fixtureSetup({ type: 'whole-home-battery', kwhLow: 20, continuousW: 10000, startW: 11000, has240: true, priceLow: 30000, priceHigh: 40000 });
  const cheaper = fixtureSetup({ type: 'essential-battery', kwhLow: 10, continuousW: 5000, startW: 10000, has240: true, priceLow: 12000, priceHigh: 18000 });
  const rec = recommend(answers({ appliances: ['central-ac'] }), catalog([pricey, cheaper], [big]));
  assert.ok(rec.status === 'nothing-fits');
  assert.equal(rec.closest.setup.type, 'essential-battery');
});

test('not getting the RAV4 rules out only the RAV4 outlet', () => {
  assert.equal(assess(portable, answers({ rav4: 'no' }), load(100, 100, 100)).status, 'fits');
});

test('an empty catalog is a defect', () => {
  // @ts-expect-error an empty setup list is the defect under test; a Catalog needs at least one setup
  assert.throws(() => recommend(answers({}), catalog([])), /at least one setup/);
});

test('a setup with a motor-start rating that starts the central air carries no note to check', () => {
  // 130 kWh / 5,000 W = 26 h, so it covers a day and the only note it could carry is the motor's.
  const rated = fixtureSetup({ type: 'essential-battery', kwhLow: 130, continuousW: 10000, startW: 10000, has240: true, priceLow: 1, priceHigh: 1, motorStartA: 185 });
  const out = assess(rated, answers({ outage: 'one-day' }), centralAir(127.7));
  assert.ok(out.status === 'fits', 'should fit');
  assert.deepEqual(out.caveats, []);
});
