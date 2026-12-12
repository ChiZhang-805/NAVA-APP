-- New daily record reward rules (6 modules x 10 pts/day, max 60 pts/day).
-- Supersedes the unapplied 202609270001 draft as an append-only migration.
-- Preserves all historical ledger rows, balances, orders, card skins and wardrobe unlocks.

create table if not exists public.growth_reward_rules (
  module text primary key check (module in ('mood', 'sleep', 'exercise', 'nutrition', 'focus', 'face')),
  points integer not null check (points > 0 and points <= 100),
  rule_version text not null check (char_length(btrim(rule_version)) between 1 and 64),
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.growth_reward_rules (module, points, rule_version, enabled)
values
  ('mood', 10, 'daily-record-v1', true),
  ('sleep', 10, 'daily-record-v1', true),
  ('exercise', 10, 'daily-record-v1', true),
  ('nutrition', 10, 'daily-record-v1', true),
  ('focus', 10, 'daily-record-v1', true),
  ('face', 10, 'daily-record-v1', true)
on conflict (module) do update
set points = excluded.points,
    rule_version = excluded.rule_version,
    enabled = excluded.enabled,
    updated_at = now();

alter table public.growth_reward_rules enable row level security;
drop policy if exists "Authenticated users can view growth reward rules" on public.growth_reward_rules;
create policy "Authenticated users can view growth reward rules"
on public.growth_reward_rules for select to authenticated using (enabled = true);
revoke all on public.growth_reward_rules from public, anon, authenticated;
grant select on public.growth_reward_rules to authenticated;

create table if not exists public.user_reward_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reward_timezone text not null check (char_length(reward_timezone) between 1 and 100),
  locked_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_reward_profiles enable row level security;
drop policy if exists "Users can view own reward profile" on public.user_reward_profiles;
create policy "Users can view own reward profile"
on public.user_reward_profiles for select to authenticated using (auth.uid() = user_id);
revoke all on public.user_reward_profiles from public, anon, authenticated;
grant select on public.user_reward_profiles to authenticated;

alter table public.growth_reward_ledger
  add column if not exists reward_day date,
  add column if not exists module text,
  add column if not exists rule_version text,
  add column if not exists source_record_id uuid,
  add column if not exists awarded_at timestamptz not null default now(),
  add column if not exists timezone text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'growth_reward_ledger_module_check'
      and conrelid = 'public.growth_reward_ledger'::regclass
  ) then
    alter table public.growth_reward_ledger
      add constraint growth_reward_ledger_module_check
      check (module is null or module in ('mood', 'sleep', 'exercise', 'nutrition', 'focus', 'face'));
  end if;
end $$;

-- Backfill existing daily six-module ledger rows so a rule upgrade can never
-- grant a second reward for an already-awarded account/day/module.
update public.growth_reward_ledger
set reward_day = split_part(event_key, ':', 1)::date,
    module = split_part(event_key, ':', 2),
    rule_version = coalesce(rule_version, 'legacy-pre-v1'),
    awarded_at = coalesce(created_at, awarded_at, now())
where reward_day is null
  and module is null
  and event_key ~ '^\d{4}-\d{2}-\d{2}:(mood|sleep|exercise|nutrition|focus|face)$';

update public.growth_reward_ledger
set awarded_at = coalesce(created_at, now()),
    rule_version = coalesce(rule_version, 'legacy-pre-v1')
where rule_version is null;

-- rule_version is intentionally excluded from the dedup key so rule upgrades
-- never issue duplicate daily rewards.
create unique index if not exists growth_reward_ledger_user_day_module_uidx
  on public.growth_reward_ledger (user_id, reward_day, module)
  where reward_day is not null and module is not null;

revoke insert, update, delete on public.growth_reward_ledger from public, anon, authenticated;
grant select on public.growth_reward_ledger to authenticated;
revoke insert, update, delete on public.growth_badges from public, anon, authenticated;
grant select on public.growth_badges to authenticated;

create or replace function public.nava_normalize_reward_module(p_category text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case lower(btrim(coalesce(p_category, '')))
    when 'mood' then 'mood'
    when 'sleep' then 'sleep'
    when 'sport' then 'exercise'
    when 'exercise' then 'exercise'
    when 'food' then 'nutrition'
    when 'nutrition' then 'nutrition'
    when 'focus' then 'focus'
    when 'face' then 'face'
    else null
  end;
$$;
revoke all on function public.nava_normalize_reward_module(text) from public, anon, authenticated;

create or replace function public.nava_growth_local_date(p_timezone text)
returns date
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_timezone is null or char_length(btrim(p_timezone)) = 0 or char_length(p_timezone) > 100
     or not exists (select 1 from pg_catalog.pg_timezone_names where name = p_timezone) then
    raise exception 'Invalid device time zone';
  end if;
  return (pg_catalog.now() at time zone p_timezone)::date;
end;
$$;
revoke all on function public.nava_growth_local_date(text) from public, anon, authenticated;

create or replace function public.nava_resolve_reward_timezone(
  p_user_id uuid,
  p_requested_timezone text default null,
  p_lock_if_missing boolean default true
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_existing text;
  v_requested text := nullif(btrim(coalesce(p_requested_timezone, '')), '');
begin
  if p_user_id is null then raise exception 'Authentication required'; end if;
  if v_requested is not null then
    if char_length(v_requested) > 100 or not exists (
      select 1 from pg_catalog.pg_timezone_names where name = v_requested
    ) then
      raise exception 'Invalid device time zone';
    end if;
  end if;

  select reward_timezone into v_existing
  from public.user_reward_profiles
  where user_id = p_user_id;

  if v_existing is not null then
    return v_existing;
  end if;

  if v_requested is null then
    return 'Asia/Shanghai';
  end if;

  if p_lock_if_missing then
    insert into public.user_reward_profiles (user_id, reward_timezone)
    values (p_user_id, v_requested)
    on conflict (user_id) do nothing;

    select reward_timezone into v_existing
    from public.user_reward_profiles
    where user_id = p_user_id;

    return coalesce(v_existing, v_requested);
  end if;

  return v_requested;
end;
$$;
revoke all on function public.nava_resolve_reward_timezone(uuid, text, boolean) from public, anon, authenticated;

create or replace function public.nava_grant_daily_module_reward(
  p_user_id uuid,
  p_module text,
  p_record_date date,
  p_timezone text,
  p_source_record_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_module text := public.nava_normalize_reward_module(p_module);
  v_reward_day date;
  v_rule_points integer;
  v_rule_version text;
  v_event_key text;
  v_inserted_key text;
  v_total_points integer;
begin
  if p_user_id is null or v_module is null or p_record_date is null then
    return null;
  end if;

  v_reward_day := (pg_catalog.now() at time zone p_timezone)::date;
  -- Backfills and future-dated records save normally but never claim today's reward.
  if p_record_date is distinct from v_reward_day then
    return null;
  end if;

  select points, rule_version
  into v_rule_points, v_rule_version
  from public.growth_reward_rules
  where module = v_module and enabled = true;

  if v_rule_points is null then
    return null;
  end if;

  v_event_key := v_reward_day::text || ':' || v_module;

  insert into public.growth_reward_ledger (
    user_id,
    event_key,
    points,
    source,
    metadata,
    reward_day,
    module,
    rule_version,
    source_record_id,
    awarded_at,
    timezone
  )
  values (
    p_user_id,
    v_event_key,
    v_rule_points,
    'verified_record',
    jsonb_build_object(
      'module', v_module,
      'rewardDay', v_reward_day,
      'ruleVersion', v_rule_version,
      'timezone', p_timezone
    ),
    v_reward_day,
    v_module,
    v_rule_version,
    p_source_record_id,
    pg_catalog.now(),
    p_timezone
  )
  on conflict do nothing
  returning event_key into v_inserted_key;

  if v_inserted_key is null then
    return null;
  end if;

  select coalesce(sum(points), 0)::integer
  into v_total_points
  from public.growth_reward_ledger
  where user_id = p_user_id;

  if v_total_points >= 100 then
    insert into public.growth_badges (user_id, badge_key, metadata)
    values (p_user_id, 'rhythm_observer', jsonb_build_object('points', v_total_points))
    on conflict do nothing;
  end if;

  return jsonb_build_object(
    'eventKey', v_inserted_key,
    'points', v_rule_points,
    'source', 'verified_record',
    'rewardDay', v_reward_day,
    'module', v_module,
    'ruleVersion', v_rule_version
  );
end;
$$;
revoke all on function public.nava_grant_daily_module_reward(uuid, text, date, text, uuid) from public, anon, authenticated;

create or replace function public.nava_reconcile_daily_record_rewards(
  p_user_id uuid,
  p_timezone text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reward_day date := (pg_catalog.now() at time zone p_timezone)::date;
  v_candidate record;
  v_grant jsonb;
  v_awarded jsonb := '[]'::jsonb;
  v_total_points integer;
  v_available_points integer;
  v_today_modules jsonb;
  v_badges jsonb;
begin
  for v_candidate in
    select distinct on (module_name) module_name, source_id
    from (
      select
        public.nava_normalize_reward_module(j.category) as module_name,
        j.id as source_id,
        j.created_at as recorded_at
      from public.journal_entries j
      where j.user_id = p_user_id
        and j.record_date = v_reward_day
        and (j.created_at at time zone p_timezone)::date = v_reward_day
        and (
          j.category not in ('sport', 'focus')
          or (
            jsonb_typeof(j.fields->'durationMinutes') = 'number'
            and (j.fields->>'durationMinutes')::numeric > 0
          )
        )
      union all
      select 'mood', m.id, m.created_at
      from public.mood_records m
      where m.user_id = p_user_id
        and m.record_date = v_reward_day
        and (m.created_at at time zone p_timezone)::date = v_reward_day
      union all
      select 'sleep', s.id, s.created_at
      from public.sleep_records s
      where s.user_id = p_user_id
        and s.record_date = v_reward_day
        and (s.created_at at time zone p_timezone)::date = v_reward_day
      union all
      select 'exercise', e.id, e.created_at
      from public.exercise_records e
      where e.user_id = p_user_id
        and e.record_date = v_reward_day
        and (e.created_at at time zone p_timezone)::date = v_reward_day
        and (coalesce(e.exercise_minutes, 0) > 0 or coalesce(e.steps, 0) > 0)
      union all
      select 'nutrition', n.id, n.created_at
      from public.nutrition_records n
      where n.user_id = p_user_id
        and n.record_date = v_reward_day
        and (n.created_at at time zone p_timezone)::date = v_reward_day
      union all
      select 'focus', f.id, f.created_at
      from public.focus_records f
      where f.user_id = p_user_id
        and f.record_date = v_reward_day
        and (f.created_at at time zone p_timezone)::date = v_reward_day
        and coalesce(f.total_minutes, 0) > 0
      union all
      select 'face', fc.id, fc.created_at
      from public.face_records fc
      where fc.user_id = p_user_id
        and fc.record_date = v_reward_day
        and (fc.created_at at time zone p_timezone)::date = v_reward_day
    ) candidates
    where module_name is not null
    order by module_name, recorded_at asc, source_id asc
  loop
    v_grant := public.nava_grant_daily_module_reward(
      p_user_id,
      v_candidate.module_name,
      v_reward_day,
      p_timezone,
      v_candidate.source_id
    );
    if v_grant is not null then
      v_awarded := v_awarded || jsonb_build_array(v_grant);
    end if;
  end loop;

  select coalesce(sum(points), 0)::integer
  into v_total_points
  from public.growth_reward_ledger
  where user_id = p_user_id;

  if v_total_points >= 100 then
    insert into public.growth_badges (user_id, badge_key, metadata)
    values (p_user_id, 'rhythm_observer', jsonb_build_object('points', v_total_points))
    on conflict do nothing;
  end if;

  v_available_points := public.nava_reward_points_balance();

  select coalesce(jsonb_agg(module order by module), '[]'::jsonb)
  into v_today_modules
  from (
    select distinct module
    from public.growth_reward_ledger
    where user_id = p_user_id
      and reward_day = v_reward_day
      and module is not null
  ) claimed;

  select coalesce(jsonb_agg(badge_key order by awarded_at), '[]'::jsonb)
  into v_badges
  from public.growth_badges
  where user_id = p_user_id;

  return jsonb_build_object(
    'totalPoints', v_total_points,
    'availablePoints', v_available_points,
    'rewardDay', v_reward_day,
    'rewardTimezone', p_timezone,
    'todayModules', v_today_modules,
    'badges', v_badges,
    'awarded', v_awarded
  );
end;
$$;
revoke all on function public.nava_reconcile_daily_record_rewards(uuid, text) from public, anon, authenticated;

-- Atomic save + first-record-of-day reward in a single transaction.
create or replace function public.nava_save_journal_entry_v2(
  p_record jsonb,
  p_expected_version integer,
  p_timezone text
)
returns public.journal_entries
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_tz text;
  v_saved public.journal_entries;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if p_timezone is null or char_length(btrim(p_timezone)) = 0 then
    raise exception 'Invalid device time zone';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('growth:' || v_user::text, 0));
  v_tz := public.nava_resolve_reward_timezone(v_user, p_timezone, true);
  v_saved := public.save_journal_entry(p_record, p_expected_version);

  if p_expected_version is null and v_saved.version = 1 then
    perform public.nava_grant_daily_module_reward(
      v_user,
      v_saved.category,
      v_saved.record_date,
      v_tz,
      v_saved.id
    );
  end if;

  return v_saved;
end;
$$;
revoke all on function public.nava_save_journal_entry_v2(jsonb, integer, text) from public, anon;
grant execute on function public.nava_save_journal_entry_v2(jsonb, integer, text) to authenticated;

create or replace function public.nava_reconcile_growth_rewards_v2(p_timezone text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_tz text;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if p_timezone is null or char_length(btrim(p_timezone)) = 0 then
    raise exception 'Invalid device time zone';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('growth:' || v_user::text, 0));
  v_tz := public.nava_resolve_reward_timezone(v_user, p_timezone, true);
  return public.nava_reconcile_daily_record_rewards(v_user, v_tz);
end;
$$;
revoke all on function public.nava_reconcile_growth_rewards_v2(text) from public, anon;
grant execute on function public.nava_reconcile_growth_rewards_v2(text) to authenticated;

-- Replace the legacy 0-arg reconcile RPC so older clients enforce the exact
-- same 6-module x 10-point rule and cannot claim retired profile/todo/bonus grants.
create or replace function public.nava_reconcile_growth_rewards()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_tz text;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('growth:' || v_user::text, 0));
  v_tz := public.nava_resolve_reward_timezone(v_user, null, false);
  return public.nava_reconcile_daily_record_rewards(v_user, v_tz);
end;
$$;
revoke all on function public.nava_reconcile_growth_rewards() from public, anon;
grant execute on function public.nava_reconcile_growth_rewards() to authenticated;

-- Retire login/share/AI extra point rewards cleanly without breaking older clients.
create or replace function public.nava_record_growth_activity(activity_kind text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_kind text := lower(btrim(coalesce(activity_kind, '')));
  v_total_points integer;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if v_kind not in ('checkin', 'share', 'ai') then
    raise exception 'Unsupported growth activity';
  end if;

  select coalesce(sum(points), 0)::integer
  into v_total_points
  from public.growth_reward_ledger
  where user_id = v_user;

  return jsonb_build_object(
    'totalPoints', v_total_points,
    'availablePoints', public.nava_reward_points_balance(),
    'awarded', '[]'::jsonb,
    'activity', v_kind,
    'completed', false,
    'retired', true
  );
end;
$$;
revoke all on function public.nava_record_growth_activity(text) from public, anon;
grant execute on function public.nava_record_growth_activity(text) to authenticated;

create or replace function public.nava_record_growth_activity_v2(activity_kind text, p_timezone text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_kind text := lower(btrim(coalesce(activity_kind, '')));
  v_total_points integer;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if p_timezone is null or char_length(btrim(p_timezone)) = 0 then
    raise exception 'Invalid device time zone';
  end if;
  perform public.nava_growth_local_date(p_timezone);
  if v_kind not in ('checkin', 'share', 'ai') then
    raise exception 'Unsupported growth activity';
  end if;

  select coalesce(sum(points), 0)::integer
  into v_total_points
  from public.growth_reward_ledger
  where user_id = v_user;

  return jsonb_build_object(
    'totalPoints', v_total_points,
    'availablePoints', public.nava_reward_points_balance(),
    'awarded', '[]'::jsonb,
    'activity', v_kind,
    'completed', false,
    'retired', true
  );
end;
$$;
revoke all on function public.nava_record_growth_activity_v2(text, text) from public, anon;
grant execute on function public.nava_record_growth_activity_v2(text, text) to authenticated;

create or replace function public.nava_current_growth_task_keys(target_user uuid, target_date date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(task_key order by task_key), '[]'::jsonb)
  from (
    select distinct case module
      when 'sleep' then target_date::text || ':sleep-window'
      when 'exercise' then target_date::text || ':move-break'
      when 'mood' then target_date::text || ':mood-checkin'
      when 'nutrition' then target_date::text || ':nutrition-log'
      when 'focus' then target_date::text || ':focus-block'
      when 'face' then target_date::text || ':face-check'
      else null
    end as task_key
    from public.growth_reward_ledger
    where user_id = target_user
      and reward_day = target_date
      and module is not null
  ) mapped
  where task_key is not null;
$$;
revoke all on function public.nava_current_growth_task_keys(uuid, date) from public, anon, authenticated;

create or replace function public.nava_read_growth_progress()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_tz text;
  v_target_date date;
  v_current_points integer;
  v_current_task_keys jsonb;
  v_previous_points integer;
  v_previous_task_keys jsonb;
  v_new_task_keys jsonb;
begin
  if v_user is null then raise exception 'authentication required'; end if;

  v_tz := public.nava_resolve_reward_timezone(v_user, null, false);
  v_target_date := (pg_catalog.now() at time zone v_tz)::date;

  select coalesce(sum(points), 0)::integer
  into v_current_points
  from public.growth_reward_ledger
  where user_id = v_user;

  v_current_task_keys := public.nava_current_growth_task_keys(v_user, v_target_date);

  select seen_points, seen_task_keys
  into v_previous_points, v_previous_task_keys
  from public.growth_progress_views
  where user_id = v_user;

  if not found then
    insert into public.growth_progress_views (user_id, seen_points, seen_task_keys)
    values (v_user, v_current_points, v_current_task_keys)
    on conflict (user_id) do nothing;

    return jsonb_build_object(
      'isFirstVisit', true,
      'previousPoints', v_current_points,
      'currentPoints', v_current_points,
      'delta', 0,
      'currentTaskKeys', v_current_task_keys,
      'newTaskKeys', '[]'::jsonb
    );
  end if;

  v_previous_points := least(v_previous_points, v_current_points);
  select coalesce(jsonb_agg(task_key order by task_key), '[]'::jsonb)
  into v_new_task_keys
  from jsonb_array_elements_text(v_current_task_keys) as current_keys(task_key)
  where not (v_previous_task_keys ? task_key);

  return jsonb_build_object(
    'isFirstVisit', false,
    'previousPoints', v_previous_points,
    'currentPoints', v_current_points,
    'delta', greatest(v_current_points - v_previous_points, 0),
    'currentTaskKeys', v_current_task_keys,
    'newTaskKeys', v_new_task_keys
  );
end;
$$;
revoke all on function public.nava_read_growth_progress() from public, anon;
grant execute on function public.nava_read_growth_progress() to authenticated;

create or replace function public.nava_ack_growth_progress(
  acknowledged_points integer,
  acknowledged_task_keys jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_tz text;
  v_target_date date;
  v_current_points integer;
  v_current_task_keys jsonb;
  v_safe_task_keys jsonb;
begin
  if v_user is null then raise exception 'authentication required'; end if;
  if acknowledged_points is null or acknowledged_points < 0 then raise exception 'invalid acknowledged points'; end if;
  if acknowledged_task_keys is null or jsonb_typeof(acknowledged_task_keys) <> 'array' then
    raise exception 'invalid acknowledged task keys';
  end if;

  v_tz := public.nava_resolve_reward_timezone(v_user, null, false);
  v_target_date := (pg_catalog.now() at time zone v_tz)::date;

  select coalesce(sum(points), 0)::integer
  into v_current_points
  from public.growth_reward_ledger
  where user_id = v_user;

  v_current_task_keys := public.nava_current_growth_task_keys(v_user, v_target_date);
  select coalesce(jsonb_agg(task_key order by task_key), '[]'::jsonb)
  into v_safe_task_keys
  from jsonb_array_elements_text(acknowledged_task_keys) as acknowledged(task_key)
  where v_current_task_keys ? task_key;

  insert into public.growth_progress_views (user_id, seen_points, seen_task_keys, updated_at)
  values (v_user, least(acknowledged_points, v_current_points), v_safe_task_keys, pg_catalog.now())
  on conflict (user_id) do update
  set seen_points = excluded.seen_points,
      seen_task_keys = excluded.seen_task_keys,
      updated_at = pg_catalog.now();
end;
$$;
revoke all on function public.nava_ack_growth_progress(integer, jsonb) from public, anon;
grant execute on function public.nava_ack_growth_progress(integer, jsonb) to authenticated;

-- Ensure shop checkout deducts against the same unified balance used by card skins and mascot wardrobe.
create or replace function public.nava_checkout_reward_cart(request_key uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_existing_order public.reward_orders%rowtype;
  v_created_order public.reward_orders%rowtype;
  v_line_item record;
  v_cart_count integer;
  v_available_points integer;
  v_checkout_total integer := 0;
begin
  if v_user is null then raise exception 'authentication required'; end if;
  if request_key is null then raise exception 'idempotency key required'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text, 0));
  select * into v_existing_order from public.reward_orders
  where user_id = v_user and idempotency_key = request_key;
  if v_existing_order.id is not null then
    return jsonb_build_object(
      'orderId', v_existing_order.id,
      'totalPoints', v_existing_order.total_points,
      'balance', public.nava_reward_points_balance(),
      'replayed', true
    );
  end if;

  select count(*)::integer into v_cart_count from public.reward_cart_items where user_id = v_user;
  if v_cart_count = 0 then raise exception 'cart is empty'; end if;

  for v_line_item in
    select c.product_id, c.quantity, p.name, p.point_price, p.inventory_remaining, p.published
    from public.reward_cart_items c
    join public.reward_products p on p.id = c.product_id
    where c.user_id = v_user
    order by c.product_id
    for update of p
  loop
    if v_line_item.published is not true or v_line_item.point_price is null or v_line_item.inventory_remaining is null then
      raise exception 'product is unavailable';
    end if;
    if v_line_item.inventory_remaining < v_line_item.quantity then raise exception 'product is sold out'; end if;
    v_checkout_total := v_checkout_total + v_line_item.point_price * v_line_item.quantity;
  end loop;

  v_available_points := public.nava_reward_points_balance();
  if v_available_points < v_checkout_total then raise exception 'insufficient points'; end if;

  insert into public.reward_orders (user_id, idempotency_key, total_points)
  values (v_user, request_key, v_checkout_total)
  returning * into v_created_order;

  for v_line_item in
    select c.product_id, c.quantity, p.name, p.point_price
    from public.reward_cart_items c
    join public.reward_products p on p.id = c.product_id
    where c.user_id = v_user
    order by c.product_id
  loop
    update public.reward_products
    set inventory_remaining = inventory_remaining - v_line_item.quantity
    where id = v_line_item.product_id;
    insert into public.reward_order_items (order_id, user_id, product_id, product_name, unit_points, quantity)
    values (v_created_order.id, v_user, v_line_item.product_id, v_line_item.name, v_line_item.point_price, v_line_item.quantity);
  end loop;

  delete from public.reward_cart_items where user_id = v_user;
  insert into public.analytics_events (user_id, event_name, properties)
  values (v_user, 'reward_shop_checkout', jsonb_build_object(
    'orderId', v_created_order.id,
    'points', v_checkout_total,
    'itemCount', v_cart_count
  ));

  return jsonb_build_object(
    'orderId', v_created_order.id,
    'totalPoints', v_checkout_total,
    'balance', v_available_points - v_checkout_total,
    'replayed', false
  );
end;
$$;
revoke all on function public.nava_checkout_reward_cart(uuid) from public, anon;
grant execute on function public.nava_checkout_reward_cart(uuid) to authenticated;

comment on table public.growth_reward_rules is 'Server-managed per-module daily record reward configuration (6 modules x 10 pts/day, max 60 pts/day).';
comment on table public.user_reward_profiles is 'Server-locked IANA reward timezone per account; prevents cross-timezone double claiming.';

notify pgrst, 'reload schema';
