import { NextResponse } from 'next/server';
import { z } from 'zod';
import { asWorkspace } from '@/lib/db';
import { HttpError, requireWorkspace, route } from '@/lib/http';

export const POST = route(async (_request: Request, { params }: RouteContext<'/api/errors/[id]'>) => {
  const workspace = await requireWorkspace();
  const id = z.uuid().safeParse((await params).id);
  const resolved =
    id.success &&
    (await asWorkspace(
      workspace.id,
      (sql) => sql`update errors set resolved_at = now() where id = ${id.data} and resolved_at is null returning id`
    ));
  if (!resolved || resolved.length === 0) throw new HttpError(404, 'This error does not exist or is already solved.');
  return NextResponse.json({ ok: true });
});
