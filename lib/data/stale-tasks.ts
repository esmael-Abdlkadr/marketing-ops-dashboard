import 'server-only';
import type postgres from 'postgres';

const PATIENCE_MINUTES = 10;

export async function closeStaleTasks(sql: postgres.TransactionSql): Promise<void> {
  await sql`
    with closed as (
      update tasks set status = 'failed', completed_at = now()
      where status in ('queued', 'in_progress') and started_at < now() - make_interval(mins => ${PATIENCE_MINUTES})
      returning workspace_id, client_id, topic, started_at
    ), unused as (
      delete from credit_uses using closed
      where credit_uses.client_id = closed.client_id and kind = 'post' and used_at = closed.started_at
    ), refunded as (
      update credits set remaining = least(remaining + refund.amount, total)
      from (select client_id, count(*)::int as amount from closed group by client_id) refund
      where credits.client_id = refund.client_id and kind = 'post'
    )
    insert into errors (workspace_id, client_id, source, message)
    select workspace_id, client_id, 'tasks',
      'The task "' || topic || '" got no answer in ' || ${PATIENCE_MINUTES}::text || ' minutes. The credit was given back.'
    from closed`;
}
