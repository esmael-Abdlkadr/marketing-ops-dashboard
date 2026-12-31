'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/button';
import { request } from '@/lib/request';
import { TASK_NAMES, TASK_TYPES, type Client } from '@/lib/types';
import { useAction } from '@/lib/use-action';

const FIELD = 'h-10 w-full rounded-lg border bg-card px-3 text-sm';

export function NewTask({ clients }: { clients: Client[] }) {
  const router = useRouter();
  const [client, setClient] = useState(clients[0].id);
  const [type, setType] = useState<string>(TASK_TYPES[0]);
  const [topic, setTopic] = useState('');
  const { busy, run } = useAction(async () => {
    await request('/api/tasks', 'POST', { client_id: client, task_type: type, topic });
    setTopic('');
    router.refresh();
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void run();
      }}
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr_auto] lg:items-end"
    >
      <label className="text-sm font-medium">
        <span className="mb-1.5 block">Client</span>
        <select value={client} onChange={(event) => setClient(event.target.value)} className={FIELD}>
          {clients.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium">
        <span className="mb-1.5 block">What to write</span>
        <select value={type} onChange={(event) => setType(event.target.value)} className={FIELD}>
          {TASK_TYPES.map((name) => (
            <option key={name} value={name}>
              {TASK_NAMES[name]}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium sm:col-span-2 lg:col-span-1">
        <span className="mb-1.5 block">Topic</span>
        <input
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          required
          minLength={3}
          maxLength={200}
          placeholder="For example: a first class for beginners"
          className={FIELD}
        />
      </label>
      <Button type="submit" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />}
        Start task
      </Button>
    </form>
  );
}
