'use client';

import { Loader2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/button';
import type { Step } from '@/lib/ai/advise';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';

export function DayPlan() {
  const [steps, setSteps] = useState<Step[]>([]);
  const { busy, run } = useAction(async () => {
    const answer = await request<{ steps: Step[] }>('/api/advice', 'POST');
    setSteps(answer.steps);
  });

  return (
    <div className="border-t bg-background px-5 py-4 text-sm" aria-live="polite">
      {steps.length > 0 ? (
        <>
          <p className="mb-2 font-medium">What the AI would do first</p>
          <ol className="list-decimal space-y-2 pl-5">
            {steps.map(({ action, client, title }) => (
              <li key={`${client}${title}`}>
                {action}
                <span className="block text-muted">
                  {client}: {title}
                </span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <Button look="plain" onClick={run} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {busy ? 'Reading the alerts' : 'Ask AI what to do first'}
        </Button>
      )}
    </div>
  );
}
