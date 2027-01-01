'use client';

import { ArrowRight, Download, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/button';
import { sharePicture } from '@/components/game/share';
import { WeatherMap } from '@/components/map/weather-map';
import { colorAt } from '@/lib/colors';
import {
  CLIENTS,
  hasLeft,
  HOURS,
  isOver,
  isSoon,
  lookAhead,
  newGame,
  openJobs,
  play,
  playOut,
  price,
  score,
  worstFirst,
  type Game,
  type Job,
} from '@/lib/game';
import { weatherOf } from '@/lib/pressure';
import { useAction } from '@/lib/use-action';
import { cn } from '@/lib/utils';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function SevenDays({ number }: { number: number }) {
  const [game, setGame] = useState(() => newGame(number));
  const over = isOver(game);
  const areas = game.pressures.map((pressure, index) => ({
    id: String(index),
    name: hasLeft(pressure) ? `${CLIENTS[index]} left you` : CLIENTS[index],
    pressure,
    weather: weatherOf(pressure),
    alerts: [],
  }));

  return (
    <div className="lg:grid lg:h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_29rem] 2xl:grid-cols-[minmax(0,1fr)_36rem]">
      <div className="flex min-h-0 flex-col">
        <WeatherMap areas={areas} className="h-72 lg:h-auto lg:flex-1" />
        <ol className="grid grid-cols-7 gap-1 bg-paper px-4 py-4 sm:px-6" aria-label="The week">
          {DAYS.map((name, day) => {
            const after = game.history[day + 1];
            return (
              <li key={name} aria-current={day === game.day ? 'step' : undefined} className="text-center">
                <div className={cn('grid gap-px overflow-hidden rounded', day === game.day && 'ring-[2.5px] ring-ink')}>
                  {CLIENTS.map((client, index) => (
                    <span
                      key={client}
                      className="h-3.5 bg-wash"
                      style={after && { background: colorAt(after[index]) }}
                    />
                  ))}
                </div>
                <span className={cn('mt-1.5 block text-[0.9375rem] text-soft', day === game.day && 'font-semibold text-ink')}>
                  <span className="sm:hidden">{name.slice(0, 2)}</span>
                  <span className="hidden sm:inline">{name}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <aside className="bg-paper px-5 py-6 sm:px-7 lg:min-h-0 lg:overflow-y-auto lg:border-l">
        {over ? (
          <Result number={number} game={game} onAgain={() => setGame(newGame(number))} />
        ) : (
          <Today game={game} onPlay={(move) => setGame(play(game, move))} />
        )}
      </aside>
    </div>
  );
}

function Today({ game, onPlay }: { game: Game; onPlay: (move: Parameters<typeof play>[1]) => void }) {
  const jobs = openJobs(game);
  const now = jobs.filter((job) => !isSoon(game, job));
  const soon = jobs.filter((job) => isSoon(game, job));
  return (
    <>
      <h1 className="text-3xl font-bold 2xl:text-4xl">{DAYS[game.day]}</h1>
      {game.day === 0 && game.done.length === 0 && (
        <p className="mt-3 leading-snug text-soft">
          Keep three clients happy for seven days. You have {HOURS} hours a day. Every open problem costs pressure each
          night, and at 964 the client leaves. Before a problem arrives, it takes 1 hour less.
        </p>
      )}
      <div className="sticky top-0 z-10 -mx-2 mt-3 flex items-center justify-between gap-4 bg-paper px-2 py-3">
        <p className="flex items-center gap-2.5 font-semibold whitespace-nowrap" aria-live="polite">
          <span className="flex gap-1" aria-hidden>
            {Array.from({ length: HOURS }, (_, hour) => (
              <span key={hour} className={cn('h-6 w-2.5 rounded-sm sm:w-3.5', hour < game.hours ? 'bg-ink' : 'bg-wash')} />
            ))}
          </span>
          {game.hours} {game.hours === 1 ? 'hour' : 'hours'} left
        </p>
        <Button onClick={() => onPlay({ type: 'sleep' })}>
          End the day
          <ArrowRight aria-hidden />
        </Button>
      </div>
      <JobList title="Open now" empty="Nothing is wrong today." jobs={now} game={game} onPlay={onPlay} />
      <JobList title="On its way" empty="Nothing in the next 2 days." jobs={soon} game={game} onPlay={onPlay} />
    </>
  );
}

function JobList({
  title,
  empty,
  jobs,
  game,
  onPlay,
}: {
  title: string;
  empty: string;
  jobs: Job[];
  game: Game;
  onPlay: (move: Parameters<typeof play>[1]) => void;
}) {
  return (
    <section className="mt-5">
      <h2 className="text-xl font-semibold">{title}</h2>
      {jobs.length === 0 && <p className="mt-1.5 text-soft">{empty}</p>}
      <ul className="mt-1 divide-y">
        {jobs.map((job) => {
          const hours = price(game, job);
          const isLate = !isSoon(game, job);
          return (
            <li key={job.id} className="flex items-center gap-4 py-3">
              <div className="min-w-0 flex-1 leading-snug">
                <p className="font-semibold">{isLate ? job.now : job.soon}</p>
                <p className="text-soft">
                  {CLIENTS[job.client]},{' '}
                  <span className={cn(isLate && 'font-medium text-front')}>
                    {isLate ? `−${job.drop} tonight` : `${DAYS[job.day]}, −${job.drop} a night`}
                  </span>
                </p>
              </div>
              <Button
                look="plain"
                size="small"
                disabled={hours > game.hours}
                onClick={() => onPlay({ type: 'do', id: job.id })}
                aria-label={`${isLate ? 'Fix' : 'Prevent'}: ${isLate ? job.now : job.soon}, ${CLIENTS[job.client]}, ${hours} hours`}
              >
                {isLate ? 'Fix' : 'Prevent'}, {hours} h
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Result({ number, game, onAgain }: { number: number; game: Game; onAgain: () => void }) {
  const players = useMemo(() => {
    const start = newGame(number);
    return [
      { name: 'You', value: score(game) },
      { name: 'A robot that looks ahead', value: score(playOut(start, lookAhead)) },
      { name: 'A robot that fixes the worst first', value: score(playOut(start, worstFirst)) },
    ];
  }, [number, game]);
  const [you, ahead, worst] = players;
  const kept = game.pressures.filter((pressure) => !hasLeft(pressure)).length;
  const early = game.done.filter((done) => done.early).length;
  const title =
    you.value >= ahead.value && you.value >= worst.value
      ? 'You beat both robots.'
      : you.value >= Math.min(ahead.value, worst.value)
        ? 'You beat one robot.'
        : 'The robots won this time.';
  const download = useAction(async () => {
    const picture = await sharePicture({
      number,
      pressures: game.pressures,
      line: `${title} ${kept} of 3 clients stayed. Average pressure ${you.value}.`,
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(picture);
    link.download = `seven-days-${number}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  return (
    <>
      <h1 className="text-3xl font-bold 2xl:text-4xl">{title}</h1>
      <p className="mt-3 text-lg leading-snug">
        {kept} of 3 clients stayed. You stopped {early} {early === 1 ? 'problem' : 'problems'} before {early === 1 ? 'it' : 'they'} arrived.
      </p>
      <h2 className="mt-8 text-xl font-semibold">Average pressure on Sunday night</h2>
      <ol className="mt-4 space-y-4">
        {players.map(({ name, value }) => (
          <li key={name}>
            <div className="mb-1.5 flex items-baseline justify-between gap-4">
              <span className={cn(name === 'You' && 'text-xl font-semibold')}>{name}</span>
              <span className={cn('tabular-nums', name === 'You' && 'text-xl font-semibold')}>{value}</span>
            </div>
            <div className="h-3.5 rounded-full bg-wash">
              <div
                className={cn('h-full rounded-full', name === 'You' ? 'bg-ink' : 'bg-calm/70')}
                style={{ width: `${Math.max(2, ((value - 964) / (1032 - 964)) * 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-wrap gap-2">
        <Button onClick={onAgain}>
          <RotateCcw aria-hidden />
          Play again
        </Button>
        <Button look="plain" onClick={download.run} busy={download.busy}>
          {!download.busy && <Download aria-hidden />}
          Save the picture
        </Button>
      </div>
      <p className="mt-6 text-soft">Everybody gets the same game today. A new one comes every day.</p>
    </>
  );
}
