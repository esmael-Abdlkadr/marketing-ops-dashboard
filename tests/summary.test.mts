import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countStages, engagementRate, health, openDeals, timeAgo, winRate } from '../lib/summary.ts';
import type { Deal, Stage, SystemError } from '../lib/types.ts';

const NOW = Date.parse('2026-12-31T12:00:00Z');
const deals = (...stages: Stage[]): Deal[] =>
  stages.map((stage, i) => ({ deal_id: `${i}`, client_id: 'c', client: 'C', stage, moved_at: new Date(NOW) }));
const error = (hoursAgo: number, solved = false): SystemError => ({
  id: 'e',
  client_id: null,
  client: null,
  source: 'n8n',
  message: 'm',
  created_at: new Date(NOW - hoursAgo * 3_600_000),
  resolved_at: solved ? new Date(NOW) : null,
});

test('deals are counted by stage', () => {
  const all = deals('lead', 'lead', 'won', 'won', 'lost');
  assert.equal(openDeals(all).length, 2);
  assert.equal(countStages(all).find(({ stage }) => stage === 'won')?.count, 2);
  assert.equal(winRate(all), 2 / 3);
  assert.equal(winRate(deals('lead')), null);
});

test('health looks at open errors of the last day', () => {
  assert.equal(health([error(30), error(1, true)], NOW), 'healthy');
  assert.equal(health([error(1)], NOW), 'warning');
  assert.equal(health(Array.from({ length: 5 }, () => error(2)), NOW), 'critical');
});

test('a post without views has no engagement', () => {
  assert.equal(engagementRate({ views: 0, likes: 3, clicks: 1 }), 0);
  assert.equal(engagementRate({ views: 200, likes: 15, clicks: 5 }), 0.1);
});

test('times are short', () => {
  const ago = (minutes: number) => timeAgo(new Date(NOW - minutes * 60_000), NOW);
  assert.deepEqual([ago(0), ago(5), ago(125), ago(3000)], ['just now', '5 min ago', '2 h ago', '2 d ago']);
});
