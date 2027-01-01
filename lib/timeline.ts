import { findAlerts, type Alert } from './alerts.ts';
import type { CreditKind, Deal, History, Snapshot } from './types.ts';

const DAY = 86_400_000;
export const PAST_DAYS = 14;
export const FUTURE_DAYS = 7;

export type Expected = Alert & { days: number };

export function dayAt(history: History, days: number): Date {
  return new Date(history.now.getTime() + days * DAY);
}

export function dailyUse({ uses, now }: History, clientId: string, kind: CreditKind): number {
  const used = uses
    .filter((use) => use.client_id === clientId && use.kind === kind)
    .filter(({ used_at }) => now.getTime() - used_at.getTime() <= PAST_DAYS * DAY)
    .reduce((sum, { amount }) => sum + amount, 0);
  return used / PAST_DAYS;
}

function creditsAt(history: History, at: Date): Snapshot['credits'] {
  const ahead = (at.getTime() - history.now.getTime()) / DAY;
  return history.credits.map((credit) => {
    const { client_id, kind, remaining, total } = credit;
    if (ahead > 0) {
      const used = Math.floor(dailyUse(history, client_id, kind) * ahead);
      return { ...credit, remaining: Math.max(0, remaining - used) };
    }
    const usedLater = history.uses
      .filter((use) => use.client_id === client_id && use.kind === kind && use.used_at > at)
      .reduce((sum, { amount }) => sum + amount, 0);
    return { ...credit, remaining: Math.min(total, remaining + usedLater) };
  });
}

export function dealsFrom(moves: History['moves']): Deal[] {
  const latest = new Map<string, History['moves'][number]>();
  for (const move of moves) {
    const key = `${move.client_id}:${move.deal_id}`;
    const known = latest.get(key);
    if (!known || move.moved_at > known.moved_at) latest.set(key, move);
  }
  return [...latest.values()]
    .sort((a, b) => b.moved_at.getTime() - a.moved_at.getTime())
    .map(({ deal_id, client_id, client, stage_to, moved_at }) => ({ deal_id, client_id, client, stage: stage_to, moved_at }));
}

export function snapshotAt(history: History, at: Date): Snapshot {
  return {
    clients: history.clients,
    credits: creditsAt(history, at),
    leads: history.leads.filter(({ created_at }) => created_at <= at),
    deals: dealsFrom(history.moves.filter(({ moved_at }) => moved_at <= at)),
    tasks: history.tasks
      .filter(({ started_at }) => started_at <= at)
      .map((task) =>
        task.completed_at && task.completed_at > at ? { ...task, status: 'in_progress', result: null, completed_at: null } : task
      ),
    posts: history.posts.filter(({ posted_at }) => posted_at <= at),
    errors: history.errors
      .filter(({ created_at }) => created_at <= at)
      .map((error) => (error.resolved_at && error.resolved_at > at ? { ...error, resolved_at: null } : error)),
    fixes: history.fixes.filter(({ done_at }) => done_at <= at),
  };
}

export function alertsAt(history: History, days: number): Alert[] {
  const at = dayAt(history, days);
  return findAlerts(snapshotAt(history, at), at.getTime());
}

export function forecast(history: History): Expected[] {
  const key = ({ id, level }: Alert) => `${id}:${level}`;
  const known = new Set(alertsAt(history, 0).map(key));
  const expected: Expected[] = [];
  for (let days = 1; days <= FUTURE_DAYS; days++) {
    for (const alert of alertsAt(history, days)) {
      if (alert.level === 'good' || known.has(key(alert))) continue;
      known.add(key(alert));
      expected.push({ ...alert, days });
    }
  }
  return expected;
}
