'use client';

import { Button } from '@/components/button';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-[60vh] place-items-center p-6 text-center">
      <div>
        <h1 className="mb-6 text-4xl font-bold">Something went wrong</h1>
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
