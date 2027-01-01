create table if not exists workspaces (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('guest', 'owner')),
  created_at timestamptz not null default now()
);

create unique index if not exists one_owner_workspace on workspaces (kind) where kind = 'owner';

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  name text not null check (length(name) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (workspace_id, name),
  unique (id, workspace_id)
);

create table if not exists credits (
  client_id uuid not null,
  workspace_id uuid not null,
  kind text not null check (kind in ('image', 'video', 'post')),
  remaining int not null check (remaining >= 0),
  total int not null check (total > 0),
  primary key (client_id, kind),
  foreign key (client_id, workspace_id) references clients (id, workspace_id) on delete cascade
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  client_id uuid not null,
  name text not null,
  source text not null,
  form_id text,
  created_at timestamptz not null default now(),
  foreign key (client_id, workspace_id) references clients (id, workspace_id) on delete cascade
);

create table if not exists deal_moves (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  client_id uuid not null,
  deal_id text not null,
  stage_from text not null,
  stage_to text not null,
  moved_at timestamptz not null default now(),
  foreign key (client_id, workspace_id) references clients (id, workspace_id) on delete cascade
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  client_id uuid not null,
  task_type text not null check (task_type in ('social_post', 'email_campaign', 'content_generation')),
  topic text not null check (length(topic) between 1 and 200),
  status text not null default 'queued' check (status in ('queued', 'in_progress', 'completed', 'failed')),
  result text,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  foreign key (client_id, workspace_id) references clients (id, workspace_id) on delete cascade
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  client_id uuid not null,
  platform text not null check (platform in ('linkedin', 'instagram', 'x', 'facebook')),
  title text not null,
  views int not null default 0 check (views >= 0),
  likes int not null default 0 check (likes >= 0),
  clicks int not null default 0 check (clicks >= 0),
  posted_at timestamptz not null default now(),
  foreign key (client_id, workspace_id) references clients (id, workspace_id) on delete cascade
);

create table if not exists errors (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces on delete cascade,
  client_id uuid,
  source text not null,
  message text not null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  foreign key (client_id, workspace_id) references clients (id, workspace_id) on delete cascade
);

create table if not exists credit_uses (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  client_id uuid not null,
  kind text not null check (kind in ('image', 'video', 'post')),
  amount int not null check (amount > 0),
  used_at timestamptz not null default now(),
  foreign key (client_id, workspace_id) references clients (id, workspace_id) on delete cascade
);

create table if not exists fixes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  client_id uuid not null,
  alert_id text not null check (length(alert_id) between 1 and 200),
  text text not null check (length(text) between 1 and 4000),
  done_at timestamptz not null default now(),
  foreign key (client_id, workspace_id) references clients (id, workspace_id) on delete cascade
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  client_id uuid not null,
  body jsonb not null,
  created_at timestamptz not null default now(),
  foreign key (client_id, workspace_id) references clients (id, workspace_id) on delete cascade
);

create table if not exists usage_counters (
  key text not null,
  day date not null default current_date,
  count int not null default 1,
  primary key (key, day)
);

create index if not exists leads_by_workspace on leads (workspace_id, created_at desc);
create index if not exists moves_by_workspace on deal_moves (workspace_id, moved_at desc);
create index if not exists tasks_by_workspace on tasks (workspace_id, started_at desc);
create index if not exists posts_by_workspace on posts (workspace_id, posted_at desc);
create index if not exists errors_by_workspace on errors (workspace_id, created_at desc);
create index if not exists uses_by_workspace on credit_uses (workspace_id, used_at desc);
create index if not exists fixes_by_workspace on fixes (workspace_id, done_at desc);
create index if not exists reports_by_workspace on reports (workspace_id, created_at desc);

do $$
begin
  if not exists (select from pg_roles where rolname = 'dashboard_app') then
    create role dashboard_app nologin;
  end if;
end $$;

grant dashboard_app to current_user;
grant usage on schema public to dashboard_app;

do $$
declare
  name text;
begin
  foreach name in array array[
    'clients', 'credits', 'credit_uses', 'leads', 'deal_moves', 'tasks', 'posts', 'errors', 'fixes', 'reports'
  ] loop
    execute format('alter table %I enable row level security', name);
    execute format('grant select, insert, update, delete on %I to dashboard_app', name);
    execute format('drop policy if exists own_rows on %I', name);
    execute format(
      'create policy own_rows on %I to dashboard_app
         using (workspace_id = nullif(current_setting(''app.workspace_id'', true), '''')::uuid)
         with check (workspace_id = nullif(current_setting(''app.workspace_id'', true), '''')::uuid)',
      name
    );
  end loop;
end $$;
