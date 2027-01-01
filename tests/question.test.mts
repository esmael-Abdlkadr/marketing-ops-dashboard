import assert from 'node:assert/strict';
import test from 'node:test';
import { storyHistory } from '../lib/demo-story.ts';
import { answer, GROUPS, METRICS, tidy, type Question } from '../lib/question.ts';

const history = storyHistory(new Date('2027-01-01T12:00:00Z'));
const ask = (question: Partial<Question>) =>
  answer(history, { metric: 'leads', group: 'client', client: null, days: null, order: 'most', ...question });
const sum = (rows: { value: number }[]) => rows.reduce((total, { value }) => total + value, 0);

test('every split of the leads counts every lead once', () => {
  assert.equal(sum(ask({ group: 'client' })), history.leads.length);
  assert.equal(sum(ask({ group: 'source' })), history.leads.length);
});

test('a client without any result is shown with zero', () => {
  assert.equal(ask({ metric: 'tasks_failed' }).length, history.clients.length);
});

test('a question about one client counts only this client', () => {
  const [{ id }] = history.clients;
  const own = history.leads.filter(({ client_id }) => client_id === id);
  assert.equal(sum(ask({ client: id, group: 'source' })), own.length);
});

test('a period leaves out older rows', () => {
  const week = history.now.getTime() - 7 * 86_400_000;
  const recent = history.uses.filter(({ used_at }) => used_at.getTime() >= week);
  assert.equal(sum(ask({ metric: 'credits_used', days: 7 })), recent.reduce((total, { amount }) => total + amount, 0));
});

test('engagement is counted from all views, not as an average of averages', () => {
  const [first] = ask({ metric: 'engagement', group: 'platform' });
  const posts = history.posts.filter(({ platform }) => platform === first.label.toLowerCase());
  const views = posts.reduce((total, post) => total + post.views, 0);
  const actions = posts.reduce((total, post) => total + post.likes + post.clicks, 0);
  assert.ok(Math.abs(first.value - actions / views) < 1e-9);
});

test('the order can be turned around', () => {
  const values = ask({ metric: 'views', group: 'post', order: 'least' }).map(({ value }) => value);
  assert.deepEqual(values, values.toSorted((a, b) => a - b));
});

test('a split or a period that makes no sense is corrected', () => {
  const question = tidy({ metric: 'open_deals', group: 'platform', client: null, days: 7, order: 'most' });
  assert.equal(question.group, 'client');
  assert.equal(question.days, null);
});

test('every possible question has an answer without errors', () => {
  for (const metric of METRICS) {
    for (const group of GROUPS) {
      assert.ok(ask({ metric, group, days: 14 }).every(({ value }) => Number.isFinite(value) && value >= 0));
    }
  }
});
