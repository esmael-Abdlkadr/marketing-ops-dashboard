'use client';

import { ExternalLink, Link2, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/button';
import { request } from '@/lib/request';
import { useAction } from '@/lib/use-action';

type Report = { id: string; path: string; made: string };

export function ClientReports({ clientId, reports }: { clientId: string; reports: Report[] }) {
  const router = useRouter();
  const make = useAction(async () => {
    await request('/api/reports', 'POST', { client_id: clientId });
    router.refresh();
    toast.success('The report is ready.');
  });

  return (
    <>
      <p className="mb-4 text-soft">A page you can send to the client. Code counts the numbers, and the AI writes the first lines.</p>
      <Button onClick={make.run} busy={make.busy}>
        {make.busy ? 'Writing the report' : 'Make this week’s report'}
      </Button>
      {reports.length > 0 && (
        <ul className="mt-5 divide-y">
          {reports.map((report) => (
            <ReportRow key={report.id} report={report} />
          ))}
        </ul>
      )}
    </>
  );
}

function ReportRow({ report: { id, path, made } }: { report: Report }) {
  const router = useRouter();
  const remove = useAction(async () => {
    await request(`/api/reports/${id}`, 'DELETE');
    router.refresh();
  });
  return (
    <li className="flex items-center gap-1 py-2">
      <a
        href={path}
        target="_blank"
        rel="noreferrer"
        className="mr-auto inline-flex items-center gap-2 font-medium underline decoration-line decoration-2 underline-offset-4 hover:decoration-ink"
      >
        Report, {made}
        <ExternalLink className="size-4" aria-hidden />
      </a>
      <Button
        look="quiet"
        size="small"
        aria-label="Copy the link"
        title="Copy the link"
        onClick={async () => {
          await navigator.clipboard.writeText(new URL(path, location.origin).href);
          toast.success('The link is copied. Everybody with the link can read the report.');
        }}
      >
        <Link2 aria-hidden />
      </Button>
      <Button look="quiet" size="small" aria-label="Delete the report" title="Delete the report" busy={remove.busy} onClick={remove.run}>
        {!remove.busy && <Trash2 aria-hidden />}
      </Button>
    </li>
  );
}
