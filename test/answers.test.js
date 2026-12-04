// parseAnswers turns the configurator's form into answers. Two answers are required (at least one
// appliance, and an outage length); the rest fall back to a safe default.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { parseAnswers, OUTAGE_HOURS } from '../site/domain/answers.js';

/** @param {Array<[string, string]>} pairs */
const form = pairs => {
  const f = new FormData();
  for (const [k, v] of pairs) f.append(k, v);
  return f;
};

test('a full form parses to complete answers', () => {
  const parsed = parseAnswers(form([
    ['appliance', 'fridge'], ['appliance', 'phones'], ['outage', 'three-days'],
    ['switchover', 'automatic'], ['gas', 'no'], ['rav4', 'yes'], ['budget', 'under-15000'],
  ]));
  assert.deepEqual(parsed, {
    status: 'complete',
    answers: { appliances: ['fridge', 'phones'], outage: 'three-days', switchover: 'automatic', gas: 'no', rav4: 'yes', budget: 'under-15000' },
  });
});

test('optional questions left blank take their safe defaults', () => {
  const parsed = parseAnswers(form([['appliance', 'internet'], ['outage', 'five-days']]));
  assert.deepEqual(parsed, {
    status: 'complete',
    answers: { appliances: ['internet'], outage: 'five-days', switchover: 'unsure', gas: 'unsure', rav4: 'maybe', budget: 'skip' },
  });
});

test('no outage length is incomplete and says so, keeping the appliances', () => {
  assert.deepEqual(parseAnswers(form([['appliance', 'fridge']])), { status: 'incomplete', missing: ['outage'], appliances: ['fridge'] });
});

test('no appliance is incomplete and says so', () => {
  assert.deepEqual(parseAnswers(form([['outage', 'week']])), { status: 'incomplete', missing: ['appliances'], appliances: [] });
});

test('an empty form is missing both, appliances first', () => {
  assert.deepEqual(parseAnswers(form([])), { status: 'incomplete', missing: ['appliances', 'outage'], appliances: [] });
});

test('an unknown outage value counts as missing', () => {
  const parsed = parseAnswers(form([['appliance', 'fridge'], ['outage', 'unsure']]));
  assert.deepEqual(parsed, { status: 'incomplete', missing: ['outage'], appliances: ['fridge'] });
});

test('unknown values for optional questions fall back to their defaults', () => {
  const parsed = parseAnswers(form([['appliance', 'fridge'], ['outage', 'one-day'], ['gas', 'maybe'], ['rav4', 'si'], ['budget', 'lots'], ['switchover', 'x']]));
  assert.equal(parsed.status, 'complete');
  if (parsed.status === 'complete') {
    assert.equal(parsed.answers.gas, 'unsure');
    assert.equal(parsed.answers.rav4, 'maybe');
    assert.equal(parsed.answers.budget, 'skip');
    assert.equal(parsed.answers.switchover, 'unsure');
  }
});

test('unknown appliances are dropped and repeats appear once', () => {
  const parsed = parseAnswers(form([['appliance', 'fridge'], ['appliance', 'toaster'], ['appliance', 'fridge'], ['appliance', '__proto__'], ['outage', 'one-day']]));
  assert.equal(parsed.status, 'complete');
  if (parsed.status === 'complete') assert.deepEqual(parsed.answers.appliances, ['fridge']);
});

test('property: any form of strings parses without throwing', () => {
  const pair = fc.tuple(fc.constantFrom('appliance', 'outage', 'switchover', 'gas', 'rav4', 'budget', 'other'), fc.string());
  fc.assert(fc.property(fc.array(pair, { maxLength: 12 }), pairs => {
    const parsed = parseAnswers(form(pairs));
    return parsed.status === 'complete' || parsed.status === 'incomplete';
  }));
});

test('the outage lengths are 1, 3 and 5 days and a week: 24, 72, 120 and 168 hours', () => {
  assert.deepEqual(OUTAGE_HOURS, { 'one-day': 24, 'three-days': 72, 'five-days': 120, week: 168 });
});

test('"a few hours" is no longer an answer, so it leaves the outage length missing', () => {
  assert.deepEqual(parseAnswers(form([['appliance', 'fridge'], ['outage', 'hours']])), { status: 'incomplete', missing: ['outage'], appliances: ['fridge'] });
});

test('property: a form built from known values is complete', () => {
  const known = fc.record({
    appliances: fc.uniqueArray(fc.constantFrom('fridge', 'phones', 'internet', 'central-ac', 'microwave'), { minLength: 1 }),
    outage: fc.constantFrom('one-day', 'three-days', 'five-days', 'week'),
    gas: fc.constantFrom('yes', 'no', 'unsure'),
  });
  fc.assert(fc.property(known, k => {
    const parsed = parseAnswers(form([...k.appliances.map(a => /** @satisfies {[string, string]} */ (['appliance', a])), ['outage', k.outage], ['gas', k.gas]]));
    return parsed.status === 'complete' && parsed.answers.outage === k.outage && parsed.answers.gas === k.gas;
  }));
});

test('every choice of every optional question is accepted as given', () => {
  const choices = { switchover: ['automatic', 'manual-ok', 'unsure'], gas: ['yes', 'no', 'unsure'], rav4: ['yes', 'no', 'maybe'], budget: ['skip', 'under-5000', 'under-10000', 'under-15000', 'under-30000', 'under-50000'] };
  for (const [question, values] of Object.entries(choices)) {
    for (const value of values) {
      const parsed = parseAnswers(form([['appliance', 'fridge'], ['outage', 'one-day'], [question, value]]));
      assert.ok(parsed.status === 'complete');
      assert.equal(new Map(Object.entries(parsed.answers)).get(question), value, `${question}=${value}`);
    }
  }
  for (const outage of ['one-day', 'three-days', 'five-days', 'week']) {
    const parsed = parseAnswers(form([['appliance', 'fridge'], ['outage', outage]]));
    assert.ok(parsed.status === 'complete' && parsed.answers.outage === outage, outage);
  }
});

test('a file in place of a choice is not a choice', () => {
  const f = form([['appliance', 'fridge']]);
  f.append('outage', new Blob(['one-day']), 'one-day');
  assert.deepEqual(parseAnswers(f), { status: 'incomplete', missing: ['outage'], appliances: ['fridge'] });
});
