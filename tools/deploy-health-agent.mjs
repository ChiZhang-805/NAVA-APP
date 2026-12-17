import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const project='wxteapvwagvhhtrjrbim',version='202611220006',name='health_agent_notifications';
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/health-agent';
const sql=(await readFile(`backend/supabase/migrations/${version}_${name}.sql`,'utf8')).replace(/\r\n/g,'\n');
const checksum=createHash('md5').update(sql).digest('hex');
assert.equal((await readFile('backend/supabase/.temp/project-ref','utf8')).trim(),project);
function cli(args){const r=spawnSync(process.execPath,['tools/supabase.mjs',...args],{encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:4*1024*1024});if(r.status!==0)throw Error(r.stderr.slice(0,1200));return JSON.parse(r.stdout);}
const query=text=>cli(['db','query','--linked',text]).rows;
const receipts=()=>query(`select md5(replace(array_to_string(statements,E'\n'),E'\r\n',E'\n')) as checksum from supabase_migrations.schema_migrations where version='${version}'`);
let existing=receipts();if(existing.length)assert.equal(existing[0].checksum,checksum,'Applied migration changed');
console.log(JSON.stringify({project,version,applied:existing.length>0,apply:process.argv.includes('--apply')}));
if(!process.argv.includes('--apply'))process.exit(0);
await mkdir(out,{recursive:true});
if(!existing.length){const body=sql.replace(/^begin;\s*/,'').replace(/commit;\s*$/,'');const tag='$health_agent_migration$';
await writeFile(`${out}/schema.sql`,`begin; set local lock_timeout='10s'; set local statement_timeout='90s';\n${body}\ninsert into supabase_migrations.schema_migrations(version,name,statements) values('${version}','${name}',ARRAY[${tag}${sql}${tag}]);notify pgrst,'reload schema';commit;`);cli(['db','query','--linked','--file',`${out}/schema.sql`]);}
assert.equal(receipts()[0].checksum,checksum);
const permissions=query("select has_table_privilege('authenticated','public.health_agent_jobs','SELECT') as user_read,has_table_privilege('anon','public.health_agent_jobs','INSERT') as anon_write,has_function_privilege('authenticated','public.reserve_health_agent_delivery(uuid,text)','EXECUTE') as user_dispatch,(select relrowsecurity from pg_class where oid='public.health_agent_jobs'::regclass) as rls")[0];
assert.deepEqual(permissions,{user_read:false,anon_write:false,user_dispatch:false,rls:true});
const state=query("select (select enabled from health_agent_delivery_config where id) as enabled,(select count(*)::int from health_agent_jobs) as jobs,(select count(*)::int from cron.job where jobname='nava-health-agent' and active) as cron")[0];
assert.equal(state.cron,1);
await writeFile(`${out}/deployment.json`,JSON.stringify({version,checksum,permissions,state,at:new Date().toISOString()},null,2));console.log(JSON.stringify({applied:true,permissions,state}));
