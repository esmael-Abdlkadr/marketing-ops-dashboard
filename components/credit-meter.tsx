import type { Credit } from '@/lib/types';
import { cn } from '@/lib/utils';

const NAMES = { image: 'Images', video: 'Videos', post: 'Posts' };

export function CreditMeter({ credits }: { credits: Credit[] }) {
  return (
    <ul className="space-y-4">
      {credits.map(({ kind, remaining, total }) => {
        const share = remaining / total;
        return (
          <li key={kind}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span>{NAMES[kind]}</span>
              <span className="tabular-nums text-muted">
                {remaining} of {total} left
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-soft">
              <div
                className={cn('h-full rounded-full', share <= 0.2 ? 'bg-watch' : 'bg-primary')}
                style={{ width: `${share * 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
