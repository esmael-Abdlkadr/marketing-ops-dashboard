import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClientReports } from '@/components/client-reports';
import { AlertItem } from '@/components/map/alert-item';
import { Block, Empty, WIDE } from '@/components/page';
import { PostTable } from '@/components/post-table';
import { TaskList } from '@/components/task-list';
import { colorAt, isDark } from '@/lib/colors';
import { listReports } from '@/lib/data/reports';
import { required } from '@/lib/env';
import { pageHistory, pageWorkspace } from '@/lib/page';
import { areasOf, WEATHER_NAMES } from '@/lib/pressure';
import { sign } from '@/lib/signing';
import { forClient, openDeals, timeAgo } from '@/lib/summary';
import { alertsAt, dailyUse, FUTURE_DAYS, PAST_DAYS, snapshotAt } from '@/lib/timeline';
import { STAGE_NAMES, type Credit, type Deal, type History } from '@/lib/types';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Client' };

const CREDIT_NAMES = { image: 'Images', video: 'Videos', post: 'Posts' };

export default async function ClientPage({ params }: PageProps<'/clients/[id]'>) {
  const [{ id }, workspace, history] = await Promise.all([params, pageWorkspace(), pageHistory()]);
  const client = history.clients.find((candidate) => candidate.id === id);
  if (!client) notFound();

  const snapshot = forClient(snapshotAt(history, history.now), id);
  const reports = await listReports(workspace.id, id);
  const days = Array.from({ length: PAST_DAYS + FUTURE_DAYS + 1 }, (_, index) => index - PAST_DAYS);
  const pressures = days.map((day) => areasOf([client], alertsAt(history, day))[0].pressure);
  const [{ pressure, weather, alerts }] = areasOf([client], alertsAt(history, 0));

  return (
    <>
      <header style={{ background: colorAt(pressure) }} className={isDark(pressure) ? 'text-white' : 'text-ink'}>
        <div className={cn(WIDE, 'pt-5 pb-7')}>
          <Link href="/map" className="inline-flex items-center gap-1.5 rounded font-medium underline-offset-4 hover:underline">
            <ArrowLeft className="size-4" aria-hidden />
            All clients
          </Link>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div>
              <h1 className="text-4xl font-bold sm:text-6xl">{client.name}</h1>
              <p className="mt-2 text-xl tabular-nums">
                {WEATHER_NAMES[weather]}, {pressure}
              </p>
            </div>
            <Barograph days={days} pressures={pressures} />
          </div>
        </div>
      </header>

      <div className={cn(WIDE, 'grid items-start gap-5 pt-5 pb-16 lg:grid-cols-2 2xl:grid-cols-3')}>
        <Block title="What to do" note={alerts.length > 0 && `${alerts.length} open`}>
          {alerts.length === 0 ? (
            <Empty>Nothing needs your attention.</Empty>
          ) : (
            <ul className="space-y-5">
              {alerts.map((alert) => (
                <li key={`${alert.id}:${alert.level}`}>
                  <AlertItem alert={alert} />
                </li>
              ))}
            </ul>
          )}
        </Block>
        <div className="grid gap-5">
          <Block title="Credits">
            <Credits credits={snapshot.credits} history={history} />
          </Block>
          <Block title="Open deals" note={`${openDeals(snapshot.deals).length} open`}>
            <Deals deals={openDeals(snapshot.deals)} now={history.now} />
          </Block>
        </div>
        <div className="grid gap-5 lg:col-span-2 lg:grid-cols-2 2xl:col-span-1 2xl:grid-cols-1">
          <Block title="Weekly report">
            <ClientReports
              clientId={id}
              reports={reports.map(({ id: report, created_at }) => ({
                id: report,
                path: `/r/${sign('report', report, required('APP_SECRET'))}`,
                made: timeAgo(created_at),
              }))}
            />
          </Block>
          <Block title="Leads" note={`${snapshot.leads.length} in total`}>
            {snapshot.leads.length === 0 && <Empty>No leads yet.</Empty>}
            <ul className="divide-y">
              {snapshot.leads.slice(0, 8).map(({ id: lead, name, source, created_at }) => (
                <li key={lead} className="flex justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                  <span className="min-w-0">
                    <span className="font-medium">{name}</span>
                    <span className="text-soft"> from {source}</span>
                  </span>
                  <span className="whitespace-nowrap text-soft">{timeAgo(created_at, history.now.getTime())}</span>
                </li>
              ))}
            </ul>
          </Block>
        </div>
        <Block title="Posts" className="lg:col-span-2">
          <PostTable posts={snapshot.posts} />
        </Block>
        <Block title="Tasks" className="lg:col-span-2 2xl:col-span-1">
          <TaskList tasks={snapshot.tasks} />
        </Block>
      </div>
    </>
  );
}

function Barograph({ days, pressures }: { days: number[]; pressures: number[] }) {
  const [width, height] = [440, 96];
  const x = (index: number) => 6 + (index / (days.length - 1)) * (width - 12);
  const y = (pressure: number) => 8 + ((1032 - pressure) / 68) * (height - 16);
  const line = (from: number, to: number) =>
    pressures
      .slice(from, to + 1)
      .map((pressure, index) => `${index === 0 ? 'M' : 'L'}${x(from + index).toFixed(1)} ${y(pressure).toFixed(1)}`)
      .join('');
  return (
    <figure className="w-full max-w-md">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Pressure from 14 days ago to 7 days ahead">
        <line x1={x(PAST_DAYS)} x2={x(PAST_DAYS)} y1="2" y2={height - 2} stroke="currentColor" strokeOpacity="0.45" />
        <path d={line(0, PAST_DAYS)} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d={line(PAST_DAYS, days.length - 1)} fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" />
        <circle cx={x(PAST_DAYS)} cy={y(pressures[PAST_DAYS])} r="5.5" fill="currentColor" />
      </svg>
      <figcaption className="relative mt-1 h-6 text-[0.9375rem]">
        <span className="absolute left-0">2 weeks ago</span>
        <span className="absolute -translate-x-1/2 font-semibold" style={{ left: `${(PAST_DAYS / (days.length - 1)) * 100}%` }}>
          Today
        </span>
        <span className="absolute right-0">In 7 days</span>
      </figcaption>
    </figure>
  );
}

function Credits({ credits, history }: { credits: Credit[]; history: History }) {
  return (
    <ul className="space-y-5">
      {credits.map(({ client_id, kind, remaining, total }) => {
        const use = dailyUse(history, client_id, kind);
        const left = use > 0 ? Math.ceil(remaining / use) : null;
        return (
          <li key={kind}>
            <div className="flex justify-between gap-4">
              <span className="font-medium">{CREDIT_NAMES[kind]}</span>
              <span className="tabular-nums">
                {remaining} of {total}
              </span>
            </div>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-wash">
              <div
                className={cn('h-full rounded-full', remaining / total <= 0.2 ? 'bg-front' : 'bg-calm')}
                style={{ width: `${(remaining / total) * 100}%` }}
              />
            </div>
            <p className="mt-1.5 text-soft">
              {remaining === 0
                ? 'Nothing left.'
                : left === null
                  ? 'Not used in the last two weeks.'
                  : `Enough for about ${left} ${left === 1 ? 'day' : 'days'} at the speed of the last two weeks.`}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

function Deals({ deals, now }: { deals: Deal[]; now: Date }) {
  if (deals.length === 0) return <Empty>No open deals.</Empty>;
  return (
    <ul className="divide-y">
      {deals.map(({ deal_id, stage, moved_at }) => (
        <li key={deal_id} className="flex justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
          <span>
            <span className="font-medium">{deal_id}</span>
            <span className="text-soft"> in {STAGE_NAMES[stage].toLowerCase()}</span>
          </span>
          <span className="text-soft">{timeAgo(moved_at, now.getTime())}</span>
        </li>
      ))}
    </ul>
  );
}
