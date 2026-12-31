import { NextResponse } from 'next/server';
import { planSteps } from '@/lib/ai/advise';
import { findAlerts } from '@/lib/alerts';
import { loadSnapshot } from '@/lib/data/snapshot';
import { HttpError, requireWorkspace, route } from '@/lib/http';
import { takeOne, visitor } from '@/lib/limits';

export const maxDuration = 60;

export const POST = route(async (request: Request) => {
  const workspace = await requireWorkspace();
  const alerts = findAlerts(await loadSnapshot(workspace.id));
  if (alerts.length === 0) throw new HttpError(409, 'There are no alerts to plan for.');
  if (workspace.kind === 'guest') await takeOne('advice', visitor(request));
  return NextResponse.json({ steps: await planSteps(alerts) });
});
