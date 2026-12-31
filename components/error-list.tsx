import { Empty } from '@/components/card';
import { ResolveButton } from '@/components/resolve-button';
import { Tag } from '@/components/tag';
import { timeAgo } from '@/lib/summary';
import type { SystemError } from '@/lib/types';

const SOURCES: Record<string, string> = { ghl: 'GoHighLevel', n8n: 'n8n', ai: 'AI', tasks: 'Tasks' };

export function ErrorList({ errors }: { errors: SystemError[] }) {
  if (errors.length === 0) return <Empty>No errors. Everything works.</Empty>;
  return (
    <ul className="divide-y">
      {errors.map(({ id, source, client, message, created_at, resolved_at }) => (
        <li key={id} className="flex items-start justify-between gap-4 px-5 py-3.5 text-sm">
          <div className="min-w-0">
            <p className="font-medium break-words">{message}</p>
            <p className="text-muted">
              {[SOURCES[source] ?? source, client, timeAgo(created_at)].filter(Boolean).join(', ')}
            </p>
          </div>
          {resolved_at ? <Tag tone="good">Solved</Tag> : <ResolveButton id={id} />}
        </li>
      ))}
    </ul>
  );
}
