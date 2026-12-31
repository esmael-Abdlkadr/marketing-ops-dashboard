import { STAGE_NAMES, type Deal } from '@/lib/types';
import { countStages } from '@/lib/summary';
import { cn } from '@/lib/utils';

export function Pipeline({ deals }: { deals: Deal[] }) {
  const stages = countStages(deals);
  const largest = Math.max(1, ...stages.map(({ count }) => count));
  return (
    <ul className="space-y-2.5">
      {stages.map(({ stage, count }) => (
        <li key={stage} className="grid grid-cols-[6rem_1fr_1.5rem] items-center gap-3 text-sm">
          <span className="text-muted">{STAGE_NAMES[stage]}</span>
          <span className="h-2.5 rounded-full bg-soft">
            <span
              className={cn('block h-full rounded-full', stage === 'lost' ? 'bg-muted/50' : 'bg-primary')}
              style={{ width: `${(count / largest) * 100}%` }}
            />
          </span>
          <span className="text-right font-medium tabular-nums">{count}</span>
        </li>
      ))}
    </ul>
  );
}
