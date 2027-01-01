import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import postgres from 'postgres';

const sql = postgres(process.env.DATABASE_URL!, { max: 2, prepare: false });
const TABLES = [
  'clients',
  'credits',
  'credit_uses',
  'leads',
  'deal_moves',
  'tasks',
  'posts',
  'errors',
  'fixes',
  'reports',
];
let mine = '';
let other = '';
let otherClient = '';

function as<Result>(workspaceId: string, work: (tx: postgres.TransactionSql) => Promise<Result>) {
  return sql.begin(async (tx) => {
    await tx`select set_config('role', 'dashboard_app', true), set_config('app.workspace_id', ${workspaceId}, true)`;
    return work(tx);
  }) as Promise<Result>;
}

before(async () => {
  const made = await sql<{ id: string }[]>`insert into workspaces (kind) values ('guest'), ('guest') returning id`;
  [mine, other] = made.map(({ id }) => id);
  const [client] = await sql<{ id: string }[]>`
    insert into clients (workspace_id, name) values (${other}, 'Not yours') returning id`;
  otherClient = client.id;
  const owner = { workspace_id: other, client_id: otherClient };
  await sql`insert into credits ${sql({ ...owner, kind: 'post', remaining: 5, total: 5 })}`;
  await sql`insert into leads ${sql({ ...owner, name: 'Lead', source: 'test' })}`;
  await sql`insert into deal_moves ${sql({ ...owner, deal_id: 'D', stage_from: 'lead', stage_to: 'won' })}`;
  await sql`insert into tasks ${sql({ ...owner, task_type: 'social_post', topic: 'Topic' })}`;
  await sql`insert into posts ${sql({ ...owner, platform: 'x', title: 'Post' })}`;
  await sql`insert into errors ${sql({ ...owner, source: 'test', message: 'Error' })}`;
  await sql`insert into credit_uses ${sql({ ...owner, kind: 'post', amount: 1 })}`;
  await sql`insert into fixes ${sql({ ...owner, alert_id: 'deal:x', text: 'Hello' })}`;
  await sql`insert into reports ${sql({ ...owner, body: '{}' })}`;
});

after(async () => {
  await sql`delete from workspaces where id in (${mine}, ${other})`;
  await sql.end();
});

for (const table of TABLES) {
  test(`${table}: another workspace is invisible and cannot be changed`, async () => {
    await as(mine, async (tx) => {
      assert.equal((await tx`select 1 from ${tx(table)}`).length, 0);
      assert.equal((await tx`update ${tx(table)} set workspace_id = ${mine}`).count, 0);
      assert.equal((await tx`delete from ${tx(table)}`).count, 0);
    });
    assert.equal((await as(other, (tx) => tx`select 1 from ${tx(table)}`)).length, 1);
  });
}

test('nobody can write into another workspace', async () => {
  await assert.rejects(
    as(mine, (tx) => tx`insert into clients (workspace_id, name) values (${other}, 'Intruder')`),
    /row-level security/
  );
});

test('a row cannot point to a client of another workspace', async () => {
  await assert.rejects(
    as(
      mine,
      (tx) => tx`insert into leads (workspace_id, client_id, name, source) values (${mine}, ${otherClient}, 'x', 'x')`
    ),
    /foreign key/
  );
});

test('without a workspace nothing is visible', async () => {
  assert.equal((await as('', (tx) => tx`select 1 from clients`)).length, 0);
});

test('the app role cannot read workspaces or counters', async () => {
  await assert.rejects(as(mine, (tx) => tx`select 1 from workspaces`), /permission denied/);
  await assert.rejects(as(mine, (tx) => tx`select 1 from usage_counters`), /permission denied/);
});
