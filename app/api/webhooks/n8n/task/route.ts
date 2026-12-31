import { z } from 'zod';
import { updateTask } from '@/lib/data/tasks';
import { HttpError } from '@/lib/http';
import { webhook } from '@/lib/webhook';

const update = z.object({
  task_id: z.uuid(),
  status: z.enum(['in_progress', 'completed', 'failed']),
  result: z.string().max(5000).optional(),
});

export const POST = webhook('n8n', update, async (workspaceId, { task_id, status, result }) => {
  const changed = await updateTask(workspaceId, task_id, { status, result });
  if (!changed) throw new HttpError(404, 'There is no running task with this id.');
  return { task_id, status };
});
