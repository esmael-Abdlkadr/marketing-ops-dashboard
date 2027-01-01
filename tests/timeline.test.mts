import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alertsAt, dailyUse, forecast, snapshotAt, dayAt } from '../lib/timeline.ts';
import type { History } from '../lib/types.ts';

const now = new Date('2027-01-01T12:00:00Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000);
const own = { client_id: 'c1', client: 'Acme' };

function history(part: Partial<History> = {}): History {
  return {
    now,
    clients: [{ id: 'c1', name: 'Acme' }],
    credits: [],
    uses: [],
    leads: [],
    moves: [],
    tasks: [],
    posts: [],
    errors: [],
    fixes: [],
    ...part,
  };
}

const credits = [{ ...own, kind: 'video' as const, remaining: 14, total: 50 }];
const uses = [10, 6, 2].map((days) => ({ client_id: 'c1', kind: 'video' as const, amount: 14, used_at: daysAgo(days) }));
const move = (stage_from: 'lead' | 'qualified', stage_to: 'qualified' | 'won', days: number) => ({
  ...own,
  deal_id: 'A',
  stage_from,
  stage_to,
  moved_at: daysAgo(days),
});

test('credits are higher in the past and never above the total', () => {
  const at = (days: number) => snapshotAt(history({ credits, uses }), daysAgo(days)).credits[0].remaining;
  assert.equal(at(0), 14);
  assert.equal(at(3), 28);
  assert.equal(at(7), 42);
  assert.equal(at(12), 50);
});

test('the forecast uses the average of the last 14 days', () => {
  const data = history({ credits, uses });
  assert.equal(dailyUse(data, 'c1', 'video'), 3);
  assert.deepEqual(
    forecast(data).map(({ title, days }) => [title, days]),
    [
      ['Video credits are low', 2],
      ['No video credits left', 5],
    ]
  );
});

test('credits that nobody uses are never expected to run out', () => {
  assert.deepEqual(forecast(history({ credits })), []);
});

test('a deal stands where its last move before that day left it', () => {
  const data = history({ moves: [move('lead', 'qualified', 9), move('qualified', 'won', 1)] });
  assert.equal(snapshotAt(data, daysAgo(10)).deals.length, 0);
  assert.equal(snapshotAt(data, daysAgo(5)).deals[0].stage, 'qualified');
  assert.equal(snapshotAt(data, now).deals[0].stage, 'won');
  assert.equal(alertsAt(data, -2).length, 1);
  assert.equal(alertsAt(data, 0).length, 0);
});

test('a deal becomes quiet on the day it reaches 7 days', () => {
  const [expected] = forecast(history({ moves: [move('lead', 'qualified', 4)] }));
  assert.equal(expected.days, 3);
  assert.equal(expected.title, 'Deal A is quiet');
});

test('a fix calms its alert for 3 days, then it comes back if nothing changed', () => {
  const fixes = [{ id: 'f', client_id: 'c1', alert_id: 'deal:c1:A', text: 'Hello', done_at: now }];
  const data = history({ moves: [move('lead', 'qualified', 9)], fixes });
  assert.equal(alertsAt(data, 0).length, 0);
  assert.equal(alertsAt(data, 2).length, 0);
  assert.equal(forecast(data)[0].days, 3);
});

test('an answered lead does not come back, a new lead does', () => {
  const lead = (id: string, days: number) => ({ ...own, id, name: id, source: 'web', created_at: daysAgo(days) });
  const fixes = [{ id: 'f', client_id: 'c1', alert_id: 'leads:c1', text: 'Hello', done_at: daysAgo(4) }];
  const data = history({ leads: [lead('Old', 6), lead('New', 1)], fixes });
  assert.equal(alertsAt(data, 0).length, 0);
  assert.match(alertsAt(data, 1)[0].reason, /^New, for 2 days/);
});

test('a task that finished later was still running', () => {
  const task = {
    ...own,
    id: 't',
    task_type: 'social_post' as const,
    topic: 'Sale',
    status: 'failed' as const,
    result: null,
    started_at: daysAgo(3),
    completed_at: daysAgo(1),
  };
  const data = history({ tasks: [task] });
  assert.equal(snapshotAt(data, daysAgo(2)).tasks[0].status, 'in_progress');
  assert.equal(snapshotAt(data, dayAt(data, 0)).tasks[0].status, 'failed');
});
