// The figures behind "How long it lasts": each appliance's running and starting watts, how many hours
// a day the page counts it, and where each number comes from.
import { APPLIANCE_IDS } from '../domain/appliances.js';
import { citationsIn } from '../domain/facts.js';
import { formatWatts, formatAmps } from './format.js';
import { sourceLinks } from './setup-cards.js';
import { h, keepHyphens } from './dom.js';

/** @typedef {import('../domain/recommend.js').Catalog} Catalog */
/** @typedef {import('../domain/facts.js').Source} Source */

/**
 * @param {HTMLElement} el
 * @param {Catalog} catalog
 * @param {Readonly<Record<string, Source>>} sources
 */
export function renderApplianceNotes(el, catalog, sources) {
  el.replaceChildren(...APPLIANCE_IDS.map(id => {
    const a = catalog.appliances[id];
    const start = a.lraA === undefined
      ? (a.startW.value > a.runW.value ? `, ${formatWatts(a.startW.value)} to start` : '')
      : `, ${formatAmps(a.lraA.value)} to start (locked-rotor amps)`;
    const avg = a.avgW.kind === 'estimate' ? ` ${a.avgW.basis}` : '';
    return h('li', {},
      h('b', {}, keepHyphens(a.name)), `: ${formatWatts(a.runW.value)} running${start}.${avg} `,
      h('span', { class: 'src' }, '(', sourceLinks(citationsIn(a), sources), ')'));
  }));
}
