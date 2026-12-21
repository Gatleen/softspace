-- ════════════════════════════════════════════════════════════════════
-- SoftSpace · Learning (Study Nook) tables
--
-- Safe to run more than once. It:
--   1. creates any of the 3 Learning tables that are missing,
--   2. adds any missing columns to tables that already exist,
--   3. lets the app read and write them (same open access the app's
--      other tables use: it talks to Supabase with the public anon key).
--
-- How to run: Supabase dashboard → SQL Editor → New query → paste → Run.
-- ════════════════════════════════════════════════════════════════════

-- 1 ─ Tables ─────────────────────────────────────────────────────────
create table if not exists public.learning_projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table if not exists public.learning_subtasks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  project_id uuid references public.learning_projects(id) on delete cascade
);

create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

-- 2 ─ Columns the app uses (added only if missing) ───────────────────
alter table public.learning_projects
  add column if not exists title           text    not null default '',
  add column if not exists description     text    not null default '',
  add column if not exists status          text    not null default 'idea',
  add column if not exists started_at      date,
  add column if not exists source_name     text    not null default '',
  add column if not exists source_url      text    not null default '',
  add column if not exists category        text    not null default 'Other',
  add column if not exists estimated_hours numeric,
  add column if not exists hours_spent     numeric not null default 0,
  add column if not exists certificate     boolean not null default false;

alter table public.learning_subtasks
  add column if not exists project_id uuid,
  add column if not exists text       text    not null default '',
  add column if not exists completed  boolean not null default false;

alter table public.daily_logs
  add column if not exists date    date not null default current_date,
  add column if not exists content text not null default '';

-- 3 ─ Access for the app ─────────────────────────────────────────────
alter table public.learning_projects enable row level security;
alter table public.learning_subtasks enable row level security;
alter table public.daily_logs        enable row level security;

do $$
declare t text;
begin
  foreach t in array array['learning_projects', 'learning_subtasks', 'daily_logs'] loop
    if not exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = t and policyname = 'softspace_app_access'
    ) then
      execute format(
        'create policy softspace_app_access on public.%I for all to anon, authenticated using (true) with check (true)', t);
    end if;
  end loop;
end $$;

grant select, insert, update, delete on public.learning_projects, public.learning_subtasks, public.daily_logs to anon, authenticated;

-- Refresh Supabase's API cache so the app sees the changes immediately
notify pgrst, 'reload schema';
