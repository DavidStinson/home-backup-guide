// The default branch of a switch over a closed set of kinds. The type check fails when a case is
// missing, because only `never` reaches here; at run time it throws, because reaching it is a bug.

/**
 * @param {never} value
 * @returns {never}
 */
export function assertNever(value) {
  throw new Error(`unhandled kind: ${JSON.stringify(value)}`);
}
