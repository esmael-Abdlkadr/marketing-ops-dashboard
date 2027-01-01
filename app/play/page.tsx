import type { Metadata } from 'next';
import { SevenDays } from '@/components/game/seven-days';
import { SiteHeader } from '@/components/site-header';
import { gameNumber } from '@/lib/game';

export const metadata: Metadata = {
  title: 'Seven Days, a small game',
  description: 'Keep three clients happy for seven days. Fix the storm, or stop it before it comes?',
};

export default function PlayPage() {
  const number = gameNumber(new Date());
  return (
    <>
      <SiteHeader />
      <main>
        <SevenDays key={number} number={number} />
      </main>
    </>
  );
}
