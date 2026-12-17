import assert from 'node:assert/strict';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
const db=new PGlite();
const a='11111111-1111-4111-8111-111111111111', b='22222222-2222-4222-8222-222222222222', device='33333333-3333-4333-8333-333333333333';
const checks=[];
async function check(name,fn){await fn();checks.push(name);}
await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create schema extensions; create schema net; create schema cron;
create table auth.users(id uuid primary key);insert into auth.users values('${a}'),('${b}');
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function extensions.gen_random_bytes(n integer) returns bytea language sql as $$select decode(md5(gen_random_uuid()::text)||md5(gen_random_uuid()::text),'hex')$$;
create function net.http_post(url text,body jsonb,headers jsonb,timeout_milliseconds integer) returns bigint language sql as $$select 1::bigint$$;
create function cron.schedule(text,text,text) returns bigint language sql as $$select 1::bigint$$;
create table profiles(id uuid primary key,health_data_consent boolean,ai_personalization_consent boolean,onboarding_answers jsonb);
insert into profiles values('${a}',true,true,'{}'),('${b}',true,true,'{}');
create table push_device_tokens(user_id uuid,installation_id uuid,provider text,enabled boolean,invalidated_at timestamptz);
insert into push_device_tokens values('${a}','${device}','apns',true,null);
create table notification_preferences(user_id uuid,notification_type text constraint notification_preferences_notification_type_check check(notification_type in ('sleep')),enabled boolean,timing_mode text);
insert into notification_preferences values('${a}','sleep',true,'smart');`);
await db.exec(await readFile('backend/supabase/migrations/202611220006_health_agent_notifications.sql','utf8'));
const plan=()=>db.query(`select public.sync_health_agent_plan('${device}',jsonb_build_array(jsonb_build_object('kind','sleep','date',current_date::text,'at',now()+interval '10 minutes'))) as ok`);
try {
await check('unauthenticated rejected',()=>assert.rejects(plan,/not_authenticated/));
await db.query("select set_config('request.jwt.claim.sub',$1,false)",[a]);
await check('config disabled does not take over native reminders',async()=>assert.equal((await plan()).rows[0].ok,false));
await db.exec('update health_agent_delivery_config set enabled=true');
await check('owned device handoff and idempotent schedule',async()=>{assert.equal((await plan()).rows[0].ok,true);await plan();assert.equal((await db.query('select count(*)::int as n from health_agent_jobs')).rows[0].n,1);});
await check('other user cannot take over device',async()=>{await db.query("select set_config('request.jwt.claim.sub',$1,false)",[b]);assert.equal((await plan()).rows[0].ok,false);await db.query("select set_config('request.jwt.claim.sub',$1,false)",[a]);});
await check('direct job table and reservation RPC inaccessible to users',async()=>{await assert.rejects(()=>db.transaction(async tx=>{await tx.exec('set local role authenticated');await tx.query('select * from health_agent_jobs');}),/permission denied/);await assert.rejects(()=>db.transaction(async tx=>{await tx.exec('set local role authenticated');await tx.query("select reserve_health_agent_delivery(gen_random_uuid(),'bad')");}),/permission denied/);});
await check('revoked consent stops handoff and removes pending jobs',async()=>{await db.exec(`update profiles set health_data_consent=false where id='${a}'`);assert.equal((await plan()).rows[0].ok,false);assert.equal((await db.query('select count(*)::int as n from health_agent_jobs')).rows[0].n,0);await db.exec(`update profiles set health_data_consent=true where id='${a}'`);await plan();});
await check('fixed or disabled preference cannot create smart jobs',async()=>{await db.exec("update notification_preferences set timing_mode='fixed'");await plan();assert.equal((await db.query('select count(*)::int as n from health_agent_jobs')).rows[0].n,0);await db.exec("update notification_preferences set timing_mode='smart'");await plan();});
await db.exec("update health_agent_jobs set state='processing',lease_until=now()+interval '2 minutes',scheduled_at=now()");
let job=(await db.query('select id,worker_token from health_agent_jobs')).rows[0];
const reserve=(j=job)=>db.query('select reserve_health_agent_delivery($1,$2) as ok',[j.id,j.worker_token]);
await check('invalid capability rejected; retry consumes only one reservation',async()=>{assert.equal((await reserve({...job,worker_token:'bad'})).rows[0].ok,false);assert.equal((await reserve()).rows[0].ok,true);assert.equal((await reserve()).rows[0].ok,true);});
await check('30-minute spacing and daily cap are serialized in DB',async()=>{
for(const kind of ['breakfast','lunch','dinner','exercise','record','pet_food']) {
 const j=(await db.query(`insert into health_agent_jobs(user_id,kind,local_date,scheduled_at,state,lease_until) values($1,$2,current_date,now(),'processing',now()+interval '2 minutes') returning id,worker_token`,[a,kind])).rows[0];
 if(kind==='breakfast')assert.equal((await reserve(j)).rows[0].ok,false);
 await db.exec("update health_agent_jobs set updated_at=now()-interval '45 minutes' where delivery_reserved");
 assert.equal((await reserve(j)).rows[0].ok,kind!=='pet_food');
}
});
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/health-agent';await mkdir(out,{recursive:true});await writeFile(`${out}/db-checks.json`,JSON.stringify({checks,productionAccountsCreated:0},null,2));console.log(JSON.stringify({checks:checks.length,passed:true}));
} finally {await db.close();}
