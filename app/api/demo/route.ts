import { NextResponse } from 'next/server';
import { createDemo } from '@/lib/data/demo';
import { route } from '@/lib/http';
import { takeOne, visitor } from '@/lib/limits';
import { startSession } from '@/lib/session';

export const POST = route(async (request: Request) => {
  await takeOne('demo', visitor(request));
  await startSession(await createDemo());
  return NextResponse.json({ ok: true }, { status: 201 });
});
