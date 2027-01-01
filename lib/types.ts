export const STAGES = ['lead', 'qualified', 'meeting', 'proposal', 'negotiation', 'won', 'lost'] as const;
export const TASK_TYPES = ['social_post', 'email_campaign', 'content_generation'] as const;
export const CREDIT_KINDS = ['image', 'video', 'post'] as const;

export type Stage = (typeof STAGES)[number];
export type TaskType = (typeof TASK_TYPES)[number];
export type CreditKind = (typeof CREDIT_KINDS)[number];
export type TaskStatus = 'queued' | 'in_progress' | 'completed' | 'failed';
export type Platform = 'linkedin' | 'instagram' | 'x' | 'facebook';

export type Client = { id: string; name: string };

export type Credit = { client_id: string; client: string; kind: CreditKind; remaining: number; total: number };

export type Lead = { id: string; client_id: string; client: string; name: string; source: string; created_at: Date };

export type DealMove = {
  deal_id: string;
  client_id: string;
  client: string;
  stage_from: Stage;
  stage_to: Stage;
  moved_at: Date;
};

export type CreditUse = { client_id: string; kind: CreditKind; amount: number; used_at: Date };

export type Fix = { id: string; client_id: string; alert_id: string; text: string; done_at: Date };

export type Deal = { deal_id: string; client_id: string; client: string; stage: Stage; moved_at: Date };

export type Task = {
  id: string;
  client_id: string;
  client: string;
  task_type: TaskType;
  topic: string;
  status: TaskStatus;
  result: string | null;
  started_at: Date;
  completed_at: Date | null;
};

export type Post = {
  id: string;
  client_id: string;
  client: string;
  platform: Platform;
  title: string;
  views: number;
  likes: number;
  clicks: number;
  posted_at: Date;
};

export type SystemError = {
  id: string;
  client_id: string | null;
  client: string | null;
  source: string;
  message: string;
  created_at: Date;
  resolved_at: Date | null;
};

export type Snapshot = {
  clients: Client[];
  credits: Credit[];
  leads: Lead[];
  deals: Deal[];
  tasks: Task[];
  posts: Post[];
  errors: SystemError[];
  fixes: Fix[];
};

export type History = Omit<Snapshot, 'deals'> & { now: Date; moves: DealMove[]; uses: CreditUse[] };

export const TASK_NAMES: Record<TaskType, string> = {
  social_post: 'Social post',
  email_campaign: 'Email campaign',
  content_generation: 'Blog intro',
};

export const STAGE_NAMES: Record<Stage, string> = {
  lead: 'Lead',
  qualified: 'Qualified',
  meeting: 'Meeting',
  proposal: 'Proposal',
  negotiation: 'Negotiation',
  won: 'Won',
  lost: 'Lost',
};

export const PLATFORM_NAMES: Record<Platform, string> = {
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  x: 'X',
  facebook: 'Facebook',
};
