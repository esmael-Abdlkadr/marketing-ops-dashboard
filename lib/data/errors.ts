import 'server-only';
import { asWorkspace } from '@/lib/db';

export function logError(
  workspaceId: string,
  source: string,
  message: string,
  clientId: string | null = null
): Promise<unknown> {
  return asWorkspace(
    workspaceId,
    (sql) => sql`
      insert into errors (workspace_id, client_id, source, message)
      values (${workspaceId}, ${clientId}, ${source}, ${message.slice(0, 500)})`
  );
}
