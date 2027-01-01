import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findAlerts } from '../lib/alerts.ts';
import type { Snapshot } from '../lib/types.ts';

const NOW = Date.parse('2026-12-31T12:00:00Z');
const daysAgo = (days: number) => new Date(NOW - days * 86_400_000);
const OWNER = { client_id: 'c1', client: 'Acme' };

function alertsFor(part: Partial<Snapshot>) {
  const empty: Snapshot = {
    clients: [{ id: 'c1', name: 'Acme' }],
    credits: [],
    leads: [],
    deals: [],
    tasks: [],
    posts: [],
    errors: [],
    fixes: [],
  };
  return findAlerts({ ...empty, ...part }, NOW);
}

const credit = (remaining: number) => ({ ...OWNER, kind: 'post' as const, remaining, total: 100 });
const post = (id: string, likes: number, views = 1000) => ({
  ...OWNER,
  id,
  platform: 'x' as const,
  title: id,
  views,
  likes,
  clicks: 0,
  posted_at: daysAgo(1),
});
const task = (status: 'failed' | 'completed', days: number) => ({
  ...OWNER,
  id: `${status}${days}`,
  task_type: 'social_post' as const,
  topic: 'Sale',
  status,
  result: null,
  started_at: daysAgo(days),
  completed_at: daysAgo(days),
});

test('a quiet dashboard has no alerts', () => {
  assert.deepEqual(alertsFor({ credits: [credit(80)] }), []);
});

test('credits warn at 20 percent and are urgent at zero', () => {
  assert.deepEqual(alertsFor({ credits: [credit(21)] }), []);
  assert.equal(alertsFor({ credits: [credit(20)] })[0].level, 'watch');
  assert.equal(alertsFor({ credits: [credit(0)] })[0].level, 'urgent');
});

test('only failed tasks of the last 7 days count', () => {
  const [alert, ...others] = alertsFor({ tasks: [task('failed', 1), task('failed', 3), task('failed', 8), task('completed', 1)] });
  assert.equal(alert.title, '2 tasks failed');
  assert.equal(others.length, 0);
});

test('open deals are quiet after 7 days, closed deals never', () => {
  const deal = (deal_id: string, stage: 'proposal' | 'won', days: number) => ({
    ...OWNER,
    deal_id,
    stage,
    moved_at: daysAgo(days),
  });
  const alerts = alertsFor({ deals: [deal('A', 'proposal', 7), deal('B', 'proposal', 6), deal('C', 'won', 30)] });
  assert.deepEqual(alerts.map(({ title }) => title), ['Deal A is quiet']);
});

test('a post must be twice as good as the others', () => {
  assert.equal(alertsFor({ posts: [post('a', 100), post('b', 40), post('c', 60)] })[0].level, 'good');
  assert.deepEqual(alertsFor({ posts: [post('a', 90), post('b', 40), post('c', 60)] }), []);
  assert.deepEqual(alertsFor({ posts: [post('a', 100), post('b', 10)] }), []);
  assert.deepEqual(alertsFor({ posts: [post('a', 0, 0), post('b', 0, 0), post('c', 0, 0)] }), []);
});

test('urgent alerts come first', () => {
  const alerts = alertsFor({
    credits: [credit(10)],
    tasks: [task('failed', 1)],
    posts: [post('a', 100), post('b', 40), post('c', 40)],
  });
  assert.deepEqual(alerts.map(({ level }) => level), ['urgent', 'watch', 'good']);
});
