'use client';

import { CircleHelp, ListChecks, LogOut, Map, Megaphone, Plug } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/button';
import { Logo } from '@/components/logo';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';
import { cn } from '@/lib/utils';

const PAGES = [
  { name: 'Map', href: '/map', icon: Map },
  { name: 'Ask', href: '/ask', icon: CircleHelp },
  { name: 'Tasks', href: '/tasks', icon: ListChecks },
  { name: 'Posts', href: '/posts', icon: Megaphone },
  { name: 'Connect', href: '/connections', icon: Plug },
];

export function Nav({ guest }: { guest: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { busy, run } = useAction(async () => {
    await request('/api/session', 'DELETE');
    router.push('/');
    router.refresh();
  });
  const isHere = (href: string) => pathname.startsWith(href) || (href === '/map' && pathname.startsWith('/clients'));

  return (
    <>
      <header className="no-print flex h-16 items-center gap-8 bg-ink px-4 text-paper sm:px-6">
        <Link href="/map" className="rounded-lg focus-visible:outline-white">
          <Logo />
        </Link>
        <nav aria-label="Pages" className="hidden h-full flex-1 items-center gap-1 md:flex">
          {PAGES.map(({ name, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={isHere(href) ? 'page' : undefined}
              className={cn(
                'rounded-full px-4 py-1.5 font-medium transition-colors focus-visible:outline-white',
                isHere(href) ? 'bg-paper text-ink' : 'text-paper/80 hover:bg-paper/12 hover:text-paper'
              )}
            >
              {name}
            </Link>
          ))}
        </nav>
        <p className="ml-auto hidden text-paper/80 lg:block">
          {guest ? 'Made-up clients, deleted after 2 days' : 'Your dashboard'}
        </p>
        <Button
          look="quiet"
          size="small"
          onClick={run}
          busy={busy}
          className="ml-auto text-paper/85 hover:bg-paper/12 hover:text-paper focus-visible:outline-white lg:ml-0"
        >
          {!busy && <LogOut aria-hidden />}
          Sign out
        </Button>
      </header>
      <nav
        aria-label="Pages"
        className="no-print fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {PAGES.map(({ name, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isHere(href) ? 'page' : undefined}
            className={cn(
              'flex flex-col items-center gap-0.5 py-2 text-[0.8125rem] font-medium',
              isHere(href) ? 'text-ink' : 'text-soft'
            )}
          >
            <span className={cn('rounded-full px-3.5 py-1', isHere(href) && 'bg-sun')}>
              <Icon className="size-5" aria-hidden />
            </span>
            {name}
          </Link>
        ))}
      </nav>
    </>
  );
}
