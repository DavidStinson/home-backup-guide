// The real data the page shows: complete, cited, and internally consistent. These check shape and
// citations; logic-check.test.js checks what the rules make of the data, with numbers worked by hand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATALOG } from '../site/domain/catalog.js';
import { SOURCES } from '../site/domain/sources.js';
import { APPLIANCE_IDS } from '../site/domain/appliances.js';
import { SETUP_TYPES } from '../site/domain/setups.js';
import { citationsIn, citedSources } from '../site/domain/facts.js';

const page = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');

test('the catalog has exactly one appliance per appliance id, keyed by its own id', () => {
  assert.deepEqual(Object.keys(CATALOG.appliances).toSorted(), [...APPLIANCE_IDS].toSorted());
  for (const [key, a] of Object.entries(CATALOG.appliances)) assert.equal(a.id, key);
});

test('the catalog has exactly one setup per setup type, in display order', () => {
  assert.deepEqual(CATALOG.setups.map(s => s.type), [...SETUP_TYPES]);
});

test('H-123: the setups show the RAV4 after the large battery with a transfer switch', () => {
  assert.deepEqual([...SETUP_TYPES], ['portable', 'portable-transfer', 'rav4-outlet', 'essential-battery', 'whole-home-battery', 'three-home-batteries', 'standby-generator']);
});

test('every citation in the catalog names a source', () => {
  const citations = citationsIn(CATALOG);
  assert.ok(citations.length > 30, `only ${String(citations.length)} citations`);
  assert.doesNotThrow(() => citedSources(SOURCES, citations));
});

test('every source is cited somewhere, by the catalog or by the page', () => {
  const cited = new Set([...citationsIn(CATALOG), ...[...page.matchAll(/data-cite="([^"]+)"/g)].flatMap(m => (m[1] ?? '').split(' '))]);
  for (const id of Object.keys(SOURCES)) assert.ok(cited.has(id), `${id} is never cited`);
});

test('every estimate says how it was worked out', () => {
  /** @param {unknown} node */
  const walk = node => {
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (typeof node !== 'object' || node === null) return;
    if ('kind' in node && node.kind === 'estimate') {
      assert.ok('basis' in node && typeof node.basis === 'string' && node.basis.length > 20, JSON.stringify(node));
      return;
    }
    Object.values(node).forEach(walk);
  };
  walk(CATALOG);
});

test('appliances: each is counted for part of a day or all of it, and a part-day average is its running watts spread over the day', () => {
  for (const a of Object.values(CATALOG.appliances)) {
    assert.ok(a.hoursPerDay > 0 && a.hoursPerDay <= 24, a.id);
    if (a.hoursPerDay < 24) assert.ok(Math.abs(a.avgW.value - (a.runW.value * a.hoursPerDay) / 24) < 1e-9, a.id);
  }
});

test('setups: each card says what she does in an outage; ones she switches by hand say to keep them charged', () => {
  for (const s of CATALOG.setups) {
    assert.ok(s.yourPart.length > 20, s.type);
    if (s.switchover === 'manual') assert.match(s.yourPart, /charged/, s.type);
    else assert.match(s.yourPart, /by itself/, s.type);
  }
});

/** @param {'extension-cord' | 'own-outlets'} hookup */
const setupsBy = hookup => CATALOG.setups.filter(s => s.hookup === hookup).map(s => s.type);

test('setups: the RAV4 reaches by extension cord, the portable station by its own outlets, and the rest feed the house circuits', () => {
  assert.deepEqual(setupsBy('extension-cord'), ['rav4-outlet']);
  assert.deepEqual(setupsBy('own-outlets'), ['portable']);
});

test('appliances: start is at least running, and the daily average is above zero and at most running', () => {
  for (const a of Object.values(CATALOG.appliances)) {
    assert.ok(a.startW.value >= a.runW.value, a.id);
    assert.ok(a.avgW.value > 0 && a.avgW.value <= a.runW.value, a.id);
  }
});

test('only central air carries a locked-rotor current, and it runs on 240 volts', () => {
  for (const a of Object.values(CATALOG.appliances)) assert.equal(a.lraA !== undefined, a.id === 'central-ac', a.id);
  assert.equal(CATALOG.appliances['central-ac'].volts, 240);
});

// The card draws a bar as her load over a setup's limit, so every limit must be above zero.
test('setups: steady and startup watts are both above zero', () => {
  for (const s of CATALOG.setups) assert.ok(s.continuousW.value > 0 && s.startW.value > 0, s.type);
});

// The page renders each setup's card with its anchor as the id; page-check.js follows the links in
// the browser.
test('setups: surge is at least continuous, and each has a summary, an example and its own anchor', () => {
  for (const s of CATALOG.setups) {
    assert.ok(s.startW.value >= s.continuousW.value, s.type);
    assert.ok(s.summary.length > 40, s.type);
    assert.ok(s.examples.length >= 1, s.type);
    assert.match(s.anchor, /^[a-z][a-z0-9-]*$/, s.type);
    assert.ok(!page.includes(`id="${s.anchor}"`), `${s.anchor} is already an id on the page`);
  }
  assert.equal(new Set(CATALOG.setups.map(s => s.anchor)).size, CATALOG.setups.length);
});
