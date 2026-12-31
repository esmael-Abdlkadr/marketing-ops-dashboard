import { Empty } from '@/components/card';
import { Tag, type Tone } from '@/components/tag';
import { timeAgo } from '@/lib/summary';
import { TASK_NAMES, type Task, type TaskStatus } from '@/lib/types';

const STATUS: Record<TaskStatus, { tone: Tone; name: string }> = {
  queued: { tone: 'quiet', name: 'Waiting' },
  in_progress: { tone: 'watch', name: 'Working' },
  completed: { tone: 'good', name: 'Done' },
  failed: { tone: 'urgent', name: 'Failed' },
};

export function TaskList({ tasks }: { tasks: Task[] }) {
  if (tasks.length === 0) return <Empty>No tasks yet.</Empty>;
  return (
    <ul className="divide-y">
      {tasks.map(({ id, client, task_type, topic, status, result, started_at }) => (
        <li key={id} className="px-5 py-3.5 text-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-medium">{topic}</p>
              <p className="text-muted">
                {TASK_NAMES[task_type]} for {client}, {timeAgo(started_at)}
              </p>
            </div>
            <Tag tone={STATUS[status].tone}>{STATUS[status].name}</Tag>
          </div>
          {result && (
            <details className="mt-2">
              <summary className="w-fit cursor-pointer font-medium text-primary">Read the draft</summary>
              <p className="mt-2 max-w-prose rounded-lg bg-background p-4 leading-relaxed whitespace-pre-line">{result}</p>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
