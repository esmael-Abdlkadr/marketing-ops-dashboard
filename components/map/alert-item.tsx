'use client';

import { Check, CloudLightning, CloudRain, Copy, Sun, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/button';
import { CALM_DAYS, type Alert } from '@/lib/alerts';
import { FIX_NAMES, fixKind } from '@/lib/facts';
import { blanksIn } from '@/lib/numbers';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';
import { cn } from '@/lib/utils';

const UNDO_MS = 12_000;
const LOOKS: Record<Alert['level'], { icon: typeof Sun; name: string; className: string }> = {
  urgent: { icon: CloudLightning, name: 'Urgent', className: 'bg-front text-white' },
  watch: { icon: CloudRain, name: 'Watch', className: 'bg-wash text-calm' },
  good: { icon: Sun, name: 'Good news', className: 'bg-sun text-ink' },
};

export function AlertLine({ alert: { level, title, reason }, children }: { alert: Alert; children?: React.ReactNode }) {
  const { icon: Icon, name, className } = LOOKS[level];
  return (
    <div className="flex gap-3">
      <span className={cn('mt-0.5 grid size-8 shrink-0 place-items-center rounded-full', className)}>
        <Icon className="size-[1.125rem]" role="img" aria-label={name} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="leading-snug font-semibold">{title}</p>
        <p className="leading-snug text-soft">{reason}</p>
        {children}
      </div>
    </div>
  );
}

export function AlertItem({ alert }: { alert: Alert }) {
  const router = useRouter();
  const [text, setText] = useState<string | null>(null);
  const write = useAction(async () => {
    const draft = await request<{ text: string }>('/api/fixes/draft', 'POST', { alert_id: alert.id });
    setText(draft.text);
  });
  const approve = useAction(async () => {
    const { id } = await request<{ id: string }>('/api/fixes', 'POST', { alert_id: alert.id, text });
    router.refresh();
    toast.success(`${alert.client} is calmer now.`, {
      description: `This alert is quiet for ${CALM_DAYS} days.`,
      duration: UNDO_MS,
      action: {
        label: 'Undo',
        onClick: () => {
          void request(`/api/fixes/${id}`, 'DELETE').then(() => router.refresh());
        },
      },
    });
  });
  const blanks = blanksIn(text ?? '');

  return (
    <AlertLine alert={alert}>
      {text === null ? (
        <Button look="plain" size="small" busy={write.busy} onClick={write.run} className="mt-2.5">
          {write.busy ? 'The AI is writing' : FIX_NAMES[fixKind(alert)]}
        </Button>
      ) : (
        <div className="mt-3">
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label={`${FIX_NAMES[fixKind(alert)]} for ${alert.client}`}
            rows={Math.min(14, 2 + text.split('\n').reduce((rows, line) => rows + Math.ceil((line.length + 1) / 42), 0))}
            className="block w-full resize-y rounded-xl border bg-page px-3.5 py-3 leading-relaxed"
          />
          <p className="mt-2 text-[0.9375rem] leading-snug text-soft" aria-live="polite">
            {blanks.length > 0 ? (
              <>
                The AI does not know this. Please fill in <strong className="text-front">{blanks.join(' ')}</strong>
              </>
            ) : (
              'Nothing is sent from here. Copy the text and send it yourself.'
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="small" busy={approve.busy} disabled={blanks.length > 0 || !text.trim()} onClick={approve.run}>
              <Check aria-hidden />
              Mark as done
            </Button>
            <Button
              look="plain"
              size="small"
              onClick={async () => {
                await navigator.clipboard.writeText(text);
                toast.success('The text is copied.');
              }}
            >
              <Copy aria-hidden />
              Copy
            </Button>
            <Button look="quiet" size="small" onClick={() => setText(null)} aria-label="Close the draft">
              <X aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </AlertLine>
  );
}
