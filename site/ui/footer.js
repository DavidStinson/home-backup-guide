// The sources list: every source the page's data cites, once, in the order sources.js defines them.
import { citedSources } from '../domain/facts.js';
import { h } from './dom.js';

/** @typedef {import('../domain/facts.js').Source} Source */
/** @typedef {import('../domain/sources.js').SourceId} SourceId */

/**
 * @param {HTMLElement} list
 * @param {Readonly<Record<SourceId, Source>>} sources
 * @param {Iterable<string>} citations  every citation on the page; one naming no source throws
 */
export function renderSources(list, sources, citations) {
  list.replaceChildren(...citedSources(sources, citations).map(s => h('li', { id: `src-${s.id}` },
    `${s.publisher}, `, h('a', { href: s.url }, s.title), `. Checked ${s.checked}.`)));
}
