'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/button';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';

export function ResolveButton({ id }: { id: string }) {
  const router = useRouter();
  const { busy, run } = useAction(async () => {
    await request(`/api/errors/${id}`, 'POST');
    router.refresh();
  });
  return (
    <Button look="plain" onClick={run} busy={busy} size="small">
      Mark as solved
    </Button>
  );
}
