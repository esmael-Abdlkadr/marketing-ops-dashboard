import { NextResponse } from 'next/server';
import { z } from 'zod';
import { saveFix } from '@/lib/data/fixes';
import { findAlert } from '@/lib/find-alert';
import { HttpError, readBody, requireWorkspace, route } from '@/lib/http';
import { blanksIn } from '@/lib/numbers';

const body = z.object({
  alert_id: z.string().min(1).max(200),
  text: z.string().trim().min(1, 'The text is empty.').max(4000),
});

export const POST = route(async (request: Request) => {
  const workspace = await requireWorkspace();
  const { alert_id, text } = await readBody(request, body);
  const [blank] = blanksIn(text);
  if (blank) throw new HttpError(409, `Please fill in ${blank} first.`);
  const { alert } = await findAlert(workspace.id, alert_id);
  const id = await saveFix(workspace.id, { client_id: alert.client_id, alert_id, text });
  return NextResponse.json({ id }, { status: 201 });
});
