import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { database } from '@/lib/db';
import { required } from '@/lib/env';
import { sign, verify } from '@/lib/signing';

export const SESSION_COOKIE = 'workspace';
export const GUEST_DAYS = 2;

export type Workspace = { id: string; kind: 'guest' | 'owner' };

export const currentWorkspace = cache(async (): Promise<Workspace | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const id = verify('session', token, required('APP_SECRET'));
  return id ? findWorkspace(id) : null;
});

export async function findWorkspace(id: string): Promise<Workspace | null> {
  const [workspace] = await database()<Workspace[]>`
    select id, kind from workspaces
    where id = ${id} and (kind = 'owner' or created_at > now() - make_interval(days => ${GUEST_DAYS}))`;
  return workspace ?? null;
}

export async function startSession({ id, kind }: Workspace): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, sign('session', id, required('APP_SECRET')), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 86_400 * (kind === 'guest' ? GUEST_DAYS : 30),
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
