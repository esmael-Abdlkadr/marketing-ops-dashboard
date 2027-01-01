'use client';

import { Copy, Send } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/button';

export type WebhookExample = { path: string; title: string; text: string; body: object; canTest: boolean };

type Answer = { ok: boolean; status: number; body: string };

export function WebhookTest({ example, webhookKey }: { example: WebhookExample; webhookKey: string }) {
  const [body, setBody] = useState(JSON.stringify(example.body, null, 2));
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    try {
      const response = await fetch(example.path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-webhook-key': webhookKey },
        body,
      });
      setAnswer({ ok: response.ok, status: response.status, body: await response.text() });
    } catch {
      toast.error('No answer from the server. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="min-w-0 rounded-2xl bg-paper p-5 sm:p-7">
      <h2 className="text-2xl font-semibold">{example.title}</h2>
      <p className="mt-2 text-soft">{example.text}</p>
      <p className="mt-4 break-all">
        <span className="font-medium">POST</span> <code className="text-[0.875rem]">{example.path}</code>
      </p>
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        aria-label={`Body for ${example.title}`}
        rows={body.split('\n').length}
        spellCheck={false}
        className="mt-3 block w-full resize-y rounded-xl border bg-page p-4 font-mono text-[0.875rem] leading-relaxed"
      />
      {example.canTest && (
        <Button look="plain" onClick={send} disabled={busy} className="mt-3">
          <Send />
          Send a test
        </Button>
      )}
      {answer && (
        <p className="mt-4 break-all" role="status">
          <span className={answer.ok ? 'font-semibold text-calm' : 'font-semibold text-front'}>
            {answer.ok ? 'Saved' : 'Refused'} ({answer.status})
          </span>{' '}
          <code className="text-[0.875rem] text-soft">{answer.body}</code>
        </p>
      )}
    </section>
  );
}

export function CopyKey({ value }: { value: string }) {
  return (
    <Button
      look="plain"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        toast.success('The key is copied.');
      }}
    >
      <Copy />
      Copy the key
    </Button>
  );
}
