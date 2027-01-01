'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/button';
import { request } from '@/lib/request';
import { TASK_NAMES, TASK_TYPES, type Client } from '@/lib/types';
import { useAction } from '@/lib/use-action';

const FIELD = 'h-12 w-full rounded-xl border bg-page px-3.5 font-normal placeholder:text-soft';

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
      className="grid gap-4 sm:grid-cols-2"
    >
      <label className="font-medium">
        <span className="mb-1.5 block">Client</span>
        <select value={client} onChange={(event) => setClient(event.target.value)} className={FIELD}>
          {clients.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="font-medium">
        <span className="mb-1.5 block">What to write</span>
        <select value={type} onChange={(event) => setType(event.target.value)} className={FIELD}>
          {TASK_TYPES.map((name) => (
            <option key={name} value={name}>
              {TASK_NAMES[name]}
            </option>
          ))}
        </select>
      </label>
      <label className="font-medium sm:col-span-2">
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
      <Button type="submit" busy={busy} className="w-fit">
        Start the task
      </Button>
    </form>
  );
}
