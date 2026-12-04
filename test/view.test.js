// What the configurator shows for a set of answers, and when it speaks. The announcer speaks only
// when what the page suggests changes, so a screen reader isn't read the same result after every
// click.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viewOf, viewKey, barShare } from '../site/ui/view.js';
import { reasonText, caveatText, runtimeText, promptText, announcement, priceText, citeLabels, inSentence, runPowerText, startPowerText } from '../site/ui/copy.js';
import { fixtureAppliance, fixtureSetup } from './fixtures.js';
import { hours, range, dollars, kwh } from '../site/domain/units.js';

/** @typedef {import('../site/domain/answers.js').Answers} Answers */
/** @typedef {import('../site/domain/answers.js').ParsedForm} ParsedForm */
/** @typedef {import('../site/domain/recommend.js').Catalog} Catalog */
/** @typedef {import('../site/domain/setups.js').PriceIncludes} PriceIncludes */
/** @typedef {import('../site/domain/facts.js').Source} Source */

const NB = ' ';
const portable = fixtureSetup({ type: 'portable', kwhLow: 1, kwhHigh: 2, continuousW: 1800, startW: 3600, priceLow: 800, priceHigh: 1500 });
const generator = fixtureSetup({ type: 'standby-generator', fuel: true, continuousW: 14000, startW: 30000, has240: true, switchover: 'automatic', priceLow: 12000, priceHigh: 20000 });
const fridge = fixtureAppliance({ id: 'fridge', runW: 150, startW: 1200, avgW: 60 });
const ac = fixtureAppliance({ id: 'central-ac', runW: 3500, startW: 9000, avgW: 2000, volts: 240 });
/** @type {Catalog} */
const catalog = {
  setups: [portable, generator],
  // @ts-expect-error a test catalog holds only the appliances its answers name, not every ApplianceId; recommend looks up only those
  appliances: { fridge, 'central-ac': ac },
};
/** @param {Partial<Answers>} o @returns {ParsedForm} */
const complete = o => ({ status: 'complete', answers: { appliances: ['fridge'], outage: 'one-day', switchover: 'manual-ok', gas: 'yes', rav4: 'maybe', budget: 'skip', ...o } });

test('incomplete answers stay incomplete, with what is missing', () => {
  const view = viewOf({ status: 'incomplete', missing: ['outage'], appliances: ['fridge'] }, catalog);
  assert.deepEqual(view, { status: 'incomplete', missing: ['outage'] });
});

test('complete answers get a recommendation', () => {
  const view = viewOf(complete({}), catalog);
  assert.equal(view.status, 'suggested');
  if (view.status === 'suggested') assert.equal(view.primary.setup.type, 'portable');
});

test('the key changes when the suggestion changes, and only then', () => {
  const fridgeDay = viewKey(viewOf(complete({}), catalog));
  assert.equal(viewKey(viewOf(complete({ budget: 'under-15000' }), catalog)), fridgeDay);
  assert.notEqual(viewKey(viewOf(complete({ appliances: ['central-ac'] }), catalog)), fridgeDay);
  assert.notEqual(viewKey(viewOf({ status: 'incomplete', missing: ['outage'], appliances: ['fridge'] }, catalog)), fridgeDay);
});

test('different missing answers have different keys', () => {
  assert.notEqual(
    viewKey({ status: 'incomplete', missing: ['appliances', 'outage'] }),
    viewKey({ status: 'incomplete', missing: ['outage'] }),
  );
});

test('nothing fitting has its own key, naming the closest setup', () => {
  const view = viewOf(complete({ appliances: ['central-ac'], gas: 'no' }), catalog);
  assert.equal(view.status, 'nothing-fits');
  assert.equal(viewKey(view), 'nothing-fits:standby-generator');
});

test('a power reason states both numbers, formatted', () => {
  const text = reasonText({ kind: 'start-power-too-low', needW: 3601, haveW: 3600 });
  assert.ok(text.includes(`3,601${NB}W`) && text.includes(`3,600${NB}W`), text);
  const run = reasonText({ kind: 'run-power-too-low', needW: 1801, haveW: 1800 });
  assert.ok(run.includes(`1,801${NB}W`) && run.includes(`1,800${NB}W`), run);
});

test('the motor-start reason states both currents in amps', () => {
  const text = reasonText({ kind: 'motor-start-too-low', needA: 127.7, haveA: 48 });
  assert.ok(text.includes(`127.7${NB}amps`) && text.includes(`48${NB}amps`), text);
});

test('the budget reason states the lowest price', () => {
  assert.ok(reasonText({ kind: 'over-budget', lowestPrice: 12000 }).includes('$12,000'));
});

test('every other reason and caveat has its own sentence', () => {
  const texts = [
    reasonText({ kind: 'no-240v' }), reasonText({ kind: 'needs-gas' }), reasonText({ kind: 'not-automatic' }), reasonText({ kind: 'no-rav4' }), reasonText({ kind: 'outlets-only' }), reasonText({ kind: 'no-extension-cord', names: ['Electric blanket'] }),
    caveatText({ kind: 'check-gas' }), caveatText({ kind: 'short-of-outage' }), caveatText({ kind: 'car-must-be-on' }), caveatText({ kind: 'check-ac-start' }), caveatText({ kind: 'maker-forbids-backup', names: ['Electric blanket'] }), caveatText({ kind: 'gas-may-stop' }),
  ];
  assert.equal(new Set(texts).size, texts.length);
  for (const t of texts) assert.ok(t.length > 20, t);
});

test('a battery run time reads as a range; gas reads as open-ended', () => {
  assert.ok(runtimeText({ kind: 'hours', hours: range(hours(9.2), hours(14.8)), kwh: range(kwh(1), kwh(2)) }).includes(`about 9 to 14${NB}hours`));
  assert.ok(/gas/.test(runtimeText({ kind: 'while-gas-flows' })));
});

test('the prompt asks for whatever is missing', () => {
  assert.match(promptText(['outage']), /how long/i);
  assert.match(promptText(['appliances']), /keep running/i);
  const both = promptText(['appliances', 'outage']);
  assert.match(both, /keep running/i);
  assert.match(both, /how long/i);
});

test('the announcement names the suggestion, or the closest setup when nothing fits', () => {
  const view = viewOf(complete({}), catalog);
  assert.match(announcement(view), /portable/);
  const none = viewOf(complete({ appliances: ['central-ac'], gas: 'no' }), catalog);
  assert.match(announcement(none), /standby-generator/);
});

/** @param {PriceIncludes} includes @param {number} low @param {number} high */
const withPrice = (includes, low, high) => ({ ...portable, priceIncludes: includes, price: { ...portable.price, value: { low: dollars(low), high: dollars(high) } } });

test('the price line says what the price covers', () => {
  assert.equal(priceText(withPrice('installed', 11050, 14950)), 'Typical installed cost: $11,050 to $14,950.');
  assert.match(priceText(withPrice('unit', 799, 1200)), /^About \$799 to \$1,200 for the unit\. .*no installer/);
  assert.match(priceText(withPrice('unit-and-switch', 3799, 7298)), /^About \$3,799 to \$7,298 for the unit and its switch, plus an electrician's labor\.$/);
  assert.equal(priceText(withPrice('plug-in-premium', 5900, 5900)), '$5,900 more for the Plug-in XSE than the Hybrid XSE.');
});

// The short source names after a fact or at the end of a section. Each source appears once; a
// publisher cited for two different documents gets the document's title too, so the two links differ.
const SRC = /** @satisfies {Record<string, Source>} */ ({
  honda: { publisher: 'Honda', title: 'Wattage guide', url: 'https://h.example', checked: '2026-12' },
  cpscA: { publisher: 'CPSC', title: 'Generator hazards', url: 'https://a.example', checked: '2026-12' },
  cpscB: { publisher: 'CPSC', title: 'Male-to-male cords', url: 'https://b.example', checked: '2026-12' },
});

test('source labels: one per source, in the order first cited', () => {
  assert.deepEqual(citeLabels(['honda', 'cpscA', 'honda'], SRC), [{ id: 'honda', text: 'Honda' }, { id: 'cpscA', text: 'CPSC' }]);
});

test('source labels: a publisher cited for two documents names each document', () => {
  assert.deepEqual(citeLabels(['cpscA', 'honda', 'cpscB'], SRC), [
    { id: 'cpscA', text: 'CPSC: Generator hazards' },
    { id: 'honda', text: 'Honda' },
    { id: 'cpscB', text: 'CPSC: Male-to-male cords' },
  ]);
});

test('source labels: a citation naming no source is a defect and throws', () => {
  assert.throws(() => citeLabels(['honda', 'hondaa'], SRC), /hondaa/);
});

test('a setup name inside a sentence: an ordinary first word goes lowercase, a name like RAV4 keeps its capitals', () => {
  assert.equal(inSentence('Standby gas generator'), 'standby gas generator');
  assert.equal(inSentence('Two or more home batteries'), 'two or more home batteries');
  assert.equal(inSentence('RAV4 Plug-in outlet'), 'RAV4 Plug-in outlet');
  assert.equal(inSentence('A'), 'a');
  assert.equal(inSentence(''), '');
});

test('the start-power and running-power reasons read differently for the same numbers', () => {
  assert.notEqual(reasonText({ kind: 'start-power-too-low', needW: 2000, haveW: 1000 }), reasonText({ kind: 'run-power-too-low', needW: 2000, haveW: 1000 }));
});

test('the maker rules name each pick in the sentence', () => {
  assert.match(reasonText({ kind: 'no-extension-cord', names: ['Electric blanket'] }), /extension cord.*maker of the electric blanket/);
  assert.match(caveatText({ kind: 'maker-forbids-backup', names: ['Electric blanket'] }), /maker of the electric blanket.*generator or inverter/);
  assert.match(caveatText({ kind: 'maker-forbids-backup', names: ['Electric blanket', 'Heated throw'] }), /electric blanket and heated throw/);
});

test('the 240-volt reason keeps each voltage with its unit', () => {
  const text = reasonText({ kind: 'no-240v' });
  assert.ok(text.includes(`240${NB}volts`) && text.includes(`120${NB}volts`), text);
});

test('the prompt asks only for what is missing', () => {
  assert.doesNotMatch(promptText(['outage']), /keep running/i);
  assert.doesNotMatch(promptText(['appliances']), /how long/i);
});

test('the announcement for unfinished answers is the prompt', () => {
  assert.equal(announcement({ status: 'incomplete', missing: ['outage'] }), promptText(['outage']));
});

test('a kind the page has no words for is a bug, and throws', () => {
  const unknown = { kind: 'unknown', status: 'unknown' };
  // @ts-expect-error 'unknown' is deliberately not a Reason kind, to show the switch refuses it
  assert.throws(() => reasonText(unknown), /unhandled kind/);
  // @ts-expect-error 'unknown' is deliberately not a Caveat kind, to show the switch refuses it
  assert.throws(() => caveatText(unknown), /unhandled kind/);
  // @ts-expect-error 'unknown' is deliberately not a Runtime kind, to show the switch refuses it
  assert.throws(() => runtimeText(unknown), /unhandled kind/);
  // @ts-expect-error 'unknown' is deliberately not a view status, to show the switch refuses it
  assert.throws(() => announcement(unknown), /unhandled kind/);
  // @ts-expect-error 'unknown' is deliberately not a view status, to show the switch refuses it
  assert.throws(() => viewKey(unknown), /unhandled kind/);
  // @ts-expect-error 'unknown' is deliberately not a PriceIncludes, to show the switch refuses it
  assert.throws(() => priceText(withPrice('unknown', 1, 2)), /unhandled kind/);
});

// The power bars: her picks against the suggested setup's steady and startup limits.
test('a bar fills to her share of the limit, and never past full', () => {
  assert.equal(barShare({ needW: 2239, haveW: 4000 }), 0.55975);
  assert.equal(barShare({ needW: 2239, haveW: 1800 }), 1);
  assert.equal(barShare({ needW: 0, haveW: 1500 }), 0);
});

test('the running line says what her picks use and the setup\'s limit, or that they are over it', () => {
  assert.equal(runPowerText({ needW: 2239, haveW: 4000 }), `your picks use about 2,239${NB}W of its 4,000${NB}W`);
  assert.equal(runPowerText({ needW: 2239, haveW: 1800 }), `your picks use about 2,239${NB}W, more than its 1,800${NB}W`);
});

test('the startup line says how long the burst lasts, and the limit or that it is over', () => {
  assert.equal(startPowerText({ needW: 2739, haveW: 8000 }), `about 2,739${NB}W for a second or two, of its 8,000${NB}W`);
  assert.equal(startPowerText({ needW: 2739, haveW: 1500 }), `about 2,739${NB}W for a second or two, more than its 1,500${NB}W`);
});

test('a load exactly at the limit reads as within it', () => {
  assert.equal(runPowerText({ needW: 1500, haveW: 1500 }), `your picks use about 1,500${NB}W of its 1,500${NB}W`);
});

test('the long-outage gas note says gas can stop too, with the freeze figures', () => {
  assert.equal(caveatText({ kind: 'gas-may-stop' }), 'A long outage can cut gas too. In the February 2021 Texas freeze, power cuts at gas wells and plants caused about a quarter of the drop in gas production. Homes get gas first, but in a 2011 freeze some gas companies had to cut gas to homes.');
});

test('a plug-in hybrid reads its charge, then a full tank', () => {
  assert.equal(runtimeText({ kind: 'charge-then-tank', hours: range(hours(47.7), hours(47.7)), withTank: range(hours(308.9), hours(308.9)), kwh: range(kwh(13.5), kwh(13.5)), tankKwh: kwh(73.92) }),
    'Runs your picks for about 1½\u00a0days on a full charge of 13.5\u00a0kWh, and about 12½\u00a0days with a full tank of gas (about 74\u00a0kWh more).');
});

test('H-125: a battery run time says how much a full charge holds', () => {
  assert.equal(runtimeText({ kind: 'hours', hours: range(hours(13.4), hours(24.2)), kwh: range(kwh(3.2768), kwh(4.8)) }),
    'Runs your picks for about 13 to 24\u00a0hours on a full charge of 3.3 to 4.8\u00a0kWh.');
});

test('the RAV4 note says the engine recharges the battery and the car must stay outdoors', () => {
  assert.equal(caveatText({ kind: 'car-must-be-on' }), 'The car has to be switched on for its outlet to work. When the battery runs low, the engine starts to recharge it, so keep the car outdoors. Engine exhaust is deadly in a garage.');
});
