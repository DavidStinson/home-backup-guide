// Builders for made-up appliances and setups. Values go through the production constructors, so a
// fixture can't hold a value the real data couldn't. The citations name a test-only source; these
// fixtures never reach the page.
import { watts, kwh, dollars, range } from '../site/domain/units.js';

/** @typedef {import('../site/domain/appliances.js').Appliance} Appliance */
/** @typedef {import('../site/domain/appliances.js').ApplianceId} ApplianceId */
/** @typedef {import('../site/domain/setups.js').Setup} Setup */
/** @typedef {import('../site/domain/setups.js').SetupType} SetupType */
/** @template T @typedef {import('../site/domain/facts.js').Cited<T>} Cited */

/**
 * @template T
 * @param {T} value
 * @returns {Cited<T>}
 */
function fake(value) {
  // @ts-expect-error 'test-fixture' is deliberately not a SourceId in SOURCES, so a fixture can never pass for real data
  return { value, kind: 'typical', source: 'test-fixture' };
}

/**
 * @param {{ id: ApplianceId, runW: number, hoursPerDay?: number, startW?: number, avgW?: number, volts?: 120 | 240, name?: string, lraA?: number,
 *   countedBy?: import('../site/domain/appliances.js').CountedBy, connects?: 'outlet' | 'wired-in', makerForbids?: readonly ('extension-cord' | 'generator-or-inverter')[] }} o
 * @returns {Appliance}
 */
export function fixtureAppliance({ id, runW, hoursPerDay = 24, startW = runW, avgW = (runW * hoursPerDay) / 24, volts = 120, name = id, lraA, countedBy = { kind: 'time' }, connects = 'outlet', makerForbids = [] }) {
  const base = { id, name, runW: fake(watts(runW)), startW: fake(watts(startW)), avgW: fake(watts(avgW)), hoursPerDay, countedBy, volts, connects, makerForbids };
  return lraA === undefined ? base : { ...base, lraA: fake(lraA) };
}

/**
 * @param {{
 *   type: SetupType, kwhLow?: number, kwhHigh?: number, fuel?: boolean, continuousW: number, startW: number,
 *   has240?: boolean, switchover?: 'automatic' | 'manual', priceLow: number, priceHigh: number, motorStartA?: number,
 *   hookup?: 'extension-cord' | 'own-outlets' | 'house-circuits', tankKwh?: number, ownW?: number,
 * }} o
 * @returns {Setup}
 */
export function fixtureSetup({ type, kwhLow = 0, kwhHigh = kwhLow, fuel = false, continuousW, startW, has240 = false, switchover = 'manual', priceLow, priceHigh, motorStartA, hookup = 'house-circuits', tankKwh, ownW = 0 }) {
  return {
    type,
    name: type,
    anchor: type,
    energy: fuel
      ? { kind: 'fuel', fuel: 'natural-gas' }
      : tankKwh === undefined
        ? { kind: 'battery', usableKwh: fake(range(kwh(kwhLow), kwh(kwhHigh))) }
        : { kind: 'battery-and-tank', usableKwh: fake(range(kwh(kwhLow), kwh(kwhHigh))), tankKwh: fake(kwh(tankKwh)), ownW: fake(watts(ownW)) },
    continuousW: fake(watts(continuousW)),
    startW: fake(watts(startW)),
    has240,
    motorStart: motorStartA === undefined ? { kind: 'unrated' } : { kind: 'lra', amps: fake(motorStartA) },
    switchover,
    hookup,
    yourPart: type,
    price: fake(range(dollars(priceLow), dollars(priceHigh))),
    priceIncludes: 'installed',
    summary: type,
    examples: [],
  };
}
