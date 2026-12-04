// Builds elements without innerHTML, so text from the data is always text.

/** @typedef {Node | string | null | false | undefined} Child */

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {Readonly<Record<string, string>>} [attrs]
 * @param {...(Child | readonly Child[])} children
 * @returns {HTMLElementTagNameMap[K]}
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (const c of children.flat()) if (c !== null && c !== false && c !== undefined) el.append(c);
  return el;
}

/**
 * Text with each hyphenated word wrapped so it never breaks at its hyphen (G2).
 * @param {string} text
 * @returns {Array<Node | string>}
 */
export function keepHyphens(text) {
  return text.split(/(\S*\w-\w\S*)/).filter(part => part !== '').map(part => (/\w-\w/.test(part) ? h('span', { class: 'nw' }, part) : part));
}
