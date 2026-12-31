import { cn } from '@/lib/utils';

type CardProps = { title: string; note?: React.ReactNode; flush?: boolean; className?: string; children: React.ReactNode };

export function Card({ title, note, flush = false, className, children }: CardProps) {
  return (
    <section className={cn('min-w-0 overflow-hidden rounded-xl border bg-card', className)}>
      <div className="flex items-baseline justify-between gap-4 px-5 pt-4 pb-3">
        <h2 className="font-semibold">{title}</h2>
        {note && <div className="text-sm text-muted">{note}</div>}
      </div>
      <div className={flush ? 'border-t' : 'px-5 pb-5'}>{children}</div>
    </section>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-4 text-sm text-muted">{children}</p>;
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {children}
    </div>
  );
}

export function Numbers({ items }: { items: { name: string; value: string | number; note?: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-line lg:grid-cols-4">
      {items.map(({ name, value, note }) => (
        <div key={name} className="bg-card px-5 py-4">
          <dt className="text-sm text-muted">{name}</dt>
          <dd className="mt-0.5 text-2xl font-semibold tabular-nums">{value}</dd>
          {note && <dd className="text-xs text-muted">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
