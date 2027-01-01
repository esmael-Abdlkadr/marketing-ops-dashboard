'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/button';
import { openDeals } from '@/lib/summary';
import { dealsFrom } from '@/lib/timeline';
import type { History } from '@/lib/types';

export function WeatherMaker({ history, webhookKey }: { history: History; webhookKey: string }) {
  const router = useRouter();
  const [clientId, setClientId] = useState(history.clients.at(-1)!.id);
  const [busy, setBusy] = useState<string | null>(null);
  const client = history.clients.find(({ id }) => id === clientId) ?? history.clients[0];
  const oldest = openDeals(dealsFrom(history.moves)).findLast(({ client_id }) => client_id === client.id);
  const videos = history.credits.find(({ client_id, kind }) => client_id === client.id && kind === 'video')?.remaining ?? 0;

  const events = [
    {
      name: 'Use up the video credits',
      path: '/api/webhooks/credits',
      body: videos > 0 && { client: client.name, kind: 'video', used: videos },
      done: `${client.name} has no video credits left.`,
    },
    {
      name: 'Win the oldest deal',
      path: '/api/webhooks/ghl/deal-stage',
      body: oldest && { client: client.name, deal_id: oldest.deal_id, stage_from: oldest.stage, stage_to: 'won' },
      done: `${client.name} won ${oldest?.deal_id}.`,
    },
    {
      name: 'Send a new lead',
      path: '/api/webhooks/ghl/form-submit',
      body: { client: client.name, form_id: 'map', lead: { name: 'Alex Test', source: 'website' } },
      done: `${client.name} has a new lead.`,
    },
  ];

  async function send({ name, path, body, done }: (typeof events)[number]) {
    setBusy(name);
    try {
      const response = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-webhook-key': webhookKey },
        body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      toast.success(done);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : 'No answer from the server. Please try again.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="border-t px-5 py-6 sm:px-6">
      <h2 className="text-xl font-semibold">Make some weather</h2>
      <p className="mt-1.5 mb-4 leading-snug text-soft">
        These buttons send real webhook calls, like your other tools would. Watch the map.
      </p>
      <select
        value={client.id}
        onChange={(event) => setClientId(event.target.value)}
        aria-label="Client"
        className="pick mb-2.5 h-11 w-full rounded-xl border bg-paper pl-3.5"
      >
        {history.clients.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
      <div className="flex flex-wrap gap-2">
        {events.map((event) => (
          <Button
            key={event.name}
            look="plain"
            size="small"
            busy={busy === event.name}
            disabled={busy !== null || !event.body}
            onClick={() => send(event)}
          >
            {event.name}
          </Button>
        ))}
      </div>
    </section>
  );
}
