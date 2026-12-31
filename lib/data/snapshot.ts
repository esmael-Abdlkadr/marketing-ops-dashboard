import 'server-only';
import type postgres from 'postgres';
import { closeStaleTasks } from '@/lib/data/stale-tasks';
import { asWorkspace } from '@/lib/db';
import type { Client, Credit, Deal, Lead, Post, Snapshot, SystemError, Task } from '@/lib/types';

const ROWS = 200;

export function loadSnapshot(workspaceId: string): Promise<Snapshot> {
  return asWorkspace(workspaceId, readSnapshot);
}

async function readSnapshot(sql: postgres.TransactionSql): Promise<Snapshot> {
  await closeStaleTasks(sql);
  const [clients, credits, leads, deals, tasks, posts, errors] = await Promise.all([
    sql<Client[]>`select id, name from clients order by name`,
    sql<Credit[]>`
      select client_id, clients.name as client, kind, remaining, total
      from credits join clients on clients.id = client_id
      order by clients.name, kind`,
    sql<Lead[]>`
      select leads.id, client_id, clients.name as client, leads.name, source, leads.created_at
      from leads join clients on clients.id = client_id
      order by leads.created_at desc limit ${ROWS}`,
    sql<Deal[]>`
      select * from (
        select distinct on (client_id, deal_id)
          deal_id, client_id, clients.name as client, stage_to as stage, moved_at
        from deal_moves join clients on clients.id = client_id
        order by client_id, deal_id, moved_at desc
      ) latest
      order by moved_at desc limit ${ROWS}`,
    sql<Task[]>`
      select tasks.id, client_id, clients.name as client, task_type, topic, status, result, started_at
      from tasks join clients on clients.id = client_id
      order by started_at desc limit ${ROWS}`,
    sql<Post[]>`
      select posts.id, client_id, clients.name as client, platform, title, views, likes, clicks, posted_at
      from posts join clients on clients.id = client_id
      order by posted_at desc limit ${ROWS}`,
    sql<SystemError[]>`
      select errors.id, client_id, clients.name as client, source, message, errors.created_at, resolved_at
      from errors left join clients on clients.id = client_id
      order by errors.created_at desc limit ${ROWS}`,
  ]);
  return { clients, credits, leads, deals, tasks, posts, errors };
}
