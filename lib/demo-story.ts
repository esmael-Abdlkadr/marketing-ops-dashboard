import type { CreditKind, History, Platform, Stage, TaskStatus, TaskType } from './types.ts';

type Story = {
  name: string;
  credits: Record<CreditKind, [remaining: number, total: number]>;
  uses: [kind: CreditKind, amount: number, hoursAgo: number][];
  leads: [name: string, source: string, hoursAgo: number][];
  moves: [deal: string, from: Stage, to: Stage, hoursAgo: number][];
  tasks: [type: TaskType, topic: string, status: TaskStatus, hoursAgo: number, result?: string][];
  posts: [platform: Platform, title: string, views: number, likes: number, clicks: number, hoursAgo: number][];
  errors: [source: string, message: string, hoursAgo: number][];
  fixes: [alert: string, text: string, hoursAgo: number][];
};

export const STORIES: Story[] = [
  {
    name: 'Harbor Dental',
    credits: { image: [64, 100], video: [13, 50], post: [142, 200] },
    uses: [
      ['video', 6, 300],
      ['video', 5, 190],
      ['video', 7, 90],
      ['video', 6, 30],
      ['image', 12, 210],
      ['image', 9, 60],
      ['post', 8, 120],
    ],
    leads: [
      ['Maya Lindqvist', 'google', 3],
      ['Tom Becker', 'referral', 27],
      ['Ana Ribeiro', 'facebook', 75],
      ['Greta Holm', 'referral', 215],
      ['Felix Brandt', 'google', 260],
    ],
    moves: [
      ['HD-107', 'lead', 'qualified', 6],
      ['HD-104', 'lead', 'qualified', 96],
      ['HD-104', 'qualified', 'meeting', 20],
      ['HD-101', 'proposal', 'negotiation', 220],
      ['HD-098', 'negotiation', 'won', 130],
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
    fixes: [
      ['leads', 'Hello Greta, welcome to Harbor Dental. Which day suits you best?', 180],
      ['leads', 'Hello Felix, thank you for your message. When would you like to visit us?', 250],
    ],
  },
  {
    name: 'Peak Cycling Studio',
    credits: { image: [9, 100], video: [0, 50], post: [58, 200] },
    uses: [
      ['video', 9, 290],
      ['video', 8, 200],
      ['video', 11, 110],
      ['video', 7, 52],
      ['video', 5, 20],
      ['image', 24, 250],
      ['image', 19, 140],
      ['image', 16, 44],
      ['post', 22, 180],
      ['post', 14, 70],
    ],
    leads: [
      ['Jonas Weber', 'instagram', 1],
      ['Lucia Romano', 'instagram', 9],
      ['Sam Carter', 'google', 50],
      ['Hana Sato', 'direct', 98],
      ['Leo Martin', 'instagram', 205],
      ['Elif Kaya', 'google', 232],
    ],
    moves: [
      ['PC-034', 'lead', 'qualified', 44],
      ['PC-031', 'qualified', 'proposal', 290],
      ['PC-029', 'meeting', 'lost', 180],
      ['PC-027', 'negotiation', 'won', 70],
      ['PC-024', 'negotiation', 'won', 245],
    ],
    tasks: [
      ['email_campaign', 'New year class pack, 10 rides', 'failed', 15],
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
      ['instagram', 'Snow day, we still ride', 2090, 109, 26, 222],
      ['x', 'Two bikes free tonight', 640, 17, 11, 300],
    ],
    errors: [['n8n', 'The email workflow stopped: no video credits for the attached clip.', 15]],
    fixes: [['leads', 'Hello Leo, hello Elif, your first ride is waiting. Which evening works for you?', 186]],
  },
  {
    name: 'Willow & Co Interiors',
    credits: { image: [88, 100], video: [44, 50], post: [61, 200] },
    uses: [
      ['post', 24, 280],
      ['post', 26, 170],
      ['post', 31, 80],
      ['post', 29, 18],
      ['image', 7, 130],
    ],
    leads: [
      ['Priya Nair', 'linkedin', 14],
      ['Oliver Grant', 'referral', 190],
    ],
    moves: [
      ['WI-012', 'lead', 'qualified', 150],
      ['WI-012', 'qualified', 'meeting', 52],
      ['WI-009', 'meeting', 'proposal', 34],
      ['WI-006', 'negotiation', 'won', 260],
    ],
    tasks: [
      [
        'social_post',
        'A calm home office in one weekend',
        'completed',
        60,
        'One weekend is enough for a calm home office. Clear the desk, move it to the window, and add one warm lamp.',
      ],
    ],
    posts: [
      ['linkedin', 'Before and after: a small office', 1650, 92, 34, 55],
      ['linkedin', 'Three colors that calm a room', 1240, 61, 20, 140],
      ['instagram', 'The oak table story', 1980, 96, 25, 210],
    ],
    errors: [['ghl', 'A form was sent without a name. The lead was not saved.', 31]],
    fixes: [['leads', 'Hello Oliver, thank you for writing. I would love to see photos of the room first.', 130]],
  },
  {
    name: 'Corner Bakery',
    credits: { image: [71, 100], video: [22, 50], post: [96, 200] },
    uses: [
      ['image', 8, 230],
      ['image', 6, 100],
      ['video', 3, 160],
      ['post', 11, 150],
      ['post', 9, 40],
    ],
    leads: [
      ['Nina Kovacs', 'instagram', 33],
      ['Omar Haddad', 'google', 66],
      ['Sofia Lund', 'referral', 212],
    ],
    moves: [
      ['CB-021', 'lead', 'qualified', 115],
      ['CB-018', 'qualified', 'meeting', 60],
      ['CB-015', 'proposal', 'won', 205],
    ],
    tasks: [
      ['social_post', 'Saturday bread class', 'failed', 40],
      [
        'email_campaign',
        'Order your birthday cake online',
        'completed',
        170,
        'Subject: Your next birthday cake is three clicks away\n\nYou can now order your cake online. Choose the size, write the name, and pick it up fresh from the shop.',
      ],
    ],
    posts: [
      ['instagram', 'Sourdough, hour by hour', 2210, 131, 29, 64],
      ['facebook', 'New winter menu', 980, 40, 14, 125],
      ['instagram', 'Meet the night baker', 1760, 98, 17, 240],
    ],
    errors: [['ai', 'The task "Saturday bread class" failed. The credit was given back.', 40]],
    fixes: [['leads', 'Hello Sofia, thank you for writing. How many guests will you have?', 190]],
  },
  {
    name: 'Lumen Language School',
    credits: { image: [52, 100], video: [37, 50], post: [133, 200] },
    uses: [
      ['image', 10, 270],
      ['image', 7, 95],
      ['post', 13, 200],
      ['post', 10, 65],
    ],
    leads: [
      ['Carla Mendes', 'facebook', 11],
      ['Yuki Tanaka', 'google', 300],
      ['Ben Osei', 'referral', 310],
    ],
    moves: [
      ['LS-044', 'qualified', 'meeting', 26],
      ['LS-041', 'lead', 'qualified', 330],
      ['LS-041', 'qualified', 'proposal', 118],
      ['LS-039', 'meeting', 'proposal', 334],
      ['LS-039', 'proposal', 'won', 102],
    ],
    tasks: [
      ['social_post', 'Learn your first 50 words', 'failed', 290],
      ['email_campaign', 'Evening courses for beginners', 'failed', 275],
      [
        'social_post',
        'Free trial lesson on Thursday',
        'completed',
        120,
        'Curious about a new language? Join a free trial lesson on Thursday evening. Bring a friend and zero experience.',
      ],
    ],
    posts: [
      ['facebook', 'Five words you already know', 2480, 201, 64, 75],
      ['instagram', 'A day at our summer school', 1530, 51, 12, 165],
      ['facebook', 'Teacher of the month', 1120, 39, 8, 250],
    ],
    errors: [],
    fixes: [['leads', 'Hello Ben, hello Yuki, thank you for your interest. Shall we find your level together?', 235]],
  },
];

export function storyHistory(now: Date): History {
  const at = (hours: number) => new Date(now.getTime() - hours * 3_600_000);
  const gather = <Row>(build: (story: Story, own: { client_id: string; client: string }) => Row[]) =>
    STORIES.flatMap((story, index) => build(story, { client_id: `demo-${index}`, client: story.name }));
  const newest = <Row>(rows: Row[], when: (row: Row) => Date) =>
    rows.sort((a, b) => when(b).getTime() - when(a).getTime());

  return {
    now,
    clients: STORIES.map(({ name }, index) => ({ id: `demo-${index}`, name })),
    credits: gather(({ credits }, own) =>
      Object.entries(credits).map(([kind, [remaining, total]]) => ({ ...own, kind: kind as CreditKind, remaining, total }))
    ),
    uses: gather(({ uses }, { client_id }) =>
      uses.map(([kind, amount, hours]) => ({ client_id, kind, amount, used_at: at(hours) }))
    ),
    leads: newest(
      gather(({ leads }, own) =>
        leads.map(([name, source, hours]) => ({ ...own, id: name, name, source, created_at: at(hours) }))
      ),
      ({ created_at }) => created_at
    ),
    moves: gather(({ moves }, own) =>
      moves.map(([deal_id, stage_from, stage_to, hours]) => ({ ...own, deal_id, stage_from, stage_to, moved_at: at(hours) }))
    ),
    tasks: newest(
      gather(({ tasks }, own) =>
        tasks.map(([task_type, topic, status, hours, result = null]) => ({
          ...own,
          id: topic,
          task_type,
          topic,
          status,
          result,
          started_at: at(hours),
          completed_at: at(hours),
        }))
      ),
      ({ started_at }) => started_at
    ),
    posts: newest(
      gather(({ posts }, own) =>
        posts.map(([platform, title, views, likes, clicks, hours]) => ({
          ...own,
          id: title,
          platform,
          title,
          views,
          likes,
          clicks,
          posted_at: at(hours),
        }))
      ),
      ({ posted_at }) => posted_at
    ),
    errors: newest(
      gather(({ errors }, own) =>
        errors.map(([source, message, hours]) => ({
          ...own,
          id: message,
          source,
          message,
          created_at: at(hours),
          resolved_at: null,
        }))
      ),
      ({ created_at }) => created_at
    ),
    fixes: gather(({ fixes }, { client_id }) =>
      fixes.map(([alert, text, hours]) => ({
        id: `${client_id}:${alert}:${hours}`,
        client_id,
        alert_id: `${alert}:${client_id}`,
        text,
        done_at: at(hours),
      }))
    ),
  };
}
