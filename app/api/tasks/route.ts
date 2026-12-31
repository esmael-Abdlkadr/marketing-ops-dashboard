import { after, NextResponse } from 'next/server';
import { z } from 'zod';
import { runTask, startTask } from '@/lib/data/tasks';
import { required } from '@/lib/env';
import { readBody, requireWorkspace, route } from '@/lib/http';
import { takeOne, visitor } from '@/lib/limits';
import { sign } from '@/lib/signing';
import { TASK_TYPES } from '@/lib/types';

export const maxDuration = 60;

const newTask = z.object({
  client_id: z.uuid(),
  task_type: z.enum(TASK_TYPES),
  topic: z.string().trim().min(3, 'Please write a topic.').max(200),
});

export const POST = route(async (request: Request) => {
  const workspace = await requireWorkspace();
  const input = await readBody(request, newTask);
  if (workspace.kind === 'guest') await takeOne('task', visitor(request));

  const task = await startTask(workspace.id, input);
  const connection = {
    webhookKey: sign('webhook', workspace.id, required('APP_SECRET')),
    origin: process.env.APP_URL || new URL(request.url).origin,
  };
  after(() => runTask(workspace.id, task, connection));
  return NextResponse.json({ task_id: task.id }, { status: 201 });
});
