import assert from 'node:assert/strict';
import test from 'node:test';
import { blanksIn, hasOnlyKnownNumbers, markUnknownNumbers } from '../lib/numbers.ts';

test('a text may repeat the numbers of its facts', () => {
  assert.ok(hasOnlyKnownNumbers('Only 9 of 100 credits are left.', 'image credits: 9 of 100 left'));
  assert.ok(hasOnlyKnownNumbers('It got 1,200 views.', 'Views: 1200'));
});

test('a number that is not in the facts is found, also when it is a word', () => {
  assert.ok(!hasOnlyKnownNumbers('Only 8 credits are left.', '9 of 100 left'));
  assert.ok(!hasOnlyKnownNumbers('It waits for eight days.', 'for 9 days'));
  assert.ok(hasOnlyKnownNumbers('It waits for nine days.', 'for 9 days'));
});

test('an unknown number becomes a blank for a person to check', () => {
  const text = markUnknownNumbers('Deal PC-031 costs 500 until [date].', 'Deal PC-031');
  assert.equal(text, 'Deal PC-031 costs [check: 500] until [date].');
  assert.deepEqual(blanksIn(text), ['[check: 500]', '[date]']);
});

test('a number in two words is one number', () => {
  assert.ok(hasOnlyKnownNumbers('You have fifty-eight post credits left.', 'post credits: 58 of 200 left'));
  assert.ok(!hasOnlyKnownNumbers('You have fifty-eight post credits left.', 'post credits: 50 of 200 left'));
  assert.equal(markUnknownNumbers('About twenty one days.', ''), 'About [check: twenty one] days.');
});
