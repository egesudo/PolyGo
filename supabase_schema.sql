-- PolyGo — complete database schema for a fresh Supabase project.
-- Generated from supabase/migrations/20261225000000_foundation.sql + supabase/seed/retrieval_scenarios.sql.
-- To upgrade an existing project, run only the migration file.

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


-- Seed: 15 daily-life + 120 job-track conversation scenarios.
-- Idempotent: only inserts scenarios that are not already present (matched by title + path + role).
begin;
create temporary table _seed_scenarios (like public.retrieval_scenarios including defaults) on commit drop;

-- Direct Track (Daily Life) - 15 Scenarios
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, category) VALUES
('Ordering Coffee', 'Order a latte and handle a missing muffin.', 30, 'A1', 'Direct', 'Social'),
('Taxi to Airport', 'Provide directions and ask about fare.', 30, 'A1', 'Direct', 'Travel'),
('Grocery Checkout', 'Ask for a discount and handle a bag issue.', 30, 'A1', 'Direct', 'Daily'),
('Library Sign-up', 'Get a library card and ask for book limits.', 30, 'A2', 'Direct', 'Daily'),
('Doctor Appointment', 'Describe a cold and ask for a prescription.', 30, 'A2', 'Direct', 'Health'),
('Clothing Exchange', 'Return a shirt and ask for a different size.', 30, 'A2', 'Direct', 'Social'),
('Restaurant Booking', 'Make a reservation for 10 and handle a dietary alert.', 30, 'B1', 'Direct', 'Social'),
('Lost Passport', 'Report a lost document at the local police station.', 30, 'B1', 'Direct', 'Emergency'),
('Opening Bank Account', 'Discuss interest rates and required documents.', 30, 'B1', 'Direct', 'Social'),
('Apartment Rental', 'Negotiate a lease and ask about utility costs.', 30, 'B2', 'Direct', 'Social'),
('Public Debate', 'Argue for more parks at a town hall meeting.', 30, 'B2', 'Direct', 'Social'),
('Travel Complaint', 'Address a delayed flight at the service desk.', 30, 'B2', 'Direct', 'Travel'),
('Insurance Claim', 'Explain a minor car accident for a claim.', 30, 'C1', 'Direct', 'Business'),
('Lease Dispute', 'Argument with a landlord over a security deposit.', 30, 'C1', 'Direct', 'Business'),
('Consular Support', 'Navigate a complex visa renewal process.', 30, 'C2', 'Direct', 'Emergency');

-- Job Track (Workplace) - 10 scenarios per role (12 roles = 120 scenarios)

-- Software Engineer
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Morning Standup', 'Update your team on your recent PR and blockers.', 30, 'A2', 'Job', 'Software Engineer'),
('Code Review Feedback', 'Discuss changes needed for a complex feature merge.', 30, 'B1', 'Job', 'Software Engineer'),
('Technical Debt Pitch', 'Argue why refactoring is needed before the next sprint.', 30, 'B2', 'Job', 'Software Engineer'),
('API Integration Sync', 'Coordinate with a backend dev on a new endpoint.', 30, 'A2', 'Job', 'Software Engineer'),
('Bug Report Breakdown', 'Explain a critical production failure to the team.', 30, 'B1', 'Job', 'Software Engineer'),
('Documentation Request', 'Ask a colleague to document their legacy module.', 30, 'B1', 'Job', 'Software Engineer'),
('New Tool Evaluation', 'Present the benefits of switching to a new library.', 30, 'B2', 'Job', 'Software Engineer'),
('Incident Post-mortem', 'Analyze a system outage with stakeholders.', 30, 'C1', 'Job', 'Software Engineer'),
('Architecture Review', 'Defend your design choices to the CTO.', 30, 'C1', 'Job', 'Software Engineer'),
('Security Audit Response', 'Discuss patches needed after a vulnerability scan.', 30, 'C2', 'Job', 'Software Engineer');

-- Medical Doctor
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Patient History', 'Ask a new patient about their symptoms and history.', 30, 'A2', 'Job', 'Medical Doctor'),
('Prescription Explainer', 'Explain how to take a new medication to a senior.', 30, 'B1', 'Job', 'Medical Doctor'),
('ER Handover', 'Brief the surgical team on an incoming trauma patient.', 30, 'B2', 'Job', 'Medical Doctor'),
('Diagnosis Delivery', 'Discuss a challenging diagnosis with a family.', 30, 'B2', 'Job', 'Medical Doctor'),
('Consulting Specialist', 'Explain a complex case to a cardiologist.', 30, 'C1', 'Job', 'Medical Doctor'),
('Clinical Trial Update', 'Present patient data to the research board.', 30, 'C1', 'Job', 'Medical Doctor'),
('Ethics Committee', 'Argue for a specific treatment path in a tough case.', 30, 'C1', 'Job', 'Medical Doctor'),
('Surgery Prep', 'Coordinate with nurses on preoperative steps.', 30, 'B1', 'Job', 'Medical Doctor'),
('Insurance Denial', 'Call an insurance agent to appeal a rejected claim.', 30, 'B2', 'Job', 'Medical Doctor'),
('Discharge Summary', 'Give final instructions to a recovering patient.', 30, 'A2', 'Job', 'Medical Doctor');

-- Marketing Manager
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Ad Campaign Kickoff', 'Brief the creative team on a new social strategy.', 30, 'B1', 'Job', 'Marketing Manager'),
('Budget Cut Defense', 'Justify your Q3 spend to the Finance Director.', 30, 'B2', 'Job', 'Marketing Manager'),
('Influencer Outreach', 'Negotiate a contract with a popular creator.', 30, 'B1', 'Job', 'Marketing Manager'),
('Brand Refresh Pitch', 'Present new visual concepts to the CEO.', 30, 'C1', 'Job', 'Marketing Manager'),
('Feedback on Copy', 'Review ad headlines and request refinements.', 30, 'A2', 'Job', 'Marketing Manager'),
('Event Logistics', 'Coordinate with a vendor for a major launch party.', 30, 'A2', 'Job', 'Marketing Manager'),
('Competitor Analysis', 'Breakdown a rival launch during a team meeting.', 30, 'B2', 'Job', 'Marketing Manager'),
('Customer Persona', 'Explain your target audience to a new recruit.', 30, 'B1', 'Job', 'Marketing Manager'),
('SEO Strategy Sync', 'Discuss keyword priorities with the tech team.', 30, 'B1', 'Job', 'Marketing Manager'),
('Viral Crisis Response', 'Draft a statement regarding a negative trend.', 30, 'C1', 'Job', 'Marketing Manager');

-- HR Specialist
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Initial Screening', 'Call a candidate to discuss their background.', 30, 'A2', 'Job', 'HR Specialist'),
('Policy Update', 'Explain changes to the travel expense policy.', 30, 'B1', 'Job', 'HR Specialist'),
('Conflict Resolution', 'Mediate a dispute between two coworkers.', 30, 'B2', 'Job', 'HR Specialist'),
('Onboarding Session', 'Walk a new hire through their first week.', 30, 'A2', 'Job', 'HR Specialist'),
('Salary Negotiation', 'Discuss a counter-offer with a top candidate.', 30, 'B2', 'Job', 'HR Specialist'),
('Termination Meeting', 'Handle a difficult exit interview professionally.', 30, 'C1', 'Job', 'HR Specialist'),
('Benefit Enrollment', 'Help an employee choose their health plan.', 30, 'B1', 'Job', 'HR Specialist'),
('Remote Work Survey', 'Present findings on team morale to management.', 30, 'B2', 'Job', 'HR Specialist'),
('Diversity Training', 'Outline new inclusive hiring guidelines.', 30, 'C1', 'Job', 'HR Specialist'),
('Employee Milestone', 'Congratulate a team member on their 5th year.', 30, 'A1', 'Job', 'HR Specialist');

-- Airline Pilot
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Pre-flight Brief', 'Coordinate with the cabin crew on flight details.', 30, 'A2', 'Job', 'Airline Pilot'),
('ATC Communication', 'Request a higher cruise altitude for weather.', 30, 'B1', 'Job', 'Airline Pilot'),
('Technical Issue', 'Brief the co-pilot on a minor hydraulic warning.', 30, 'B2', 'Job', 'Airline Pilot'),
('Passenger Update', 'Announce a departure delay from the cockpit.', 30, 'B1', 'Job', 'Airline Pilot'),
('Emergency Protocol', 'Coordinate an emergency landing with ground control.', 30, 'C1', 'Job', 'Airline Pilot'),
('Divert Request', 'Explain why a fuel stop is needed in another city.', 30, 'B2', 'Job', 'Airline Pilot'),
('Maintenance Sync', 'Describe a landing gear vibration to a mechanic.', 30, 'B1', 'Job', 'Airline Pilot'),
('Security Concern', 'Brief the marshal on a disruptive flyer.', 30, 'C1', 'Job', 'Airline Pilot'),
('Weather Briefing', 'Analyze turbulence charts with the operations team.', 30, 'C1', 'Job', 'Airline Pilot'),
('Post-flight Log', 'Explain a minor system anomaly to the captain.', 30, 'B1', 'Job', 'Airline Pilot');

-- Executive Chef
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Menu Planning', 'Discuss seasonal ingredients with a local farmer.', 30, 'B1', 'Job', 'Executive Chef'),
('Service Rush', 'Coordinate the pass during a busy Saturday night.', 30, 'B2', 'Job', 'Executive Chef'),
('Vendor Negotiation', 'Argue for a better price on prime cuts of beef.', 30, 'B2', 'Job', 'Executive Chef'),
('Health Inspection', 'Explain your cooling storage process to an inspector.', 30, 'B1', 'Job', 'Executive Chef'),
('New Line Cook', 'Demonstrate a signature dish to a trainee.', 30, 'A2', 'Job', 'Executive Chef'),
('Dissatisfied Diner', 'Handle a complaint about an overcooked steak.', 30, 'B1', 'Job', 'Executive Chef'),
('Catering Proposal', 'Pitch a 5-course wedding menu to a couple.', 30, 'B2', 'Job', 'Executive Chef'),
('Kitchen Refit', 'Discuss layout changes with a contractor.', 30, 'B1', 'Job', 'Executive Chef'),
('Wine Pairing', 'Collaborate with the sommelier on a tasting event.', 30, 'C1', 'Job', 'Executive Chef'),
('Waste Audit', 'Instruct staff on reducing food spoilage.', 30, 'A2', 'Job', 'Executive Chef');

-- Lead Architect
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Client Pitch', 'Present initial model concepts for a luxury villa.', 30, 'B2', 'Job', 'Lead Architect'),
('Zoning Dispute', 'Argue for a height variance at the planning board.', 30, 'C1', 'Job', 'Lead Architect'),
('Site Visit', 'Coordinate with the foreman on structural issues.', 30, 'B1', 'Job', 'Lead Architect'),
('Material Selection', 'Discuss marble quality with a supplier.', 30, 'B1', 'Job', 'Lead Architect'),
('Budget Override', 'Explain why high-end glazing is necessary.', 30, 'B2', 'Job', 'Lead Architect'),
('Structural Failure', 'Analyze a beam crack with the engineer.', 30, 'C1', 'Job', 'Lead Architect'),
('Sustainable Design', 'Present solar integration plans to the board.', 30, 'B2', 'Job', 'Lead Architect'),
('Blueprint Review', 'Catch a measurement error with a junior drafter.', 30, 'B1', 'Job', 'Lead Architect'),
('Interior Collab', 'Sync with the lighting designer on a museum wing.', 30, 'B1', 'Job', 'Lead Architect'),
('Historic Preservation', 'Defend a facade change to the heritage society.', 30, 'C2', 'Job', 'Lead Architect');

-- Corporate Lawyer
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Contract Markup', 'Review a non-disclosure agreement with a client.', 30, 'B2', 'Job', 'Corporate Lawyer'),
('Deposition Prep', 'Brief a witness on what to expect in court.', 30, 'B1', 'Job', 'Corporate Lawyer'),
('Merger Talks', 'Negotiate intellectual property terms with counsel.', 30, 'C1', 'Job', 'Corporate Lawyer'),
('Compliance Check', 'Advise the CEO on new data privacy laws.', 30, 'B2', 'Job', 'Corporate Lawyer'),
('Litigation Strategy', 'Explain the risks of going to trial vs settling.', 30, 'C1', 'Job', 'Corporate Lawyer'),
('Client Retainer', 'Discuss billing structures with a startup founder.', 30, 'A2', 'Job', 'Corporate Lawyer'),
('IP Infringement', 'Draft a cease and desist letter for a client.', 30, 'B1', 'Job', 'Corporate Lawyer'),
('Board Meeting', 'Advise on fiduciary duties during a hostile bid.', 30, 'C2', 'Job', 'Corporate Lawyer'),
('Ethics Filing', 'Discuss a potential conflict of interest with a partner.', 30, 'B2', 'Job', 'Corporate Lawyer'),
('Settlement Call', 'Negotiate a $2M payout with opposing counsel.', 30, 'C1', 'Job', 'Corporate Lawyer');

-- Product Designer
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('UX Audit', 'Present findings from a recent user testing round.', 30, 'B1', 'Job', 'Product Designer'),
('Design Sprint', 'Lead the team through a sketching exercise.', 30, 'B1', 'Job', 'Product Designer'),
('Handover Sync', 'Explain a complex interaction to the front-end dev.', 30, 'B1', 'Job', 'Product Designer'),
('Stakeholder Feedback', 'Defend a controversial UI change to the PM.', 30, 'B2', 'Job', 'Product Designer'),
('Accessibility Check', 'Discuss color contrast issues with the QA lead.', 30, 'A2', 'Job', 'Product Designer'),
('Design System Update', 'Present new grid components to the department.', 30, 'B1', 'Job', 'Product Designer'),
('User Interview', 'Ask a participant about their pain points.', 30, 'A2', 'Job', 'Product Designer'),
('Brand Evolution', 'Pitch a more "playful" visual direction.', 30, 'C1', 'Job', 'Product Designer'),
('Mobile-First Pitch', 'Argue why the desktop app needs a rework.', 30, 'B2', 'Job', 'Product Designer'),
('Iconography Style', 'Request a more consistent set from the illustrator.', 30, 'A2', 'Job', 'Product Designer');

-- Researcher
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Grant Proposal', 'Argue for funding for a new biotech initiative.', 30, 'C1', 'Job', 'Researcher'),
('Peer Review', 'Critique a colleague''s methodology in a draft.', 30, 'B2', 'Job', 'Researcher'),
('Lab Safety Sync', 'Instruct a student on hazardous waste disposal.', 30, 'A2', 'Job', 'Researcher'),
('Symposium Presentation', 'Explain your findings to an international crowd.', 30, 'C1', 'Job', 'Researcher'),
('Data Anomaly', 'Discuss a strange result with the statistician.', 30, 'B1', 'Job', 'Researcher'),
('Ethical Approval', 'Present your human-trial plans to the board.', 30, 'C1', 'Job', 'Researcher'),
('Abstract Drafting', 'Shorten a 500-word summary into 200 words.', 30, 'B1', 'Job', 'Researcher'),
('Literature Review', 'Explain recent breakthroughs to a new hire.', 30, 'B1', 'Job', 'Researcher'),
('Patent Application', 'Describe a unique chemical process to a lawyer.', 30, 'C1', 'Job', 'Researcher'),
('Collaboration Invite', 'Propose a joint paper to a rival university.', 30, 'B2', 'Job', 'Researcher');

-- Project Manager
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Sprint Planning', 'Prioritize tickets based on developer capacity.', 30, 'B1', 'Job', 'Project Manager'),
('Scope Creep Denial', 'Explain why a new feature can''t fit in the MVP.', 30, 'B2', 'Job', 'Project Manager'),
('Stakeholder Update', 'Brief the client on a 2-week launch delay.', 30, 'B1', 'Job', 'Project Manager'),
('Resource Reallocation', 'Discuss moving devs to another project with HR.', 30, 'B2', 'Job', 'Project Manager'),
('Daily Sync', 'Keep the team focused on the current milestone.', 30, 'A2', 'Job', 'Project Manager'),
('Risk Assessment', 'Identify potential bottlenecks in the supply chain.', 30, 'C1', 'Job', 'Project Manager'),
('Budget Overrun', 'Present the financial gap to the executive team.', 30, 'C1', 'Job', 'Project Manager'),
('External Vendor Sync', 'Coordinate a delivery date for a crucial asset.', 30, 'B1', 'Job', 'Project Manager'),
('Retrospective', 'Facilitate a session on what went wrong in Q2.', 30, 'B2', 'Job', 'Project Manager'),
('Final Delivery', 'Handover the finished project to the operation lead.', 30, 'B1', 'Job', 'Project Manager');

-- Sales Executive
INSERT INTO _seed_scenarios (title, description, xp_reward, difficulty, path, role) VALUES
('Cold Call', 'Introduce your SaaS solution to a potential lead.', 30, 'B1', 'Job', 'Sales Executive'),
('Objection Handling', 'Counter a concern about high monthly pricing.', 30, 'B2', 'Job', 'Sales Executive'),
('Deal Closing', 'Finalize the terms of a enterprise contract.', 30, 'C1', 'Job', 'Sales Executive'),
('Product Demo', 'Walk a prospect through the dashboard features.', 30, 'A2', 'Job', 'Sales Executive'),
('Pipeline Review', 'Report your quarterly forecast to the VP.', 30, 'B2', 'Job', 'Sales Executive'),
('Partnership Pitch', 'Propose a referral program to a local agency.', 30, 'B1', 'Job', 'Sales Executive'),
('Client Churn Call', 'Try to save a customer who wants to cancel.', 30, 'C1', 'Job', 'Sales Executive'),
('Trade Show Pitch', 'Hook a passerby at a busy industry booth.', 30, 'A2', 'Job', 'Sales Executive'),
('Renewal Discussion', 'Upsell a current client to a premium tier.', 30, 'B1', 'Job', 'Sales Executive'),
('Territory Expansion', 'Present data on why to target the Nordic market.', 30, 'C1', 'Job', 'Sales Executive');

insert into public.retrieval_scenarios (title, description, task, xp_reward, difficulty, path, role, category)
select s.title, s.description, s.task, s.xp_reward, s.difficulty, s.path, s.role, s.category
from _seed_scenarios s
where not exists (
  select 1 from public.retrieval_scenarios r
  where r.title = s.title and r.path = s.path and coalesce(r.role, '') = coalesce(s.role, '')
);
commit;
