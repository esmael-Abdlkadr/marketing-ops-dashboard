import 'server-only';
import { database } from '@/lib/db';
import type { CreditKind, Platform, Stage, TaskStatus, TaskType } from '@/lib/types';
import type { Workspace } from '@/lib/session';

type DemoClient = {
  name: string;
  credits: Record<CreditKind, [remaining: number, total: number]>;
  leads: [name: string, source: string, hoursAgo: number][];
  moves: [deal: string, from: Stage, to: Stage, hoursAgo: number][];
  tasks: [type: TaskType, topic: string, status: TaskStatus, hoursAgo: number, result?: string][];
  posts: [platform: Platform, title: string, views: number, likes: number, clicks: number, hoursAgo: number][];
  errors: [source: string, message: string, hoursAgo: number][];
};

const CLIENTS: DemoClient[] = [
  {
    name: 'Harbor Dental',
    credits: { image: [64, 100], video: [31, 50], post: [142, 200] },
    leads: [
      ['Maya Lindqvist', 'google', 3],
      ['Tom Becker', 'referral', 27],
      ['Ana Ribeiro', 'facebook', 75],
    ],
    moves: [
      ['HD-104', 'lead', 'qualified', 96],
      ['HD-104', 'qualified', 'meeting', 20],
      ['HD-101', 'proposal', 'negotiation', 220],
      ['HD-098', 'negotiation', 'won', 130],
      ['HD-107', 'lead', 'qualified', 6],
    ],
    tasks: [
      [
        'social_post',
        'Free check-up week for new patients',
        'completed',
        30,
        'New to Harbor Dental? Book a free check-up this week. It takes 20 minutes, and you leave with a clear plan for your teeth.',
      ],
    ],
    posts: [
      ['instagram', 'How to brush with braces', 3120, 268, 71, 40],
      ['facebook', 'Meet our new hygienist', 1480, 52, 11, 100],
      ['instagram', 'Is your toothbrush too old?', 1910, 70, 18, 160],
      ['facebook', 'Holiday opening hours', 1260, 31, 9, 230],
    ],
    errors: [],
  },
  {
    name: 'Peak Cycling Studio',
    credits: { image: [9, 100], video: [0, 50], post: [58, 200] },
    leads: [
      ['Jonas Weber', 'instagram', 1],
      ['Lucia Romano', 'instagram', 9],
      ['Sam Carter', 'google', 50],
      ['Hana Sato', 'direct', 98],
    ],
    moves: [
      ['PC-031', 'qualified', 'proposal', 290],
      ['PC-034', 'lead', 'qualified', 44],
      ['PC-029', 'meeting', 'lost', 180],
      ['PC-027', 'negotiation', 'won', 70],
    ],
    tasks: [
      ['email_campaign', 'New year class pack, 10 rides', 'failed', 5],
      [
        'content_generation',
        'What to eat before a morning ride',
        'completed',
        72,
        'A morning ride feels easier when you eat a little first. A banana or a slice of toast 30 minutes before class is enough for most people.',
      ],
    ],
    posts: [
      ['instagram', '5 am ride club', 2740, 151, 38, 28],
      ['x', 'New playlist is up', 860, 22, 9, 90],
      ['instagram', 'Coach tips: your saddle height', 2310, 118, 41, 150],
    ],
    errors: [['n8n', 'The email workflow stopped: no video credits for the attached clip.', 5]],
  },
  {
    name: 'Willow & Co Interiors',
    credits: { image: [88, 100], video: [44, 50], post: [171, 200] },
    leads: [
      ['Priya Nair', 'linkedin', 14],
      ['Oliver Grant', 'referral', 61],
    ],
    moves: [
      ['WI-012', 'lead', 'qualified', 150],
      ['WI-012', 'qualified', 'meeting', 52],
      ['WI-009', 'meeting', 'proposal', 34],
      ['WI-006', 'negotiation', 'won', 260],
    ],
    tasks: [],
    posts: [
      ['linkedin', 'Before and after: a small office', 1650, 92, 34, 55],
      ['linkedin', 'Three colors that calm a room', 1240, 61, 20, 140],
      ['instagram', 'The oak table story', 1980, 96, 25, 210],
    ],
    errors: [['ghl', 'A form was sent without a name. The lead was not saved.', 31]],
  },
];

function hoursBefore(hours: number): Date {
  return new Date(Date.now() - hours * 3_600_000);
}

export function createDemo(): Promise<Workspace> {
  return database().begin(async (sql) => {
    const [workspace] = await sql<Workspace[]>`insert into workspaces (kind) values ('guest') returning id, kind`;
    const clients = await sql<{ id: string; name: string }[]>`
      insert into clients ${sql(CLIENTS.map(({ name }) => ({ workspace_id: workspace.id, name })))}
      returning id, name`;

    const rows = <Row extends object>(build: (client: DemoClient) => Row[]) =>
      CLIENTS.flatMap((client) => {
        const owner = {
          workspace_id: workspace.id,
          client_id: clients.find(({ name }) => name === client.name)!.id,
        };
        return build(client).map((row) => ({ ...owner, ...row }));
      });

    await sql`insert into credits ${sql(
      rows(({ credits }) =>
        Object.entries(credits).map(([kind, [remaining, total]]) => ({ kind, remaining, total }))
      )
    )}`;
    await sql`insert into leads ${sql(
      rows(({ leads }) =>
        leads.map(([name, source, hours]) => ({ name, source, created_at: hoursBefore(hours) }))
      )
    )}`;
    await sql`insert into deal_moves ${sql(
      rows(({ moves }) =>
        moves.map(([deal_id, stage_from, stage_to, hours]) => ({
          deal_id,
          stage_from,
          stage_to,
          moved_at: hoursBefore(hours),
        }))
      )
    )}`;
    await sql`insert into tasks ${sql(
      rows(({ tasks }) =>
        tasks.map(([task_type, topic, status, hours, result = null]) => ({
          task_type,
          topic,
          status,
          result,
          started_at: hoursBefore(hours),
          completed_at: hoursBefore(hours),
        }))
      )
    )}`;
    await sql`insert into posts ${sql(
      rows(({ posts }) =>
        posts.map(([platform, title, views, likes, clicks, hours]) => ({
          platform,
          title,
          views,
          likes,
          clicks,
          posted_at: hoursBefore(hours),
        }))
      )
    )}`;
    await sql`insert into errors ${sql(
      rows(({ errors }) =>
        errors.map(([source, message, hours]) => ({ source, message, created_at: hoursBefore(hours) }))
      )
    )}`;
    return workspace;
  }) as Promise<Workspace>;
}
