import { Empty } from '@/components/card';
import { timeAgo } from '@/lib/summary';
import type { Lead } from '@/lib/types';

export function LeadList({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) return <Empty>No leads yet.</Empty>;
  return (
    <ul className="divide-y">
      {leads.map(({ id, name, client, source, created_at }) => (
        <li key={id} className="flex items-baseline justify-between gap-4 px-5 py-3 text-sm">
          <div className="min-w-0">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-muted">
              {client}, from {source}
            </p>
          </div>
          <span className="whitespace-nowrap text-muted">{timeAgo(created_at)}</span>
        </li>
      ))}
    </ul>
  );
}
