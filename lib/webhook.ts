import 'server-only';
import { NextResponse } from 'next/server';
import type { z } from 'zod';
import { logError } from '@/lib/data/errors';
import { required } from '@/lib/env';
import { HttpError, readBody, route } from '@/lib/http';
import { takeOne } from '@/lib/limits';
import { findWorkspace } from '@/lib/session';
import { verify } from '@/lib/signing';

export function webhook<Schema extends z.ZodType>(
  source: string,
  schema: Schema,
  save: (workspaceId: string, body: z.infer<Schema>) => Promise<object>
) {
  return route(async (request: Request) => {
    const id = verify('webhook', request.headers.get('x-webhook-key'), required('APP_SECRET'));
    const workspace = id && (await findWorkspace(id));
    if (!workspace) throw new HttpError(401, 'The webhook key is missing or wrong.');
    if (workspace.kind === 'guest') await takeOne('webhook', workspace.id);

    try {
      return NextResponse.json(await save(workspace.id, await readBody(request, schema)), { status: 201 });
    } catch (error) {
      const reason = error instanceof HttpError ? error.message : 'Unknown problem';
      await logError(workspace.id, source, `A webhook was refused. ${reason}`);
      throw error;
    }
  });
}
