// What the configurator shows for the form as it stands: a prompt for what's missing, or the
// recommendation. The key names what the page suggests, so the announcer speaks only when it changes.
import { recommend } from '../domain/recommend.js';
import { assertNever } from '../domain/assert-never.js';

/** @typedef {import('../domain/answers.js').ParsedForm} ParsedForm */
/** @typedef {import('../domain/answers.js').MissingAnswer} MissingAnswer */
/** @typedef {import('../domain/recommend.js').Catalog} Catalog */
/** @typedef {import('../domain/recommend.js').Recommendation} Recommendation */
/** @typedef {import('../domain/setups.js').PowerUse} PowerUse */

/**
 * @typedef {{ readonly status: 'incomplete', readonly missing: readonly [MissingAnswer, ...MissingAnswer[]] } | Recommendation} ConfiguratorView
 */

/**
 * @param {ParsedForm} parsed
 * @param {Catalog} catalog
 * @returns {ConfiguratorView}
 */
export function viewOf(parsed, catalog) {
  if (parsed.status === 'incomplete') return { status: 'incomplete', missing: parsed.missing };
  return recommend(parsed.answers, catalog);
}

/**
 * How far a power bar fills, from 0 to 1. A load over the limit fills the bar and no further.
 * @param {PowerUse} u
 */
export const barShare = u => Math.min(1, u.needW / u.haveW);

/**
 * @param {ConfiguratorView} view
 * @returns {string}
 */
export function viewKey(view) {
  switch (view.status) {
    // Stryker disable next-line StringLiteral: any separator keeps the keys distinct, which is all a key needs
    case 'incomplete': return `incomplete:${view.missing.join(',')}`;
    case 'suggested': return `suggested:${view.primary.setup.type}`;
    case 'nothing-fits': return `nothing-fits:${view.closest.setup.type}`;
    default: return assertNever(view);
  }
}
