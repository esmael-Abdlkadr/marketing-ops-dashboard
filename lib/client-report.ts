import { engagementRate, forClient } from './summary.ts';
import { dayAt, snapshotAt } from './timeline.ts';
import { PLATFORM_NAMES, STAGE_NAMES, TASK_NAMES, type History } from './types.ts';

const WEEK = 7;

export type Figure = { name: string; now: number; before: number };

export type ClientReport = {
  client: string;
  from: string;
  to: string;
  intro: string;
  figures: Figure[];
  won: string[];
  moved: { deal: string; stage: string }[];
  best: { title: string; platform: string; views: number; engagement: number } | null;
  work: { kind: string; topic: string }[];
};

export function buildReport(history: History, clientId: string): ClientReport {
  const week = (weeksAgo: number) => {
    const from = dayAt(history, -WEEK * (weeksAgo + 1));
    const to = dayAt(history, -WEEK * weeksAgo);
    const within = (date: Date) => date > from && date <= to;
    const { leads, posts, tasks } = forClient(snapshotAt(history, history.now), clientId);
    return {
      leads: leads.filter(({ created_at }) => within(created_at)),
      posts: posts.filter(({ posted_at }) => within(posted_at)),
      tasks: tasks.filter(({ status, started_at }) => status === 'completed' && within(started_at)),
      moves: history.moves.filter(({ client_id, moved_at }) => client_id === clientId && within(moved_at)),
    };
  };
  const [now, before] = [week(0), week(1)];
  const views = (posts: typeof now.posts) => posts.reduce((sum, post) => sum + post.views, 0);
  const wins = (moves: typeof now.moves) => moves.filter(({ stage_to }) => stage_to === 'won');
  const best = now.posts.toSorted((a, b) => engagementRate(b) - engagementRate(a))[0];
  const latest = new Map(now.moves.toReversed().map(({ deal_id, stage_to }) => [deal_id, stage_to]));

  return {
    client: history.clients.find(({ id }) => id === clientId)!.name,
    from: dayAt(history, -WEEK).toISOString(),
    to: history.now.toISOString(),
    intro: '',
    figures: [
      { name: 'New leads', now: now.leads.length, before: before.leads.length },
      { name: 'Won deals', now: wins(now.moves).length, before: wins(before.moves).length },
      { name: 'Posts', now: now.posts.length, before: before.posts.length },
      { name: 'Views', now: views(now.posts), before: views(before.posts) },
    ],
    won: wins(now.moves).map(({ deal_id }) => deal_id),
    moved: [...latest]
      .filter(([, stage]) => stage !== 'won' && stage !== 'lost')
      .map(([deal, stage]) => ({ deal, stage: STAGE_NAMES[stage] })),
    best: best
      ? {
          title: best.title,
          platform: PLATFORM_NAMES[best.platform],
          views: best.views,
          engagement: engagementRate(best),
        }
      : null,
    work: now.tasks.map(({ task_type, topic }) => ({ kind: TASK_NAMES[task_type], topic })),
  };
}

export function reportFacts({ client, figures, won, moved, best, work }: ClientReport): string {
  return [
    `Client: ${client}`,
    ...figures.map(({ name, now, before }) => `${name}: ${now} this week, ${before} the week before`),
    ...won.map((deal) => `Deal ${deal} was won`),
    ...moved.map(({ deal, stage }) => `Deal ${deal} is open and made progress, now in the stage "${stage}"`),
    ...(best ? [`The best post was "${best.title}" on ${best.platform} with ${best.views} views`] : []),
    ...work.map(({ kind, topic }) => `We wrote: ${kind}, "${topic}"`),
  ].join('\n');
}

export function plainIntro({ client, figures }: ClientReport): string {
  const [leads, won, posts] = figures;
  const count = ({ now }: Figure, one: string, many: string) => `${now} ${now === 1 ? one : many}`;
  return `This week ${client} got ${count(leads, 'new lead', 'new leads')}, won ${count(won, 'deal', 'deals')} and published ${count(posts, 'post', 'posts')}.`;
}
