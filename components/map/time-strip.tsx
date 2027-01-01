'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/button';
import { inDays } from '@/lib/brief';
import { colorAt } from '@/lib/colors';
import { WEATHER_NAMES, type Area } from '@/lib/pressure';
import { FUTURE_DAYS, PAST_DAYS } from '@/lib/timeline';
import { cn } from '@/lib/utils';

const STEP_MS = 620;
const ROWS = 6;

export type Day = { days: number; areas: Area[] };

export function dayName(days: number): string {
  if (days >= 0) return days === 0 ? 'Today' : `${inDays(days)[0].toUpperCase()}${inDays(days).slice(1)}`;
  return days === -1 ? 'Yesterday' : `${-days} days ago`;
}

export function TimeStrip({ timeline, days, onChange }: { timeline: Day[]; days: number; onChange: (days: number) => void }) {
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      if (days >= FUTURE_DAYS) setIsPlaying(false);
      else onChange(days + 1);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, days, onChange]);

  function toggle() {
    if (!isPlaying) onChange(days >= FUTURE_DAYS || days === 0 ? -PAST_DAYS : days);
    setIsPlaying(!isPlaying);
  }

  const lowest = (id: string) =>
    Math.min(...timeline.map(({ areas }) => areas.find((area) => area.id === id)?.pressure ?? Infinity));
  const shown = timeline[0].areas.toSorted((a, b) => lowest(a.id) - lowest(b.id)).slice(0, ROWS);
  const column = `calc((100% / ${timeline.length}) * ${days + PAST_DAYS})`;

  return (
    <div className="flex items-start gap-3 bg-paper px-4 py-4 sm:gap-5 sm:px-6">
      <Button
        look="dark"
        onClick={toggle}
        aria-label={isPlaying ? 'Pause' : 'Play three weeks'}
        title={isPlaying ? 'Pause' : 'Play three weeks'}
        className="size-11 px-0"
      >
        {isPlaying ? <Pause aria-hidden /> : <Play aria-hidden />}
      </Button>
      <div className="min-w-0 flex-1">
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] 2xl:grid-cols-[12rem_minmax(0,1fr)]">
          <ul className="hidden sm:block">
            {shown.map(({ id, name }) => (
              <li key={id} className="h-5 truncate text-[0.875rem] leading-5 text-soft">
                {name}
              </li>
            ))}
          </ul>
          <div className="relative">
            <div aria-hidden>
              {shown.map(({ id }) => (
                <div key={id} className="flex h-5 items-center gap-px">
                  {timeline.map((day) => {
                    const area = day.areas.find((candidate) => candidate.id === id);
                    return (
                      <span
                        key={day.days}
                        className={cn('h-4 flex-1', day.days > 0 && 'opacity-75')}
                        style={{ background: colorAt(area?.pressure ?? 1024) }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-y-0.5 rounded-sm ring-[2.5px] ring-ink transition-[left] duration-200"
              style={{ left: column, width: `calc(100% / ${timeline.length})` }}
            />
            <input
              type="range"
              min={-PAST_DAYS}
              max={FUTURE_DAYS}
              value={days}
              onChange={(event) => {
                setIsPlaying(false);
                onChange(Number(event.target.value));
              }}
              aria-label="Day on the map"
              aria-valuetext={`${dayName(days)}. ${timeline[days + PAST_DAYS].areas
                .map(({ name, weather }) => `${name}: ${WEATHER_NAMES[weather]}`)
                .join(', ')}`}
              className="absolute inset-0 size-full cursor-ew-resize opacity-0"
            />
          </div>
          <div className="relative mt-1.5 h-5 text-[0.875rem] text-soft sm:col-start-2">
            <span className="absolute left-0">2 weeks ago</span>
            <span
              className="absolute -translate-x-1/2 font-semibold text-ink"
              style={{ left: `${((PAST_DAYS + 0.5) / timeline.length) * 100}%` }}
            >
              Today
            </span>
            <span className="absolute right-0">In 7 days</span>
          </div>
        </div>
      </div>
    </div>
  );
}
