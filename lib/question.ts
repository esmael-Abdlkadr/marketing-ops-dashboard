import { engagementRate, openDeals } from './summary.ts';
import { dayAt, snapshotAt } from './timeline.ts';
import { PLATFORM_NAMES, STAGE_NAMES, type History, type Snapshot } from './types.ts';

export const METRICS = [
  'leads',
  'open_deals',
  'won_deals',
  'lost_deals',
  'win_rate',
  'posts',
  'views',
  'likes',
  'clicks',
  'engagement',
  'credits_left',
  'credits_used',
  'tasks_done',
  'tasks_failed',
] as const;
export const GROUPS = ['client', 'source', 'stage', 'platform', 'post', 'kind'] as const;
export const PERIODS = [7, 14] as const;

export type Metric = (typeof METRICS)[number];
export type Group = (typeof GROUPS)[number];
export type Question = { metric: Metric; group: Group; client: string | null; days: 7 | 14 | null; order: 'most' | 'least' };
export type Row = { label: string; value: number };

export const METRIC_NAMES: Record<Metric, string> = {
  leads: 'Leads',
  open_deals: 'Open deals',
  won_deals: 'Won deals',
  lost_deals: 'Lost deals',
  win_rate: 'Won share of closed deals',
  posts: 'Posts',
  views: 'Views',
  likes: 'Likes',
  clicks: 'Clicks',
  engagement: 'Engagement',
  credits_left: 'Credits left',
  credits_used: 'Credits used',
  tasks_done: 'Finished tasks',
  tasks_failed: 'Failed tasks',
};

export const GROUP_NAMES: Record<Group, string> = {
  client: 'by client',
  source: 'by source',
  stage: 'by stage',
  platform: 'by platform',
  post: 'by post',
  kind: 'by kind',
};

const POST_GROUPS: Group[] = ['client', 'platform', 'post'];
const ALLOWED: Record<Metric, Group[]> = {
  leads: ['client', 'source'],
  open_deals: ['client', 'stage'],
  won_deals: ['client'],
  lost_deals: ['client'],
  win_rate: ['client'],
  posts: ['client', 'platform'],
  views: POST_GROUPS,
  likes: POST_GROUPS,
  clicks: POST_GROUPS,
  engagement: POST_GROUPS,
  credits_left: ['client', 'kind'],
  credits_used: ['client', 'kind'],
  tasks_done: ['client'],
  tasks_failed: ['client'],
};

const SHARES: Metric[] = ['win_rate', 'engagement'];
const TIMELESS: Metric[] = ['open_deals', 'credits_left'];

export const groupsFor = (metric: Metric) => ALLOWED[metric];
export const isShare = (metric: Metric) => SHARES.includes(metric);
export const hasPeriod = (metric: Metric) => !TIMELESS.includes(metric);

export function tidy(question: Question): Question {
  const { metric, group, days } = question;
  return {
    ...question,
    group: ALLOWED[metric].includes(group) ? group : ALLOWED[metric][0],
    days: hasPeriod(metric) ? days : null,
  };
}

type Entry = { client_id: string; label: string; top: number; bottom?: number };

function entriesFor({ metric, group }: Question, history: History, snapshot: Snapshot, since: Date): Entry[] {
  const recent = <Item>(items: Item[], when: (item: Item) => Date) => items.filter((item) => when(item) >= since);
  const clientName = (id: string) => history.clients.find((client) => client.id === id)?.name ?? '';

  if (metric === 'leads') {
    return recent(snapshot.leads, ({ created_at }) => created_at).map(({ client_id, client, source }) => ({
      client_id,
      label: group === 'source' ? source : client,
      top: 1,
    }));
  }
  if (metric === 'open_deals') {
    return openDeals(snapshot.deals).map(({ client_id, client, stage }) => ({
      client_id,
      label: group === 'stage' ? STAGE_NAMES[stage] : client,
      top: 1,
    }));
  }
  if (metric === 'won_deals' || metric === 'lost_deals' || metric === 'win_rate') {
    const wanted = metric === 'lost_deals' ? 'lost' : 'won';
    return recent(snapshot.deals, ({ moved_at }) => moved_at)
      .filter(({ stage }) => stage === wanted || (metric === 'win_rate' && stage === 'lost'))
      .map(({ client_id, client, stage }) => ({ client_id, label: client, top: stage === wanted ? 1 : 0, bottom: 1 }));
  }
  if (metric === 'tasks_done' || metric === 'tasks_failed') {
    const wanted = metric === 'tasks_done' ? 'completed' : 'failed';
    return recent(snapshot.tasks, ({ started_at }) => started_at)
      .filter(({ status }) => status === wanted)
      .map(({ client_id, client }) => ({ client_id, label: client, top: 1 }));
  }
  if (metric === 'credits_left') {
    return snapshot.credits.map(({ client_id, client, kind, remaining }) => ({
      client_id,
      label: group === 'kind' ? kind : client,
      top: remaining,
    }));
  }
  if (metric === 'credits_used') {
    return recent(history.uses, ({ used_at }) => used_at).map(({ client_id, kind, amount }) => ({
      client_id,
      label: group === 'kind' ? kind : clientName(client_id),
      top: amount,
    }));
  }
  return recent(snapshot.posts, ({ posted_at }) => posted_at).map((post) => ({
    client_id: post.client_id,
    label: group === 'platform' ? PLATFORM_NAMES[post.platform] : group === 'post' ? post.title : post.client,
    top: metric === 'posts' ? 1 : metric === 'engagement' ? engagementRate(post) * post.views : post[metric],
    bottom: metric === 'engagement' ? post.views : undefined,
  }));
}

export function answer(history: History, asked: Question): Row[] {
  const question = tidy(asked);
  const since = question.days ? dayAt(history, -question.days) : new Date(0);
  const entries = entriesFor(question, history, snapshotAt(history, history.now), since).filter(
    ({ client_id }) => !question.client || client_id === question.client
  );

  const sums = new Map<string, { top: number; bottom: number }>();
  if (question.group === 'client' && !isShare(question.metric)) {
    for (const { id, name } of history.clients) {
      if (!question.client || question.client === id) sums.set(name, { top: 0, bottom: 0 });
    }
  }
  for (const { label, top, bottom = 0 } of entries) {
    const sum = sums.get(label) ?? { top: 0, bottom: 0 };
    sums.set(label, { top: sum.top + top, bottom: sum.bottom + bottom });
  }

  const direction = question.order === 'most' ? -1 : 1;
  return [...sums]
    .map(([label, { top, bottom }]) => ({ label, value: isShare(question.metric) ? (bottom === 0 ? 0 : top / bottom) : top }))
    .sort((a, b) => direction * (a.value - b.value) || a.label.localeCompare(b.label));
}
