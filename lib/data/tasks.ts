import 'server-only';
import { writeDraft } from '@/lib/ai/write';
import { asWorkspace } from '@/lib/db';
import { logError } from '@/lib/data/errors';
import { HttpError } from '@/lib/http';
import type { TaskType } from '@/lib/types';

export type NewTask = { client_id: string; task_type: TaskType; topic: string };
type StartedTask = NewTask & { id: string; client: string };

export type Outcome = { status: 'in_progress' | 'completed' | 'failed'; result?: string };

export function startTask(workspaceId: string, { client_id, task_type, topic }: NewTask): Promise<StartedTask> {
  return asWorkspace(workspaceId, async (sql) => {
    const [client] = await sql<{ name: string }[]>`select name from clients where id = ${client_id}`;
    if (!client) throw new HttpError(404, 'This client does not exist.');

    const paid = await sql`
      update credits set remaining = remaining - 1
      where client_id = ${client_id} and kind = 'post' and remaining > 0`;
    if (paid.count === 0) throw new HttpError(409, `${client.name} has no post credits left.`);

    await sql`insert into credit_uses (workspace_id, client_id, kind, amount) values (${workspaceId}, ${client_id}, 'post', 1)`;

    const [task] = await sql<{ id: string }[]>`
      insert into tasks (workspace_id, client_id, task_type, topic)
      values (${workspaceId}, ${client_id}, ${task_type}, ${topic})
      returning id`;
    return { id: task.id, client: client.name, client_id, task_type, topic };
  });
}

export function updateTask(workspaceId: string, taskId: string, { status, result }: Outcome): Promise<boolean> {
  return asWorkspace(workspaceId, async (sql) => {
    const [task] = await sql<{ client_id: string }[]>`
      update tasks
      set status = ${status},
          result = coalesce(${result ?? null}, result),
          completed_at = ${status === 'in_progress' ? null : new Date()}
      where id = ${taskId} and status in ('queued', 'in_progress')
      returning client_id`;
    if (!task) return false;
    if (status === 'failed') {
      await sql`
        update credits set remaining = least(remaining + 1, total)
        where client_id = ${task.client_id} and kind = 'post'`;
      await sql`
        delete from credit_uses using tasks
        where tasks.id = ${taskId} and credit_uses.client_id = tasks.client_id
          and kind = 'post' and used_at = started_at`;
    }
    return true;
  });
}

async function sendToN8n(url: string, webhookKey: string, task: StartedTask, callback: string): Promise<void> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-key': webhookKey },
    body: JSON.stringify({ task_id: task.id, task_type: task.task_type, client: task.client, topic: task.topic, callback }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`n8n answered with status ${response.status}`);
}

export async function runTask(
  workspaceId: string,
  task: StartedTask,
  { webhookKey, origin }: { webhookKey: string; origin: string }
): Promise<void> {
  const n8n = process.env.N8N_WEBHOOK_URL;
  try {
    if (n8n) {
      await sendToN8n(n8n, webhookKey, task, `${origin}/api/webhooks/n8n/task`);
      return;
    }
    await updateTask(workspaceId, task.id, { status: 'in_progress' });
    const result = await writeDraft(task.task_type, task.client, task.topic);
    await updateTask(workspaceId, task.id, { status: 'completed', result });
  } catch (error) {
    console.error(error);
    await updateTask(workspaceId, task.id, { status: 'failed' });
    await logError(
      workspaceId,
      n8n ? 'n8n' : 'ai',
      `The task "${task.topic}" failed. The credit was given back.`,
      task.client_id
    );
  }
}
