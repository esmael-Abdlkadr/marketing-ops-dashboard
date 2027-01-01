'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Empty } from '@/components/page';
import { timeAgo } from '@/lib/summary';
import { TASK_NAMES, type Task, type TaskStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const EVERY = 2500;
const TRIES = 30;
const STATUS: Record<TaskStatus, { name: string; className: string }> = {
  queued: { name: 'Waiting', className: 'bg-wash' },
  in_progress: { name: 'Writing', className: 'bg-sun' },
  completed: { name: 'Done', className: 'bg-wash' },
  failed: { name: 'Failed', className: 'bg-front-wash text-front' },
};

export function TaskList({ tasks }: { tasks: Task[] }) {
  const router = useRouter();
  const isRunning = tasks.some(({ status }) => status === 'queued' || status === 'in_progress');

  useEffect(() => {
    if (!isRunning) return;
    let left = TRIES;
    const timer = setInterval(() => {
      if (left-- === 0) clearInterval(timer);
      else if (document.visibilityState === 'visible') router.refresh();
    }, EVERY);
    return () => clearInterval(timer);
  }, [isRunning, router]);

  if (tasks.length === 0) return <Empty>No tasks yet.</Empty>;
  return (
    <ul className="divide-y">
      {tasks.map(({ id, client, task_type, topic, status, result, started_at }) => (
        <li key={id} className="py-4 first:pt-0 last:pb-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="leading-snug font-semibold">{topic}</p>
              <p className="text-soft" suppressHydrationWarning>
                {TASK_NAMES[task_type]} for {client}, {timeAgo(started_at)}
              </p>
            </div>
            <span className={cn('rounded-full px-3 py-0.5 text-[0.9375rem] font-medium', STATUS[status].className)}>
              {STATUS[status].name}
            </span>
          </div>
          {result && (
            <details className="mt-2">
              <summary className="w-fit font-medium underline decoration-line decoration-2 underline-offset-4 hover:decoration-ink">
                Read the draft
              </summary>
              <p className="mt-3 max-w-prose rounded-xl bg-page p-4 leading-relaxed whitespace-pre-line">{result}</p>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
