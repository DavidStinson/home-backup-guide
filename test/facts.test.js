// Behavior of the citation helpers, on fixture sources. The real data's integrity is checked in
// data.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cited, estimate, monthsBetween, staleSources, citedSources, citationsIn, estimatesIn } from '../site/domain/facts.js';

/** @typedef {import('../site/domain/facts.js').Source} Source */

// The ids a, b and c are deliberately not SourceIds, so these tests can't lean on the real data. The
// type check rejects citing them, which is why each such line below expects a type error.
const fixture = /** @satisfies {Record<string, Source>} */ ({
  a: { publisher: 'A', title: 'A page', url: 'https://a.example', checked: '2026-06' },
  b: { publisher: 'B', title: 'B page', url: 'https://b.example', checked: '2026-05' },
  c: { publisher: 'C', title: 'C page', url: 'https://c.example', checked: '2025-12' },
});

test('monthsBetween counts calendar months, across a year boundary', () => {
  assert.equal(monthsBetween('2026-06', '2026-12'), 6);
  assert.equal(monthsBetween('2025-12', '2026-01'), 1);
  assert.equal(monthsBetween('2026-12', '2026-12'), 0);
});

test('monthsBetween refuses a malformed month', () => {
  for (const bad of ['2026-13', '2026-00', '2026-1', '26-01', 'December 2026']) {
    assert.throws(() => monthsBetween(bad, '2026-12'), RangeError, bad);
  }
});

test('a source checked exactly six months ago is not stale; one month more is', () => {
  const stale = staleSources(fixture, '2026-12', 6).map(s => s.id);
  assert.deepEqual(stale, ['b', 'c']);
});

test('citedSources lists each cited source once, in the order the sources are defined', () => {
  const list = citedSources(fixture, ['c', 'a', 'c', 'a']);
  assert.deepEqual(list.map(s => s.id), ['a', 'c']);
  assert.equal(list[0]?.url, 'https://a.example');
});

test('citedSources refuses a citation with no source', () => {
  assert.throws(() => citedSources(fixture, ['a', 'missing']), /missing/);
});

test('cited keeps the value, its kind and its source', () => {
  // @ts-expect-error a fixture source id, deliberately not a SourceId
  assert.deepEqual(cited(1500, 'sourced', 'a'), { value: 1500, kind: 'sourced', source: 'a' });
});

test('monthsBetween refuses a month with extra characters before or after', () => {
  for (const bad of ['x2026-12', '2026-123', ' 2026-12', '2026-12 ']) assert.throws(() => monthsBetween(bad, '2026-12'), RangeError, bad);
});

test('citationsIn finds every citation nested in data, in order, repeats included', () => {
  const data = {
    // @ts-expect-error a fixture source id, deliberately not a SourceId
    a: cited(1, 'sourced', 'a'),
    // @ts-expect-error a fixture source id, deliberately not a SourceId
    list: [{ x: cited(2, 'typical', 'c') }, { y: { z: cited(3, 'sourced', 'a') } }],
    plain: { value: 4, note: 'not a citation' },
    text: 'b',
  };
  assert.deepEqual(citationsIn(data), ['a', 'c', 'a']);
});

test('citationsIn finds nothing in data without citations', () => {
  assert.deepEqual(citationsIn({ a: 1, b: [2, 'x'], c: null }), []);
});

test('an estimate cites every source it was worked out from, and keeps its basis', () => {
  // @ts-expect-error a fixture source id, deliberately not a SourceId
  const e = estimate(10.8, ['a', 'b'], 'nameplate 13.5 kWh times 0.8');
  assert.deepEqual(e, { value: 10.8, kind: 'estimate', sources: ['a', 'b'], basis: 'nameplate 13.5 kWh times 0.8' });
  // @ts-expect-error a fixture source id, deliberately not a SourceId
  assert.deepEqual(citationsIn({ x: e, y: cited(1, 'sourced', 'c') }), ['a', 'b', 'c']);
});

test('estimatesIn lists each distinct basis once, in order, with its sources', () => {
  const data = {
    // @ts-expect-error a fixture source id, deliberately not a SourceId
    a: estimate(1, ['a'], 'first basis, long enough'),
    // @ts-expect-error a fixture source id, deliberately not a SourceId
    b: [cited(2, 'sourced', 'b'), { c: estimate(3, ['b', 'c'], 'second basis, long enough') }],
    // @ts-expect-error a fixture source id, deliberately not a SourceId
    d: estimate(4, ['a'], 'first basis, long enough'),
  };
  assert.deepEqual(estimatesIn(data), [
    { basis: 'first basis, long enough', sources: ['a'] },
    { basis: 'second basis, long enough', sources: ['b', 'c'] },
  ]);
});

test('citationsIn refuses a citation whose source is not an id', () => {
  assert.throws(() => citationsIn({ x: { value: 1, kind: 'sourced', source: 5 } }), /source/);
  assert.throws(() => citationsIn({ x: { value: 1, kind: 'typical' } }), /source/);
});

test('citationsIn refuses an estimate without a list of source ids', () => {
  for (const sources of [undefined, 'a', [], ['a', 7]]) {
    assert.throws(() => citationsIn({ x: { value: 1, kind: 'estimate', sources, basis: 'worked out by hand' } }), /source/, String(sources));
  }
});

test('only an object with a value and a citation kind is a citation; anything else is searched inside', () => {
  const data = {
    // @ts-expect-error a fixture source id, deliberately not a SourceId
    wrapper: { kind: 'sourced', inner: cited(1, 'sourced', 'a') },
    // @ts-expect-error a fixture source id, deliberately not a SourceId
    other: { value: cited(2, 'typical', 'b'), kind: 'battery' },
  };
  assert.deepEqual(citationsIn(data), ['a', 'b']);
});

test('estimatesIn finds nothing in nulls and plain citations', () => {
  // @ts-expect-error a fixture source id, deliberately not a SourceId
  assert.deepEqual(estimatesIn({ a: null, b: [null], c: cited(1, 'sourced', 'a') }), []);
});

test('estimatesIn keeps the first sources given for a repeated basis', () => {
  // @ts-expect-error a fixture source id, deliberately not a SourceId
  const data = { a: estimate(1, ['a'], 'same basis'), b: estimate(2, ['b'], 'same basis') };
  assert.deepEqual(estimatesIn(data), [{ basis: 'same basis', sources: ['a'] }]);
});

test('estimatesIn refuses an estimate whose basis is not words', () => {
  assert.throws(() => estimatesIn({ x: { value: 1, kind: 'estimate', sources: ['a'] } }), /basis/);
  assert.throws(() => estimatesIn({ x: { value: 1, kind: 'estimate', sources: ['a'], basis: 3 } }), /basis/);
});
