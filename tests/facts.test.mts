import assert from 'node:assert/strict';
import test from 'node:test';
import { storyHistory } from '../lib/demo-story.ts';
import { factsFor } from '../lib/facts.ts';
import { alertsAt, snapshotAt } from '../lib/timeline.ts';

const now = new Date('2027-01-01T12:00:00Z');
const history = storyHistory(now);

test('the first answer knows only the people who still wait', () => {
  const alert = alertsAt(history, 0).find(({ id, client }) => id.startsWith('leads:') && client === 'Corner Bakery')!;
  const facts = factsFor(alert, snapshotAt(history, now), now);
  assert.match(facts, /Lead: Omar Haddad/);
  assert.doesNotMatch(facts, /Nina Kovacs|Sofia Lund/);
});
