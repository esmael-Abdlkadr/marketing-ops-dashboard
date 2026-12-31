'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const EVERY = 2500;
const TRIES = 30;

export function WatchTasks({ running }: { running: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!running) return;
    let left = TRIES;
    const timer = setInterval(() => {
      if (left-- === 0) clearInterval(timer);
      else if (document.visibilityState === 'visible') router.refresh();
    }, EVERY);
    return () => clearInterval(timer);
  }, [running, router]);
  return null;
}
