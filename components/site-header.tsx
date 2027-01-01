import Link from 'next/link';
import { ButtonLink } from '@/components/button';
import { Logo } from '@/components/logo';
import { currentWorkspace } from '@/lib/session';

export const CODE = 'https://github.com/esmael-Abdlkadr/marketing-ops-dashboard';

export async function SiteHeader() {
  const workspace = await currentWorkspace();
  return (
    <header className="flex h-16 items-center gap-1 bg-ink px-4 text-paper sm:gap-2 sm:px-6">
      <Link href="/" className="mr-auto rounded-lg focus-visible:outline-white">
        <Logo />
      </Link>
      <ButtonLink href="/play" look="quiet" size="small" className="text-paper/85 hover:bg-paper/12 hover:text-paper focus-visible:outline-white">
        Game
      </ButtonLink>
      <a
        href={CODE}
        className="hidden rounded-full px-3.5 py-1.5 text-[0.9375rem] font-medium text-paper/85 hover:bg-paper/12 hover:text-paper focus-visible:outline-white sm:block"
      >
        Code
      </a>
      {workspace && (
        <ButtonLink href="/map" size="small" className="bg-paper text-ink hover:bg-paper/85 focus-visible:outline-white">
          My map
        </ButtonLink>
      )}
    </header>
  );
}
