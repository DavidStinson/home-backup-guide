// Units the guide calculates with. Watts (power at one moment) and kilowatt-hours (energy over time)
// are the classic mix-up in backup power, so each unit is its own type, and these constructors are the
// only way to make one. They refuse negative, NaN and infinite numbers.

/** @typedef {number & { readonly __brand: 'Watts' }} Watts */
/** @typedef {number & { readonly __brand: 'KilowattHours' }} KilowattHours */
/** @typedef {number & { readonly __brand: 'Hours' }} Hours */
/** @typedef {number & { readonly __brand: 'Dollars' }} Dollars */

/**
 * @template T
 * @typedef {{ readonly low: T, readonly high: T }} Range
 */

/**
 * @typedef {{ watts: Watts, kwh: KilowattHours, hours: Hours, dollars: Dollars }} UnitTypes
 */

/**
 * Whether n is a valid amount of the named unit: finite, and zero or more. A type predicate rather
 * than a cast, so the brand only ever comes from this check.
 * @template {keyof UnitTypes} U
 * @param {U} _unit
 * @param {number} n
 * @returns {n is UnitTypes[U]}
 */
function isAmount(_unit, n) {
  return Number.isFinite(n) && n >= 0;
}

/**
 * @param {keyof UnitTypes} unit
 * @param {number} n
 */
function refuse(unit, n) {
  // Stryker disable next-line StringLiteral: message text
  return new RangeError(`${unit} must be a finite number of zero or more, got ${String(n)}`);
}

/** @param {number} n @returns {Watts} */
export function watts(n) {
  // Stryker disable next-line StringLiteral: the unit name picks the type and labels the message; neither changes behavior
  if (!isAmount('watts', n)) throw refuse('watts', n);
  return n;
}

/** @param {number} n @returns {KilowattHours} */
export function kwh(n) {
  // Stryker disable next-line StringLiteral: the unit name picks the type and labels the message; neither changes behavior
  if (!isAmount('kwh', n)) throw refuse('kwh', n);
  return n;
}

/** @param {number} n @returns {Hours} */
export function hours(n) {
  // Stryker disable next-line StringLiteral: the unit name picks the type and labels the message; neither changes behavior
  if (!isAmount('hours', n)) throw refuse('hours', n);
  return n;
}

/** @param {number} n @returns {Dollars} */
export function dollars(n) {
  // Stryker disable next-line StringLiteral: the unit name picks the type and labels the message; neither changes behavior
  if (!isAmount('dollars', n)) throw refuse('dollars', n);
  return n;
}

/**
 * A low-to-high span of one unit, such as a price range.
 * @template {number} T
 * @param {T} low
 * @param {T} high
 * @returns {Range<T>}
 */
export function range(low, high) {
  // Stryker disable next-line StringLiteral: message text
  if (low > high) throw new RangeError(`range low ${String(low)} is above high ${String(high)}`);
  return { low, high };
}
