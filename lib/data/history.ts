import 'server-only';
import type postgres from 'postgres';
import { closeStaleTasks } from '@/lib/data/stale-tasks';
import { asWorkspace } from '@/lib/db';
import type { Client, Credit, CreditUse, DealMove, Fix, History, Lead, Post, SystemError, Task } from '@/lib/types';

const ROWS = 200;
const MOVES = 1000;

export function loadHistory(workspaceId: string): Promise<History> {
  return asWorkspace(workspaceId, readHistory);
}

async function readHistory(sql: postgres.TransactionSql): Promise<History> {
  await closeStaleTasks(sql);
  const [[{ now }], clients, credits, uses, leads, moves, tasks, posts, errors, fixes] = await Promise.all([
    sql<{ now: Date }[]>`select clock_timestamp() as now`,
    sql<Client[]>`select id, name from clients order by created_at, name`,
    sql<Credit[]>`
      select client_id, clients.name as client, kind, remaining, total
      from credits join clients on clients.id = client_id
      order by clients.name, kind`,
    sql<CreditUse[]>`
      select client_id, kind, amount, used_at from credit_uses
      where used_at > now() - interval '28 days'
      order by used_at desc limit ${MOVES}`,
    sql<Lead[]>`
      select leads.id, client_id, clients.name as client, leads.name, source, leads.created_at
      from leads join clients on clients.id = client_id
      order by leads.created_at desc limit ${ROWS}`,
    sql<DealMove[]>`
      select client_id, clients.name as client, deal_id, stage_from, stage_to, moved_at
      from deal_moves join clients on clients.id = client_id
      order by moved_at desc limit ${MOVES}`,
    sql<Task[]>`
      select tasks.id, client_id, clients.name as client, task_type, topic, status, result, started_at, completed_at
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
    sql<Fix[]>`
      select id, client_id, alert_id, text, done_at from fixes
      order by done_at desc limit ${ROWS}`,
  ]);
  return { now, clients, credits, uses, leads, moves, tasks, posts, errors, fixes };
}
