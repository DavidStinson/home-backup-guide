// The installer checklist's saved ticks. What the browser hands back is hostile input: it survives
// changes to the list and anyone can edit it, so anything unexpected reads as nothing ticked rather
// than breaking the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { parseTicked, serializeTicked } from '../site/ui/ticked.js';

const KNOWN = ['license', 'certified', 'permit'];

test('nothing saved yet means nothing ticked', () => {
  assert.deepEqual([...parseTicked(null, KNOWN)], []);
});

test('saved ticks come back', () => {
  assert.deepEqual([...parseTicked('["permit","license"]', KNOWN)].toSorted(), ['license', 'permit']);
});

test('anything that is not a JSON list reads as nothing ticked', () => {
  for (const raw of ['', '{not json', '"license"', '{"license":true}', 'null', '42', 'true']) {
    assert.deepEqual([...parseTicked(raw, KNOWN)], [], raw);
  }
});

test('items no longer on the list, and entries that are not text, are dropped', () => {
  assert.deepEqual([...parseTicked('["license","bids",3,null,["permit"]]', KNOWN)], ['license']);
});

test('saving writes only items on the list, once each, in the list order', () => {
  assert.equal(serializeTicked(['permit', 'bogus', 'license', 'permit'], KNOWN), '["license","permit"]');
  assert.equal(serializeTicked([], KNOWN), '[]');
});

test('what is saved reads back as the same ticks', () => {
  fc.assert(fc.property(fc.subarray(KNOWN), ticked => {
    assert.deepEqual([...parseTicked(serializeTicked(ticked, KNOWN), KNOWN)].toSorted(), [...ticked].toSorted());
  }));
});
