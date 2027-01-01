'use client';


import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/button';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';

export function OpenDemo() {
  const router = useRouter();
  const { busy, run } = useAction(async () => {
    await request('/api/demo', 'POST');
    router.push('/map');
    router.refresh();
  });
  return (
    <Button onClick={run} busy={busy} size="large">
      {busy ? 'Filling your dashboard' : 'Try it without an account'}
    </Button>
  );
}

export function OwnerSignIn() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const { busy, run } = useAction(async () => {
    await request('/api/session', 'POST', { password });
    router.push('/map');
    router.refresh();
  });
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void run();
      }}
      className="mt-6 flex max-w-sm gap-2"
    >
      <input
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
        autoComplete="current-password"
        aria-label="Owner password"
        placeholder="Owner password"
        className="h-11 min-w-0 flex-1 rounded-full border bg-paper px-5 placeholder:text-soft"
      />
      <Button type="submit" look="plain" busy={busy}>
        Sign in
      </Button>
    </form>
  );
}
