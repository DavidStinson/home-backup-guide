// The kinds of backup setup the guide compares, and how long one can run a given load.
import { hours, range } from './units.js';

/** @typedef {import('./units.js').Watts} Watts */
/** @typedef {import('./units.js').KilowattHours} KilowattHours */
/** @typedef {import('./units.js').Hours} Hours */
/** @typedef {import('./units.js').Dollars} Dollars */
/** @template T @typedef {import('./units.js').Range<T>} Range */
/** @template T @typedef {import('./facts.js').Cited<T>} Cited */
/** @typedef {import('./appliances.js').Load} Load */

// Display order on the page, smallest to largest.
export const SETUP_TYPES = /** @type {const} */ ([
  'portable', 'portable-transfer', 'rav4-outlet', 'essential-battery', 'whole-home-battery', 'three-home-batteries',
  'standby-generator',
]);
/** @typedef {typeof SETUP_TYPES[number]} SetupType */

/**
 * Where a setup's energy comes from. A battery holds a fixed amount (usable, at the outlet, after
 * conversion losses); a natural gas generator runs as long as the gas line delivers. A plug-in hybrid
 * has a battery, then its engine recharges the battery from a full tank (`tankKwh`, at the outlet), and
 * the car draws `ownW` itself for as long as it is on.
 * @typedef {{ readonly kind: 'battery', readonly usableKwh: Cited<Range<KilowattHours>> }
 *   | { readonly kind: 'battery-and-tank', readonly usableKwh: Cited<Range<KilowattHours>>, readonly tankKwh: Cited<KilowattHours>, readonly ownW: Cited<Watts> }
 *   | { readonly kind: 'fuel', readonly fuel: 'natural-gas' }} Energy
 */

/**
 * How big a motor a setup can start, for central air. Home batteries state it in locked-rotor amps;
 * other makers give no such figure, and the page says so rather than guess.
 * @typedef {{ readonly kind: 'lra', readonly amps: Cited<number> } | { readonly kind: 'unrated' }} MotorStart
 */

/**
 * What a setup's price covers, so the page names it: an installed job, a unit and its transfer
 * switch before an electrician's labor, a unit that plugs in, or a car she may already be buying.
 * @typedef {'installed' | 'unit-and-switch' | 'unit' | 'plug-in-premium'} PriceIncludes
 */

/**
 * A real product of this kind, as its maker listed it on the day the source was checked.
 * @typedef {object} Example
 * @property {string} name                     as the maker writes it
 * @property {Cited<KilowattHours>} [capacityKwh]  the maker's rated capacity
 * @property {Cited<Watts>} continuousW
 * @property {Cited<Dollars>} [price]          the maker's list price, when it shows one
 * @property {string} [note]                   'Sold out when checked'
 */

/**
 * A kind of setup, described at the low end of its range: what an ordinary one can do, not the
 * biggest one sold. That keeps "this can start your fridge" true of the unit she'd actually find.
 * @typedef {object} Setup
 * @property {SetupType} type
 * @property {string} name                     'Portable power station'
 * @property {string} anchor                   the page section that explains it
 * @property {Energy} energy
 * @property {Cited<Watts>} continuousW        what it supplies steadily
 * @property {Cited<Watts>} startW             the surge it supplies for a motor starting
 * @property {MotorStart} motorStart
 * @property {boolean} has240
 * @property {'automatic' | 'manual'} switchover
 * @property {'extension-cord' | 'own-outlets' | 'house-circuits'} hookup  how its power reaches what she
 *   runs: an extension cord from it, things plugged into its own outlets, or the house wiring, which
 *   alone can run something wired in, like a furnace
 * @property {string} yourPart                what she does before and during an outage, in plain steps
 * @property {Cited<Range<Dollars>>} price
 * @property {PriceIncludes} priceIncludes
 * @property {string} summary                 one or two sentences: what it is and how it connects
 * @property {readonly Example[]} examples
 */

/**
 * How long a setup runs her picks: a battery's hours; a plug-in hybrid's hours on its charge and then
 * with a full tank as well; or a generator's open-ended run. Each carries the energy it was worked from,
 * so the page can say what a full charge (and a tank) holds.
 * @typedef {{ readonly kind: 'hours', readonly hours: Range<Hours>, readonly kwh: Range<KilowattHours> }
 *   | { readonly kind: 'charge-then-tank', readonly hours: Range<Hours>, readonly withTank: Range<Hours>, readonly kwh: Range<KilowattHours>, readonly tankKwh: KilowattHours }
 *   | { readonly kind: 'while-gas-flows' }} Runtime
 */

/**
 * Hours until `wh` runs out when the part-day picks run first each day: each burst at its full
 * running watts from the start of the day for its hours, the all-day picks at their average throughout.
 * With E(t) the energy used by hour t, this is the last t with E(t) <= wh.
 * @param {number} wh
 * @param {Load} load
 * @returns {number}
 */
function hoursUntilEmpty(wh, load) {
  const daily = load.bursts.reduce((sum, b) => sum + b.runW * b.hours, load.steadyW * 24);
  const days = Math.floor(wh / daily);
  let left = wh - days * daily;
  let at = 0;
  // Walk one day in stretches between the hours where a burst ends.
  for (const end of [...new Set(load.bursts.map(b => b.hours))].toSorted((a, b) => a - b).concat(24)) {
    const w = load.bursts.reduce((sum, b) => (b.hours > at ? sum + b.runW : sum), load.steadyW);
    // At equality, returning here and moving on give the same hour, the stretch's end.
    // Stryker disable next-line EqualityOperator: equivalent at equality, as above
    if (w * (end - at) > left) return days * 24 + at + left / w;
    left -= w * (end - at);
    at = end;
  }
  // Unreachable: what is left is less than a day's use, so some stretch above draws more than it.
  // Stryker disable next-line ArithmeticOperator: unreachable, as above
  return days * 24 + 24;
}

/**
 * How long a setup runs a load, from a full charge, at each end of its capacity range.
 * Part-day picks run first: see hoursUntilEmpty.
 * @param {Setup} setup
 * @param {Load} load
 * @returns {Runtime}
 */
export function runtimeFor(setup, load) {
  if (setup.energy.kind === 'fuel') return { kind: 'while-gas-flows' };
  // Every real appliance draws something on average, so a zero here is a mistake in the data.
  if (!(load.avgW > 0)) throw new RangeError(`a run time needs an average draw above zero, got ${String(load.avgW)}`);
  const { low, high } = setup.energy.usableKwh.value;
  if (setup.energy.kind === 'battery') {
    return { kind: 'hours', hours: range(hours(hoursUntilEmpty(low * 1000, load)), hours(hoursUntilEmpty(high * 1000, load))), kwh: setup.energy.usableKwh.value };
  }
  // The car draws its own power the whole time it is on, like an all-day pick.
  const own = setup.energy.ownW.value;
  const withCar = { ...load, steadyW: load.steadyW + own };
  const tank = setup.energy.tankKwh.value;
  return {
    kind: 'charge-then-tank',
    hours: range(hours(hoursUntilEmpty(low * 1000, withCar)), hours(hoursUntilEmpty(high * 1000, withCar))),
    withTank: range(hours(hoursUntilEmpty((low + tank) * 1000, withCar)), hours(hoursUntilEmpty((high + tank) * 1000, withCar))),
    kwh: setup.energy.usableKwh.value,
    tankKwh: setup.energy.tankKwh.value,
  };
}

/**
 * Her load against one of a setup's limits, in watts.
 * @typedef {{ readonly needW: number, readonly haveW: number }} PowerUse
 * @typedef {{ readonly run: PowerUse, readonly start: PowerUse }} Power
 */

/**
 * @param {Setup} setup
 * @param {Load} load
 * @returns {Power}
 */
export function powerFor(setup, load) {
  return {
    run: { needW: load.runW, haveW: setup.continuousW.value },
    start: { needW: load.startW, haveW: setup.startW.value },
  };
}

/** @param {PowerUse} u */
export const exceeds = u => u.needW > u.haveW;
