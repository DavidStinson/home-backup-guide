// The configurator's answers, and the one place form values are read. Form values are strings from
// the page, so each is checked against a fixed list with `in`; anything unknown takes a safe default,
// or, for the two required answers, counts as missing.
import { isApplianceId } from './appliances.js';

/** @typedef {import('./appliances.js').ApplianceId} ApplianceId */

// Outage lengths, in hours. There's no "not sure": the page asks her to pick one.
export const OUTAGES = /** @type {const} */ (['one-day', 'three-days', 'five-days', 'week']);
/** @typedef {typeof OUTAGES[number]} OutageLength */
export const OUTAGE_HOURS = /** @satisfies {Readonly<Record<OutageLength, number>>} */ ({ 'one-day': 24, 'three-days': 72, 'five-days': 120, week: 168 });

// The most she'd spend, in dollars; 'skip' means no limit. Brackets follow the sourced price ranges.
// Stryker disable next-line StringLiteral: the default doubles as the fallback
export const BUDGETS = /** @type {const} */ (['skip', 'under-5000', 'under-10000', 'under-15000', 'under-30000', 'under-50000']);
/** @typedef {typeof BUDGETS[number]} BudgetBracket */
export const BUDGET_TOP = /** @satisfies {Readonly<Record<BudgetBracket, number | null>>} */ ({ skip: null, 'under-5000': 5000, 'under-10000': 10000, 'under-15000': 15000, 'under-30000': 30000, 'under-50000': 50000 });

// Each list's default (skip, unsure, maybe) is also what an unknown value becomes, so dropping it from
// its list changes nothing a visitor sees; Stryker can't tell those mutants apart.
// Stryker disable next-line StringLiteral: the default doubles as the fallback
const SWITCHOVER = /** @type {const} */ (['automatic', 'manual-ok', 'unsure']);
// Stryker disable next-line StringLiteral: the default doubles as the fallback
const GAS = /** @type {const} */ (['yes', 'no', 'unsure']);
// Stryker disable next-line StringLiteral: the default doubles as the fallback
const RAV4 = /** @type {const} */ (['yes', 'no', 'maybe']);

/**
 * @typedef {object} Answers
 * @property {readonly [ApplianceId, ...ApplianceId[]]} appliances  at least one
 * @property {OutageLength} outage
 * @property {typeof SWITCHOVER[number]} switchover
 * @property {typeof GAS[number]} gas
 * @property {typeof RAV4[number]} rav4
 * @property {BudgetBracket} budget
 */

/** @typedef {'appliances' | 'outage'} MissingAnswer */

/**
 * @typedef {{ readonly status: 'incomplete', readonly missing: readonly [MissingAnswer, ...MissingAnswer[]], readonly appliances: readonly ApplianceId[] }
 *   | { readonly status: 'complete', readonly answers: Answers }} ParsedForm
 */

/**
 * Whether a form value is one of the choices. Takes unknown, so a file upload or a missing field
 * simply isn't a choice.
 * @template {string} K
 * @param {readonly K[]} choices
 * @param {unknown} raw
 * @returns {raw is K}
 */
function isOneOf(choices, raw) {
  return choices.some(c => c === raw);
}

/**
 * The form value when it's one of the choices, otherwise null.
 * @template {string} K
 * @param {readonly K[]} choices
 * @param {unknown} raw
 * @returns {K | null}
 */
function pick(choices, raw) {
  return isOneOf(choices, raw) ? raw : null;
}

/**
 * Reads the configurator form. Never throws.
 * @param {FormData} form
 * @returns {ParsedForm}
 */
export function parseAnswers(form) {
  /** @type {ApplianceId[]} */
  const appliances = [];
  for (const raw of form.getAll('appliance')) {
    if (isApplianceId(raw) && !appliances.includes(raw)) appliances.push(raw);
  }
  const outage = pick(OUTAGES, form.get('outage'));

  const [first, ...rest] = appliances;
  if (first === undefined) return { status: 'incomplete', missing: outage === null ? ['appliances', 'outage'] : ['appliances'], appliances };
  if (outage === null) return { status: 'incomplete', missing: ['outage'], appliances };

  return {
    status: 'complete',
    answers: {
      appliances: [first, ...rest],
      outage,
      switchover: pick(SWITCHOVER, form.get('switchover')) ?? 'unsure',
      gas: pick(GAS, form.get('gas')) ?? 'unsure',
      rav4: pick(RAV4, form.get('rav4')) ?? 'maybe',
      budget: pick(BUDGETS, form.get('budget')) ?? 'skip',
    },
  };
}
