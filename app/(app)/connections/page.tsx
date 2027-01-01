import type { Metadata } from 'next';
import { Block, Empty, Page } from '@/components/page';
import { ResolveButton } from '@/components/resolve-button';
import { CopyKey, WebhookTest, type WebhookExample } from '@/components/webhook-test';
import { required } from '@/lib/env';
import { pageHistory, pageWorkspace } from '@/lib/page';
import { sign } from '@/lib/signing';
import { timeAgo } from '@/lib/summary';

export const metadata: Metadata = { title: 'Connect' };

const SOURCES: Record<string, string> = { ghl: 'GoHighLevel', n8n: 'n8n', ai: 'AI', tasks: 'Tasks', credits: 'Credits' };

const EXAMPLES: WebhookExample[] = [
  {
    path: '/api/webhooks/ghl/form-submit',
    title: 'A form was sent',
    text: 'Call this from GoHighLevel when somebody fills in a form. It adds a lead, and the client if it is new.',
    body: { client: 'Harbor Dental', form_id: 'contact', lead: { name: 'Alex Test', source: 'website' } },
    canTest: true,
  },
  {
    path: '/api/webhooks/ghl/deal-stage',
    title: 'A deal moved',
    text: 'Call this from GoHighLevel when a deal changes its stage.',
    body: { client: 'Harbor Dental', deal_id: 'HD-107', stage_from: 'qualified', stage_to: 'meeting' },
    canTest: true,
  },
  {
    path: '/api/webhooks/credits',
    title: 'Credits were used',
    text: 'Call this when a tool uses image, video or post credits. The forecast needs it to know when they run out.',
    body: { client: 'Harbor Dental', kind: 'image', used: 3 },
    canTest: true,
  },
  {
    path: '/api/webhooks/n8n/task',
    title: 'A task is finished',
    text: 'n8n calls this when a task from this dashboard is done. If it failed, the client gets the credit back.',
    body: { task_id: 'the id that n8n received', status: 'completed', result: 'The finished text' },
    canTest: false,
  },
];

export default async function ConnectionsPage() {
  const [{ id }, { errors, now }] = await Promise.all([pageWorkspace(), pageHistory()]);
  const key = sign('webhook', id, required('APP_SECRET'));
  const open = errors.filter(({ resolved_at }) => !resolved_at).length;
  return (
    <Page title="Connect your tools." action={<CopyKey value={key} />}>
      <p className="-mt-3 mb-8 max-w-prose text-lg text-soft">
        Other tools send their news here. Each call needs your key in the header <code>x-webhook-key</code>. The key only
        opens this dashboard.
      </p>
      <div className="grid items-start gap-5 lg:grid-cols-2 2xl:grid-cols-4">
        {EXAMPLES.map((example) => (
          <WebhookTest key={example.path} example={example} webhookKey={key} />
        ))}
      </div>
      <Block title="What went wrong" note={`${open} open`} className="mt-5">
        {errors.length === 0 && <Empty>No errors. Everything works.</Empty>}
        <ul className="divide-y">
          {errors.map(({ id: error, source, client, message, created_at, resolved_at }) => (
            <li key={error} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1 basis-64">
                <p className="leading-snug font-semibold break-words">{message}</p>
                <p className="text-soft">
                  {[SOURCES[source] ?? source, client, timeAgo(created_at, now.getTime())].filter(Boolean).join(', ')}
                </p>
              </div>
              {resolved_at ? <span className="text-soft">Solved</span> : <ResolveButton id={error} />}
            </li>
          ))}
        </ul>
      </Block>
    </Page>
  );
}
