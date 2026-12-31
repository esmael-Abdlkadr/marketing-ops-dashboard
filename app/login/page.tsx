import { redirect } from 'next/navigation';
import { AlertList } from '@/components/alert-list';
import { OpenDemo, OwnerSignIn } from '@/components/login-form';
import { Logo } from '@/components/logo';
import type { Alert } from '@/lib/alerts';
import { currentWorkspace } from '@/lib/session';

const CODE = 'https://github.com/esmael-Abdlkadr/marketing-ops-dashboard';

const EXAMPLES: Alert[] = [
  {
    id: '1',
    level: 'urgent',
    client: 'Peak Cycling Studio',
    client_id: '',
    title: 'No video credits left',
    reason: '0 of 50 left.',
  },
  {
    id: '2',
    level: 'watch',
    client: 'Harbor Dental',
    client_id: '',
    title: 'Deal HD-101 is quiet',
    reason: 'In "negotiation" for 9 days.',
  },
  {
    id: '3',
    level: 'good',
    client: 'Harbor Dental',
    client_id: '',
    title: 'One post did much better',
    reason: '"How to brush with braces" got 10.9% engagement. The others average 4.0%.',
  },
];

export default async function LoginPage() {
  if (await currentWorkspace()) redirect('/');
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between py-6">
        <Logo />
        <a href={CODE} className="text-sm text-muted hover:text-foreground">
          Code
        </a>
      </header>
      <main className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>
          <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl">
            See which client needs you today.
          </h1>
          <p className="mt-5 mb-8 max-w-md text-lg leading-relaxed text-muted">
            One dashboard for a marketing agency. Leads, deals, AI tasks, credits, posts and errors, for every client.
          </p>
          <OpenDemo />
          <p className="mt-4 text-sm text-muted">You get a dashboard with made-up clients. It is deleted after 2 days.</p>
          {process.env.OWNER_PASSWORD && <OwnerSignIn />}
        </div>
        <div inert className="overflow-hidden rounded-2xl border bg-card shadow-[0_24px_60px_-30px_rgba(20,32,27,0.35)]">
          <p className="border-b px-5 py-4 font-semibold">Smart alerts</p>
          <AlertList alerts={EXAMPLES} />
        </div>
      </main>
    </div>
  );
}
