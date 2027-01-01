'use client';

import { AudioLines, Square } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/button';
import { AlertItem, AlertLine } from '@/components/map/alert-item';
import { dayName, TimeStrip } from '@/components/map/time-strip';
import { useReport } from '@/components/map/use-report';
import { WeatherMaker } from '@/components/map/weather-maker';
import { WeatherMap } from '@/components/map/weather-map';
import { colorAt } from '@/lib/colors';
import { areasOf, WEATHER_NAMES, type Area } from '@/lib/pressure';
import { alertsAt, forecast, FUTURE_DAYS, PAST_DAYS } from '@/lib/timeline';
import type { History } from '@/lib/types';
import { cn } from '@/lib/utils';

const LOOK_AGAIN_MS = 12_000;
const LOOKS = 50;
const COMING = 6;

export function buildTimeline(history: History) {
  return Array.from({ length: PAST_DAYS + FUTURE_DAYS + 1 }, (_, index) => {
    const days = index - PAST_DAYS;
    return { days, areas: areasOf(history.clients, alertsAt(history, days)) };
  });
}

function useFreshData() {
  const router = useRouter();
  useEffect(() => {
    let left = LOOKS;
    const timer = setInterval(() => {
      if (left-- === 0) clearInterval(timer);
      else if (document.visibilityState === 'visible') router.refresh();
    }, LOOK_AGAIN_MS);
    return () => clearInterval(timer);
  }, [router]);
}

function headline(areas: Area[], days: number): string {
  const [worst] = areas;
  const isCalm = worst.pressure >= 1016;
  if (days === 0) return isCalm ? 'All clear today.' : `${worst.name} needs you first.`;
  if (days > 0) return `${dayName(days)}, if nobody acts.`;
  return `${dayName(days)}.`;
}

export function Board({ history, webhookKey }: { history: History; webhookKey: string }) {
  useFreshData();
  const report = useReport();
  const [days, setDays] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const timeline = useMemo(() => buildTimeline(history), [history]);
  const coming = useMemo(() => forecast(history), [history]);

  const { areas } = timeline[days + PAST_DAYS];
  const sorted = areas.toSorted((a, b) => a.pressure - b.pressure);
  const shown = sorted.filter(({ id, alerts }) => (selected ? id === selected : alerts.length > 0));
  const today = new Set(timeline[PAST_DAYS].areas.flatMap(({ alerts }) => alerts.map(({ id, level }) => `${id}:${level}`)));

  function play() {
    setDays(0);
    setSelected(null);
    void report.start();
  }

  return (
    <div className="lg:grid lg:h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_27rem] 2xl:grid-cols-[minmax(0,1fr)_34rem]">
      <div className="flex min-h-0 flex-col">
        <div className="relative h-[34rem] min-h-0 lg:h-auto lg:flex-1">
          <WeatherMap
            areas={areas}
            selected={selected}
            lit={report.line?.clients ?? null}
            onSelect={(id) => setSelected(selected === id ? null : id)}
            className="h-full"
          />
          {report.line && (
            <div className="absolute inset-x-4 bottom-4 flex justify-center" aria-live="polite">
              <p className="max-w-3xl rounded-2xl bg-ink px-6 py-4 text-center text-lg leading-snug font-medium text-paper sm:text-xl">
                {report.line.text}
              </p>
            </div>
          )}
        </div>
        <TimeStrip timeline={timeline} days={days} onChange={setDays} />
      </div>

      <aside className="bg-paper lg:min-h-0 lg:overflow-y-auto lg:border-l">
        <div className="px-5 pt-6 pb-5 sm:px-6">
          <h1 className="text-3xl font-bold 2xl:text-4xl">{headline(sorted, days)}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {days !== 0 ? (
              <Button onClick={() => setDays(0)}>Back to today</Button>
            ) : report.line ? (
              <Button onClick={report.stop}>
                <Square aria-hidden />
                Stop the report
              </Button>
            ) : (
              <Button onClick={play} busy={report.busy}>
                {!report.busy && <AudioLines aria-hidden />}
                {report.busy ? 'Writing the report' : 'Play the morning report'}
              </Button>
            )}
            {selected && (
              <Button look="plain" onClick={() => setSelected(null)}>
                Show all clients
              </Button>
            )}
          </div>
          {report.brief && days === 0 && (
            <details className="mt-4">
              <summary className="w-fit font-medium underline decoration-line decoration-2 underline-offset-4 hover:decoration-ink">
                Read the report
              </summary>
              <div className="mt-3 space-y-2 leading-relaxed">
                {report.brief.lines.map(({ text }) => (
                  <p key={text} className={cn(report.line?.text === text && 'rounded bg-sun')}>
                    {text}
                  </p>
                ))}
                {report.brief.author === 'rules' && (
                  <p className="text-soft">The AI was busy, so simple rules wrote this one.</p>
                )}
              </div>
            </details>
          )}
        </div>

        {shown.length === 0 && <p className="border-t px-5 py-6 text-soft sm:px-6">Nothing needs your attention.</p>}
        {shown.map(({ id, name, pressure, weather, alerts }) => (
          <section key={id} className="border-t px-5 py-5 sm:px-6">
            <div className="mb-4 flex items-center gap-3">
              <span aria-hidden className="size-4 rounded-full ring-1 ring-ink/25" style={{ background: colorAt(pressure) }} />
              <h2 className="min-w-0 flex-1 text-xl font-semibold">
                <Link href={`/clients/${id}`} className="decoration-2 underline-offset-4 hover:underline">
                  {name}
                </Link>
              </h2>
              <span className="text-soft tabular-nums">
                {WEATHER_NAMES[weather]}, {pressure}
              </span>
            </div>
            <ul className="space-y-5">
              {alerts.map((alert) => (
                <li key={`${alert.id}:${alert.level}`}>
                  {days === 0 ? (
                    <AlertItem alert={alert} />
                  ) : (
                    <AlertLine alert={alert}>
                      {days > 0 && !today.has(`${alert.id}:${alert.level}`) && (
                        <p className="mt-0.5 font-medium text-front">New since today</p>
                      )}
                    </AlertLine>
                  )}
                </li>
              ))}
              {alerts.length === 0 && <li className="text-soft">No open problem.</li>}
            </ul>
          </section>
        ))}

        {days === 0 && !selected && coming.length > 0 && (
          <section className="border-t px-5 py-6 sm:px-6">
            <h2 className="text-xl font-semibold">What comes next</h2>
            <p className="mt-1.5 mb-3 leading-snug text-soft">Counted from your own numbers, if nobody acts.</p>
            <ul>
              {coming.slice(0, COMING).map((alert) => (
                <li key={`${alert.id}:${alert.level}`}>
                  <button
                    type="button"
                    onClick={() => setDays(alert.days)}
                    className="-mx-2 flex w-[calc(100%+1rem)] gap-4 rounded-lg px-2 py-2 text-left hover:bg-wash"
                  >
                    <span className="w-20 shrink-0 font-medium">{dayName(alert.days)}</span>
                    <span className="min-w-0 leading-snug">
                      {alert.title}
                      <span className="block text-soft">{alert.client}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {days === 0 && <WeatherMaker history={history} webhookKey={webhookKey} />}
      </aside>
    </div>
  );
}
