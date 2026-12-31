import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertList } from '@/components/alert-list';
import { Card, PageTitle } from '@/components/card';
import { CreditMeter } from '@/components/credit-meter';
import { LeadList } from '@/components/lead-list';
import { Pipeline } from '@/components/pipeline';
import { PostTable } from '@/components/post-table';
import { TaskList } from '@/components/task-list';
import { findAlerts } from '@/lib/alerts';
import { pageSnapshot } from '@/lib/page';
import { forClient } from '@/lib/summary';

export const metadata: Metadata = { title: 'Client' };

export default async function ClientPage({ params }: PageProps<'/clients/[id]'>) {
  const [{ id }, everything] = await Promise.all([params, pageSnapshot()]);
  const snapshot = forClient(everything, id);
  const [client] = snapshot.clients;
  if (!client) notFound();

  return (
    <>
      <Link href="/" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        All clients
      </Link>
      <PageTitle title={client.name} />
      <div className="space-y-5">
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <Card title="Alerts" flush>
            <AlertList alerts={findAlerts(snapshot)} />
          </Card>
          <Card title="Credits">
            <CreditMeter credits={snapshot.credits} />
          </Card>
          <Card title="Deals by stage">
            <Pipeline deals={snapshot.deals} />
          </Card>
          <Card title="Leads" flush>
            <LeadList leads={snapshot.leads} />
          </Card>
        </div>
        <Card title="Tasks" flush>
          <TaskList tasks={snapshot.tasks} />
        </Card>
        <Card title="Posts" flush>
          <PostTable posts={snapshot.posts} />
        </Card>
      </div>
    </>
  );
}
