import { AlertList } from '@/components/alert-list';
import { ButtonLink } from '@/components/button';
import { Card, Empty, Numbers, PageTitle } from '@/components/card';
import { ClientTable } from '@/components/client-table';
import { DayPlan } from '@/components/day-plan';
import { LeadList } from '@/components/lead-list';
import { Pipeline } from '@/components/pipeline';
import { percent, findAlerts } from '@/lib/alerts';
import { pageSnapshot } from '@/lib/page';
import { health, openDeals, winRate } from '@/lib/summary';

const HEALTH = { healthy: 'All good', warning: 'Check errors', critical: 'Many errors' };

export default async function OverviewPage() {
  const snapshot = await pageSnapshot();
  const { clients, leads, deals, errors } = snapshot;

  if (clients.length === 0) {
    return (
      <>
        <PageTitle title="Overview" />
        <Card title="No clients yet" flush>
          <Empty>The first form or deal that arrives makes the client for you.</Empty>
          <div className="px-5 pb-5">
            <ButtonLink href="/connections">Connect your tools</ButtonLink>
          </div>
        </Card>
      </>
    );
  }

  const alerts = findAlerts(snapshot);
  const won = winRate(deals);
  return (
    <>
      <PageTitle title="Overview">
        <ButtonLink href="/tasks">Start a task</ButtonLink>
      </PageTitle>
      <div className="space-y-5">
        <Numbers
          items={[
            { name: 'Leads', value: leads.length },
            { name: 'Open deals', value: openDeals(deals).length },
            { name: 'Won deals', value: won === null ? 'None closed' : percent(won), note: 'of all closed deals' },
            {
              name: 'System',
              value: HEALTH[health(errors)],
              note: `${errors.filter(({ resolved_at }) => !resolved_at).length} errors open`,
            },
          ]}
        />
        <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
          <Card title="Smart alerts" note={`${alerts.length} now`} flush>
            <AlertList alerts={alerts} />
            {alerts.length > 0 && <DayPlan />}
          </Card>
          <div className="min-w-0 space-y-5">
            <Card title="Deals by stage">
              <Pipeline deals={deals} />
            </Card>
            <Card title="Newest leads" flush>
              <LeadList leads={leads.slice(0, 5)} />
            </Card>
          </div>
        </div>
        <Card title="Clients" flush>
          <ClientTable snapshot={snapshot} />
        </Card>
      </div>
    </>
  );
}
