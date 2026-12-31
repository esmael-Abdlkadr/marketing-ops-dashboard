'use client';

import { LayoutDashboard, ListChecks, LogOut, Megaphone, Plug, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/logo';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';
import { cn } from '@/lib/utils';

const PAGES = [
  { name: 'Overview', href: '/', icon: LayoutDashboard },
  { name: 'Tasks', href: '/tasks', icon: ListChecks },
  { name: 'Posts', href: '/posts', icon: Megaphone },
  { name: 'Errors', href: '/errors', icon: TriangleAlert },
  { name: 'Connections', href: '/connections', icon: Plug },
];

export function Nav({ guest }: { guest: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { busy, run } = useAction(async () => {
    await request('/api/session', 'DELETE');
    router.push('/login');
    router.refresh();
  });

  const leave = (
    <button
      type="button"
      onClick={run}
      disabled={busy}
      aria-label="Sign out"
      title="Sign out"
      className="rounded-lg p-2 text-muted hover:bg-soft hover:text-foreground disabled:opacity-50"
    >
      <LogOut className="size-4" />
    </button>
  );

  return (
    <aside className="border-b bg-card lg:fixed lg:inset-y-0 lg:flex lg:w-56 lg:flex-col lg:border-r lg:border-b-0">
      <div className="flex items-center justify-between px-4 pt-4 pb-3 lg:px-5 lg:pt-6 lg:pb-6">
        <Logo />
        <div className="lg:hidden">{leave}</div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col">
        {PAGES.map(({ name, href, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' || pathname.startsWith('/clients') : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors',
                active ? 'bg-primary-soft font-medium text-primary' : 'text-muted hover:bg-soft hover:text-foreground'
              )}
            >
              <Icon className="hidden size-4 sm:block" aria-hidden />
              {name}
            </Link>
          );
        })}
      </nav>
      <div className="hidden items-center justify-between gap-2 border-t p-4 lg:flex">
        <div className="text-sm">
          <p className="font-medium">{guest ? 'Guest' : 'Owner'}</p>
          <p className="text-xs text-muted">{guest ? 'Deleted after 2 days' : 'Signed in'}</p>
        </div>
        {leave}
      </div>
    </aside>
  );
}
