// "Your options compared": one card per kind of setup, with the same facts in the same order on every
// card, its dated examples, and how any worked-out number was worked out.
import { estimatesIn } from '../domain/facts.js';
import { formatWatts, formatAmps, formatKwh, formatKwhRange, formatDollars } from './format.js';
import { priceText, citeLabels } from './copy.js';
import { h, keepHyphens } from './dom.js';
import { setupArt } from './setup-art.js';

/** @typedef {import('../domain/setups.js').Setup} Setup */
/** @typedef {import('../domain/setups.js').Example} Example */
/** @typedef {import('../domain/facts.js').Source} Source */

const NB = ' ';

/** @param {Setup} s */
function energyText(s) {
  if (s.energy.kind === 'fuel') return 'Runs on natural gas from the house\'s gas line.';
  const usable = `${formatKwhRange(s.energy.usableKwh.value)} usable`;
  if (s.energy.kind === 'battery') return `${usable}.`;
  return `${usable}, plus about ${formatKwh(Math.round(s.energy.tankKwh.value))} from a full tank of gas.`;
}

/** @param {Setup} s */
function powerText(s) {
  const steady = formatWatts(s.continuousW.value);
  return s.startW.value > s.continuousW.value ? `${steady} steady, ${formatWatts(s.startW.value)} for a moment.` : `${steady}.`;
}

/** @param {Setup} s */
function centralAirText(s) {
  if (!s.has240) return `No. Central air needs 240${NB}volts, and this gives 120.`;
  if (s.motorStart.kind === 'lra') return `Starts one rated up to ${formatAmps(s.motorStart.amps.value)} on its label.`;
  return 'Its maker gives no figure for starting central air.';
}

/** @param {Example} e */
function exampleText(e) {
  const parts = [
    e.capacityKwh && formatKwh(e.capacityKwh.value),
    `${formatWatts(e.continuousW.value)} steady`,
    e.price && `${formatDollars(e.price.value)} list price`,
  ].filter(p => typeof p === 'string');
  return `${parts.join(', ')}.${e.note === undefined ? '' : ` ${e.note}`}`;
}

/**
 * Links to the footer's entries for a list of citations, separated by semicolons (titles hold commas).
 * @param {Iterable<string>} ids
 * @param {Readonly<Record<string, Source>>} sources
 */
export function sourceLinks(ids, sources) {
  return citeLabels(ids, sources).flatMap(({ id, text }, i) => [...(i > 0 ? ['; '] : []), h('a', { href: `#src-${id}` }, text)]);
}

/** @param {string} term @param {string} text */
const row = (term, text) => h('div', { class: 'fact' }, h('dt', {}, term), h('dd', {}, text));

/**
 * @param {Setup} s
 * @param {Readonly<Record<string, Source>>} sources
 */
function card(s, sources) {
  const estimates = estimatesIn(s);
  return h('article', { class: 'setup', id: s.anchor },
    h('div', { class: 'setup-head' },
      h('h3', {}, keepHyphens(s.name)),
      setupArt(s.type),
      h('p', { class: 'summary' }, s.summary)),
    h('dl', { class: 'facts' },
      row('Stored energy', energyText(s)),
      row('Power', powerText(s)),
      row('Central air', centralAirText(s)),
      row('What you do', s.yourPart),
      row('Cost', priceText(s))),
    h('h4', {}, 'Examples, as listed in December 2026'),
    h('ul', { class: 'examples' }, s.examples.map(e => h('li', {}, h('b', {}, keepHyphens(e.name)), ': ', exampleText(e)))),
    estimates.length > 0 && h('details', { class: 'basis' },
      h('summary', {}, 'How these numbers were worked out'),
      h('ul', {}, estimates.map(e => h('li', {}, `${e.basis} `, h('span', { class: 'src' }, '(', sourceLinks(e.sources, sources), ')'))))));
}

/**
 * @param {HTMLElement} el
 * @param {readonly Setup[]} setups
 * @param {Readonly<Record<string, Source>>} sources
 */
export function renderSetupCards(el, setups, sources) {
  el.replaceChildren(...setups.map(s => card(s, sources)));
}
