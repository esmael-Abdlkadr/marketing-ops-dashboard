'use client';

import { Check } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/button';

const BEFORE =
  'Start the new year strong at Peak Cycling Studio with our new year class pack, 10 rides. Whether you are building new fitness habits or getting back on the bike, our studio is here to support you.';

export function LiveDraft() {
  const [date, setDate] = useState('');
  const [isDone, setIsDone] = useState(false);
  return (
    <div className="rounded-2xl bg-paper p-6 sm:p-9">
      <div className="text-lg leading-relaxed sm:text-xl">
        <p className="font-semibold">New year class pack, 10 rides</p>
        <p className="mt-3">{BEFORE}</p>
        <p className="mt-3">
          Visit us on{' '}
          <input
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setIsDone(false);
            }}
            placeholder="[date]"
            aria-label="The missing date"
            maxLength={30}
            className="w-36 rounded-lg border-2 border-front bg-front-wash px-2.5 py-0.5 font-semibold placeholder:text-front"
          />{' '}
          to get started and book your spot today.
        </p>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button disabled={!date.trim()} onClick={() => setIsDone(true)}>
          <Check aria-hidden />
          Mark as done
        </Button>
        <p className="text-soft" aria-live="polite">
          {isDone ? 'Done. On the real map, this storm gets smaller now.' : 'The AI did not know the date. You cannot finish before you fill it in.'}
        </p>
      </div>
    </div>
  );
}
