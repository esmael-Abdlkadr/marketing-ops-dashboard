'use client';

import { useEffect, useState } from 'react';
import type { Brief } from '@/lib/brief';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';
import { useSpeech } from '@/lib/use-speech';

const SILENT_MS = 4500;

export function useReport() {
  const speech = useSpeech();
  const [brief, setBrief] = useState<Brief | null>(null);
  const [silentLine, setSilentLine] = useState<number | null>(null);

  const play = (next: Brief) => {
    if (speech.isSupported) speech.speak(next.lines.map(({ text }) => text), setSilentLine);
    else setSilentLine(0);
  };
  const { busy, run } = useAction(async () => {
    const next = brief ?? (await request<Brief>('/api/brief', 'POST'));
    setBrief(next);
    play(next);
  });

  useEffect(() => {
    if (silentLine === null || !brief) return;
    const timer = setTimeout(
      () => setSilentLine(silentLine + 1 < brief.lines.length ? silentLine + 1 : null),
      SILENT_MS
    );
    return () => clearTimeout(timer);
  }, [silentLine, brief]);

  const index = speech.line ?? silentLine;
  return {
    busy,
    brief,
    line: index === null ? null : (brief?.lines[index] ?? null),
    start: run,
    stop: () => {
      speech.stop();
      setSilentLine(null);
    },
    forget: () => setBrief(null),
  };
}
