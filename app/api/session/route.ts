import { NextResponse } from 'next/server';
import { z } from 'zod';
import { database } from '@/lib/db';
import { HttpError, readBody, requireWorkspace, route } from '@/lib/http';
import { takeOne, visitor } from '@/lib/limits';
import { endSession, startSession, type Workspace } from '@/lib/session';
import { sameText } from '@/lib/signing';

export const POST = route(async (request: Request) => {
  const expected = process.env.OWNER_PASSWORD;
  if (!expected) throw new HttpError(404, 'Sign-in is switched off here.');
  await takeOne('password', visitor(request));

  const { password } = await readBody(request, z.object({ password: z.string().max(200) }));
  if (!sameText(password, expected)) throw new HttpError(401, 'This password is wrong.');

  const [workspace] = await database()<Workspace[]>`
    insert into workspaces (kind) values ('owner')
    on conflict (kind) where kind = 'owner' do update set kind = 'owner'
    returning id, kind`;
  await startSession(workspace);
  return NextResponse.json({ ok: true });
});

export const DELETE = route(async () => {
  const workspace = await requireWorkspace();
  if (workspace.kind === 'guest') {
    await database()`delete from workspaces where id = ${workspace.id} and kind = 'guest'`;
  }
  await endSession();
  return NextResponse.json({ ok: true });
});
