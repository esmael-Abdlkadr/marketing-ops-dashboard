import { NextResponse } from 'next/server';
import { z } from 'zod';
import { removeReport } from '@/lib/data/reports';
import { HttpError, requireWorkspace, route } from '@/lib/http';

export const DELETE = route(async (_request: Request, { params }: RouteContext<'/api/reports/[id]'>) => {
  const workspace = await requireWorkspace();
  const id = z.uuid().safeParse((await params).id);
  if (!id.success || !(await removeReport(workspace.id, id.data))) throw new HttpError(404, 'This report does not exist.');
  return NextResponse.json({ ok: true });
});
