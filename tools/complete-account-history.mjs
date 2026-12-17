// Explicitly authorized internal test data only. Private snapshots/plans stay outside Git.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {projectJournalDaily} from '../backend/supabase/functions/_shared/journal-daily-inputs.ts';
import {calculateRhythm,rhythmModelVersion,rhythmSchemaVersion} from '../backend/supabase/functions/_shared/rhythm-core.ts';
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/account-completeness';
await mkdir(out,{recursive:true});
assert.equal((await readFile('backend/supabase/.temp/project-ref','utf8')).trim(),'wxteapvwagvhhtrjrbim');
const email=process.env.NAVA_TEMPLATE_EMAIL;
assert.ok(email&&/^[a-z0-9@._+-]+$/i.test(email));
const tables=['journal_entries','tasks','mood_records','sleep_records','exercise_records','nutrition_records','focus_records','focus_time_distribution','daily_rhythm_scores'];
const q=value=>`'${JSON.stringify(value).replaceAll("'","''")}'::jsonb`;
async function query(sql,name){
 await writeFile(`${out}/${name}.sql`,sql);
 const r=spawnSync(process.execPath,['tools/supabase.mjs','db','query','--linked','--file',`${out}/${name}.sql`],{encoding:'utf8',windowsHide:true,timeout:120000,maxBuffer:32*1024*1024});
 if(r.status!==0){await writeFile(`${out}/${name}-error.txt`,r.stderr);throw Error('Database operation failed; private diagnostic saved outside Git');}
 return JSON.parse(r.stdout).rows;
}
const snapshot=(await query(`select jsonb_build_object('user_id',u.id,${tables.map(t=>`'${t}',(select coalesce(jsonb_agg(r),'[]'::jsonb) from public.${t} r where r.user_id=u.id)`).join(',')}) as snapshot from auth.users u where lower(u.email)='${email.toLowerCase()}';`,'completeness-read'))[0]?.snapshot;
assert.ok(snapshot?.user_id);await writeFile(`${out}/completeness-before.json`,JSON.stringify(snapshot,null,2));
const owner=snapshot.user_id,batch='account-completeness-20261122';
const uuid=value=>{const h=createHash('sha256').update(batch+value).digest('hex');return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-a${h.slice(17,20)}-${h.slice(20,32)}`;};
const dates=Array.from({length:18},(_,i)=>`2026-11-${String(i+4).padStart(2,'0')}`);
const journals=snapshot.journal_entries.filter(r=>dates.includes(r.record_date)&&r.category!=='face');
const projected=projectJournalDaily(journals);
const plan={batch,user_id:owner,insert:{},derived:[]};
const note='[模拟测试] 供内部长期记录与界面联调使用；不是设备测量或医疗判断。';
for(const table of tables.filter(t=>!['journal_entries','tasks','daily_rhythm_scores'].includes(t)))plan.insert[table]=[];
for(const [i,date] of dates.entries()){
 const common={user_id:owner,record_date:date,created_at:`${date}T13:00:00Z`,updated_at:`${date}T13:00:00Z`};
 const put=(table,row)=>{if(!snapshot[table].some(r=>r.record_date===date))plan.insert[table].push({...common,id:uuid(table+date),...row});};
 const entries=category=>journals.filter(r=>r.record_date===date&&r.category===category);
 const daily=table=>projected[table].find(r=>r.record_date===date);
 const mood=entries('mood');
 if(mood.length)put('mood_records',{mood_score:[68,76,63,80,72,65][i%6],factors:mood.flatMap(r=>Array.isArray(r.fields.reasonTags)?r.fields.reasonTags:[r.fields.reasonTags]).filter(Boolean),diary_content:note+' '+mood.map(r=>[r.fields.mood,r.fields.reason,r.fields.notes].filter(Boolean).join('；')).join('。')});
 const sleep=daily('sleep_records');
 if(sleep)put('sleep_records',{sleep_duration_minutes:sleep.sleep_duration_minutes,sleep_start:sleep.sleep_start,sleep_end:sleep.sleep_end,device_type:'manual',self_rating:[3,4,3,5,4,3][i%6],sleep_latency_minutes:10+i%4*5,is_night_owl:Number(String(sleep.sleep_start).slice(0,2))<5,self_note:note+' '+sleep.self_note});
 const sport=daily('exercise_records');
 if(sport)put('exercise_records',{exercise_minutes:sport.exercise_minutes,steps:sport.steps,calories:sport.calories,steps_goal:8000,calories_goal:300,self_rating:3+i%3,soreness_level:i%3,fatigue_level:2+i%4,has_injury:false,injury_note:note+' 无伤病情境。',recovery_status:i%2?'improving':'recovered',self_note:note+' '+sport.self_note,device_type:'manual'});
 const food=daily('nutrition_records');
 if(food){
  const meals=entries('food');
  const items=meal=>meals.filter(r=>r.fields.meal===meal).map(r=>({name:r.fields.foods,amount:r.fields.portion??'已记录份量',calories:r.fields.calories??null,protein_grams:r.fields.protein??null,carbohydrate_grams:r.fields.carbs??null,fat_grams:r.fields.fat??null,estimated:true,note:note}));
  const clock=meal=>meals.find(r=>r.fields.meal===meal)?.fields.mealTime??null;
  put('nutrition_records',{breakfast_items:items('早餐'),lunch_items:items('午餐'),dinner_items:items('晚餐'),pantry_items:items('加餐'),total_calories:Math.round(food.total_calories??0),protein_grams:food.protein_grams,carbohydrate_grams:food.carbohydrate_grams,fat_grams:food.fat_grams,hydration_ml:1500+i%5*150,health_rating:3+i%3,breakfast_time:clock('早餐'),lunch_time:clock('午餐'),dinner_time:clock('晚餐')});
 }
 // Link only dates already having a test to-do. Do not create daily to-dos merely to satisfy an FK.
 const focus=daily('focus_records'),task=snapshot.tasks.find(t=>t.scheduled_date===date&&t.title.startsWith('[测试]'));
 if(focus&&task&&focus.total_minutes!==null)put('focus_records',{task_id:task.id,total_minutes:Math.round(focus.total_minutes),completed_sessions:focus.completed_sessions,interrupted_sessions:0,category:'学习与工作',note:note+' 历史自报专注汇总，关联当日测试待办；不表示待办已完成。'});
}
// Scores derive from saved journal inputs, never arbitrary display bars.
const timeline=dates.map(date=>{
 const get=t=>projected[t].find(r=>r.record_date===date)??null;
 const f=get('focus_records');return{date,mood:get('mood_records'),sleep:get('sleep_records'),exercise:get('exercise_records'),nutrition:get('nutrition_records'),health:null,focusMinutes:f?.total_minutes??0,focusSessions:f?.completed_sessions??0};
});
for(const [i,today] of timeline.entries()){
 const r=calculateRhythm({date:today.date,today,history:timeline.slice(0,i)});
 plan.derived.push({id:uuid('rhythm'+r.date),user_id:owner,record_date:r.date,score:r.score,confidence:r.confidence,signals:r.signals,reasons:r.reasons,actions:r.actions,model_version:rhythmModelVersion,features:r.features,baseline:r.baseline,anomaly_flags:r.anomalyFlags,fusion:r.fusion,phase_shift_minutes:r.phaseShiftMinutes,regularity_score:r.regularityScore,fragmentation_score:r.fragmentationScore,recovery_score:r.recoveryScore,circadian_score:r.signals.find(s=>s.key==='circadian')?.score??null,data_quality_score:r.features.dataQuality.score,profile_labels:r.profileLabels,score_lower:r.scoreInterval.lower,score_upper:r.scoreInterval.upper,latent_state:r.fusion.stateFactors,change_point_probability:r.fusion.changePointProbability,trend_slope:r.fusion.trendSlope,schema_version:rhythmSchemaVersion});
}
await writeFile(`${out}/completeness-plan.json`,JSON.stringify(plan,null,2));
const counts=Object.fromEntries(Object.entries(plan.insert).map(([t,rows])=>[t,rows.length]));
console.log(JSON.stringify({planned:counts,computedRhythmDays:plan.derived.length,photos:0,newTasks:0}));
if(!process.argv.includes('--apply'))process.exit(0);
let sql=`begin; select pg_advisory_xact_lock(hashtext('${batch}:${owner}'));\nalter table public.nutrition_records disable trigger nutrition_food_render_changed;\n`;
for(const [table,rows]of Object.entries(plan.insert)){
 if(!rows.length)continue;
 const cols=Object.keys(rows[0]);
 sql+=`insert into public.${table} (${cols.join(',')}) select ${cols.map(c=>'x.'+c).join(',')} from jsonb_populate_recordset(null::public.${table},${q(rows)}) x where not exists (select 1 from public.${table} e where e.user_id=x.user_id and e.record_date=x.record_date) on conflict (id) do nothing;\n`;
}
sql+='alter table public.nutrition_records enable trigger nutrition_food_render_changed;\n';
const cols=Object.keys(plan.derived[0]);
sql+=`insert into public.daily_rhythm_scores (${cols.join(',')}) select ${cols.map(c=>'x.'+c).join(',')} from jsonb_populate_recordset(null::public.daily_rhythm_scores,${q(plan.derived)}) x on conflict (user_id,record_date) do update set ${cols.filter(c=>!['id','user_id','record_date'].includes(c)).map(c=>`${c}=excluded.${c}`).join(',')};\ncommit;`;
await query(sql,'completeness-apply');
const receipt=await query(`select 'daily_rhythm_scores' as table_name,count(*) as historical_days,min(score) as minimum,max(score) as maximum from public.daily_rhythm_scores where user_id='${owner}' and record_date between '2026-11-04' and '2026-11-21';`,'completeness-check');
assert.equal(Number(receipt[0].historical_days),18);
await writeFile(`${out}/completeness-receipt.json`,JSON.stringify({batch,counts,receipt,appliedAt:new Date().toISOString()},null,2));
console.log('Applied additive test records and verified 18 derived rhythm days.');
