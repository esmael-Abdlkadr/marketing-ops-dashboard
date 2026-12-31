import { NextResponse } from 'next/server';
import { database } from '@/lib/db';
import { required } from '@/lib/env';
import { HttpError, route } from '@/lib/http';
import { GUEST_DAYS } from '@/lib/session';
import { sameText } from '@/lib/signing';

export const GET = route(async (request: Request) => {
  if (!sameText(request.headers.get('authorization') ?? '', `Bearer ${required('CRON_SECRET')}`)) {
    throw new HttpError(401, 'Not allowed.');
  }
  const sql = database();
  const removed = await sql`
    delete from workspaces
    where kind = 'guest' and created_at < now() - make_interval(days => ${GUEST_DAYS})`;
  await sql`delete from usage_counters where day < current_date - 7`;
  return NextResponse.json({ removed: removed.count });
});
