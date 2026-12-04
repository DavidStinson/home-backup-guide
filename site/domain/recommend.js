// The rules. Each one rules a setup out for a reason she can read; the page lists every reason
// that applies. Copy lives in the UI: these return kinds and numbers, never sentences.
import { loadOf } from './appliances.js';
import { OUTAGE_HOURS, BUDGET_TOP } from './answers.js';
import { runtimeFor, powerFor, exceeds } from './setups.js';
import { assertNever } from './assert-never.js';

/** @typedef {import('./setups.js').Setup} Setup */
/** @typedef {import('./setups.js').Runtime} Runtime */
/** @typedef {import('./setups.js').Power} Power */
/** @typedef {import('./appliances.js').Appliance} Appliance */
/** @typedef {import('./appliances.js').ApplianceId} ApplianceId */
/** @typedef {import('./appliances.js').Load} Load */
/** @typedef {import('./answers.js').Answers} Answers */

/**
 * Why a setup can't do the job. Watts and dollars are plain numbers here because they're ready
 * for display.
 * @typedef {{ readonly kind: 'start-power-too-low', readonly needW: number, readonly haveW: number }
 *   | { readonly kind: 'run-power-too-low', readonly needW: number, readonly haveW: number }
 *   | { readonly kind: 'motor-start-too-low', readonly needA: number, readonly haveA: number }
 *   | { readonly kind: 'no-240v' }
 *   | { readonly kind: 'outlets-only' }
 *   | { readonly kind: 'no-extension-cord', readonly names: readonly string[] }
 *   | { readonly kind: 'needs-gas' }
 *   | { readonly kind: 'not-automatic' }
 *   | { readonly kind: 'no-rav4' }
 *   | { readonly kind: 'over-budget', readonly lowestPrice: number }} Reason
 */

/**
 * Something to know about a setup that fits.
 * @typedef {{ readonly kind: 'check-gas' } | { readonly kind: 'short-of-outage' } | { readonly kind: 'car-must-be-on' }
 *   | { readonly kind: 'check-ac-start' } | { readonly kind: 'gas-may-stop' } | { readonly kind: 'maker-forbids-backup', readonly names: readonly string[] }} Caveat
 */

/**
 * @typedef {{ readonly status: 'ruled-out', readonly setup: Setup, readonly reasons: readonly [Reason, ...Reason[]], readonly power: Power }} RuledOut
 * @typedef {{ readonly status: 'fits', readonly setup: Setup, readonly runtime: Runtime, readonly caveats: readonly Caveat[], readonly power: Power }} Fits
 * @typedef {RuledOut | Fits} Assessment
 */

/**
 * @typedef {{ readonly status: 'suggested', readonly primary: Fits, readonly alsoConsider: Fits | null, readonly ruledOut: readonly RuledOut[] }
 *   | { readonly status: 'nothing-fits', readonly closest: RuledOut, readonly ruledOut: readonly RuledOut[] }} Recommendation
 */

/**
 * The setups and appliances the rules choose among.
 * @typedef {object} Catalog
 * @property {readonly [Setup, ...Setup[]]} setups             in display order, which breaks ties
 * @property {Readonly<Record<ApplianceId, Appliance>>} appliances
 */

/**
 * Whether one setup can do the job, and if not, every reason why.
 * @param {Setup} setup
 * @param {Answers} answers
 * @param {Load} load
 * @returns {Assessment}
 */
export function assess(setup, answers, load) {
  /** @type {Reason[]} */
  const reasons = [];
  const power = powerFor(setup, load);
  if (exceeds(power.start)) reasons.push({ kind: 'start-power-too-low', ...power.start });
  if (exceeds(power.run)) reasons.push({ kind: 'run-power-too-low', ...power.run });
  if (setup.motorStart.kind === 'lra' && load.lraA > setup.motorStart.amps.value) {
    reasons.push({ kind: 'motor-start-too-low', needA: load.lraA, haveA: setup.motorStart.amps.value });
  }
  if (load.needs240 && !setup.has240) reasons.push({ kind: 'no-240v' });
  if (load.wiredIn && setup.hookup !== 'house-circuits') reasons.push({ kind: 'outlets-only' });
  if (load.forbids.extensionCord.length > 0 && setup.hookup === 'extension-cord') reasons.push({ kind: 'no-extension-cord', names: load.forbids.extensionCord });
  if (setup.energy.kind === 'fuel' && answers.gas === 'no') reasons.push({ kind: 'needs-gas' });
  if (answers.switchover === 'automatic' && setup.switchover === 'manual') reasons.push({ kind: 'not-automatic' });
  if (setup.type === 'rav4-outlet' && answers.rav4 === 'no') reasons.push({ kind: 'no-rav4' });
  const top = BUDGET_TOP[answers.budget];
  if (top !== null && setup.price.value.low > top) reasons.push({ kind: 'over-budget', lowestPrice: setup.price.value.low });

  const [first, ...rest] = reasons;
  if (first !== undefined) return { status: 'ruled-out', setup, reasons: [first, ...rest], power };

  const runtime = runtimeFor(setup, load);
  /** @type {Caveat[]} */
  const caveats = [];
  if (setup.energy.kind === 'fuel' && answers.gas === 'unsure') caveats.push({ kind: 'check-gas' });
  if (setup.energy.kind === 'fuel' && answers.outage === 'week') caveats.push({ kind: 'gas-may-stop' });
  if (lastsHours(runtime) < OUTAGE_HOURS[answers.outage]) caveats.push({ kind: 'short-of-outage' });
  if (setup.type === 'rav4-outlet') caveats.push({ kind: 'car-must-be-on' });
  if (load.lraA > 0 && setup.motorStart.kind === 'unrated') caveats.push({ kind: 'check-ac-start' });
  // Every setup here runs through an inverter or is a generator, so the warning goes on every fit.
  if (load.forbids.generatorOrInverter.length > 0) caveats.push({ kind: 'maker-forbids-backup', names: load.forbids.generatorOrInverter });
  return { status: 'fits', setup, runtime, caveats, power };
}

/**
 * The longest a setup can run her picks: a battery's larger size, a plug-in hybrid with a full tank too.
 * @param {Runtime} rt
 * @returns {number}
 */
function lastsHours(rt) {
  switch (rt.kind) {
    case 'hours': return rt.hours.high;
    case 'charge-then-tank': return rt.withTank.high;
    case 'while-gas-flows': return Number.POSITIVE_INFINITY;
    // Stryker disable next-line ConditionalExpression: runtimeFor builds only the kinds above, so no input reaches here; tsc holds it
    default: return assertNever(rt);
  }
}

/** @returns {never} */
function emptyCatalog() {
  throw new Error('recommend needs at least one setup in the catalog');
}

/** @param {Fits} f */
const coversOutage = f => !f.caveats.some(c => c.kind === 'short-of-outage');

/**
 * One or two setups to suggest for complete answers, or the closest one when nothing fits.
 * @param {Answers} answers
 * @param {Catalog} catalog
 * @returns {Recommendation}
 */
export function recommend(answers, catalog) {
  const load = loadOf(answers.appliances.map(id => catalog.appliances[id]));
  const assessed = catalog.setups.map(s => assess(s, answers, load));
  /** @type {Fits[]} */
  const fits = [];
  /** @type {RuledOut[]} */
  const ruledOut = [];
  for (const a of assessed) {
    if (a.status === 'fits') fits.push(a);
    else ruledOut.push(a);
  }

  // Ones that last the whole outage first, then the cheapest; sort is stable, so ties keep display order.
  const ranked = fits.toSorted((a, b) => Number(coversOutage(b)) - Number(coversOutage(a)) || a.setup.price.value.low - b.setup.price.value.low);
  const [primary, ...others] = ranked;
  if (primary === undefined) {
    // Nothing fits, so every setup is in ruledOut; the catalog's setups are a non-empty list.
    const [first] = ruledOut.toSorted((a, b) => a.reasons.length - b.reasons.length || a.setup.price.value.low - b.setup.price.value.low);
    return { status: 'nothing-fits', closest: first ?? emptyCatalog(), ruledOut };
  }

  // 3 days or more: the generator, which runs as long as gas flows, is worth a look beside any battery.
  const longOutage = answers.outage !== 'one-day';
  const generator = longOutage ? others.find(f => f.setup.type === 'standby-generator') : undefined;
  return { status: 'suggested', primary, alsoConsider: generator ?? others[0] ?? null, ruledOut };
}
