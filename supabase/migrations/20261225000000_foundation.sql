-- PolyGo foundation migration (Phase 1)
-- Idempotent: safe to run more than once. Keeps all existing data.
-- Run in Supabase: Dashboard -> SQL Editor -> paste -> Run.
--
-- What it does
--   * creates any missing tables the app uses (with RLS)
--   * profiles: users can read their own row and change only display_name / current_language
--   * XP is awarded only by award_xp() (deduplicated, daily cap 1000), level/streak computed server-side
--   * AI usage quota per user per day via consume_ai_quota() (guests 10, accounts 60)
--   * profile rows are created automatically on signup
--   * removes the old client-side XP triggers (they double-counted XP)

begin;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid references auth.users (id) on delete cascade primary key,
  xp integer default 0,
  level integer default 1,
  streak integer default 0,
  tokens integer default 50,
  subscription_plan text default 'free',
  current_language text default 'English',
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);
alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists last_active_date date;

create table if not exists public.retrieval_scenarios (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  task text,
  xp_reward integer default 30,
  difficulty text default 'Beginner',
  path text default 'Direct',
  role text,
  category text
);

create table if not exists public.conversations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  language text not null,
  partner_name text not null,
  status text default 'completed',
  created_at timestamptz default timezone('utc'::text, now()) not null
);

create table if not exists public.retrieval_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  scenario_id uuid references public.retrieval_scenarios (id),
  status text default 'active',
  accumulated_xp integer default 0,
  turns_remaining integer default 7,
  created_at timestamptz default timezone('utc'::text, now()) not null
);
-- AI-generated scenarios have no row in retrieval_scenarios: keep their title here.
alter table public.retrieval_sessions add column if not exists scenario_title text;

create table if not exists public.mission_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  mission_title text not null,
  xp_earned integer default 30,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

create table if not exists public.retrieval_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  session_id uuid references public.retrieval_sessions (id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

create table if not exists public.test_results (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  test_name text not null,
  difficulty text,
  correct_answers integer not null,
  total_questions integer not null,
  success_rate numeric(5, 2) not null,
  score numeric(5, 2) default 0,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

create table if not exists public.game_stats (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  days_active integer default 1,
  total_minutes integer default 0,
  unlocked_achievements text[],
  created_at timestamptz default timezone('utc'::text, now()) not null
);

create table if not exists public.user_exploration (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  country_code text not null,
  is_explored boolean default false,
  quiz_score integer default 0,
  created_at timestamptz default timezone('utc'::text, now()) not null,
  unique (user_id, country_code)
);

create table if not exists public.learning_goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  title text not null,
  created_at timestamptz default now() not null
);
alter table public.learning_goals add column if not exists category text;
alter table public.learning_goals add column if not exists target text;
alter table public.learning_goals add column if not exists progress integer default 0;

create table if not exists public.user_vocabulary (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  word text not null,
  created_at timestamptz default now() not null
);
alter table public.user_vocabulary add column if not exists language text default 'English';
alter table public.user_vocabulary add column if not exists meaning text;

create table if not exists public.saved_readings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  created_at timestamptz default now() not null
);
alter table public.saved_readings add column if not exists title text;
alter table public.saved_readings add column if not exists story text;
alter table public.saved_readings add column if not exists translations jsonb;
alter table public.saved_readings add column if not exists difficulty text;
alter table public.saved_readings add column if not exists language text;

create table if not exists public.xp_events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  source text not null,
  ref_id text not null,
  amount integer not null,
  created_at timestamptz default now() not null,
  unique (user_id, source, ref_id)
);

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  count integer not null default 0,
  primary key (user_id, day)
);

-- Rows written by the browser get their owner from the session automatically.
do $$
declare t text;
begin
  foreach t in array array['conversations', 'retrieval_sessions', 'mission_logs', 'retrieval_logs', 'test_results',
                           'game_stats', 'user_exploration', 'learning_goals', 'user_vocabulary', 'saved_readings']
  loop
    execute format('alter table public.%I alter column user_id set default auth.uid()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 2. Row level security
-- ---------------------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array['profiles', 'retrieval_scenarios', 'conversations', 'retrieval_sessions', 'mission_logs',
                           'retrieval_logs', 'test_results', 'game_stats', 'user_exploration', 'learning_goals',
                           'user_vocabulary', 'saved_readings', 'xp_events', 'ai_usage']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Legacy policy names (replaced by the ones below).
drop policy if exists "Profiles are managed by owners" on public.profiles;
drop policy if exists "Scenarios are public for authenticated" on public.retrieval_scenarios;
drop policy if exists "My conversations" on public.conversations;
drop policy if exists "My retrieval sessions" on public.retrieval_sessions;
drop policy if exists "My mission logs" on public.mission_logs;
drop policy if exists "My retrieval logs" on public.retrieval_logs;
drop policy if exists "My test results" on public.test_results;
drop policy if exists "My stats" on public.game_stats;
drop policy if exists "My exploration progress" on public.user_exploration;

-- Own-rows policy for every user-owned table.
do $$
declare t text;
begin
  foreach t in array array['conversations', 'retrieval_sessions', 'mission_logs', 'retrieval_logs', 'test_results',
                           'game_stats', 'user_exploration', 'learning_goals', 'user_vocabulary', 'saved_readings']
  loop
    execute format('drop policy if exists "Own rows" on public.%I', t);
    execute format('create policy "Own rows" on public.%I for all to authenticated
                    using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;

drop policy if exists "Scenarios are public" on public.retrieval_scenarios;
create policy "Scenarios are public" on public.retrieval_scenarios for select to anon, authenticated using (true);

-- profiles: read own row; update only the columns granted below.
drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile" on public.profiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);
revoke insert, update, delete, truncate on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, current_language) on public.profiles to authenticated;

-- xp_events: readable by owner, written only by award_xp().
drop policy if exists "Read own xp events" on public.xp_events;
create policy "Read own xp events" on public.xp_events for select to authenticated using (auth.uid() = user_id);
revoke insert, update, delete, truncate on public.xp_events from anon, authenticated;

-- ai_usage: written only by consume_ai_quota().
revoke all on public.ai_usage from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Functions
-- ---------------------------------------------------------------------------

-- Old XP triggers double-counted XP alongside client writes.
drop trigger if exists tr_xp_exploration on public.user_exploration;
drop trigger if exists tr_xp_conversation on public.conversations;
drop trigger if exists tr_xp_mission on public.mission_logs;
drop trigger if exists tr_xp_retrieval on public.retrieval_sessions;
drop function if exists public.add_xp_to_profile();

-- Profile row for every new user (including anonymous guests).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;

-- One AI request: returns true if the caller is still within today's limit.
create or replace function public.consume_ai_quota()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  day_limit integer;
  used integer;
begin
  if uid is null then
    return false;
  end if;
  day_limit := case when coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then 10 else 60 end;
  insert into public.ai_usage as u (user_id, day, count)
  values (uid, current_date, 1)
  on conflict (user_id, day) do update set count = u.count + 1
  returning u.count into used;
  return used <= day_limit;
end;
$$;
revoke all on function public.consume_ai_quota() from public, anon;
grant execute on function public.consume_ai_quota() to authenticated;

-- Award XP for a finished activity. Each (user, source, ref) pays out once.
--   mission  : 50  (ref = id of the caller's completed retrieval_sessions row)
--   explorer : 100 (ref = country_code of the caller's explored user_exploration row)
--   writing  : 30  (ref = id of the caller's mission_logs row)
-- Daily total is capped at 1000. Level = floor(xp / 500) + 1. Streak counts consecutive active days.
create or replace function public.award_xp(p_source text, p_ref_id text)
returns table (xp integer, level integer, streak integer, awarded integer)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  uid uuid := auth.uid();
  base_amount integer;
  today_total integer;
  amount integer;
  inserted integer;
  is_uuid boolean := p_ref_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
begin
  if uid is null then
    raise exception 'award_xp: not signed in' using errcode = '42501';
  end if;

  base_amount := case p_source when 'mission' then 50 when 'explorer' then 100 when 'writing' then 30 end;
  if base_amount is null then
    raise exception 'award_xp: unknown source %', p_source using errcode = '22023';
  end if;

  if p_source = 'mission' and not (is_uuid and exists (
       select 1 from public.retrieval_sessions s
       where s.id = p_ref_id::uuid and s.user_id = uid and s.status = 'completed')) then
    raise exception 'award_xp: no completed mission % for this user', p_ref_id using errcode = '22023';
  elsif p_source = 'explorer' and not exists (
       select 1 from public.user_exploration e
       where e.user_id = uid and e.country_code = p_ref_id and e.is_explored) then
    raise exception 'award_xp: country % is not explored by this user', p_ref_id using errcode = '22023';
  elsif p_source = 'writing' and not (is_uuid and exists (
       select 1 from public.mission_logs m
       where m.id = p_ref_id::uuid and m.user_id = uid)) then
    raise exception 'award_xp: no writing mission % for this user', p_ref_id using errcode = '22023';
  end if;

  select coalesce(sum(ev.amount), 0) into today_total
  from public.xp_events ev
  where ev.user_id = uid and ev.created_at >= date_trunc('day', now());

  amount := greatest(0, least(base_amount, 1000 - today_total));

  insert into public.xp_events (user_id, source, ref_id, amount)
  values (uid, p_source, p_ref_id, amount)
  on conflict (user_id, source, ref_id) do nothing;
  get diagnostics inserted = row_count;
  if inserted = 0 then
    amount := 0;
  end if;

  if amount > 0 then
    update public.profiles pr
    set xp = coalesce(pr.xp, 0) + amount,
        level = (coalesce(pr.xp, 0) + amount) / 500 + 1,
        streak = case
                   when pr.last_active_date = current_date then greatest(coalesce(pr.streak, 0), 1)
                   when pr.last_active_date = current_date - 1 then coalesce(pr.streak, 0) + 1
                   else 1
                 end,
        last_active_date = current_date,
        updated_at = now()
    where pr.id = uid;
  end if;

  return query
    select coalesce(pr.xp, 0), coalesce(pr.level, 1), coalesce(pr.streak, 0), amount
    from public.profiles pr
    where pr.id = uid;
end;
$$;
revoke all on function public.award_xp(text, text) from public, anon;
grant execute on function public.award_xp(text, text) to authenticated;

commit;
