-- Listing Desk database setup.
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

-- 1. One row per user with their plan. Everyone is on the free plan for now.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  plan text not null default 'free',
  created_at timestamptz not null default now()
);

-- 2. Each user's dashboard data (templates, products, P&L, calculator inputs) as JSON.
create table if not exists public.desk_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 3. Row-level security: a signed-in user can only see and change their own rows.
alter table public.profiles enable row level security;
alter table public.desk_data enable row level security;

drop policy if exists "Own profile: read" on public.profiles;
create policy "Own profile: read" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Own desk data: read" on public.desk_data;
create policy "Own desk data: read" on public.desk_data
  for select using (auth.uid() = user_id);

drop policy if exists "Own desk data: insert" on public.desk_data;
create policy "Own desk data: insert" on public.desk_data
  for insert with check (auth.uid() = user_id);

drop policy if exists "Own desk data: update" on public.desk_data;
create policy "Own desk data: update" on public.desk_data
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Own desk data: delete" on public.desk_data;
create policy "Own desk data: delete" on public.desk_data
  for delete using (auth.uid() = user_id);

-- 4. Create a free-plan profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Listing templates, one row each, shared by the website dashboard and the Chrome extension.
--    `fields`   = the website's template fields (title, price, mrp, gst, hsn, ...)
--    `captured` = the raw form saved by the extension: [{ key, kind, value }], matched by field label
create table if not exists public.templates (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  name text not null default '',
  uses integer not null default 0,
  fields jsonb not null default '{}'::jsonb,
  captured jsonb not null default '[]'::jsonb,
  source_url text,
  updated_at bigint not null default 0, -- milliseconds since 1970, used to show the newest first
  primary key (user_id, id)
);

alter table public.templates enable row level security;

drop policy if exists "Own templates: read" on public.templates;
create policy "Own templates: read" on public.templates
  for select using (auth.uid() = user_id);

drop policy if exists "Own templates: insert" on public.templates;
create policy "Own templates: insert" on public.templates
  for insert with check (auth.uid() = user_id);

drop policy if exists "Own templates: update" on public.templates;
create policy "Own templates: update" on public.templates
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Own templates: delete" on public.templates;
create policy "Own templates: delete" on public.templates
  for delete using (auth.uid() = user_id);

-- 6. Let signed-in users reach these tables through the API. Row-level security above still limits
--    every user to their own rows. Logged-out visitors (the "anon" role) get no access at all.
--    (Needed when "Grant API access to new tables automatically" was left off when creating the project.)
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.desk_data to authenticated;
grant select, insert, update, delete on public.templates to authenticated;
revoke all on public.profiles, public.desk_data, public.templates from anon;
