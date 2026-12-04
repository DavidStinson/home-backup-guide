// How the page writes numbers. A number and its unit are joined by a no-break space, so they never
// split across lines (G13). Run times round down, so the page never promises more time than the
// math gives (G8).

/** @typedef {import('../domain/units.js').Hours} Hours */
/** @typedef {import('../domain/units.js').Dollars} Dollars */
/** @template T @typedef {import('../domain/units.js').Range<T>} Range */

const NB = ' ';
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** @param {number} w */
export const formatWatts = w => `${whole.format(w)}${NB}W`;

const oneDecimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

/** @param {number} a  amps, to one decimal place */
export const formatAmps = a => `${oneDecimal.format(a)}${NB}amps`;

/** @param {Dollars} d */
export const formatDollars = d => `$${whole.format(d)}`;

/** @param {Range<Dollars>} r */
export const formatDollarRange = r => `${formatDollars(r.low)} to ${formatDollars(r.high)}`;

/**
 * A run time measured the way the page says it: under an hour, whole hours below 36, and half days
 * from there.
 * @typedef {{ readonly unit: 'under' } | { readonly unit: 'hours' | 'days', readonly count: number }} Measure
 */

/**
 * @param {Hours} h
 * @returns {Measure}
 */
function measure(h) {
  if (h < 1) return { unit: 'under' };
  if (h < 36) return { unit: 'hours', count: Math.floor(h) };
  return { unit: 'days', count: Math.floor(h / 12) / 2 };
}

/** @param {number} count */
function countText(count) {
  const n = Math.floor(count);
  return count > n ? `${n}½` : String(n);
}

/**
 * A counted run time without "about": "9 hours", "1½ days".
 * @param {{ readonly unit: 'hours' | 'days', readonly count: number }} m
 */
function amountText(m) {
  const unit = m.count === 1 ? m.unit.slice(0, -1) : m.unit;
  return `${countText(m.count)}${NB}${unit}`;
}

/** @param {Hours} h */
export function formatDuration(h) {
  const m = measure(h);
  if (m.unit === 'under') return 'less than an hour';
  return `about ${amountText(m)}`;
}

/**
 * A run time across a range of battery sizes, from the low end to the high end. The unit is named
 * once when both ends share it.
 * @param {Range<Hours>} r
 */
export function formatHoursRange(r) {
  const lo = measure(r.low);
  const hi = measure(r.high);
  const loText = formatDuration(r.low);
  if (hi.unit === 'under') return loText;
  if (lo.unit === 'under') return `${loText} to about ${amountText(hi)}`;
  if (lo.unit !== hi.unit) return `${loText} to ${amountText(hi)}`;
  return lo.count === hi.count ? loText : `about ${countText(lo.count)} to ${amountText(hi)}`;
}

/** @param {number} n  kilowatt-hours, to one decimal place */
export const formatKwh = n => `${oneDecimal.format(n)}${NB}kWh`;

/**
 * A capacity range, naming the unit once.
 * @param {Range<number>} r
 */
export function formatKwhRange(r) {
  const lo = oneDecimal.format(r.low), hi = oneDecimal.format(r.high);
  return lo === hi ? formatKwh(r.low) : `${lo} to ${hi}${NB}kWh`;
}
