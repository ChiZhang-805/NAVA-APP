import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Explicitly scoped deployment: applies ONLY 202612120001_daily_record_reward_rules.sql
// inside a single transaction and never touches other pending migrations (e.g. 202609270001).
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspaceRoot = path.resolve(repoRoot, '..');
const project = 'wxteapvwagvhhtrjrbim';
const version = '202612120001';
const name = 'daily_record_reward_rules';
const output = path.join(workspaceRoot, 'Build/TestRuns/daily-record-rewards/database');
await mkdir(output, { recursive: true });
assert.equal((await readFile(path.join(repoRoot, 'backend/supabase/.temp/project-ref'), 'utf8')).trim(), project);

const sql = (await readFile(path.join(repoRoot, `backend/supabase/migrations/${version}_${name}.sql`), 'utf8')).replace(/\r\n/g, '\n');
const checksum = createHash('md5').update(sql).digest('hex');

async function query(sqlText) {
  const file = path.join(output, 'query.sql');
  await writeFile(file, sqlText);
  const result = spawnSync(
    process.execPath,
    [path.join(repoRoot, 'tools/supabase.mjs'), 'db', 'query', '--linked', '--file', file],
    { cwd: repoRoot, encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 4 * 1024 * 1024 },
  );
  if (result.status !== 0) throw Error(result.stderr.slice(0, 2000) || 'Supabase query failed');
  return JSON.parse(result.stdout).rows;
}

const receipt = () => query(
  `select md5(replace(array_to_string(statements,E'\\n'),E'\\r\\n',E'\\n')) checksum from supabase_migrations.schema_migrations where version='${version}'`,
);
const countLedger = () => query(
  'select (select count(*)::int from public.growth_reward_ledger) ledger_count, (select coalesce(sum(points),0)::int from public.growth_reward_ledger) points_sum',
);

const existing = await receipt();
if (existing.length) assert.equal(existing[0].checksum, checksum, 'Applied migration must not change');
console.log(JSON.stringify({ project, version, name, alreadyApplied: existing.length > 0, apply: process.argv.includes('--apply') }));
if (!process.argv.includes('--apply')) process.exit(0);

const before = await countLedger();
if (!existing.length) {
  const tag = '$nava_daily_record_rewards$';
  assert.ok(!sql.includes(tag));
  await query(
    `begin; set local lock_timeout='10s'; set local statement_timeout='90s';\n${sql}\ninsert into supabase_migrations.schema_migrations(version,name,statements) values('${version}','${name}',ARRAY[${tag}${sql}${tag}]); notify pgrst,'reload schema'; commit;`,
  );
}

assert.equal((await receipt())[0].checksum, checksum);
const after = await countLedger();
assert.ok(after[0].ledger_count >= before[0].ledger_count && after[0].points_sum >= before[0].points_sum);

const tables = await query(
  "select c.relname, c.relrowsecurity as rls, has_table_privilege('anon', c.oid, 'INSERT') as anon_insert, has_table_privilege('authenticated', c.oid, 'INSERT') as user_insert, has_table_privilege('authenticated', c.oid, 'UPDATE') as user_update from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname in ('growth_reward_rules', 'user_reward_profiles', 'growth_reward_ledger', 'growth_badges') order by c.relname",
);
assert.equal(tables.length, 4);
for (const table of tables) {
  assert.equal(table.rls, true, `${table.relname} must enable RLS`);
  assert.equal(table.anon_insert, false, `${table.relname} must block anon insert`);
  assert.equal(table.user_insert, false, `${table.relname} must block direct user insert`);
  assert.equal(table.user_update, false, `${table.relname} must block direct user update`);
}

const rules = await query('select module, points, rule_version, enabled from public.growth_reward_rules order by module');
assert.equal(rules.length, 6);
for (const rule of rules) {
  assert.equal(rule.points, 10);
  assert.equal(rule.rule_version, 'daily-record-v1');
  assert.equal(rule.enabled, true);
}

const functions = await query(
  "select has_function_privilege('authenticated', 'public.nava_save_journal_entry_v2(jsonb,integer,text)', 'EXECUTE') save_v2, has_function_privilege('anon', 'public.nava_save_journal_entry_v2(jsonb,integer,text)', 'EXECUTE') anon_save_v2, has_function_privilege('authenticated', 'public.nava_reconcile_growth_rewards_v2(text)', 'EXECUTE') reconcile_v2, has_function_privilege('authenticated', 'public.nava_resolve_reward_timezone(uuid,text,boolean)', 'EXECUTE') internal_tz, has_function_privilege('authenticated', 'public.nava_grant_daily_module_reward(uuid,text,date,text,uuid)', 'EXECUTE') internal_grant",
);
assert.deepEqual(functions[0], {
  save_v2: true,
  anon_save_v2: false,
  reconcile_v2: true,
  internal_tz: false,
  internal_grant: false,
});

const legacyDraft = await query("select version from supabase_migrations.schema_migrations where version='202609270001'");
assert.equal(legacyDraft.length, 0, 'Unapplied legacy draft 202609270001 must remain unapplied');

const result = {
  project,
  version,
  name,
  checksum,
  before: before[0],
  after: after[0],
  rulesCount: rules.length,
  tables,
  functions: functions[0],
  verifiedAt: new Date().toISOString(),
};
await writeFile(path.join(output, 'deployment.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
