// Explicitly requested internal tester backfill. Read-only until --apply is used.
// Private snapshots/receipts stay outside Git; never print account rows or secrets.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const project='wxteapvwagvhhtrjrbim';
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/internal-history';
await mkdir(out,{recursive:true});
assert.equal((await readFile('backend/supabase/.temp/project-ref','utf8')).trim(),project);
const email=process.env.NAVA_TEMPLATE_EMAIL;
assert.ok(email && /^[a-z0-9@._+-]+$/i.test(email),'NAVA_TEMPLATE_EMAIL required');
function cli(args){const r=spawnSync(process.execPath,['tools/supabase.mjs',...args],{encoding:'utf8',windowsHide:true,timeout:120000,maxBuffer:32*1024*1024});if(r.status!==0)throw Error('Supabase request failed (private details withheld)');return JSON.parse(r.stdout);}
async function query(sql){await writeFile(`${out}/query.sql`,sql);return cli(['db','query','--linked','--file',`${out}/query.sql`]).rows;}
const rows=await query(`select jsonb_build_object(
 'users',(select jsonb_agg(jsonb_build_object('id',id,'template',lower(email)='${email.toLowerCase()}')) from auth.users),
 'journals',(select coalesce(jsonb_agg(j),'[]') from public.journal_entries j),
 'tasks',(select coalesce(jsonb_agg(t),'[]') from public.tasks t),
 'nutrition',(select coalesce(jsonb_agg(n),'[]') from public.nutrition_records n),
 'constraints',(select jsonb_agg(jsonb_build_object('table',conrelid::regclass::text,'definition',pg_get_constraintdef(oid))) from pg_constraint where conrelid in ('public.tasks'::regclass,'public.journal_entries'::regclass)),
 'columns',(select jsonb_agg(jsonb_build_object('table',table_name,'name',column_name,'type',data_type,'default',column_default)) from information_schema.columns where table_schema='public' and table_name in ('tasks','journal_entries'))
) as snapshot;`);
const snapshot=rows[0].snapshot;
assert.equal(snapshot.users.filter(u=>u.template).length,1);
await writeFile(`${out}/snapshot.json`,JSON.stringify(snapshot,null,2));
console.log(JSON.stringify({accounts:snapshot.users.length,templateJournals:snapshot.journals.filter(r=>r.user_id===snapshot.users.find(u=>u.template).id).length,templateTasks:snapshot.tasks.filter(r=>r.user_id===snapshot.users.find(u=>u.template).id).length,constraints:snapshot.constraints}));
