import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { PrintButton } from '@/components/print-button';
import { percent } from '@/lib/alerts';
import type { Figure } from '@/lib/client-report';
import { readPublicReport } from '@/lib/data/reports';
import { required } from '@/lib/env';
import { verify } from '@/lib/signing';

const findReport = cache(async (token: string) => {
  const id = verify('report', decodeURIComponent(token), required('APP_SECRET'));
  return id ? readPublicReport(id) : null;
});

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });

export async function generateMetadata({ params }: PageProps<'/r/[token]'>): Promise<Metadata> {
  const report = await findReport((await params).token);
  return { title: report ? `${report.client}, weekly report` : 'Report', robots: { index: false } };
}

function change({ now, before }: Figure): string {
  if (now === before) return 'the same as the week before';
  return `${Math.abs(now - before).toLocaleString('en')} ${now > before ? 'more' : 'fewer'} than the week before`;
}

export default async function ReportPage({ params }: PageProps<'/r/[token]'>) {
  const report = await findReport((await params).token);
  if (!report) notFound();
  const { client, from, to, intro, figures, won, moved, best, work } = report;

  return (
    <div className="min-h-dvh bg-[#c7e9e9] px-4 py-6 sm:py-14 print:bg-white print:p-0">
      <main className="mx-auto max-w-4xl rounded-3xl bg-paper px-6 py-9 sm:px-14 sm:py-14 print:p-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <p className="text-lg text-soft">
            {day.format(new Date(from))} to {day.format(new Date(to))}
          </p>
          <PrintButton />
        </div>
        <h1 className="mt-3 text-4xl font-bold sm:text-6xl">{client}</h1>
        <p className="mt-6 max-w-[56ch] text-xl leading-relaxed sm:text-2xl">{intro}</p>

        <dl className="mt-10 grid gap-x-10 gap-y-7 border-y py-8 sm:grid-cols-2">
          {figures.map((figure) => (
            <div key={figure.name} className="flex flex-col-reverse justify-end">
              <dd className="text-5xl font-bold tracking-[-0.03em] tabular-nums">
                {figure.now.toLocaleString('en')}
                <span className="block text-base font-normal tracking-normal text-soft">{change(figure)}</span>
              </dd>
              <dt className="text-lg font-semibold">{figure.name}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          {best && (
            <section>
              <h2 className="text-2xl font-semibold">Best post</h2>
              <p className="mt-3 text-lg">“{best.title}”</p>
              <p className="mt-1 text-soft">
                {best.platform}, {best.views.toLocaleString('en')} views, {percent(best.engagement)} engagement
              </p>
            </section>
          )}
          {(won.length > 0 || moved.length > 0) && (
            <section>
              <h2 className="text-2xl font-semibold">Deals</h2>
              <ul className="mt-3 space-y-1.5 text-lg">
                {won.map((deal) => (
                  <li key={deal}>{deal} was won</li>
                ))}
                {moved.map(({ deal, stage }) => (
                  <li key={deal}>
                    {deal} moved to {stage.toLowerCase()}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {work.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold">What we wrote</h2>
              <ul className="mt-3 space-y-1.5 text-lg">
                {work.map(({ kind, topic }) => (
                  <li key={topic}>
                    {topic} <span className="text-soft">({kind.toLowerCase()})</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
