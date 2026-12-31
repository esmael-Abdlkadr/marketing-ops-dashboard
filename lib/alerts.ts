import type { Snapshot } from './types.ts';

const DAY = 86_400_000;
const LOW_CREDIT = 0.2;
const QUIET_DEAL_DAYS = 7;
const STRONG_POST = 2;

export type Alert = {
  id: string;
  level: 'urgent' | 'watch' | 'good';
  client: string;
  client_id: string;
  title: string;
  reason: string;
};

const LEVELS: Alert['level'][] = ['urgent', 'watch', 'good'];

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function creditAlerts({ credits }: Snapshot): Alert[] {
  return credits
    .filter(({ remaining, total }) => remaining / total <= LOW_CREDIT)
    .map(({ client, client_id, kind, remaining, total }) => ({
      id: `credit:${client_id}:${kind}`,
      level: remaining === 0 ? 'urgent' : 'watch',
      client,
      client_id,
      title: remaining === 0 ? `No ${kind} credits left` : `${kind[0].toUpperCase()}${kind.slice(1)} credits are low`,
      reason: `${remaining} of ${total} left.`,
    }));
}

function taskAlerts({ clients, tasks }: Snapshot, now: number): Alert[] {
  return clients.flatMap(({ id, name }) => {
    const failed = tasks.filter(
      (task) => task.client_id === id && task.status === 'failed' && now - task.started_at.getTime() < 7 * DAY
    );
    if (failed.length === 0) return [];
    return {
      id: `tasks:${id}`,
      level: 'urgent' as const,
      client: name,
      client_id: id,
      title: `${plural(failed.length, 'task')} failed`,
      reason: `Newest: "${failed[0].topic}". Nothing was delivered.`,
    };
  });
}

function dealAlerts({ deals }: Snapshot, now: number): Alert[] {
  return deals
    .filter(({ stage }) => stage !== 'won' && stage !== 'lost')
    .map((deal) => ({ ...deal, days: Math.floor((now - deal.moved_at.getTime()) / DAY) }))
    .filter(({ days }) => days >= QUIET_DEAL_DAYS)
    .map(({ client, client_id, deal_id, stage, days }) => ({
      id: `deal:${client_id}:${deal_id}`,
      level: 'watch',
      client,
      client_id,
      title: `Deal ${deal_id} is quiet`,
      reason: `In "${stage}" for ${plural(days, 'day')}.`,
    }));
}

function engagement({ views, likes, clicks }: { views: number; likes: number; clicks: number }): number {
  return views === 0 ? 0 : (likes + clicks) / views;
}

function postAlerts({ clients, posts }: Snapshot): Alert[] {
  return clients.flatMap(({ id, name }) => {
    const own = posts.filter(({ client_id }) => client_id === id);
    if (own.length < 3) return [];
    const best = own.reduce((top, post) => (engagement(post) > engagement(top) ? post : top));
    const others = own.filter((post) => post !== best);
    const usual = others.reduce((sum, post) => sum + engagement(post), 0) / others.length;
    if (usual === 0 || engagement(best) < usual * STRONG_POST) return [];
    return {
      id: `post:${best.id}`,
      level: 'good' as const,
      client: name,
      client_id: id,
      title: 'One post did much better',
      reason: `"${best.title}" got ${percent(engagement(best))} engagement. The others average ${percent(usual)}.`,
    };
  });
}

export function percent(share: number): string {
  return `${(share * 100).toFixed(1)}%`;
}

export function findAlerts(snapshot: Snapshot, now = Date.now()): Alert[] {
  return [
    ...creditAlerts(snapshot),
    ...taskAlerts(snapshot, now),
    ...dealAlerts(snapshot, now),
    ...postAlerts(snapshot),
  ].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
}
