import { NextResponse } from 'next/server';
import { writeBrief } from '@/lib/ai/brief';
import { loadHistory } from '@/lib/data/history';
import { HttpError, requireWorkspace, route } from '@/lib/http';
import { takeOne, visitor } from '@/lib/limits';
import { alertsAt, forecast } from '@/lib/timeline';

export const maxDuration = 60;

export const POST = route(async (request: Request) => {
  const workspace = await requireWorkspace();
  const history = await loadHistory(workspace.id);
  if (history.clients.length === 0) throw new HttpError(409, 'There are no clients to report on yet.');
  if (workspace.kind === 'guest') await takeOne('brief', visitor(request));
  return NextResponse.json(await writeBrief(history.clients, alertsAt(history, 0), forecast(history)));
});
