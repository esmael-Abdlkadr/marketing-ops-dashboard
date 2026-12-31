import 'server-only';
import { NextResponse } from 'next/server';
import type { z } from 'zod';
import { currentWorkspace, type Workspace } from '@/lib/session';

const MAX_BODY = 20_000;

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export function route<Args extends unknown[]>(handler: (...args: Args) => Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof HttpError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      console.error(error);
      return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
    }
  };
}

export async function requireWorkspace(): Promise<Workspace> {
  const workspace = await currentWorkspace();
  if (!workspace) throw new HttpError(401, 'Your session is over. Please open the demo again.');
  return workspace;
}

export async function readBody<Schema extends z.ZodType>(request: Request, schema: Schema): Promise<z.infer<Schema>> {
  const text = await request.text();
  if (text.length > MAX_BODY) throw new HttpError(413, 'This request is too large.');
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new HttpError(400, 'The body is not valid JSON.');
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const [{ path, message }] = parsed.error.issues;
    throw new HttpError(400, `${path.join('.') || 'body'}: ${message}`);
  }
  return parsed.data;
}
