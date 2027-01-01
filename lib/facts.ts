import { waitingLeads, type Alert } from './alerts.ts';
import { engagementRate } from './summary.ts';
import { PLATFORM_NAMES, STAGE_NAMES, TASK_NAMES, type Snapshot } from './types.ts';

export type FixKind = 'credit' | 'tasks' | 'deal' | 'leads' | 'post';

export const FIX_NAMES: Record<FixKind, string> = {
  credit: 'Ask for more credits',
  tasks: 'Write it again',
  deal: 'Write a follow-up',
  leads: 'Write a first answer',
  post: 'Write the next one',
};

export function fixKind({ id }: Pick<Alert, 'id'>): FixKind {
  return id.split(':')[0] as FixKind;
}

export function factsFor(alert: Alert, { leads, deals, tasks, posts, credits, fixes }: Snapshot, now: Date): string {
  const own = <Row extends { client_id: string | null }>(rows: Row[]) =>
    rows.filter(({ client_id }) => client_id === alert.client_id);
  const facts = [`Client: ${alert.client}`, `Alert: ${alert.title}. ${alert.reason}`];
  const kind = fixKind(alert);

  if (kind === 'credit') {
    facts.push(...own(credits).map(({ kind, remaining, total }) => `${kind} credits: ${remaining} of ${total} left`));
  } else if (kind === 'deal') {
    const deal = own(deals).find(({ deal_id }) => alert.id.endsWith(`:${deal_id}`));
    if (deal) facts.push(`Deal ${deal.deal_id} is in the stage "${STAGE_NAMES[deal.stage]}"`);
  } else if (kind === 'leads') {
    const waiting = waitingLeads({ leads, fixes }, alert.client_id, now.getTime());
    facts.push(...waiting.slice(0, 5).map(({ name, source }) => `Lead: ${name}, came from ${source}`));
  } else if (kind === 'tasks') {
    const failed = own(tasks).find(({ status }) => status === 'failed');
    if (failed) facts.push(`The failed task was: ${TASK_NAMES[failed.task_type]} about "${failed.topic}"`);
  } else {
    const best = own(posts).reduce<Snapshot['posts'][number] | null>(
      (top, post) => (top && engagementRate(top) >= engagementRate(post) ? top : post),
      null
    );
    if (best) facts.push(`The best post: "${best.title}" on ${PLATFORM_NAMES[best.platform]}`);
  }
  return facts.join('\n');
}
