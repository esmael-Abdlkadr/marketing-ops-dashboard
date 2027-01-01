import 'server-only';
import { database } from '@/lib/db';
import { storyHistory } from '@/lib/demo-story';
import type { Workspace } from '@/lib/session';

export function createDemo(): Promise<Workspace> {
  const story = storyHistory(new Date());
  return database().begin(async (sql) => {
    const [workspace] = await sql<Workspace[]>`insert into workspaces (kind) values ('guest') returning id, kind`;
    const clients = await sql<{ id: string; name: string }[]>`
      insert into clients ${sql(story.clients.map(({ name }) => ({ workspace_id: workspace.id, name })))}
      returning id, name`;

    const ids = new Map(
      story.clients.map(({ id, name }) => [id, clients.find((client) => client.name === name)!.id])
    );
    const save = (table: string, rows: { client_id: string | null }[], ...columns: string[]) => {
      const owned = rows.map((row) => ({ ...row, workspace_id: workspace.id, client_id: ids.get(row.client_id ?? '')! }));
      return sql`insert into ${sql(table)} ${sql(owned as Record<string, string>[], 'workspace_id', 'client_id', ...columns)}`;
    };

    await save('credits', story.credits, 'kind', 'remaining', 'total');
    await save('credit_uses', story.uses, 'kind', 'amount', 'used_at');
    await save('leads', story.leads, 'name', 'source', 'created_at');
    await save('deal_moves', story.moves, 'deal_id', 'stage_from', 'stage_to', 'moved_at');
    await save('tasks', story.tasks, 'task_type', 'topic', 'status', 'result', 'started_at', 'completed_at');
    await save('posts', story.posts, 'platform', 'title', 'views', 'likes', 'clicks', 'posted_at');
    await save('errors', story.errors, 'source', 'message', 'created_at');
    await save(
      'fixes',
      story.fixes.map((fix) => ({ ...fix, alert_id: fix.alert_id.replace(fix.client_id, ids.get(fix.client_id)!) })),
      'alert_id',
      'text',
      'done_at'
    );
    return workspace;
  }) as Promise<Workspace>;
}
