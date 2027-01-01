'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Wind } from '@/components/map/wind';
import { colorAt, isDark, LEVELS, LOWEST_COLOR } from '@/lib/colors';
import { contours, placeCentres, toPath, type Centre, type Level } from '@/lib/contours';
import { WEATHER_NAMES, type Area } from '@/lib/pressure';
import { cn } from '@/lib/utils';

const START = { width: 1280, height: 620 };
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState(START);
  useIsoLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = node;
      if (width > 0 && height > 0) setSize({ width, height });
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [ref]);
  return size;
}

function useGliding(target: number[]): number[] {
  const [shown, setShown] = useState(target);
  const latest = useRef(target);
  const key = target.join();

  useEffect(() => {
    const goal = key === '' ? [] : key.split(',').map(Number);
    if (goal.length !== latest.current.length || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      latest.current = goal;
      const frame = requestAnimationFrame(() => setShown(goal));
      return () => cancelAnimationFrame(frame);
    }
    let frame = 0;
    let before = performance.now();
    const move = (now: number) => {
      const share = 1 - Math.exp(-(now - before) / 190);
      before = now;
      const next = latest.current.map((value, index) => value + (goal[index] - value) * share);
      const isThere = next.every((value, index) => Math.abs(value - goal[index]) < 0.15);
      latest.current = isThere ? goal : next;
      setShown(latest.current);
      if (!isThere) frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return shown.length === target.length ? shown : target;
}

type Mark = { pressure: number; x: number; y: number };

function placeMarks(levels: Level[], centres: Centre[], { width, height }: typeof START): Mark[] {
  const marks: Mark[] = [];
  const isFree = (x: number, y: number) =>
    x > 40 &&
    y > 24 &&
    x < width - 40 &&
    y < height - 24 &&
    !centres.some((centre) => Math.abs(centre.x - x) < 125 && Math.abs(centre.y - y) < 72) &&
    !marks.some((mark) => Math.abs(mark.x - x) < 44 && Math.abs(mark.y - y) < 20);

  for (const { pressure, rings } of levels) {
    for (const ring of rings) {
      if (pressure % 8 !== 0 || ring.length < 26) continue;
      for (let step = 0; step < 12; step++) {
        const [x, y] = ring[Math.floor((ring.length * (0.18 + step * 0.077)) % ring.length)];
        if (!isFree(x, y)) continue;
        marks.push({ pressure, x, y });
        break;
      }
    }
  }
  return marks;
}

type Props = {
  areas: Area[];
  selected?: string | null;
  lit?: string[] | null;
  onSelect?: (id: string) => void;
  className?: string;
};

export function WeatherMap({ areas, selected = null, lit = null, onSelect, className }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const size = useSize(frame);
  const pressures = useGliding(areas.map(({ pressure }) => pressure));
  const places = useMemo(() => placeCentres(areas.length, size), [areas.length, size]);
  const centres: Centre[] = places.map((place, index) => ({ ...place, pressure: pressures[index] }));
  const wind = useRef<Centre[]>(centres);
  useEffect(() => {
    wind.current = centres;
  });

  const levels = contours(centres, size, Math.max(9, size.width / 110), LEVELS);

  return (
    <div
      ref={frame}
      className={cn('relative isolate overflow-hidden', className)}
      style={{ background: LOWEST_COLOR }}
    >
      <svg viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full">
        {levels.map(({ pressure, rings }) => (
          <path
            key={pressure}
            d={toPath(rings)}
            fill={colorAt(pressure)}
            fillRule="evenodd"
            stroke={isDark(pressure) ? '#ffffff' : '#13203a'}
            strokeOpacity={pressure % 8 === 0 ? 0.42 : 0.2}
            strokeWidth={pressure % 8 === 0 ? 1.4 : 1}
          />
        ))}
        {placeMarks(levels, centres, size).map(({ pressure, x, y }) => (
          <text
            key={`${pressure}:${x}:${y}`}
            x={x}
            y={y + 4}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill={isDark(pressure) ? '#ffffff' : '#13203a'}
            fillOpacity="0.75"
            stroke={colorAt(pressure)}
            strokeWidth="6"
            paintOrder="stroke"
          >
            {pressure}
          </text>
        ))}
      </svg>
      <Wind centres={wind} width={size.width} height={size.height} />
      {areas.map(({ id, name, weather }, index) => {
        const pressure = pressures[index];
        const isQuiet = lit !== null && !lit.includes(id);
        const label = (
          <>
            <span className="flex items-baseline justify-center gap-1.5 leading-none">
              <span className="text-[clamp(1.75rem,1.1rem+1.6vw,3.25rem)] font-bold tracking-[-0.04em]">
                {pressure >= 1012 ? 'H' : 'L'}
              </span>
              <span className="text-[clamp(1rem,0.8rem+0.6vw,1.5rem)] tabular-nums">{Math.round(pressure)}</span>
            </span>
            <span className="mt-1.5 text-[clamp(0.9375rem,0.8rem+0.5vw,1.375rem)] leading-tight font-semibold text-balance">
              {name}
            </span>
            <span className="mt-0.5 text-[clamp(0.875rem,0.8rem+0.2vw,1.0625rem)]">{WEATHER_NAMES[weather]}</span>
          </>
        );
        const style = cn(
          'absolute flex w-[min(14rem,44%)] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl px-3 py-2.5 text-center transition-[opacity,background-color] duration-300',
          isDark(pressure) ? 'text-white' : 'text-ink',
          isQuiet && 'opacity-35'
        );
        const { x, y } = places[index];
        const at = {
          left: `${(x / size.width) * 100}%`,
          top: `${(y / size.height) * 100}%`,
          maxWidth: 2 * Math.min(x, size.width - x),
        };
        return onSelect ? (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            onClick={() => onSelect(id)}
            style={at}
            className={cn(
              style,
              isDark(pressure) ? 'hover:bg-white/15 focus-visible:outline-white' : 'hover:bg-white/35',
              selected === id && (isDark(pressure) ? 'bg-white/20 ring-2 ring-white' : 'bg-white/50 ring-2 ring-ink')
            )}
          >
            {label}
          </button>
        ) : (
          <div key={id} style={at} className={style}>
            {label}
          </div>
        );
      })}
    </div>
  );
}
