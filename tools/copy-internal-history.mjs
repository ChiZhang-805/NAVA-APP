// Run prepare-internal-history first. Default creates a local reviewable plan;
// --apply executes only that plan, with additive, deterministic IDs and receipts.
import {readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/internal-history';
const project='wxteapvwagvhhtrjrbim',batch='internal-history-20261122';
assert.equal((await readFile('backend/supabase/.temp/project-ref','utf8')).trim(),project);
const snapshot=JSON.parse(await readFile(`${out}/snapshot.json`,'utf8'));
const owner=snapshot.users.find(u=>u.template).id;
const uuid=value=>{const h=createHash('sha256').update(`${batch}:${value}`).digest('hex');return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-a${h.slice(17,20)}-${h.slice(20,32)}`;};
const dayMs=86400000,anchor='2026-11-22';
const shift=(date,days)=>new Date(Date.parse(`${date}T12:00:00Z`)+days*dayMs).toISOString().slice(0,10);
const delta=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/dayMs);
const dates=Array.from({length:18},(_,i)=>shift(anchor,i-18));
const q=value=>`'${JSON.stringify(value).replaceAll("'","''")}'::jsonb`;
function cli(args){const r=spawnSync(process.execPath,['tools/supabase.mjs',...args],{encoding:'utf8',windowsHide:true,timeout:120000,maxBuffer:32*1024*1024});if(r.status!==0)throw Error('Supabase request failed (private details withheld)');return JSON.parse(r.stdout);}
async function query(sql){await writeFile(`${out}/query.sql`,sql);return cli(['db','query','--linked','--file',`${out}/query.sql`]).rows;}
function moveDates(value,days){
 if(Array.isArray(value))return value.map(v=>moveDates(v,days));
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,moveDates(v,days)]));
 if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(value))return shift(value.slice(0,10),days)+value.slice(10);
 return value;
}
const taskIdeas=[['阅读一章并整理三个要点',30],['晚饭后散步二十分钟',20],['整理本周课程笔记',40],['准备第二天的早餐食材',15],['完成一组肩颈拉伸',10],['清理书桌和学习文件',20],['复习错题并标出疑问',35],['洗衣并收好晾干的衣物',25],['写下本周任务的优先顺序',15],['准备一份水果和酸奶加餐',10],['专注完成一段报告初稿',45],['散步时顺便取快递',20],['核对购物清单和冰箱食材',15],['整理照片并备份学习资料',30],['练习英语听力二十分钟',20],['睡前把明天要用的物品放好',10],['回顾一周饮食和睡眠记录',20],['给家人打一个电话',15],['预约下一周的运动时间',10],['准备下次讨论的三个问题',25],['把待阅读文章归类',20],['清洗水杯并装好明天的水',10]];
const taskDays=[...dates.filter((_,i)=>i%2===0).flatMap(d=>[d,d]),'2026-11-23','2026-11-23','2026-11-25','2026-11-25'];
const newTasks=taskIdeas.map(([title,minutes],i)=>({id:uuid(`owner-task-${i}`),user_id:owner,title:`[测试] ${title}`,scheduled_date:taskDays[i],completed:i<18&&i%4!==0,category:'todo',source:'manual',estimated_minutes:minutes,focus_sessions:1,reminder_at:null,important:i%3===0,urgent:i%5===0,priority_rank:null,created_at:`${taskDays[i]<anchor?taskDays[i]:'2026-11-21'}T00:00:00Z`,updated_at:`${taskDays[i]<anchor?taskDays[i]:'2026-11-21'}T00:00:00Z`}));
const sourceJournals=snapshot.journals.filter(r=>r.user_id===owner&&r.category!=='face'&&r.record_date<anchor);
const newTaskIds=new Set(newTasks.map(t=>t.id));
const sourceTasks=[...snapshot.tasks.filter(r=>r.user_id===owner&&r.scheduled_date!==anchor&&!newTaskIds.has(r.id)),...newTasks];
const sourceNutrition=(snapshot.nutrition??[]).filter(r=>r.user_id===owner&&r.record_date<anchor);
const plan={batch,users:snapshot.users.map(u=>u.id),journals:[],tasks:[...newTasks],nutrition:[],media:[],dateMaps:{}};
for(const user of snapshot.users.filter(u=>!u.template)){
 // Shuffle complete days within two alternating groups so the copied to-dos
 // remain sparse instead of clustering into a task on every consecutive day.
 const parity=parseInt(createHash('sha256').update(user.id).digest('hex')[0],16)%2;
 const groups=[0,1].map(group=>dates.filter((_,i)=>i%2===(group+parity)%2).sort((a,b)=>createHash('sha256').update(user.id+a).digest('hex').localeCompare(createHash('sha256').update(user.id+b).digest('hex'))));
 const mapping=Object.fromEntries(dates.map((d,i)=>[d,groups[i%2][Math.floor(i/2)]]));plan.dateMaps[user.id]=mapping;
 const remap=row=>{const old=row.record_date??row.scheduled_date;const target=mapping[old]??old;return {target,days:delta(old,target)};};
 for(const row of sourceJournals){
  const {target,days}=remap(row);const copy={...row,id:uuid(`${user.id}:journal:${row.id}`),user_id:user.id,record_date:target,fields:moveDates(row.fields,days),focus:moveDates(row.focus,days),source:batch,estimated:true,version:1};
  copy.fields.notes=`模拟测试记录（日期重排）${copy.fields.notes?`：${copy.fields.notes}`:''}`;
  // The template may have been backfilled today. Do not shift its insertion
  // timestamp into the future when shuffling an older activity date.
  copy.created_at=`${target}T13:00:00Z`;copy.updated_at=copy.created_at;
  if(row.media_path){assert(row.media_path.startsWith(owner+'/'));copy.media_path=`${user.id}/journal-food/${copy.id}/${row.media_path.split('/').at(-1)}`;plan.media.push({from:row.media_path,to:copy.media_path});}
  plan.journals.push(copy);
 }
 for(const row of sourceTasks){const {target,days}=remap(row);plan.tasks.push({...row,id:uuid(`${user.id}:task:${row.id}`),user_id:user.id,title:row.title.startsWith('[测试]')?row.title:`[测试] ${row.title}`,scheduled_date:target,reminder_at:null,created_at:moveDates(row.created_at,days),updated_at:moveDates(row.updated_at,days)});}
 for(const row of sourceNutrition){
  const {target,days}=remap(row);const copy={...moveDates(row,days),id:uuid(`${user.id}:nutrition:${row.id}`),user_id:user.id,record_date:target};
  for(const key of Object.keys(copy).filter(k=>k.endsWith('_photo_url')&&copy[k])){assert(copy[key].startsWith(owner+'/'),'Unexpected photo contract');const dest=`${user.id}/internal-history/${copy.id}/${copy[key].split('/').at(-1)}`;plan.media.push({from:copy[key],to:dest});copy[key]=dest;}
  plan.nutrition.push(copy);
 }
}
assert(plan.journals.every(r=>r.record_date!==anchor&&r.category!=='face'));
assert(plan.tasks.every(r=>r.scheduled_date!==anchor));
await writeFile(`${out}/plan.json`,JSON.stringify(plan,null,2));
const summary={accounts:plan.users.length,recipients:plan.users.length-1,newTemplateTasks:newTasks.length,taskDays:new Set(newTasks.map(r=>r.scheduled_date)).size,journals:plan.journals.length,tasks:plan.tasks.length,nutrition:plan.nutrition.length,photos:plan.media.length,faceWrites:0,todayWrites:0};
console.log(JSON.stringify({plan:summary}));
const reconcile=process.argv.includes('--reconcile-dates');
if(!process.argv.includes('--apply')&&!reconcile)process.exit(0);
const currentUsers=(await query('select id from auth.users order by id')).map(r=>r.id).sort();assert.deepEqual(currentUsers,[...plan.users].sort(),'Account list changed; rebuild plan');
// Credentials remain in this process only; no token output or persisted key.
if(!reconcile){
const keys=cli(['projects','api-keys','--project-ref',project,'-o','json']);
const serviceKey=keys.find(k=>k.name==='service_role')?.api_key;assert.ok(serviceKey,'Project service role unavailable');
let copied=0;
for(let i=0;i<plan.media.length;i+=5){await Promise.all(plan.media.slice(i,i+5).map(async media=>{
 const response=await fetch(`https://${project}.supabase.co/storage/v1/object/copy`,{method:'POST',headers:{Authorization:`Bearer ${serviceKey}`,apikey:serviceKey,'content-type':'application/json'},body:JSON.stringify({bucketId:'diet-photos',sourceKey:media.from,destinationKey:media.to})});
 if(!response.ok){const body=await response.json().catch(()=>({}));if(![409,'409'].includes(body.statusCode)&&body.error!=='Duplicate')throw Error(`Photo copy failed (${response.status}); records have not been written`);}copied++;
 }));if(i%50===0)console.log(`Food photos prepared: ${copied}/${plan.media.length}`);}
}
// Use a short exclusive transaction for additive inserts. Suspend only image
// generation hooks during the historical import, avoiding paid model jobs.
// Constraints, foreign keys and all account isolation policies stay enabled.
const insert=(table,rows)=>rows.length?`insert into public.${table} select * from jsonb_populate_recordset(null::public.${table},${q(rows)}) on conflict(id) do nothing;`:'';
// New tasks need DB defaults for columns not present in the frontend payload.
const taskInsert=`insert into public.tasks(id,user_id,title,scheduled_date,completed,category,source,estimated_minutes,focus_sessions,reminder_at,important,urgent,priority_rank,created_at,updated_at) select id,user_id,title,scheduled_date,completed,category,source,estimated_minutes,focus_sessions,reminder_at,important,urgent,priority_rank,created_at,updated_at from jsonb_populate_recordset(null::public.tasks,${q(plan.tasks)}) on conflict(id) do nothing;`;
const dateUpdates=reconcile?`update public.journal_entries j set record_date=p.record_date,fields=p.fields,focus=p.focus,created_at=p.created_at,updated_at=p.updated_at from jsonb_populate_recordset(null::public.journal_entries,${q(plan.journals)}) p where j.id=p.id and j.user_id=p.user_id and j.source='${batch}';
 update public.tasks t set scheduled_date=p.scheduled_date,created_at=p.created_at,updated_at=p.updated_at from jsonb_populate_recordset(null::public.tasks,${q(plan.tasks.filter(t=>t.user_id!==owner))}) p where t.id=p.id and t.user_id=p.user_id;
 update public.nutrition_records n set record_date=p.record_date,created_at=p.created_at,updated_at=p.updated_at from jsonb_populate_recordset(null::public.nutrition_records,${q(plan.nutrition)}) p where n.id=p.id and n.user_id=p.user_id;`:'';
const sql=`begin;set local lock_timeout='10s';set local statement_timeout='90s';select pg_advisory_xact_lock(hashtextextended('${batch}',0));
alter table public.journal_entries disable trigger journal_food_render_changed;
alter table public.nutrition_records disable trigger nutrition_food_render_changed;
${insert('journal_entries',plan.journals)}${taskInsert}${insert('nutrition_records',plan.nutrition)}${dateUpdates}
alter table public.journal_entries enable trigger journal_food_render_changed;
alter table public.nutrition_records enable trigger nutrition_food_render_changed;
commit;`;
await writeFile(`${out}/apply.sql`,sql);cli(['db','query','--linked','--file',`${out}/apply.sql`]);
const after=(await query(`select jsonb_build_object('journals',(select jsonb_agg(j) from public.journal_entries j),'tasks',(select jsonb_agg(t) from public.tasks t),'nutrition',(select jsonb_agg(n) from public.nutrition_records n),'photos',(select count(*) from storage.objects where bucket_id='diet-photos' and name in (select value->>'to' from jsonb_array_elements(${q(plan.media)})))) as result`))[0].result;
for(const [key,planned] of [['journals',plan.journals],['tasks',plan.tasks],['nutrition',plan.nutrition]]){
 const byId=new Map(after[key].map(r=>[r.id,r]));for(const row of snapshot[key]??[])assert.deepEqual(byId.get(row.id),row,'Existing data changed');
 for(const row of planned){assert.ok(byId.has(row.id),'Missing inserted row');assert.equal(byId.get(row.id).user_id,row.user_id);assert.equal(byId.get(row.id).record_date??byId.get(row.id).scheduled_date,row.record_date??row.scheduled_date);}
}
assert.equal(after.photos,plan.media.length);
const receipt={...summary,passed:true,previousRowsUnchanged:true,at:new Date().toISOString()};await writeFile(`${out}/receipt.json`,JSON.stringify(receipt,null,2));console.log(JSON.stringify(receipt));
