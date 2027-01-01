import { STAGES, type Deal, type Post, type Snapshot, type Stage, type SystemError } from './types.ts';

const DAY = 86_400_000;
const CRITICAL = 5;

export type Health = 'healthy' | 'warning' | 'critical';

export function openDeals(deals: Deal[]): Deal[] {
  return deals.filter(({ stage }) => stage !== 'won' && stage !== 'lost');
}

export function winRate(deals: Deal[]): number | null {
  const won = deals.filter(({ stage }) => stage === 'won').length;
  const closed = deals.length - openDeals(deals).length;
  return closed === 0 ? null : won / closed;
}

export function countStages(deals: Deal[]): { stage: Stage; count: number }[] {
  return STAGES.map((stage) => ({ stage, count: deals.filter((deal) => deal.stage === stage).length }));
}

export function health(errors: SystemError[], now = Date.now()): Health {
  const recent = errors.filter(
    ({ created_at, resolved_at }) => !resolved_at && now - created_at.getTime() < DAY
  ).length;
  if (recent >= CRITICAL) return 'critical';
  return recent > 0 ? 'warning' : 'healthy';
}

export function engagementRate({ views, likes, clicks }: Pick<Post, 'views' | 'likes' | 'clicks'>): number {
  return views === 0 ? 0 : (likes + clicks) / views;
}

export function timeAgo(date: Date, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - date.getTime()) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  return `${Math.floor(minutes / 1440)} d ago`;
}

export function forClient(snapshot: Snapshot, clientId: string): Snapshot {
  const own = <Row extends { client_id: string | null }>(rows: Row[]) =>
    rows.filter(({ client_id }) => client_id === clientId);
  return {
    clients: snapshot.clients.filter(({ id }) => id === clientId),
    credits: own(snapshot.credits),
    leads: own(snapshot.leads),
    deals: own(snapshot.deals),
    tasks: own(snapshot.tasks),
    posts: own(snapshot.posts),
    errors: own(snapshot.errors),
    fixes: own(snapshot.fixes),
  };
}
