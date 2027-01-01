import type { Metadata } from 'next';
import { ButtonLink } from '@/components/button';
import { Board } from '@/components/map/board';
import { Page } from '@/components/page';
import { required } from '@/lib/env';
import { pageHistory, pageWorkspace } from '@/lib/page';
import { sign } from '@/lib/signing';

export const metadata: Metadata = { title: 'Map' };

export default async function MapPage() {
  const [{ id }, history] = await Promise.all([pageWorkspace(), pageHistory()]);
  if (history.clients.length === 0) {
    return (
      <Page title="No clients yet">
        <p className="mb-6 max-w-prose text-lg text-soft">The first form or deal that arrives adds the client to your map.</p>
        <ButtonLink href="/connections">Connect your tools</ButtonLink>
      </Page>
    );
  }
  return <Board history={history} webhookKey={sign('webhook', id, required('APP_SECRET'))} />;
}
