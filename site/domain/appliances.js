// What she might keep running in an outage, and how much power a set of appliances needs.

/** @typedef {import('./units.js').Watts} Watts */
/** @template T @typedef {import('./facts.js').Cited<T>} Cited */

// Every appliance the configurator offers.
export const APPLIANCE_IDS = /** @type {const} */ ([
  'fridge', 'freezer', 'internet', 'phones', 'lamps', 'laptop', 'fan', 'tv',
  'microwave', 'induction-burner', 'kettle', 'slow-cooker',
  'window-ac', 'central-ac', 'space-heater', 'electric-blanket', 'furnace-fan',
]);

/** @typedef {typeof APPLIANCE_IDS[number]} ApplianceId */

/**
 * @param {unknown} id
 * @returns {id is ApplianceId}
 */
export function isApplianceId(id) {
  return APPLIANCE_IDS.some(known => known === id);
}

/**
 * @typedef {object} Appliance
 * @property {ApplianceId} id
 * @property {string} name          the buyer's words: 'Refrigerator'
 * @property {Cited<Watts>} runW    while running
 * @property {Cited<Watts>} startW  the brief surge when a motor starts; equal to runW with no motor
 * @property {Cited<Watts>} avgW    average over a day, for energy (a fridge's compressor cycles)
 * @property {number} hoursPerDay   how long a day the guide counts it as running, above 0 and up to 24
 * @property {CountedBy} countedBy  how her tile words its daily use
 * @property {120 | 240} volts
 * @property {'outlet' | 'wired-in'} connects  'wired-in' for something wired into the house, such as a
 *   furnace: no plug, so only a setup that feeds the house circuits can run it
 * @property {readonly MakerRule[]} makerForbids  what its maker's manual says not to run it on
 * @property {Cited<number>} [lraA] a central air conditioner's start, as the locked-rotor amps on its
 *   label. Home batteries rate motor starting the same way. Its startW then equals runW.
 */

/**
 * How an appliance's daily use is counted: by time, or by full charges of a device's battery. Either
 * way, hoursPerDay is how long it draws its running watts.
 * @typedef {{ readonly kind: 'time' } | { readonly kind: 'charges', readonly perDay: number }} CountedBy
 */

/**
 * A power source an appliance's maker forbids in its manual.
 * @typedef {'extension-cord' | 'generator-or-inverter'} MakerRule
 */

/**
 * How long a day an appliance is counted as running, in the buyer's words: '15 minutes a day'.
 * @param {number} hoursPerDay  above 0 and up to 24
 * @returns {string}
 */
export function dailyUse(hoursPerDay) {
  if (hoursPerDay >= 24) return 'all day';
  if (hoursPerDay < 1) return `${String(Math.round(hoursPerDay * 60))}\u00a0minutes a day`;
  return `${String(hoursPerDay)}\u00a0${hoursPerDay === 1 ? 'hour' : 'hours'} a day`;
}

/**
 * An appliance's daily use in the buyer's words, for its tile: '2 full charges a day', '10 hours a day'.
 * @param {Appliance} a
 * @returns {string}
 */
export function useText(a) {
  if (a.countedBy.kind === 'time') return dailyUse(a.hoursPerDay);
  const n = a.countedBy.perDay;
  return `${String(n)}\u00a0full ${n === 1 ? 'charge' : 'charges'} a day`;
}

/**
 * A part-day pick as the run-time math counts it: its full running watts for its daily hours,
 * starting when the power goes out and again at the same time each day.
 * @typedef {{ readonly runW: number, readonly hours: number }} Burst
 */

/**
 * @typedef {object} Load
 * @property {number} avgW      watts, averaged over a day
 * @property {number} steadyW   the all-day picks' average watts
 * @property {readonly Burst[]} bursts  one per part-day pick, in pick order
 * @property {number} runW      watts with everything running at once
 * @property {number} startW    watts with everything running and the biggest single motor starting
 * @property {boolean} needs240
 * @property {boolean} wiredIn  something picked is wired into the house rather than plugged in
 * @property {{ readonly extensionCord: readonly string[], readonly generatorOrInverter: readonly string[] }} forbids
 *   the names of the picks whose maker forbids each, in pick order
 * @property {number} lraA      the largest locked-rotor current of any appliance, in amps; 0 for none
 */

/**
 * The power a set of appliances needs. Motors rarely start at the same instant, so the startup
 * figure is everything running plus the largest single surge: the usual way to size backup power.
 * @param {readonly Appliance[]} appliances
 * @returns {Load}
 */
export function loadOf(appliances) {
  let avgW = 0, steadyW = 0, runW = 0, biggestSurge = 0, needs240 = false, wiredIn = false, lraA = 0;
  /** @type {Burst[]} */
  const bursts = [];
  /** @type {string[]} */
  const extensionCord = [];
  /** @type {string[]} */
  const generatorOrInverter = [];
  for (const a of appliances) {
    avgW += a.avgW.value;
    if (a.hoursPerDay < 24) bursts.push({ runW: a.runW.value, hours: a.hoursPerDay });
    else steadyW += a.avgW.value;
    runW += a.runW.value;
    biggestSurge = Math.max(biggestSurge, a.startW.value - a.runW.value);
    needs240 ||= a.volts === 240;
    wiredIn ||= a.connects === 'wired-in';
    if (a.makerForbids.includes('extension-cord')) extensionCord.push(a.name);
    if (a.makerForbids.includes('generator-or-inverter')) generatorOrInverter.push(a.name);
    lraA = Math.max(lraA, a.lraA?.value ?? 0);
  }
  return { avgW, steadyW, bursts, runW, startW: runW + biggestSurge, needs240, wiredIn, forbids: { extensionCord, generatorOrInverter }, lraA };
}
