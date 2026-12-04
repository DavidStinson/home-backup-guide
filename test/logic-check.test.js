// What the page suggests for real situations, using the real catalog. The numbers in the comments are
// worked out by hand from the sources (see catalog.js), never copied from the code, so a typo in the
// data fails here. Don't change an expected value to make a test pass; fix the data or the rule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../site/domain/catalog.js';
import { recommend } from '../site/domain/recommend.js';
import { loadOf } from '../site/domain/appliances.js';
import { formatHoursRange } from '../site/ui/format.js';

/** @typedef {import('../site/domain/answers.js').Answers} Answers */

/** @param {Partial<Answers>} o @returns {Answers} */
const answers = o => ({ appliances: ['fridge'], outage: 'one-day', switchover: 'manual-ok', gas: 'unsure', rav4: 'maybe', budget: 'skip', ...o });

/** @param {import('../site/domain/recommend.js').Recommendation} r @param {import('../site/domain/setups.js').SetupType} type */
const fitOf = (r, type) => (r.status === 'suggested' ? [r.primary, r.alsoConsider].find(f => f?.setup.type === type) : undefined);

// Fridge 700 W running (DR/Generac, the highest table) and 1,200 W starting (Honda). Its average is the
// highest yearly use of any ENERGY STAR side-by-side, 805 kWh / 8,760 h = 91.90 W. Internet access
// 29 W all day: Xfinity's only standalone modem (TC4400, 11 W) plus its highest router or access point
// (SCER11BEL, 18 W). Phones: two full charges a day, about 50 Wh, at an adapter's full 23 W draw, so
// 50 / 23 = 2.174 h a day, 2.083 W on average.
const essentials = /** @type {const} */ (['fridge', 'internet', 'phones']);

test('essentials: the load is 752 W running, 1,252 W starting, about 123 W on average', () => {
  const load = loadOf(essentials.map(id => CATALOG.appliances[id]));
  assert.equal(load.runW, 752);                    // 700 + 29 + 23
  assert.equal(load.startW, 1252);                 // 752 + the fridge's surge, 1,200 - 700 = 500
  assert.ok(Math.abs(load.avgW - 122.98) < 0.01);  // 91.90 + 29 + 50 / 24
  assert.equal(load.lraA, 0);
});

test('the microwave counts 15 minutes a day: 1,500 W for a quarter hour is 15.6 W on average', () => {
  const m = CATALOG.appliances.microwave;
  assert.equal(m.hoursPerDay, 0.25);
  assert.equal(m.avgW.value, 15.625); // 1,500 x 0.25 / 24
});

test('a few lights count 12 hours a day: 240 W for half the day is 120 W on average', () => {
  const l = CATALOG.appliances.lamps;
  assert.equal(l.hoursPerDay, 12);
  assert.equal(l.avgW.value, 120); // 240 x 12 / 24
});

test('kitchen picks count part of a day: kettle 15 minutes, induction burner 1 hour, slow cooker 8 hours', () => {
  const { kettle, 'induction-burner': burner, 'slow-cooker': cooker } = CATALOG.appliances;
  assert.equal(kettle.runW.value, 1500);   // Hamilton Beach 41038: 1,500 watts
  assert.equal(kettle.avgW.value, 15.625); // 1,500 x 0.25 / 24
  assert.equal(burner.runW.value, 1800);   // Hamilton Beach 34104: 1,800 watts
  assert.equal(burner.avgW.value, 75);     // 1,800 x 1 / 24
  assert.equal(cooker.runW.value, 250);    // DR worksheet: slow cooker 250 watts
  assert.ok(Math.abs(cooker.avgW.value - 83.333) < 0.001); // 250 x 8 / 24
});

test('the furnace fan is wired in: 600 W running, 1,800 W starting, 10 hours a day', () => {
  // DTE's guide: a 1/2 hp furnace fan, the largest it lists, runs at 600 W with a starting factor of 3.
  // David's call: 10 hours a day, 600 x 10 / 24 = 250 W on average.
  const f = CATALOG.appliances['furnace-fan'];
  assert.equal(f.connects, 'wired-in');
  assert.deepEqual([f.runW.value, f.startW.value, f.avgW.value, f.hoursPerDay], [600, 1800, 250, 10]);
});

test('heating and cooling count 10 hours a day at full power', () => {
  // David's call for the space heater, fan, window AC and central AC (and the furnace fan, above).
  // Averages: 1,300 x 10 / 24 = 541.67 W; 40 x 10 / 24 = 16.67 W; 1,500 x 10 / 24 = 625 W; 5,200 x 10 / 24 = 2,166.67 W.
  const { 'space-heater': heater, fan, 'window-ac': windowAc, 'central-ac': centralAc } = CATALOG.appliances;
  for (const [a, runW, avgW] of /** @type {const} */ ([[heater, 1300, 541.667], [fan, 40, 16.667], [windowAc, 1500, 625], [centralAc, 5200, 2166.667]])) {
    assert.equal(a.runW.value, runW, a.id);
    assert.equal(a.hoursPerDay, 10, a.id);
    assert.ok(Math.abs(a.avgW.value - avgW) < 0.001, a.id);
  }
});

test('phone charging counts 2 full charges a day: about 50 Wh at an adapter\'s full 23 W', () => {
  // A modern iPhone's battery holds 21.75 Wh (iFixit's teardown of the iPhone 18 Pro Max). Apple measures its
  // 20 W adapter at 88%: 2 x 21.75 / 0.88 = 49.4 Wh, rounded up to 50 because that leaves out losses in the
  // phone. The adapter draws 20 / 0.88 = 22.7 W from the wall, counted as 23 W: 50 / 23 = 2.174 h a day.
  const p = CATALOG.appliances.phones;
  assert.deepEqual([p.runW.value, p.startW.value], [23, 23]);
  assert.ok(Math.abs(p.hoursPerDay - 2.1739) < 0.0001);
  assert.ok(Math.abs(p.avgW.value - 2.0833) < 0.0001); // 50 / 24
  assert.deepEqual(p.countedBy, { kind: 'charges', perDay: 2 });
});

test('a laptop counts 1 full charge a day of a 16-inch MacBook Pro: about 110 Wh at its adapter\'s full 153 W', () => {
  // Apple: a 99.6 Wh battery and a 140 W adapter, 91.5% efficient. 99.6 / 0.915 = 108.9 Wh, rounded up to 110.
  // The adapter draws 140 / 0.915 = 153.0 W from the wall: 110 / 153 = 0.719 h, about 43 minutes a day.
  const l = CATALOG.appliances.laptop;
  assert.deepEqual([l.runW.value, l.startW.value], [153, 153]);
  assert.ok(Math.abs(l.hoursPerDay - 0.7190) < 0.0001);
  assert.ok(Math.abs(l.avgW.value - 4.5833) < 0.0001); // 110 / 24
  assert.deepEqual(l.countedBy, { kind: 'charges', perDay: 1 });
});

test('the electric blanket counts 150 W for a 10-hour night, and its maker forbids an extension cord and backup power', () => {
  // Mi-T-M's generator chart: electric blanket 150 W (Virginia Tech: a double, 100 W; the higher is used).
  // Sunbeam's auto-off turns it off after 10 hours: 150 x 10 / 24 = 62.5 W on average.
  const b = CATALOG.appliances['electric-blanket'];
  assert.deepEqual([b.runW.value, b.startW.value, b.avgW.value, b.hoursPerDay], [150, 150, 62.5, 10]);
  assert.deepEqual(b.makerForbids, ['extension-cord', 'generator-or-inverter']);
});

test('the fridge and the electric blanket rule out the RAV4 outlet, and every suggestion carries the maker\'s warning', () => {
  // Running 700 + 150 = 850 W, starting 850 + 500 = 1,350 W: the RAV4's 1,500 W would do, but it runs an
  // extension cord. The blanket runs first, its 10 hours at 150 W beside the fridge's 91.90 W: 241.90 W,
  // 2,419 Wh. A day uses 91.90 x 24 + 1,500 = 3,705.6 Wh.
  // Large battery, 3,276.8 Wh: less than a day; 857.8 Wh left after the blanket, / 91.90 W = 9.33 h, so 19.3 h.
  // 4,800 Wh: a day, then 1,094.4 Wh / 241.90 W = 4.52 h into the next night, so 28.5 h. Covers a day, from
  // $3,799, the cheapest that does. Portable: 819.2 to 1,638.4 Wh / 241.90 W = 3.4 to 6.8 h, short.
  const r = recommend(answers({ appliances: ['fridge', 'electric-blanket'], rav4: 'yes' }), CATALOG);
  assert.ok(r.status === 'suggested', 'should suggest');
  assert.deepEqual(r.ruledOut.find(o => o.setup.type === 'rav4-outlet')?.reasons, [{ kind: 'no-extension-cord', names: ['Electric blanket'] }]);
  assert.equal(r.primary.setup.type, 'portable-transfer');
  assert.ok(r.primary.runtime.kind === 'hours', 'a battery');
  assert.equal(formatHoursRange(r.primary.runtime.hours), 'about 19 to 28 hours');
  assert.deepEqual(r.primary.caveats, [{ kind: 'maker-forbids-backup', names: ['Electric blanket'] }]);
  assert.ok(r.alsoConsider?.caveats.some(c => c.kind === 'maker-forbids-backup'), 'the second suggestion warns too');
});

test('the furnace fan and the fridge rule out the plug-in setups, and the generator lasts the day', () => {
  // Running 700 + 600 = 1,300 W; surges 500 and 1,200, so starting 1,300 + 1,200 = 2,500 W.
  // The furnace fan runs first, 10 h beside the fridge: 691.90 W, 6,919 Wh. A day uses 91.90 x 24 + 6,000 = 8,205.5 Wh.
  // RAV4: 1,500 W can't start 2,500 W, and it has only an outlet. Portable: power is enough
  // (1,800 W, 3,600 W surge), so its only reason is the outlet.
  // Large battery: 3,276.8 to 4,800 Wh / 691.90 W = 4.7 to 6.9 h, inside the first 10 h: fits but short of a day.
  // Home battery: 5,000 Wh / 691.90 W = 7.2 h; 15,000 Wh is a day and 6,794.5 left, / 691.90 W = 9.8 h, so
  // 33.8 h: it lasts the day, at $11,050. Two batteries last too, at $22,100.
  // Generator: runs while gas flows, $8,068, so it is the cheapest that lasts the day.
  const r = recommend(answers({ appliances: ['fridge', 'furnace-fan'], rav4: 'yes', gas: 'yes' }), CATALOG);
  assert.ok(r.status === 'suggested', 'should suggest');
  assert.equal(r.primary.setup.type, 'standby-generator');
  assert.deepEqual(r.ruledOut.find(o => o.setup.type === 'portable')?.reasons, [{ kind: 'outlets-only' }]);
  assert.deepEqual(r.ruledOut.find(o => o.setup.type === 'rav4-outlet')?.reasons.map(x => x.kind), ['start-power-too-low', 'outlets-only']);
  // The generator, then the home battery, the next cheapest that lasts the day. The large battery feeds circuits, so it fits, short.
  assert.equal(r.alsoConsider?.setup.type, 'essential-battery');
  assert.ok(!r.ruledOut.some(o => o.setup.type === 'portable-transfer' || o.setup.type === 'essential-battery'), 'the circuit setups fit');
});

// The RAV4 outlet costs what the Plug-in adds to the car: Toyota's 2027 base MSRPs are $47,800 for the
// Plug-in XSE and $41,900 for the Hybrid XSE, so $5,900. The 2026 gap is the same: $47,200 - $41,300.
test('the RAV4 outlet is priced at the Plug-in XSE\'s $5,900 over the Hybrid XSE', () => {
  const rav4 = CATALOG.setups.find(s => s.type === 'rav4-outlet');
  assert.deepEqual(rav4?.price.value, { low: 5900, high: 5900 });
  assert.equal(rav4?.priceIncludes, 'plug-in-premium');
});

test('essentials for a day, RAV4 maybe: the large battery first (cheapest that lasts), then the RAV4 outlet', () => {
  // The phones charge first: 120.90 + 23 = 143.90 W for 2.174 h, 312.8 Wh, then the steady 120.90 W.
  // A day uses 120.90 x 24 + 50 = 2,951.5 Wh.
  // Large battery: 3,276.8 Wh is a day and 325.3 left: 12.5 after the charges, / 120.90 W = 0.10 h, so 26.3 h.
  // 4,800 Wh: a day and 1,848.5 left, 1,535.7 after the charges, / 120.90 = 12.70 h, so 38.9 h. Covers a day, from $3,799.
  // RAV4: the car draws 160 W while on, so 280.90 W steady. A day uses 280.90 x 24 + 50 = 6,791.6 Wh.
  // 13,500 Wh: a day and 6,708.4 left; the charges take 660.7 Wh (2.174 h), then 6,047.7 / 280.90 = 21.53 h,
  // so 47.70 h, which covers a day, at $5,900. Past 36 h it reads in half days: 47.70 / 12 = 3.97, so 1½ days.
  // With a full tank, 87,420 Wh: 12 days use 81,499.2 Wh, leaving 5,920.8; the charges, then 5,260.1 / 280.90
  // = 18.73 h: 288 + 2.174 + 18.73 = 308.9 h. 308.9 / 12 = 25.74, so 12½ days. Next: generator $8,068.
  // Portable: 819.2 Wh, 506.4 after the charges, / 120.90 = 4.19 h, so 6.4 h; 1,638.4 Wh, 13.1 h. Short of a day.
  const r = recommend(answers({ appliances: [...essentials] }), CATALOG);
  assert.ok(r.status === 'suggested', 'should suggest');
  assert.equal(r.primary.setup.type, 'portable-transfer');
  assert.deepEqual(r.primary.caveats, []);
  const rav4 = r.alsoConsider;
  assert.ok(rav4?.setup.type === 'rav4-outlet' && rav4.runtime.kind === 'charge-then-tank', 'the RAV4 second');
  assert.deepEqual(rav4.caveats, [{ kind: 'car-must-be-on' }]);
  assert.equal(formatHoursRange(rav4.runtime.hours), 'about 1½\u00a0days');
  assert.equal(formatHoursRange(rav4.runtime.withTank), 'about 12½\u00a0days');
});

// Toyota Japan rates this RAV4 Plug-in at about 1 day on a full battery and about 6.5 days from a full
// battery and a full tank, both at 400 W. The guide's 13.5 kWh lasts a day at 400 W only if the car draws
// about 160 W itself (13,500 / 24 = 562.5 W), so 160 W is counted. The other 5.5 days at 560 W are what the
// tank gives: 5.5 x 24 x 560 = 73,920 Wh. The same figures as the RAV4 trim guide's outage calculator.
test('H-126: the standby generator is Generac\'s current 24 kW model, 22,500 W on natural gas with no surge allowance', () => {
  // Generac's 22 to 28 kW spec sheet: 24 kW model, maximum power on natural gas 22.5 kW; no overload capability.
  const gen = CATALOG.setups.find(s => s.type === 'standby-generator');
  assert.equal(gen?.continuousW.value, 22500);
  assert.equal(gen?.startW.value, 22500);
  assert.deepEqual(gen?.examples.map(e => [e.continuousW.value, e.price?.value]), [[22500, 7789]]);
});

test('H-126: the standby generator counts its automatic switch: $7,789 with it, plus $1,509 to $8,799 to install', () => {
  // Generac lists the 24 kW generator at $7,789 with its transfer switch. 7,789 + 1,509 = 9,298; 7,789 + 8,799 = 16,588.
  const gen = CATALOG.setups.find(s => s.type === 'standby-generator');
  assert.deepEqual(gen?.price.value, { low: 9298, high: 16588 });
});

test('the RAV4 counts 13.5 kWh from its battery, about 74 kWh from a full tank, and its own 160 W', () => {
  const rav4 = CATALOG.setups.find(s => s.type === 'rav4-outlet');
  assert.ok(rav4?.energy.kind === 'battery-and-tank', 'a plug-in hybrid');
  assert.deepEqual(rav4.energy.usableKwh.value, { low: 13.5, high: 13.5 });
  assert.equal(rav4.energy.tankKwh.value, 73.92);
  assert.equal(rav4.energy.ownW.value, 160);
});

test('essentials for a week, RAV4 yes, no gas: the RAV4 first, since a full tank lasts it', () => {
  // RAV4: 47.70 h on the charge and 308.9 h with a full tank (worked out above): past a week's 168 h, from $5,900.
  // Large battery: 26.3 to 38.9 h; home battery: 15,000 Wh / 2,951.5 Wh a day, about 5 days: both short.
  // Two batteries: 27,000 Wh, over 9 days, from $22,100. No gas rules out the generator.
  const r = recommend(answers({ appliances: [...essentials], outage: 'week', rav4: 'yes', gas: 'no' }), CATALOG);
  assert.ok(r.status === 'suggested', 'should suggest');
  assert.equal(r.primary.setup.type, 'rav4-outlet');
  assert.deepEqual(r.primary.caveats, [{ kind: 'car-must-be-on' }]);
  assert.equal(r.alsoConsider?.setup.type, 'whole-home-battery');
});

test('essentials, RAV4 yes, under $5,000: the RAV4 is over budget at $5,900', () => {
  const r = recommend(answers({ appliances: [...essentials], rav4: 'yes', budget: 'under-5000' }), CATALOG);
  assert.ok(r.status === 'suggested', 'should suggest');
  assert.deepEqual(r.ruledOut.find(o => o.setup.type === 'rav4-outlet')?.reasons, [{ kind: 'over-budget', lowestPrice: 5900 }]);
});

test('essentials for a day, no RAV4, under $5,000: the large battery, which lasts the day, then the portable station', () => {
  // Under $5,000: portable from $799, large battery with a switch from $3,799 ($3,299 + $500).
  // Over it: generator $8,068, home battery $11,050, two batteries $22,100, three batteries $33,150.
  // Large: 26.3 to 38.9 h (worked out above), covers a day, so it comes first. Portable: 6.4 to 13.1 h, short of it.
  // 38.9 h is past 36 hours, so the high end reads in half days: 38.9 / 12 = 3.24 half days, rounded down to 3, which is 1½ days.
  const r = recommend(answers({ appliances: [...essentials], rav4: 'no', budget: 'under-5000' }), CATALOG);
  assert.ok(r.status === 'suggested', 'should suggest');
  assert.equal(r.primary.setup.type, 'portable-transfer');
  assert.deepEqual(r.primary.caveats, []);
  assert.ok(r.primary.runtime.kind === 'hours', 'a battery');
  assert.equal(formatHoursRange(r.primary.runtime.hours), 'about 26 hours to 1½ days');
  const also = r.alsoConsider;
  assert.ok(also?.setup.type === 'portable' && also.runtime.kind === 'hours', 'the portable station second');
  assert.deepEqual(also.caveats, [{ kind: 'short-of-outage' }]);
  assert.equal(formatHoursRange(also.runtime.hours), 'about 6 to 13 hours');
});

test('essentials and a microwave: the card weighs 2,252 W running and 2,752 W starting against the large battery', () => {
  // Running 700 + 29 + 23 + 1,500 = 2,252 W. The microwave has no motor surge, so starting is 2,252 + the
  // fridge's 500 = 2,752 W. RAV4: 1,500 W can't start 2,752 W. Portable: 1,800 W can't run 2,252 W.
  // The large battery's 4,800 Wh lasts a day (3,326.5 Wh), then the next day's microwave and charges, then
  // 785.7 Wh / 120.90 W = 6.5 h: 32.7 h, so it covers a day.
  // Large battery with a switch: the EcoFlow DELTA Pro 3's 4,000 W steady and 8,000 W surge.
  const r = recommend(answers({ appliances: [...essentials, 'microwave'] }), CATALOG);
  assert.ok(r.status === 'suggested', 'should suggest');
  assert.equal(r.primary.setup.type, 'portable-transfer');
  assert.deepEqual(r.primary.power, { run: { needW: 2252, haveW: 4000 }, start: { needW: 2752, haveW: 8000 } });
  assert.deepEqual(r.ruledOut.find(o => o.setup.type === 'rav4-outlet')?.power.start, { needW: 2752, haveW: 1500 });
  assert.deepEqual(r.ruledOut.find(o => o.setup.type === 'portable')?.power.run, { needW: 2252, haveW: 1800 });
});

test('kettle, microwave and burner, no gas, no RAV4, under $5,000: nothing fits, and the large battery is over on running only', () => {
  // Running 1,500 + 1,500 + 1,800 = 4,800 W, and none has a motor, so starting is 4,800 W too.
  // Under $5,000 only the portable ($799) and the large battery ($3,799) are left; the portable's 1,800 W is
  // short, and the large battery's 4,000 W steady is short of 4,800 W while its 8,000 W surge is enough.
  const r = recommend(answers({ appliances: ['kettle', 'microwave', 'induction-burner'], gas: 'no', rav4: 'no', budget: 'under-5000' }), CATALOG);
  assert.ok(r.status === 'nothing-fits', 'nothing fits');
  assert.equal(r.closest.setup.type, 'portable-transfer');
  assert.deepEqual(r.closest.power, { run: { needW: 4800, haveW: 4000 }, start: { needW: 4800, haveW: 8000 } });
  assert.deepEqual(r.closest.reasons.map(x => x.kind), ['run-power-too-low']);
});

test('the induction burner alone for a day: the large battery runs it about 24 hours to 2 days, the portable less than an hour', () => {
  // The burner runs first: 1,800 W for its hour, then nothing until the same time the next day.
  // Portable: 819.2 to 1,638.4 Wh / 1,800 W = 0.46 to 0.91 h, short of a day, under an hour at both ends.
  // Large battery: 3,276.8 Wh is one day's 1,800 Wh and 1,476.8 left, / 1,800 W = 0.82 h, so 24.8 h.
  // 4,800 Wh is two days and 1,200 left, / 1,800 W = 0.67 h, so 48.7 h: past 36, in half days 48.7 / 12 = 4.06,
  // rounded down to 4, which is 2 days. 48.7 h covers a day, from $3,799; the portable is cheaper but short.
  const r = recommend(answers({ appliances: ['induction-burner'], outage: 'one-day', rav4: 'no', budget: 'under-5000' }), CATALOG);
  assert.ok(r.status === 'suggested' && r.primary.runtime.kind === 'hours', 'a battery suggestion');
  assert.equal(r.primary.setup.type, 'portable-transfer');
  assert.equal(formatHoursRange(r.primary.runtime.hours), 'about 24 hours to 2 days');
  const also = r.alsoConsider;
  assert.ok(also?.setup.type === 'portable' && also.runtime.kind === 'hours', 'the portable station second');
  assert.deepEqual(also.caveats, [{ kind: 'short-of-outage' }]);
  assert.equal(formatHoursRange(also.runtime.hours), 'less than an hour');
});

test('phone charging alone runs about 16 to 32 days on a portable station', () => {
  // 50 Wh a day, charged at 23 W from the start of each day. 819.2 Wh is 16 days and 19.2 Wh left, / 23 W =
  // 0.83 h, so 384.8 h; 1,638.4 Wh is 32 days and 38.4 left, 1.67 h, so 769.7 h.
  // Days round down to the half day: 384.8 / 12 = 32.07, 16 days; 769.7 / 12 = 64.1, 32 days.
  const r = recommend(answers({ appliances: ['phones'], rav4: 'no', budget: 'under-5000', outage: 'three-days' }), CATALOG);
  assert.ok(r.status === 'suggested' && r.primary.runtime.kind === 'hours', 'a battery suggestion');
  assert.equal(formatHoursRange(r.primary.runtime.hours), 'about 16 to 32 days');
});

test('central air and the fridge for a week, with gas: the generator, with a note to size it for the AC', () => {
  // Running 5,200 + 700 = 5,900 W; starting 5,900 + 500 = 6,400 W; central air 127.7 A locked rotor.
  // Central air runs first, 10 h beside the fridge: 5,291.9 W.
  // Home battery: 3,840 W continuous and a 48 A motor rating are both too small.
  // Two batteries: 20,000 W and 185 A fit, but 27 to 30 kWh / 5,291.9 W = 5.1 to 5.7 h, inside the first
  // 10 h, short of a week. Three batteries: 30,000 W and 185 A fit, 7.7 to 8.5 h, short too.
  // A week or more: the generator also carries the note that a long outage can cut gas (H-120).
  // Large battery: 4,000 W continuous is too small. Generator: 22,500 W, gas, gives no motor rating.
  const r = recommend(answers({ appliances: ['central-ac', 'fridge'], outage: 'week', switchover: 'automatic', gas: 'yes', rav4: 'no' }), CATALOG);
  assert.ok(r.status === 'suggested', 'should suggest');
  assert.equal(r.primary.setup.type, 'standby-generator');
  assert.deepEqual(r.primary.caveats, [{ kind: 'gas-may-stop' }, { kind: 'check-ac-start' }]);
  assert.equal(r.alsoConsider?.setup.type, 'whole-home-battery');
  const home = r.ruledOut.find(o => o.setup.type === 'essential-battery');
  assert.deepEqual(home?.reasons, [
    { kind: 'run-power-too-low', needW: 5900, haveW: 3840 },
    { kind: 'motor-start-too-low', needA: 127.7, haveA: 48 },
  ]);
});

test('central air and the fridge with no gas: two batteries, which last about 5 hours, then three, about 7 to 8', () => {
  // Neither lasts the week, so the cheaper comes first: two batteries from $22,100, three from $33,150.
  // Three batteries: 40,500 Wh / 5,291.9 W = 7.65 h and 45,000 Wh / 5,291.9 W = 8.50 h, both inside the
  // first 10 h. Rounded down: about 7 to 8 hours.
  const r = recommend(answers({ appliances: ['central-ac', 'fridge'], outage: 'week', switchover: 'automatic', gas: 'no', rav4: 'no' }), CATALOG);
  const two = fitOf(r, 'whole-home-battery');
  assert.ok(r.status === 'suggested' && two !== undefined && r.primary === two, 'two batteries first');
  const three = r.alsoConsider;
  assert.ok(three?.setup.type === 'three-home-batteries', 'three batteries second');
  assert.ok(two.runtime.kind === 'hours' && three.runtime.kind === 'hours', 'batteries');
  assert.equal(formatHoursRange(two.runtime.hours), 'about 5 hours');
  assert.equal(formatHoursRange(three.runtime.hours), 'about 7 to 8 hours');
  assert.deepEqual(three.caveats, [{ kind: 'short-of-outage' }]);
});

// Home batteries are counted at the low end of their kind (H-120). Steady power: Tesla Powerwall 3 gives
// 11,500 W a unit and FranklinWH aPower 2 gives 10,000 W, so the low end is FranklinWH: 2 x 10,000 = 20,000 W
// for two, 3 x 10,000 = 30,000 W for three. Tesla rates motor starting only in amps, so the startup figure is
// the steady one. Motor starting: Tesla rates 185 A locked rotor per Powerwall 3 and adds them (370 A for two,
// 555 A for three); FranklinWH rates one aPower 2 at 185 A and states nothing for more, so the low end is 185 A.
test('two home batteries: 27 to 30 kWh, 20,000 W, 185 A counted from FranklinWH', () => {
  const two = CATALOG.setups.find(s => s.type === 'whole-home-battery');
  assert.ok(two?.energy.kind === 'battery', 'a battery');
  assert.equal(two.name, 'Two home batteries');
  assert.deepEqual(two.energy.usableKwh.value, { low: 27, high: 30 });
  assert.equal(two.continuousW.value, 20000);
  assert.equal(two.startW.value, 20000);
  assert.ok(two.motorStart.kind === 'lra', 'rated in amps');
  assert.equal(two.motorStart.amps.value, 185);
  assert.ok(two.motorStart.amps.kind === 'estimate', 'worked out, so the card says how');
  assert.deepEqual(two.motorStart.amps.sources.toSorted(), ['franklin-apower2', 'tesla-pw3-loads']);
});

// Three home batteries: three Powerwall 3 units at 13.5 kWh each (40.5 kWh), up to three aPower 2 units at
// 15 kWh each (45 kWh). EnergySage's Texas range for one installed battery is $11,050 to $14,950; three times
// that is $33,150 to $44,850.
test('three home batteries: 40.5 to 45 kWh, 30,000 W, 185 A, $33,150 to $44,850 installed', () => {
  const three = CATALOG.setups.find(s => s.type === 'three-home-batteries');
  assert.ok(three?.energy.kind === 'battery', 'a battery');
  assert.equal(three.name, 'Three home batteries');
  assert.deepEqual(three.energy.usableKwh.value, { low: 40.5, high: 45 });
  assert.equal(three.continuousW.value, 30000);
  assert.equal(three.startW.value, 30000);
  assert.ok(three.motorStart.kind === 'lra', 'rated in amps');
  assert.equal(three.motorStart.amps.value, 185);
  assert.ok(three.motorStart.amps.kind === 'estimate', 'worked out, so the card says how');
  assert.deepEqual(three.motorStart.amps.sources.toSorted(), ['franklin-apower2', 'tesla-pw3-loads']);
  assert.deepEqual(three.price.value, { low: 33150, high: 44850 });
  assert.equal(three.priceIncludes, 'installed');
  assert.equal(three.switchover, 'automatic');
  assert.equal(three.hookup, 'house-circuits');
});

test('fridge, freezer and internet for a week with no gas: three batteries, the only setup that lasts it', () => {
  // All three run all day: fridge 805 kWh a year and freezer 671 kWh a year (the highest ENERGY STAR figures),
  // 1,476,000 Wh / 8,760 h = 168.49 W, plus internet 29 W: 197.49 W. A week is 168 h.
  // Two batteries: 30,000 Wh / 197.49 W = 151.9 h, short. Home battery: 15,000 Wh, 76.0 h, short.
  // Three batteries: 40,500 / 197.49 = 205.1 h and 45,000 / 197.49 = 227.9 h: it lasts the week, so it comes
  // first though two batteries cost less.
  // In half days, rounded down: 205.1 / 12 = 17.09, so 17 (8½ days); 227.9 / 12 = 18.99, so 18 (9 days).
  const r = recommend(answers({ appliances: ['fridge', 'freezer', 'internet'], outage: 'week', switchover: 'automatic', gas: 'no', rav4: 'no' }), CATALOG);
  assert.ok(r.status === 'suggested' && r.primary.setup.type === 'three-home-batteries', 'three batteries first');
  assert.deepEqual(r.primary.caveats, []);
  assert.ok(r.primary.runtime.kind === 'hours', 'a battery');
  assert.equal(formatHoursRange(r.primary.runtime.hours), 'about 8½ to 9 days');
});

test('central air never points at a plug-in setup', () => {
  for (const rav4 of /** @type {const} */ (['yes', 'no', 'maybe'])) {
    const r = recommend(answers({ appliances: ['central-ac'], rav4 }), CATALOG);
    const picked = r.status === 'suggested' ? [r.primary.setup.type, r.alsoConsider?.setup.type] : [];
    assert.ok(!picked.includes('portable') && !picked.includes('rav4-outlet'), picked.join(', '));
  }
});
