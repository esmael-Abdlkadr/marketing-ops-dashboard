import 'server-only';
import { asWorkspace, database } from '@/lib/db';
import type { ClientReport } from '@/lib/client-report';
import { GUEST_DAYS } from '@/lib/session';

export type SavedReport = { id: string; client_id: string; created_at: Date };

export function saveReport(workspaceId: string, clientId: string, body: ClientReport): Promise<string> {
  return asWorkspace(workspaceId, async (sql) => {
    const [saved] = await sql<{ id: string }[]>`
      insert into reports (workspace_id, client_id, body)
      values (${workspaceId}, ${clientId}, ${sql.json(body)})
      returning id`;
    return saved.id;
  });
}

export function listReports(workspaceId: string, clientId: string): Promise<SavedReport[]> {
  return asWorkspace(
    workspaceId,
    (sql) => sql<SavedReport[]>`
      select id, client_id, created_at from reports
      where client_id = ${clientId} order by created_at desc limit 10`
  );
}

export function removeReport(workspaceId: string, id: string): Promise<boolean> {
  return asWorkspace(workspaceId, async (sql) => (await sql`delete from reports where id = ${id}`).count > 0);
}

export async function readPublicReport(id: string): Promise<ClientReport | null> {
  const [report] = await database()<{ body: ClientReport }[]>`
    select body from reports join workspaces on workspaces.id = workspace_id
    where reports.id = ${id}
      and (kind = 'owner' or workspaces.created_at > now() - make_interval(days => ${GUEST_DAYS}))`;
  return report?.body ?? null;
}
