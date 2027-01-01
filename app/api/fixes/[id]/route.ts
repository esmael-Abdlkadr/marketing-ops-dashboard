import { NextResponse } from 'next/server';
import { z } from 'zod';
import { removeFix } from '@/lib/data/fixes';
import { HttpError, requireWorkspace, route } from '@/lib/http';

export const DELETE = route(async (_request: Request, { params }: RouteContext<'/api/fixes/[id]'>) => {
  const workspace = await requireWorkspace();
  const id = z.uuid().safeParse((await params).id);
  if (!id.success || !(await removeFix(workspace.id, id.data))) throw new HttpError(404, 'This fix does not exist.');
  return NextResponse.json({ ok: true });
});
