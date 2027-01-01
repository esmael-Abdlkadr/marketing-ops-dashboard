import 'server-only';
import { createHmac } from 'node:crypto';
import { database } from '@/lib/db';
import { required } from '@/lib/env';
import { HttpError } from '@/lib/http';

const LIMITS = {
  demo: { each: 6, everyone: 150, label: 'demo dashboards' },
  task: { each: 10, everyone: 100, label: 'AI tasks' },
  brief: { each: 6, everyone: 60, label: 'spoken reports' },
  draft: { each: 15, everyone: 120, label: 'AI drafts' },
  question: { each: 15, everyone: 100, label: 'questions' },
  report: { each: 5, everyone: 40, label: 'client reports' },
  webhook: { each: 100, everyone: 3000, label: 'webhook calls' },
  password: { each: 10, everyone: 100, label: 'sign-in tries' },
};

export function visitor(request: Request): string {
  const address = request.headers.get('x-real-ip') ?? 'local';
  return createHmac('sha256', required('APP_SECRET')).update(address).digest('hex').slice(0, 24);
}

async function count(key: string): Promise<number> {
  const [row] = await database()<{ count: number }[]>`
    insert into usage_counters (key) values (${key})
    on conflict (key, day) do update set count = usage_counters.count + 1
    returning count`;
  return row.count;
}

export async function takeOne(kind: keyof typeof LIMITS, who: string): Promise<void> {
  const { each, everyone, label } = LIMITS[kind];
  if ((await count(`${kind}:${who}`)) > each) {
    throw new HttpError(429, `You used your ${each} free ${label} for today. Please come back tomorrow.`);
  }
  if ((await count(`${kind}:everyone`)) > everyone) {
    throw new HttpError(429, `All free ${label} for today are used. Please come back tomorrow.`);
  }
}
