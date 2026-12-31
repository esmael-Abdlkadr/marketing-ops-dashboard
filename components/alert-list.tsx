import Link from 'next/link';
import { Empty } from '@/components/card';
import { Tag, type Tone } from '@/components/tag';
import type { Alert } from '@/lib/alerts';

const LEVELS: Record<Alert['level'], { tone: Tone; name: string }> = {
  urgent: { tone: 'urgent', name: 'Urgent' },
  watch: { tone: 'watch', name: 'Watch' },
  good: { tone: 'good', name: 'Good news' },
};

export function AlertList({ alerts }: { alerts: Alert[] }) {
  if (alerts.length === 0) return <Empty>Nothing needs your attention.</Empty>;
  return (
    <ul className="divide-y">
      {alerts.map(({ id, level, client, client_id, title, reason }) => (
        <li key={id} className="grid grid-cols-[5.5rem_1fr] gap-x-3 px-5 py-3 text-sm">
          <span>
            <Tag tone={LEVELS[level].tone}>{LEVELS[level].name}</Tag>
          </span>
          <div className="min-w-0">
            <p className="font-medium">{title}</p>
            <p className="text-muted">
              {client_id ? (
                <Link href={`/clients/${client_id}`} className="underline-offset-2 hover:underline">
                  {client}
                </Link>
              ) : (
                client
              )}
              . {reason}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
