// The installer checklist's ticks, as saved in the browser: a JSON list of item ids. What comes back
// is hostile input (the list may have changed since, and anyone can edit it), so anything unexpected
// reads as nothing ticked. A checklist is quick to tick again, so there is no version to migrate.

/**
 * The ids in `raw` that are on the list. Not JSON, not a list, or entries that aren't listed ids all
 * fall away.
 * @param {string | null} raw
 * @param {readonly string[]} known
 * @returns {Set<string>}
 */
export function parseTicked(raw, known) {
  // Stryker disable next-line ConditionalExpression: without it, null parses as JSON null, which is not a list either
  if (raw === null) return new Set();
  /** @type {unknown} */
  let data;
  try {
    data = JSON.parse(raw);
  }
  // Stryker disable next-line BlockStatement: emptying the catch leaves data undefined, which is not a list either
  catch {
    return new Set();
  }
  if (!Array.isArray(data)) return new Set();
  return new Set(known.filter(id => data.includes(id)));
}

/**
 * What to save: the ticked ids that are on the list, once each, in the list's order.
 * @param {Iterable<string>} ticked
 * @param {readonly string[]} known
 * @returns {string}
 */
export function serializeTicked(ticked, known) {
  const set = new Set(ticked);
  return JSON.stringify(known.filter(id => set.has(id)));
}
