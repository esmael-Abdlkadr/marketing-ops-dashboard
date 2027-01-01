import { NextResponse } from 'next/server';
import { z } from 'zod';
import { writeIntro } from '@/lib/ai/report';
import { buildReport } from '@/lib/client-report';
import { loadHistory } from '@/lib/data/history';
import { saveReport } from '@/lib/data/reports';
import { required } from '@/lib/env';
import { HttpError, readBody, requireWorkspace, route } from '@/lib/http';
import { takeOne, visitor } from '@/lib/limits';
import { sign } from '@/lib/signing';

export const maxDuration = 60;

const body = z.object({ client_id: z.uuid() });

export const POST = route(async (request: Request) => {
  const workspace = await requireWorkspace();
  const { client_id } = await readBody(request, body);
  const history = await loadHistory(workspace.id);
  if (!history.clients.some(({ id }) => id === client_id)) throw new HttpError(404, 'This client does not exist.');
  if (workspace.kind === 'guest') await takeOne('report', visitor(request));

  const report = buildReport(history, client_id);
  const id = await saveReport(workspace.id, client_id, { ...report, intro: await writeIntro(report) });
  return NextResponse.json({ path: `/r/${sign('report', id, required('APP_SECRET'))}` }, { status: 201 });
});
