import { NextResponse } from 'next/server';
import { z } from 'zod';
import { writeFix } from '@/lib/ai/fix';
import { factsFor, fixKind } from '@/lib/facts';
import { findAlert } from '@/lib/find-alert';
import { readBody, requireWorkspace, route } from '@/lib/http';
import { takeOne, visitor } from '@/lib/limits';

export const maxDuration = 60;

const body = z.object({ alert_id: z.string().min(1).max(200) });

export const POST = route(async (request: Request) => {
  const workspace = await requireWorkspace();
  const { alert_id } = await readBody(request, body);
  const { alert, snapshot } = await findAlert(workspace.id, alert_id);
  if (workspace.kind === 'guest') await takeOne('draft', visitor(request));
  return NextResponse.json({ text: await writeFix(fixKind(alert), factsFor(alert, snapshot, new Date())) });
});
