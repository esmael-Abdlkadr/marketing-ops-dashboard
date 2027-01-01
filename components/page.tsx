import { cn } from '@/lib/utils';

export const WIDE = 'mx-auto w-full max-w-[120rem] px-4 sm:px-8 2xl:px-14';

export function Page({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={cn(WIDE, 'pt-8 pb-16 sm:pt-12')}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
        {action}
      </div>
      {children}
    </div>
  );
}

export function Block({
  title,
  note,
  className,
  children,
}: {
  title: string;
  note?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn('min-w-0 rounded-2xl bg-paper p-5 sm:p-7', className)}>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-2xl font-semibold">{title}</h2>
        {note && <div className="text-soft">{note}</div>}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-soft">{children}</p>;
}
