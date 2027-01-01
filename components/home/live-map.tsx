'use client';

import { useMemo, useState } from 'react';
import { buildTimeline } from '@/components/map/board';
import { dayName, TimeStrip } from '@/components/map/time-strip';
import { WeatherMap } from '@/components/map/weather-map';
import { PAST_DAYS } from '@/lib/timeline';
import type { History } from '@/lib/types';

export function LiveMap({ history }: { history: History }) {
  const [days, setDays] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const timeline = useMemo(() => buildTimeline(history), [history]);
  const { areas } = timeline[days + PAST_DAYS];
  const worst = areas.find(({ id }) => id === selected) ?? areas.toSorted((a, b) => a.pressure - b.pressure)[0];

  return (
    <div className="flex min-h-0 flex-col">
      <div className="relative h-[30rem] lg:h-auto lg:min-h-[30rem] lg:flex-1">
        <WeatherMap
          areas={areas}
          selected={selected}
          onSelect={(id) => setSelected(selected === id ? null : id)}
          className="h-full"
        />
      </div>
      <p className="bg-ink px-4 py-3 text-paper sm:px-6" aria-live="polite">
        <strong className="font-semibold">
          {dayName(days)}, {worst.name}:
        </strong>{' '}
        {worst.alerts.length === 0 ? 'no open problem' : worst.alerts.map(({ title }) => title.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase())).slice(0, 3).join(', ')}.
      </p>
      <TimeStrip timeline={timeline} days={days} onChange={setDays} />
    </div>
  );
}
