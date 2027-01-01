import assert from 'node:assert/strict';
import test from 'node:test';
import { buildReport, plainIntro, reportFacts } from '../lib/client-report.ts';
import { storyHistory } from '../lib/demo-story.ts';
import { hasOnlyKnownNumbers } from '../lib/numbers.ts';

const WEEK = 7 * 86_400_000;
const history = storyHistory(new Date('2027-01-01T12:00:00Z'));

test('the report compares this week with the week before', () => {
  for (const { id } of history.clients) {
    const { figures } = buildReport(history, id);
    const between = (from: number, to: number) =>
      history.leads.filter(({ client_id, created_at }) => {
        const age = history.now.getTime() - created_at.getTime();
        return client_id === id && age >= from && age < to;
      }).length;
    assert.deepEqual(figures[0], { name: 'New leads', now: between(0, WEEK), before: between(WEEK, 2 * WEEK) });
  }
});

test('the report never shows another client', () => {
  for (const { id, name } of history.clients) {
    const report = JSON.stringify(buildReport(history, id));
    for (const other of history.clients) assert.equal(report.includes(other.name), other.name === name);
  }
});

test('the plain first lines use only numbers of the report', () => {
  for (const { id } of history.clients) {
    const report = buildReport(history, id);
    assert.ok(hasOnlyKnownNumbers(plainIntro(report), reportFacts(report)));
  }
});
