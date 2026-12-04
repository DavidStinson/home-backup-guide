// "How long it lasts": for the appliances picked in the configurator, how long each battery setup
// runs them from a full charge, with the outage she picked marked on the scale.
import { loadOf } from '../domain/appliances.js';
import { OUTAGE_HOURS } from '../domain/answers.js';
import { runtimeFor } from '../domain/setups.js';
import { formatHoursRange, formatWatts } from './format.js';
import { h } from './dom.js';

/** @typedef {import('../domain/recommend.js').Catalog} Catalog */
/** @typedef {import('../domain/answers.js').ParsedForm} ParsedForm */

// The scale ends at a week; a longer run reads "more than a week".
const WEEK = 168;

/** @param {number} hours */
const pct = hours => `${String((Math.min(hours, WEEK) / WEEK) * 100)}%`;

/** @param {import('../domain/units.js').Range<import('../domain/units.js').Hours>} r */
const span = r => r.high > WEEK && r.low > WEEK ? 'more than a week' : formatHoursRange(r);

/** @param {number} part @param {number} whole  hours, each capped at the week */
const share = (part, whole) => `${String((Math.min(part, WEEK) / Math.min(whole, WEEK)) * 100)}%`;

/**
 * @param {HTMLElement} el
 * @param {ParsedForm} parsed
 * @param {Catalog} catalog
 */
export function renderRuntimeChart(el, parsed, catalog) {
  const picked = parsed.status === 'complete' ? parsed.answers.appliances : parsed.appliances;
  if (picked.length === 0) {
    el.replaceChildren(h('p', { class: 'prompt', 'data-prompt': '' }, 'Pick what you want to keep running in the questions above, and this shows how long each kind of battery lasts.'));
    return;
  }
  const load = loadOf(picked.map(id => catalog.appliances[id]));
  const outage = parsed.status === 'complete' ? OUTAGE_HOURS[parsed.answers.outage] : null;
  let hatched = false;
  const rows = catalog.setups.map(setup => {
    const name = h('span', { class: 'rt-name' }, setup.name);
    if (load.startW > setup.startW.value || load.runW > setup.continuousW.value) {
      return h('div', { class: 'rt-row' }, name, h('span', { class: 'rt-text' }, 'Can\'t start or run everything you picked.'));
    }
    const rt = runtimeFor(setup, load);
    if (rt.kind === 'while-gas-flows') {
      return h('div', { class: 'rt-row' }, name, h('span', { class: 'rt-text' }, 'As long as the gas keeps flowing.'));
    }
    // A plug-in hybrid's bar runs on to its full-tank time; the part the tank adds is hatched.
    const end = rt.kind === 'charge-then-tank' ? rt.withTank.high : rt.hours.high;
    const track = h('div', { class: 'rt-track', 'aria-hidden': 'true' },
      h('div', { class: 'rt-bar', 'data-bar': '', style: `width:${pct(end)}` },
        h('div', { class: 'rt-low', style: `width:${share(rt.hours.low, end)}` }),
        rt.kind === 'charge-then-tank' && h('div', { class: 'rt-tank', style: `left:${share(rt.hours.high, end)}` })),
      outage !== null && h('div', { class: 'rt-goal', style: `left:calc(${pct(outage)} - 1.5px)` }));
    const text = `${span(rt.hours)} on a full charge${rt.kind === 'charge-then-tank' ? `, ${span(rt.withTank)} with a full tank of gas` : ''}.`;
    if (rt.kind === 'charge-then-tank') hatched = true;
    return h('div', { class: 'rt-row' }, name, track, h('span', { class: 'rt-text' }, `${text[0]?.toUpperCase() ?? ''}${text.slice(1)}`));
  });
  const tankNote = hatched ? ' The hatched part of the RAV4\'s bar is what a full tank of gas adds, with the engine recharging the battery.' : '';
  el.replaceChildren(
    h('p', { class: 'rt-head' }, `Your picks use about ${formatWatts(Math.round(load.avgW))} averaged over a day.`),
    h('div', { class: 'rt-rows' }, rows),
    h('p', { class: 'rt-note' }, `${outage === null
      ? 'Pick an outage length above to mark it on the scale. The scale runs to one week.'
      : 'The upright line marks the outage you picked. The scale runs to one week. The solid part of each bar is the smaller size of that kind; the faint part reaches the larger size.'}${tankNote}`),
  );
}
