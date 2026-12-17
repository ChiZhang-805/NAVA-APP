// Read-only inventory. Counts and schema only; no private rows or credentials in stdout.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/account-completeness';
await mkdir(out,{recursive:true});
assert.equal((await readFile('backend/supabase/.temp/project-ref','utf8')).trim(),'wxteapvwagvhhtrjrbim');
const email=process.env.NAVA_TEMPLATE_EMAIL;
assert.ok(email && /^[a-z0-9@._+-]+$/i.test(email));
const sql=`begin;
create temporary table account_inventory(table_name text, rows bigint, historical_rows bigint);
do $$ declare uid uuid; t record; n bigint; h bigint; begin
 select id into strict uid from auth.users where lower(email)='${email.toLowerCase()}';
 for t in select table_name, bool_or(column_name='record_date') as dated from information_schema.columns where table_schema='public' group by table_name having bool_or(column_name='user_id') loop
 execute format('select count(*) from public.%I where user_id=$1',t.table_name) into n using uid;
 h:=null;
 if t.dated then execute format('select count(*) from public.%I where user_id=$1 and record_date between %L and %L',t.table_name,'2026-11-04','2026-11-21') into h using uid; end if;
 insert into account_inventory values(t.table_name,n,h);
 end loop;
end $$;
select jsonb_build_object('tables',(select jsonb_agg(i order by table_name) from account_inventory i),'columns',(select jsonb_agg(jsonb_build_object('table',table_name,'column',column_name,'type',data_type,'nullable',is_nullable,'default',column_default)) from information_schema.columns where table_schema='public')) as inventory;
rollback;`;
await writeFile(`${out}/inventory.sql`,sql);
const r=spawnSync(process.execPath,['tools/supabase.mjs','db','query','--linked','--file',`${out}/inventory.sql`],{encoding:'utf8',windowsHide:true,timeout:120000,maxBuffer:16*1024*1024});
if(r.status!==0)throw Error('Inventory query failed; no private output displayed');
const data=JSON.parse(r.stdout).rows[0].inventory;
await writeFile(`${out}/inventory.json`,JSON.stringify(data,null,2));
console.log(JSON.stringify(data.tables));
