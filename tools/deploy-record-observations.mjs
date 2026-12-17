import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

// Explicitly scoped deployment: never apply other pending migrations or seed accounts.
const project = 'wxteapvwagvhhtrjrbim';
const version = '202612080001', name = 'record_observations';
const output = 'Q:/NAVA-Workspace/App/Build/TestRuns/record-integration/database';
await mkdir(output, { recursive: true });
assert.equal((await readFile('backend/supabase/.temp/project-ref', 'utf8')).trim(), project);
const sql = (await readFile(`backend/supabase/migrations/${version}_${name}.sql`, 'utf8')).replace(/\r\n/g, '\n');
const checksum = createHash('md5').update(sql).digest('hex');
async function query(sqlText) {
  const file = `${output}/query.sql`;
  await writeFile(file, sqlText);
  const result = spawnSync(process.execPath, ['tools/supabase.mjs','db','query','--linked','--file',file], { encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:4*1024*1024 });
  if (result.status !== 0) throw Error(result.stderr.slice(0,2000) || 'Supabase query failed');
  return JSON.parse(result.stdout).rows;
}
const receipt = () => query(`select md5(replace(array_to_string(statements,E'\\n'),E'\\r\\n',E'\\n')) checksum from supabase_migrations.schema_migrations where version='${version}'`);
const countRecords = () => query('select (select count(*)::int from public.journal_entries) journal_count,(select count(*)::int from public.health_metric_snapshots) health_count');
const existing = await receipt();
if (existing.length) assert.equal(existing[0].checksum, checksum, 'Applied migration must not change');
console.log(JSON.stringify({project,version,alreadyApplied:existing.length>0,apply:process.argv.includes('--apply')}));
if (!process.argv.includes('--apply')) process.exit(0);
const before = await countRecords();
if (!existing.length) {
  const tag = '$nava_record_observations$';
  assert.ok(!sql.includes(tag));
  await query(`begin; set local lock_timeout='10s'; set local statement_timeout='90s';\n${sql}\ninsert into supabase_migrations.schema_migrations(version,name,statements) values('${version}','${name}',ARRAY[${tag}${sql}${tag}]); notify pgrst,'reload schema'; commit;`);
}
assert.equal((await receipt())[0].checksum, checksum);
const after = await countRecords();
// Concurrent real users may add data, but this migration never deletes existing rows.
assert.ok(after[0].journal_count >= before[0].journal_count && after[0].health_count >= before[0].health_count);
const tables = await query("select c.relname,c.relrowsecurity as rls,has_table_privilege('anon',c.oid,'INSERT') as anon_insert,has_table_privilege('authenticated',c.oid,'UPDATE') as user_update from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('journal_entry_revisions','clinical_records','clinical_record_revisions','health_metric_snapshot_revisions','research_assessments') order by c.relname");
assert.equal(tables.length,5);
for (const table of tables) { assert.equal(table.rls,true); assert.equal(table.anon_insert,false); assert.equal(table.user_update,false); }
const functions = await query("select has_function_privilege('authenticated','public.save_clinical_record(jsonb,integer)','EXECUTE') clinical_save,has_function_privilege('anon','public.save_clinical_record(jsonb,integer)','EXECUTE') anon_save,has_function_privilege('authenticated','public.journal_snapshot(timestamptz)','EXECUTE') journal_snapshot,has_function_privilege('authenticated','public.health_measurement_snapshot(timestamptz)','EXECUTE') device_snapshot");
assert.deepEqual(functions[0],{clinical_save:true,anon_save:false,journal_snapshot:true,device_snapshot:true});
const result={project,version,checksum,before:before[0],after:after[0],tables,functions:functions[0],verifiedAt:new Date().toISOString()};
await writeFile(`${output}/deployment.json`,JSON.stringify(result,null,2));
console.log(JSON.stringify(result));
