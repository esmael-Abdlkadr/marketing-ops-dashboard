import 'server-only';
import { asWorkspace } from '@/lib/db';

export function saveFix(
  workspaceId: string,
  { client_id, alert_id, text }: { client_id: string; alert_id: string; text: string }
): Promise<string> {
  return asWorkspace(workspaceId, async (sql) => {
    const [saved] = await sql<{ id: string }[]>`
      insert into fixes (workspace_id, client_id, alert_id, text)
      values (${workspaceId}, ${client_id}, ${alert_id}, ${text})
      returning id`;
    return saved.id;
  });
}

export function removeFix(workspaceId: string, id: string): Promise<boolean> {
  return asWorkspace(workspaceId, async (sql) => (await sql`delete from fixes where id = ${id}`).count > 0);
}
