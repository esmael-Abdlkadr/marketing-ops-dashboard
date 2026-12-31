import 'server-only';
import postgres from 'postgres';
import { required } from '@/lib/env';

let connection: postgres.Sql | undefined;

export function database(): postgres.Sql {
  connection ??= postgres(required('DATABASE_URL'), { max: 5, prepare: false, idle_timeout: 20 });
  return connection;
}

export function asWorkspace<Result>(
  workspaceId: string,
  work: (sql: postgres.TransactionSql) => Promise<Result>
): Promise<Result> {
  return database().begin(async (sql) => {
    await sql`select set_config('role', 'dashboard_app', true), set_config('app.workspace_id', ${workspaceId}, true)`;
    return work(sql);
  }) as Promise<Result>;
}
