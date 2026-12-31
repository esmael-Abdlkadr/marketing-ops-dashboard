import { z } from 'zod';
import { findOrAddClient } from '@/lib/data/clients';
import { asWorkspace } from '@/lib/db';
import { webhook } from '@/lib/webhook';

const form = z.object({
  client: z.string().trim().min(1).max(80),
  form_id: z.string().trim().max(120).optional(),
  lead: z.object({
    name: z.string().trim().min(1).max(120),
    source: z.string().trim().min(1).max(60).default('form'),
  }),
});

export const POST = webhook('ghl', form, (workspaceId, { client, form_id, lead }) =>
  asWorkspace(workspaceId, async (sql) => {
    const clientId = await findOrAddClient(sql, workspaceId, client);
    const [saved] = await sql`
      insert into leads (workspace_id, client_id, name, source, form_id)
      values (${workspaceId}, ${clientId}, ${lead.name}, ${lead.source}, ${form_id ?? null})
      returning id`;
    return { lead_id: saved.id };
  })
);
