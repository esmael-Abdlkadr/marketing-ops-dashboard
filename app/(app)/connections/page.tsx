import type { Metadata } from 'next';
import { PageTitle } from '@/components/card';
import { CopyKey, WebhookTest, type WebhookExample } from '@/components/webhook-test';
import { required } from '@/lib/env';
import { pageWorkspace } from '@/lib/page';
import { sign } from '@/lib/signing';

export const metadata: Metadata = { title: 'Connections' };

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
    path: '/api/webhooks/n8n/task',
    title: 'A task is finished',
    text: 'n8n calls this when a task from this dashboard is done. If it failed, the client gets the credit back.',
    body: { task_id: 'the id that n8n received', status: 'completed', result: 'The finished text' },
    canTest: false,
  },
];

export default async function ConnectionsPage() {
  const { id } = await pageWorkspace();
  const key = sign('webhook', id, required('APP_SECRET'));
  return (
    <>
      <PageTitle title="Connections">
        <CopyKey value={key} />
      </PageTitle>
      <p className="mb-5 max-w-prose text-sm leading-relaxed text-muted">
        Other tools send their news here. Each call needs your key in the header <code>x-webhook-key</code>. The key only
        opens this dashboard.
      </p>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {EXAMPLES.map((example) => (
          <WebhookTest key={example.path} example={example} webhookKey={key} />
        ))}
      </div>
    </>
  );
}
