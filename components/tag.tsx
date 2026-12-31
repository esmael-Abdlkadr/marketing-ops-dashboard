import { cn } from '@/lib/utils';

const TONES = {
  good: 'bg-primary-soft text-primary',
  watch: 'bg-watch-soft text-watch',
  urgent: 'bg-urgent-soft text-urgent',
  quiet: 'bg-soft text-muted',
};

export type Tone = keyof typeof TONES;

export function Tag({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={cn('inline-block rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap', TONES[tone])}>
      {children}
    </span>
  );
}
