// Real PostgreSQL execution via local, in-memory PGlite. No production connection.
// Runs the production reward, shop, card-skin, wardrobe, journal, observation and
// 202612120001 daily-record reward migrations and verifies every contract clause.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspaceRoot = path.resolve(repoRoot, '..');
const runtime = [
  process.env.NAVA_PGLITE,
  path.join(repoRoot, 'node_modules/@electric-sql/pglite/dist/index.js'),
  path.join(workspaceRoot, 'Tools/reward-db-check/node_modules/@electric-sql/pglite/dist/index.js'),
].find((candidate) => candidate && existsSync(candidate));
if (!runtime) throw new Error('Local PGlite runtime not found.');
const { PGlite } = await import(pathToFileURL(runtime).href);

const db = new PGlite();
const checks = [];
const read = (file) => readFileSync(path.join(repoRoot, 'backend/supabase/migrations', file), 'utf8');
const a = '10000000-0000-4000-8000-000000000001';
const b = '10000000-0000-4000-8000-000000000002';
const c = '10000000-0000-4000-8000-000000000003';
let serial = 10;
const nextId = () => `20000000-0000-4000-8000-${String(serial++).padStart(12, '0')}`;
const scalar = async (sql, args = []) => Object.values((await db.query(sql, args)).rows[0])[0];
const check = (label, actual, expected) => {
  assert.deepEqual(actual, expected, label);
  checks.push(label);
};
const actor = async (user, role = 'authenticated') => {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user || '']);
  await db.exec(`set role ${role}`);
};

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema public, auth to authenticated, service_role;
    grant execute on function auth.uid() to authenticated, service_role;
    create function public.update_updated_at_column() returns trigger language plpgsql as $$begin new.updated_at:=clock_timestamp(); return new; end$$;
    create table public.profiles(id uuid primary key references auth.users(id) on delete cascade, username text, occupation text, age_group text, goal text);
    create table public.sleep_records(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, record_date date, created_at timestamptz not null default now());
    create table public.exercise_records(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, record_date date, exercise_minutes numeric, steps numeric, created_at timestamptz not null default now());
    create table public.mood_records(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, record_date date, created_at timestamptz not null default now());
    create table public.nutrition_records(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, record_date date, created_at timestamptz not null default now());
    create table public.focus_records(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, record_date date, total_minutes numeric, created_at timestamptz not null default now());
    create table public.face_records(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, record_date date, capture_mode text, created_at timestamptz not null default now());
    create table public.tasks(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, scheduled_date date, completed boolean, category text);
    create table public.analytics_events(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, event_name text, properties jsonb);
    create table public.daily_rhythm_scores(id uuid, user_id uuid, record_date date);
  `);

  // Minimal prerequisites for 202612080001_record_observations.sql + existing reward migrations.
  await db.exec(read('202607180001_nava_rhythm_v2.sql'));
  await db.exec(read('202607180002_nava_fusion_v3.sql'));
  await db.exec(read('202607180003_nava_chronostate_v4.sql'));
  const oldFdnb = read('202608270001_nava_fdnb_health.sql');
  await db.exec(oldFdnb.slice(
    oldFdnb.indexOf('CREATE TABLE IF NOT EXISTS public.growth_reward_ledger'),
    oldFdnb.indexOf('CREATE INDEX IF NOT EXISTS health_feature_snapshots_user_date_idx'),
  ));
  await db.exec(read('202608280002_growth_reward_celebrations.sql'));
  await db.exec(read('202608280003_growth_progress_visits.sql'));
  await db.exec(read('202608290001_growth_engagement_rewards.sql'));
  await db.exec(read('202609080001_reward_shop.sql'));
  await db.exec(read('202609230001_journal_workflow.sql'));
  await db.exec(read('202609230002_journal_mutation_grants.sql'));
  await db.exec(read('202609280001_reward_card_skins.sql'));
  await db.exec(read('202610130001_mascot_wardrobe.sql'));
  await db.exec(read('202611201200_journal_optional_review_fields.sql'));
  await db.exec(read('202612080001_record_observations.sql'));

  await db.query('insert into auth.users values ($1), ($2), ($3)', [a, b, c]);
  await db.query(
    "insert into public.profiles(id, username, occupation, age_group, goal) values ($1, 'Alice', 'Engineer', '25_34', 'Sleep better')",
    [a],
  );

  // Seed a pre-upgrade legacy daily ledger row for user C (today in America/Chicago)
  // to verify the migration backfill prevents rule-upgrade double-granting.
  const chicagoDate = String(await scalar("select (now() at time zone 'America/Chicago')::date::text"));
  const yesterdayChicago = String(await scalar("select ((now() at time zone 'America/Chicago')::date - 1)::text"));
  const futureChicago = String(await scalar("select ((now() at time zone 'America/Chicago')::date + 5)::text"));
  await db.query(
    "insert into public.growth_reward_ledger (user_id, event_key, points, source) values ($1, $2, 25, 'verified_record')",
    [c, `${chicagoDate}:sleep`],
  );
  // Seed a yesterday historical reward row for user C to verify cross-midnight separation.
  await db.query(
    "insert into public.growth_reward_ledger (user_id, event_key, points, source) values ($1, $2, 10, 'verified_record')",
    [c, `${yesterdayChicago}:mood`],
  );

  // Apply the new append-only daily record reward rules migration.
  await db.exec(read('202612120001_daily_record_reward_rules.sql'));

  const record = (category, data, recordDate = chicagoDate) => ({
    id: nextId(),
    category,
    data,
    recordDate,
  });
  const save = (r, v = null, zone = 'America/Chicago') =>
    scalar('select to_jsonb(public.nava_save_journal_entry_v2($1, $2, $3))', [r, v, zone]);
  const reconcileV2 = (zone = 'America/Chicago') =>
    scalar('select public.nava_reconcile_growth_rewards_v2($1)', [zone]);
  const reconcileLegacy = () => scalar('select public.nava_reconcile_growth_rewards()');
  const earnedPoints = () =>
    scalar('select coalesce(sum(points), 0)::int from public.growth_reward_ledger where user_id = auth.uid()');

  // 1. User A: first save + audit metadata + atomic commit.
  await actor(a);
  const mood1 = record('mood', { mood: '平静' });
  await save(mood1);
  check('first mood save awards exactly 10 points', await earnedPoints(), 10);
  const moodRow = (await db.query("select reward_day::text, module, points, rule_version, source_record_id::text, timezone from public.growth_reward_ledger where user_id = $1 and module = 'mood'", [a])).rows[0];
  check('ledger stores audit fields and source record id', {
    reward_day: moodRow.reward_day,
    module: moodRow.module,
    points: moodRow.points,
    rule_version: moodRow.rule_version,
    source_record_id: moodRow.source_record_id,
    timezone: moodRow.timezone,
  }, {
    reward_day: chicagoDate,
    module: 'mood',
    points: 10,
    rule_version: 'daily-record-v1',
    source_record_id: mood1.id,
    timezone: 'America/Chicago',
  });

  // 2. Retries, second daily record, edit, refresh/reconcile, delete+recreate never double-award.
  await save(mood1);
  await save(record('mood', { mood: '开心' }));
  check('retry and second same-day mood record do not double-award', await earnedPoints(), 10);
  await save({ ...mood1, data: { mood: '轻松' } }, 1);
  check('editing an existing record does not award again', await earnedPoints(), 10);
  const afterReconcile = await reconcileV2();
  check('reconcile refresh produces no duplicate grant', afterReconcile.awarded, []);
  check('reconcile returns authoritative todayModules from ledger', afterReconcile.todayModules, ['mood']);
  await db.query('delete from public.journal_entries where id = $1', [mood1.id]);
  const afterDelete = await reconcileV2();
  check('deleting a record keeps ledger claimed state', afterDelete.todayModules, ['mood']);
  await save(record('mood', { mood: '删除后重录' }));
  check('delete then recreate cannot farm points', await earnedPoints(), 10);

  // 3. No 20-min sport or 25-min focus threshold, valid >0 duration required; invalid fields rejected.
  await assert.rejects(save(record('sport', { activity: '散步', durationMinutes: 0 })));
  check('zero-duration sport is rejected with no reward', await earnedPoints(), 10);
  await save(record('sport', { activity: '散步', durationMinutes: 5 }));
  check('5-minute valid sport earns 10 without 20-min threshold', await earnedPoints(), 20);
  await assert.rejects(save(record('focus', { task: '阅读', durationMinutes: 0 })));
  await save(record('focus', { task: '阅读', durationMinutes: 3 }));
  check('3-minute valid focus earns 10 without 25-min threshold', await earnedPoints(), 30);

  // 4. Shared meal cap (breakfast + lunch + dinner = single +10 nutrition) & all 6 modules = 60/day cap.
  await save(record('food', { meal: '早餐', foods: '燕麦' }));
  await save(record('food', { meal: '午餐', foods: '米饭' }));
  await save(record('food', { meal: '晚餐', foods: '沙拉' }));
  check('multiple meals in one day share a single +10 nutrition reward', await earnedPoints(), 40);
  await save(record('sleep', { bedtime: '23:00', wakeTime: '07:00', quality: '不错' }));
  await save(record('face', { feeling: '精神不错', captureMode: '素颜' }));
  check('all 6 modules reach exact 60-point daily cap', await earnedPoints(), 60);

  // 5. Legacy records + deprecated profile/todo/bare-face/login/share/ai pathways grant 0 extra points.
  await db.exec('reset role');
  await db.query('insert into public.mood_records(user_id, record_date) values ($1, $2)', [a, chicagoDate]);
  await db.query("insert into public.face_records(user_id, record_date, capture_mode) values ($1, $2, 'bare_face')", [a, chicagoDate]);
  await db.query("insert into public.tasks(user_id, scheduled_date, completed, category) values ($1, $2, true, 'todo')", [a, chicagoDate]);
  await actor(a);
  check('legacy reconcile grants zero profile/todo/bare-face extras', (await reconcileLegacy()).awarded, []);
  check('v2 reconcile grants zero profile/todo/bare-face extras', (await reconcileV2()).awarded, []);
  for (const kind of ['checkin', 'share', 'ai']) {
    const legacyAct = await scalar('select public.nava_record_growth_activity($1)', [kind]);
    const v2Act = await scalar('select public.nava_record_growth_activity_v2($1, $2)', [kind, 'America/Chicago']);
    check(`retired legacy activity ${kind} grants 0`, { awarded: legacyAct.awarded, retired: legacyAct.retired }, { awarded: [], retired: true });
    check(`retired v2 activity ${kind} grants 0`, { awarded: v2Act.awarded, retired: v2Act.retired }, { awarded: [], retired: true });
  }
  check('points remain capped at 60 after all deprecated RPC calls', await earnedPoints(), 60);

  // 6. Historical backfill & future date save normally without claiming today's points.
  await save(record('mood', { mood: '昨日补录' }, yesterdayChicago));
  await save(record('mood', { mood: '未来计划' }, futureChicago));
  check('backfill and future dates do not award extra points', await earnedPoints(), 60);

  // 7. Timezone lock prevents cross-timezone farming; invalid timezone rejected before write.
  const beforeInvalid = await scalar('select count(*)::int from public.journal_entries where user_id = auth.uid()');
  await assert.rejects(save(record('mood', { mood: 'bad zone' }), null, 'Invalid/Timezone'));
  check('invalid timezone rejects without persisting record', await scalar('select count(*)::int from public.journal_entries where user_id = auth.uid()'), beforeInvalid);
  const kiritimatiDate = String(await scalar("select (now() at time zone 'Pacific/Kiritimati')::date::text"));
  const altZone = kiritimatiDate !== chicagoDate ? 'Pacific/Kiritimati' : 'Etc/GMT+12';
  const altDate = String(await scalar('select (now() at time zone $1)::date::text', [altZone]));
  assert.notEqual(altDate, chicagoDate);
  await save(record('mood', { mood: '尝试切时区刷分' }, altDate), null, altZone);
  await reconcileV2(altZone);
  check('switching client timezone cannot farm a second calendar day', await earnedPoints(), 60);
  check('locked account timezone remains America/Chicago', await scalar('select reward_timezone from public.user_reward_profiles where user_id = auth.uid()'), 'America/Chicago');

  // 8. DST transition sanity in PostgreSQL IANA tzdb (America/Chicago spring-forward & fall-back).
  check('DST spring-forward local day accurate', String(await scalar("select ('2026-03-08T08:30:00Z'::timestamptz at time zone 'America/Chicago')::date::text")), '2026-03-08');
  check('DST fall-back local day accurate', String(await scalar("select ('2026-11-01T05:30:00Z'::timestamptz at time zone 'America/Chicago')::date::text")), '2026-11-01');

  // 9. Progress visit tracking uses only the 6 daily module keys (no retired profile keys).
  const firstVisit = await scalar('select public.nava_read_growth_progress()');
  check('progress visit tracks only the 6 daily module keys', firstVisit.currentTaskKeys.length, 6);
  check('progress visit excludes retired profile task keys', firstVisit.currentTaskKeys.some((k) => k.startsWith('profile-')), false);

  // 10. Unified balance across card skin unlock + shop checkout + idempotent retry + insufficient points guard.
  const cardUnlock = await scalar("select public.nava_unlock_reward_card_skin('lavender-reading', $1)", [nextId()]);
  check('card unlock deducts 10 from unified balance', cardUnlock.balance, 50);
  await db.exec('reset role');
  const productId = nextId();
  await db.query(
    "insert into public.reward_products(id, slug, name, description, point_price, inventory_remaining, published) values ($1, 'tea-cup', 'NAVA Cup', 'Ceramic cup', 40, 2, true)",
    [productId],
  );
  await actor(a);
  await scalar('select public.nava_set_reward_cart_item($1, 1)', [productId]);
  const orderKey = nextId();
  const checkout = await scalar('select public.nava_checkout_reward_cart($1)', [orderKey]);
  check('shop checkout deducts 40 leaving 10 available', { totalPoints: checkout.totalPoints, balance: checkout.balance, replayed: checkout.replayed }, { totalPoints: 40, balance: 10, replayed: false });
  const replay = await scalar('select public.nava_checkout_reward_cart($1)', [orderKey]);
  check('shop checkout idempotency replay does not double-charge', { balance: replay.balance, replayed: replay.replayed }, { balance: 10, replayed: true });
  check('cumulative earned XP stays 60 while shop balance is 10', { earned: await earnedPoints(), available: (await reconcileV2()).availablePoints }, { earned: 60, available: 10 });
  await scalar('select public.nava_set_reward_cart_item($1, 1)', [productId]);
  await assert.rejects(scalar('select public.nava_checkout_reward_cart($1)', [nextId()]));
  checks.push('shop checkout rejects double-spend against card unlock spend');

  // 11. User C: rule-upgrade backfill anti-double-claim & cross-midnight coexistence.
  await actor(c);
  check('user C starts with backfilled 35 historical points', await earnedPoints(), 35);
  await save(record('sleep', { bedtime: '23:00', wakeTime: '07:00' }));
  check('rule upgrade never double-awards same day sleep already in legacy ledger', await earnedPoints(), 35);
  await save(record('mood', { mood: '新的一天' }));
  check('new calendar day mood coexists with yesterday mood and adds +10', await earnedPoints(), 45);

  // 12. User B: cross-account isolation, backfill-edit guard, and atomic rollback on ledger failure.
  await actor(b);
  check('user B cannot claim user A records', (await reconcileV2()).totalPoints, 0);
  const backfillB = record('mood', { mood: '昨天补录' }, yesterdayChicago);
  await save(backfillB);
  check('user B yesterday backfill saves with 0 points', await earnedPoints(), 0);
  await save({ ...backfillB, recordDate: chicagoDate, data: { mood: '改日期到今天' } }, 1);
  check('editing backfill record date to today does not grant points on save', await earnedPoints(), 0);

  await save(record('mood', { mood: '今天首条' }));
  check('user B own first mood today earns 10', await earnedPoints(), 10);

  await db.exec('reset role');
  await db.exec(`
    create function fail_reward_test() returns trigger language plpgsql as $$
    begin raise exception 'Local test ledger failure'; end $$;
    create trigger fail_reward before insert on public.growth_reward_ledger
      for each row execute function fail_reward_test();
  `);
  await actor(b);
  const failedFood = record('food', { meal: '午餐', foods: '面条' });
  await assert.rejects(save(failedFood));
  check('ledger insert failure rolls back enclosing journal save', await scalar('select count(*)::int from public.journal_entries where id = $1', [failedFood.id]), 0);
  await db.exec('reset role');
  await db.exec('drop trigger fail_reward on public.growth_reward_ledger; drop function fail_reward_test();');

  // 13. Security & RLS boundaries: direct writes blocked, anon blocked, internal helpers private, cascade delete clean.
  await actor(b);
  await assert.rejects(db.query("insert into public.user_reward_profiles(user_id, reward_timezone) values ($1, 'UTC')", [b]));
  await assert.rejects(db.query("update public.user_reward_profiles set reward_timezone = 'UTC' where user_id = $1", [b]));
  await assert.rejects(db.query("update public.growth_reward_rules set points = 99 where module = 'mood'"));
  await assert.rejects(db.query("insert into public.growth_reward_ledger(user_id, event_key, points, source) values ($1, 'cheat', 999, 'client')", [b]));
  checks.push('authenticated clients cannot mutate reward profiles, rules or ledger directly');

  await db.exec('reset role');
  check('anon cannot execute nava_save_journal_entry_v2', await scalar("select has_function_privilege('anon', 'public.nava_save_journal_entry_v2(jsonb,integer,text)', 'execute')"), false);
  check('anon cannot execute nava_reconcile_growth_rewards_v2', await scalar("select has_function_privilege('anon', 'public.nava_reconcile_growth_rewards_v2(text)', 'execute')"), false);
  check('internal timezone helper not exposed to authenticated', await scalar("select has_function_privilege('authenticated', 'public.nava_resolve_reward_timezone(uuid,text,boolean)', 'execute')"), false);
  check('internal grant helper not exposed to authenticated', await scalar("select has_function_privilege('authenticated', 'public.nava_grant_daily_module_reward(uuid,text,date,text,uuid)', 'execute')"), false);
  check('internal date helper not exposed to authenticated', await scalar("select has_function_privilege('authenticated', 'public.nava_growth_local_date(text)', 'execute')"), false);

  await actor('');
  await assert.rejects(reconcileV2());
  checks.push('missing authenticated identity rejected');

  await db.exec('reset role');
  await db.query('delete from auth.users where id = $1', [a]);
  check('account deletion cascades user_reward_profiles', await scalar('select count(*)::int from public.user_reward_profiles where user_id = $1', [a]), 0);
  check('account deletion cascades growth_reward_ledger', await scalar('select count(*)::int from public.growth_reward_ledger where user_id = $1', [a]), 0);

  const out = path.join(workspaceRoot, 'Build/TestRuns/workspace-runs/daily-record-rewards');
  mkdirSync(out, { recursive: true });
  writeFileSync(path.join(out, 'rewards-postgres.json'), JSON.stringify({
    passed: true,
    migration: '202612120001_daily_record_reward_rules.sql',
    checks: checks.length,
    assertions: checks,
    scope: 'Local PGlite PostgreSQL executing full reward, shop, card, wardrobe, journal, observation, and 202612120001 migrations. Not production or concurrent multi-session PostgreSQL testing.',
    verifiedAt: new Date().toISOString(),
  }, null, 2));
  console.log(JSON.stringify({ passed: true, checks: checks.length }));
} finally {
  await db.close();
}
