// "Sources for this section (8)": a button at the end of each section that opens the list of sources
// its text cites, one per line (H-103). The panel grows from the button; styles.css owns the motion.
import { citeLabels } from './copy.js';
import { h, keepHyphens } from './dom.js';

/** @typedef {import('../domain/facts.js').Source} Source */

/**
 * @param {string} sectionId
 * @param {readonly string[]} ids
 * @param {Readonly<Record<string, Source>>} sources
 * @returns {HTMLElement}
 */
export function sectionSources(sectionId, ids, sources) {
  const labels = citeLabels(ids, sources);
  const panelId = `sources-${sectionId}`;
  const button = h('button', { type: 'button', class: 'cite-toggle', 'aria-expanded': 'false', 'aria-controls': panelId }, `Sources for this section (${String(labels.length)})`);
  // The state changes on the click itself; the panel's transition only shows it.
  button.addEventListener('click', () => button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true')));
  return h('div', { class: 'cite-list' },
    button,
    h('div', { class: 'cite-panel', id: panelId },
      h('div', {}, h('ul', {}, labels.map(({ id, text }) => h('li', {}, h('a', { href: `#src-${id}` }, keepHyphens(text))))))));
}
