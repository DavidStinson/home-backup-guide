// How the guide cites its facts. Every number the page shows is a Cited value naming a source in
// sources.js; the footer lists exactly the sources the page cites, and the check warns when a
// source hasn't been rechecked in six months.

/** @typedef {import('./sources.js').SourceId} SourceId */

/**
 * A month a source was last checked, written 'YYYY-MM'.
 * @typedef {`${number}-${number}`} CheckedMonth
 */

/**
 * @typedef {object} Source
 * @property {string} publisher  who published it: 'Toyota', 'IRS'
 * @property {string} title      the page or document title
 * @property {string} url
 * @property {CheckedMonth} checked
 */

/**
 * 'sourced': the source states this value. 'typical': the source gives it as a typical figure or
 * range, and the page says "typical".
 * @typedef {'sourced' | 'typical'} FactKind
 */

/**
 * A value the page shows. Either one source states it, or the guide worked it out from one or more
 * sources, and the basis says how in words the page can show.
 * @template T
 * @typedef {{ readonly value: T, readonly kind: FactKind, readonly source: SourceId }
 *   | { readonly value: T, readonly kind: 'estimate', readonly sources: readonly [SourceId, ...SourceId[]], readonly basis: string }} Cited
 */

/**
 * @template T
 * @param {T} value
 * @param {FactKind} kind
 * @param {SourceId} source
 * @returns {Cited<T>}
 */
export function cited(value, kind, source) {
  return { value, kind, source };
}

/**
 * A value worked out from sources rather than stated by one.
 * @template T
 * @param {T} value
 * @param {readonly [SourceId, ...SourceId[]]} sources
 * @param {string} basis  how it was worked out, in words the page can show
 * @returns {Cited<T>}
 */
export function estimate(value, sources, basis) {
  return { value, kind: 'estimate', sources, basis };
}

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** @param {string} month */
function monthNumber(month) {
  const m = MONTH.exec(month);
  // Stryker disable next-line StringLiteral: message text
  if (!m) throw new RangeError(`not a YYYY-MM month: ${month}`);
  return Number(m[1]) * 12 + Number(m[2]);
}

/**
 * Whole calendar months from `from` to `to`.
 * @param {string} from
 * @param {string} to
 */
export function monthsBetween(from, to) {
  return monthNumber(to) - monthNumber(from);
}

/**
 * Sources last checked more than `maxMonths` before `now`, in definition order.
 * @template {string} K
 * @param {Readonly<Record<K, Source>>} sources
 * @param {CheckedMonth} now
 * @param {number} maxMonths
 * @returns {Array<Source & { id: K }>}
 */
export function staleSources(sources, now, maxMonths) {
  return entries(sources).filter(s => monthsBetween(s.checked, now) > maxMonths);
}

/**
 * The sources behind a list of citations: each once, in definition order. A citation naming no
 * source is a defect in the data, so it throws.
 * @template {string} K
 * @param {Readonly<Record<K, Source>>} sources
 * @param {Iterable<string>} citations
 * @returns {Array<Source & { id: K }>}
 */
export function citedSources(sources, citations) {
  const wanted = new Set(citations);
  const all = entries(sources);
  for (const id of wanted) if (!all.some(s => s.id === id)) throw new Error(`citation names no source: ${id}`);
  return all.filter(s => wanted.has(s.id));
}

/**
 * @template {string} K
 * @param {Readonly<Record<K, Source>>} sources
 * @returns {Array<Source & { id: K }>}
 */
function entries(sources) {
  /** @type {Array<Source & { id: K }>} */
  const out = [];
  for (const id in sources) out.push({ id, ...sources[id] });
  return out;
}

/**
 * A value in data that has a value and a citation kind. Its sources aren't checked yet; sourcesOf
 * does that.
 * @typedef {{ readonly value: unknown, readonly kind: string }} CitationNode
 */

/** @type {readonly string[]} */
const KINDS = ['sourced', 'typical', 'estimate'];

/**
 * @param {object} node
 * @returns {node is CitationNode}
 */
function isCitation(node) {
  // Stryker disable next-line ConditionalExpression: includes() already rejects a non-string; typeof is there to narrow the type
  return 'value' in node && 'kind' in node && typeof node.kind === 'string' && KINDS.includes(node.kind);
}

/**
 * Calls visit on every citation in data, in the order the data holds them. It doesn't look inside
 * a citation.
 * @param {unknown} data
 * @param {(c: CitationNode) => void} visit
 */
function eachCitation(data, visit) {
  if (typeof data !== 'object' || data === null) return;
  if (isCitation(data)) {
    visit(data);
    return;
  }
  for (const value of Object.values(data)) eachCitation(value, visit);
}

/**
 * The source ids a citation names. A citation without them is a defect in the data, so it throws.
 * @param {CitationNode} c
 * @returns {string[]}
 */
function sourcesOf(c) {
  if (c.kind === 'estimate') {
    const sources = 'sources' in c ? c.sources : undefined;
    if (!Array.isArray(sources) || sources.length === 0 || !sources.every(s => typeof s === 'string')) {
      throw new TypeError(`an estimate needs a list of source ids: ${JSON.stringify(c)}`);
    }
    return sources;
  }
  if (!('source' in c) || typeof c.source !== 'string') throw new TypeError(`a citation needs a source id: ${JSON.stringify(c)}`);
  return [c.source];
}

/**
 * Every source a piece of data cites, in the order the data holds them, repeats kept.
 * @param {unknown} data
 * @returns {string[]}
 */
export function citationsIn(data) {
  /** @type {string[]} */
  const out = [];
  eachCitation(data, c => out.push(...sourcesOf(c)));
  return out;
}

/**
 * Every estimate in a piece of data, each distinct basis once, in the order the data holds them,
 * with the sources of the first estimate to give that basis.
 * @param {unknown} data
 * @returns {Array<{ basis: string, sources: string[] }>}
 */
export function estimatesIn(data) {
  /** @type {Map<string, string[]>} */
  const found = new Map();
  eachCitation(data, c => {
    if (c.kind !== 'estimate') return;
    if (!('basis' in c) || typeof c.basis !== 'string') throw new TypeError(`an estimate needs a basis in words: ${JSON.stringify(c)}`);
    if (!found.has(c.basis)) found.set(c.basis, sourcesOf(c));
  });
  return [...found].map(([basis, sources]) => ({ basis, sources }));
}
