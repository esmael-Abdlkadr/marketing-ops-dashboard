import assert from 'node:assert/strict';
import test from 'node:test';
import { plainBrief } from '../lib/brief.ts';
import { storyHistory } from '../lib/demo-story.ts';
import { alertsAt, forecast } from '../lib/timeline.ts';

const history = storyHistory(new Date('2027-01-01T12:00:00Z'));
const { lines } = plainBrief(history.clients, alertsAt(history, 0), forecast(history));

test('the plain report starts with the client in the most trouble', () => {
  assert.equal(lines[0].text, 'Peak Cycling Studio: no video credits left, and 4 more problems.');
});

test('every client is in the plain report', () => {
  const named = new Set(lines.flatMap(({ clients }) => clients));
  assert.equal(named.size, history.clients.length);
});

test('deal names keep their capital letters', () => {
  assert.ok(lines.some(({ text }) => text.includes('deal HD-101')));
});
