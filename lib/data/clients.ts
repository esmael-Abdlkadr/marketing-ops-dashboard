import 'server-only';
import type postgres from 'postgres';
import { HttpError } from '@/lib/http';

const MAX_CLIENTS = 50;
const STARTING_CREDITS = { image: 100, video: 50, post: 200 };

export async function findOrAddClient(
  sql: postgres.TransactionSql,
  workspaceId: string,
  name: string
): Promise<string> {
  const [existing] = await sql<{ id: string }[]>`select id from clients where name = ${name}`;
  if (existing) return existing.id;

  const [{ count }] = await sql<{ count: number }[]>`select count(*)::int as count from clients`;
  if (count >= MAX_CLIENTS) throw new HttpError(409, `A dashboard can hold ${MAX_CLIENTS} clients.`);

  const [added] = await sql<{ id: string }[]>`
    insert into clients (workspace_id, name) values (${workspaceId}, ${name})
    on conflict (workspace_id, name) do update set name = excluded.name
    returning id`;
  const credits = Object.entries(STARTING_CREDITS).map(([kind, total]) => ({
    client_id: added.id,
    workspace_id: workspaceId,
    kind,
    remaining: total,
    total,
  }));
  await sql`insert into credits ${sql(credits)} on conflict do nothing`;
  return added.id;
}
