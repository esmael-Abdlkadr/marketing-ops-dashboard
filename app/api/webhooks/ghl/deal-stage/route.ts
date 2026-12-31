import { z } from 'zod';
import { findOrAddClient } from '@/lib/data/clients';
import { asWorkspace } from '@/lib/db';
import { STAGES } from '@/lib/types';
import { webhook } from '@/lib/webhook';

const move = z.object({
  client: z.string().trim().min(1).max(80),
  deal_id: z.string().trim().min(1).max(60),
  stage_from: z.enum(STAGES),
  stage_to: z.enum(STAGES),
});

export const POST = webhook('ghl', move, (workspaceId, { client, deal_id, stage_from, stage_to }) =>
  asWorkspace(workspaceId, async (sql) => {
    const clientId = await findOrAddClient(sql, workspaceId, client);
    const [saved] = await sql`
      insert into deal_moves (workspace_id, client_id, deal_id, stage_from, stage_to)
      values (${workspaceId}, ${clientId}, ${deal_id}, ${stage_from}, ${stage_to})
      returning id`;
    return { move_id: saved.id };
  })
);
