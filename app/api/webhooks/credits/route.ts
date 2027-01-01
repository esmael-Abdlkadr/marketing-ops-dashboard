import { z } from 'zod';
import { findOrAddClient } from '@/lib/data/clients';
import { asWorkspace } from '@/lib/db';
import { CREDIT_KINDS } from '@/lib/types';
import { webhook } from '@/lib/webhook';

const use = z.object({
  client: z.string().trim().min(1).max(80),
  kind: z.enum(CREDIT_KINDS),
  used: z.number().int().min(1).max(1000),
});

export const POST = webhook('credits', use, (workspaceId, { client, kind, used }) =>
  asWorkspace(workspaceId, async (sql) => {
    const clientId = await findOrAddClient(sql, workspaceId, client);
    const [before] = await sql<{ remaining: number }[]>`
      select remaining from credits where client_id = ${clientId} and kind = ${kind} for update`;
    const amount = Math.min(used, before.remaining);
    if (amount > 0) {
      await sql`update credits set remaining = remaining - ${amount} where client_id = ${clientId} and kind = ${kind}`;
      await sql`
        insert into credit_uses (workspace_id, client_id, kind, amount)
        values (${workspaceId}, ${clientId}, ${kind}, ${amount})`;
    }
    return { remaining: before.remaining - amount };
  })
);
