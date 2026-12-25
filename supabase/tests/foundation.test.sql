-- SQL tests for supabase/migrations/20261225000000_foundation.sql.
-- Run by scripts/test-db.sh with ON_ERROR_STOP=1: any failed assert aborts the run.
-- u1, u2: registered users. u3: anonymous guest.

\echo '-- signup creates a profile'
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'u1@test.dev'),
  ('22222222-2222-2222-2222-222222222222', 'u2@test.dev');
insert into auth.users (id, is_anonymous) values ('33333333-3333-3333-3333-333333333333', true);
do $$ begin
  assert (select count(*) from profiles where id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333')) = 3, 'profiles auto-created for new users';
  assert (select xp from profiles where id = '11111111-1111-1111-1111-111111111111') = 0, 'new profile starts with 0 xp';
end $$;

-- seed data owned by u1 / u2 (as postgres)
insert into retrieval_sessions (id, user_id, status) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'completed'),
  ('aaaaaaaa-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'completed'),
  ('aaaaaaaa-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'active');
insert into user_exploration (user_id, country_code, is_explored, quiz_score) values
  ('22222222-2222-2222-2222-222222222222', 'JPN', true, 80);

-- ============ act as u1 ============
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', false) as _cfg \gset
set role authenticated;

\echo '-- profile protection'
do $$ begin
  begin
    update profiles set tokens = 9999 where id = auth.uid();
    raise exception 'FAIL: user could change their own tokens';
  exception when insufficient_privilege then null;
  end;
  begin
    update profiles set xp = 999999, subscription_plan = 'pro' where id = auth.uid();
    raise exception 'FAIL: user could change their own xp/plan';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into profiles (id) values (gen_random_uuid());
    raise exception 'FAIL: user could insert profiles';
  exception when insufficient_privilege then null;
  end;
end $$;

do $$ declare n int; begin
  update profiles set display_name = 'Ege', current_language = 'Spanish' where id = auth.uid();
  get diagnostics n = row_count;
  assert n = 1, 'user can update display_name/current_language';
  update profiles set display_name = 'hacker' where id = '22222222-2222-2222-2222-222222222222';
  get diagnostics n = row_count;
  assert n = 0, 'user cannot update another profile';
  assert (select count(*) from profiles) = 1, 'user sees only their own profile';
end $$;

\echo '-- award_xp: mission'
do $$ declare r record; begin
  select * into r from award_xp('mission', 'aaaaaaaa-0000-0000-0000-000000000001');
  assert r.awarded = 50, format('first mission award is 50, got %s', r.awarded);
  assert r.xp = 50 and r.level = 1 and r.streak = 1, format('profile after award: %s', r);
  select * into r from award_xp('mission', 'aaaaaaaa-0000-0000-0000-000000000001');
  assert r.awarded = 0 and r.xp = 50, 'repeat award for the same mission gives nothing';
end $$;

do $$ begin
  begin
    perform award_xp('mission', 'aaaaaaaa-0000-0000-0000-000000000002');
    raise exception 'FAIL: awarded xp for another user''s session';
  exception when others then
    if sqlerrm like 'FAIL:%' then raise; end if;
  end;
  begin
    perform award_xp('mission', 'aaaaaaaa-0000-0000-0000-000000000003');
    raise exception 'FAIL: awarded xp for an unfinished session';
  exception when others then
    if sqlerrm like 'FAIL:%' then raise; end if;
  end;
  begin
    perform award_xp('jackpot', 'x');
    raise exception 'FAIL: awarded xp for an unknown source';
  exception when others then
    if sqlerrm like 'FAIL:%' then raise; end if;
  end;
  begin
    perform award_xp('mission', 'not-a-uuid');
    raise exception 'FAIL: awarded xp for a malformed ref';
  exception when others then
    if sqlerrm like 'FAIL:%' then raise; end if;
  end;
end $$;

\echo '-- award_xp: writing, user_id defaults'
do $$ declare log_id uuid; r record; begin
  insert into mission_logs (mission_title, xp_earned) values ('Cover letter', 30) returning id into log_id;
  select * into r from award_xp('writing', log_id::text);
  assert r.awarded = 30 and r.xp = 80, format('writing award: %s', r);
  insert into retrieval_logs (session_id, role, content) values ('aaaaaaaa-0000-0000-0000-000000000001', 'user', 'hola');
  insert into learning_goals (title) values ('Pass B2');
  insert into user_vocabulary (word, meaning) values ('deadline', 'son tarih');
  insert into saved_readings (title, story, translations) values ('T', 'S', '[{"word":"a","meaning":"b"}]');
  assert (select user_id from learning_goals limit 1) = auth.uid(), 'user_id defaults to auth.uid()';
end $$;

do $$ begin
  begin
    insert into xp_events (user_id, source, ref_id, amount) values (auth.uid(), 'mission', 'free', 1000);
    raise exception 'FAIL: user could write xp_events directly';
  exception when insufficient_privilege then null;
  end;
end $$;

\echo '-- ai quota: registered = 60/day'
do $$ begin
  for i in 1..60 loop
    assert consume_ai_quota(), format('registered call %s allowed', i);
  end loop;
  assert not consume_ai_quota(), 'registered call 61 refused';
end $$;

reset role;

-- ============ act as u2 (streak, level, daily cap) ============
update profiles set xp = 490, level = 1, streak = 3, last_active_date = current_date - 1 where id = '22222222-2222-2222-2222-222222222222';
insert into xp_events (user_id, source, ref_id, amount) values ('22222222-2222-2222-2222-222222222222', 'writing', 'seed', 980);

select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', false) as _cfg \gset
set role authenticated;

\echo '-- award_xp: daily cap, level, streak'
do $$ declare r record; begin
  assert (select count(*) from learning_goals) = 0, 'u2 cannot see u1 goals';
  select * into r from award_xp('explorer', 'JPN');
  assert r.awarded = 20, format('daily cap trims explorer award to 20, got %s', r.awarded);
  assert r.xp = 510 and r.level = 2, format('level recomputed from xp: %s', r);
  assert r.streak = 4, format('streak continues from yesterday: %s', r);
end $$;

reset role;

-- ============ act as u3 (anonymous guest) ============
select set_config('request.jwt.claims', '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated","is_anonymous":true}', false) as _cfg \gset
set role authenticated;

\echo '-- ai quota: guest = 10/day'
do $$ begin
  for i in 1..10 loop
    assert consume_ai_quota(), format('guest call %s allowed', i);
  end loop;
  assert not consume_ai_quota(), 'guest call 11 refused';
end $$;

reset role;

-- ============ anon role (no session) ============
select set_config('request.jwt.claims', '', false) as _cfg \gset
set role anon;
\echo '-- anon: scenarios readable, quota refused'
do $$ begin
  assert (select count(*) from retrieval_scenarios) > 0, 'guests without a session can read scenarios';
  begin
    perform consume_ai_quota();
    raise exception 'FAIL: anon role could call consume_ai_quota';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

\echo '-- all assertions passed'
