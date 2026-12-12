// Actual PostgreSQL SQL execution in local PGlite; no production connection.
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const repoRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const workspaceRoot=path.resolve(repoRoot,'..');
const runtime=[
  process.env.NAVA_PGLITE,
  path.join(repoRoot,'node_modules/@electric-sql/pglite/dist/index.js'),
  path.join(workspaceRoot,'Tools/reward-db-check/node_modules/@electric-sql/pglite/dist/index.js'),
].find(candidate=>candidate&&existsSync(candidate));
if(!runtime)throw new Error('Local PGlite runtime not found.');
const {PGlite}=await import(pathToFileURL(runtime).href);
const db=new PGlite();
const migration='202612080001_record_observations.sql';
const read=name=>readFileSync(path.join(repoRoot,'backend/supabase/migrations',name),'utf8');
const checks=[];
const a='10000000-0000-4000-8000-000000000001',b='10000000-0000-4000-8000-000000000002';
let serial=10;
const id=()=>`20000000-0000-4000-8000-${String(serial++).padStart(12,'0')}`;
const scalar=async(sql,args=[])=>Object.values((await db.query(sql,args)).rows[0])[0];
const check=(name,actual,expected)=>{assert.deepEqual(actual,expected,name);checks.push(name);};
const rejects=async(name,fn)=>{await assert.rejects(fn);checks.push(name);};
const actor=async(user,role='authenticated')=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[user||'']);await db.exec(`set role ${role}`);};
const save=(record,version=null)=>scalar('select to_jsonb(public.save_journal_entry($1,$2))',[record,version]);
const clinical=(record,version=null)=>scalar('select to_jsonb(public.save_clinical_record($1,$2))',[record,version]);
const snap=(issue,fn='journal_snapshot')=>db.query(`select * from public.${fn}($1)`,[issue]).then(x=>x.rows);
const observation=(date='2026-11-26',overrides={})=>({observedAt:`${date}T08:00:00+08:00`,periodStartAt:`${date}T08:00:00+08:00`,periodEndAt:`${date}T08:00:00+08:00`,timeZone:'Asia/Shanghai',timeStepMin:5,coverage:'event',provenance:'manual',...overrides});
const record=(category,data,more={})=>({id:id(),recordDate:'2026-11-26',category,data,...more});
try{
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;
    create table auth.users(id uuid primary key,aud text,role text,email text,phone text,raw_app_meta_data jsonb,raw_user_meta_data jsonb,created_at timestamptz,updated_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema public,auth to authenticated,service_role;
    grant execute on function auth.uid() to authenticated,service_role;
    create function public.update_updated_at_column() returns trigger language plpgsql as $$begin new.updated_at:=clock_timestamp();return new;end$$;
    create table public.daily_rhythm_scores(id uuid,user_id uuid,record_date date);
    create table public.profiles(id uuid primary key,username text,occupation text,age_group text,goal text,
      health_data_consent boolean,ai_personalization_consent boolean,onboarding_answers jsonb);
    create table public.sleep_records(user_id uuid,record_date date);
    create table public.exercise_records(user_id uuid,record_date date,exercise_minutes numeric,steps numeric);
    create table public.mood_records(user_id uuid,record_date date);
    create table public.nutrition_records(user_id uuid,record_date date);
    create table public.focus_records(user_id uuid,record_date date,total_minutes numeric);
    create table public.face_records(user_id uuid,record_date date,capture_mode text);
    create table public.tasks(user_id uuid,scheduled_date date,completed boolean,category text);
    create table public.analytics_events(user_id uuid,event_name text,properties jsonb);`);
  await db.exec(read('202607180001_nava_rhythm_v2.sql'));
  await db.exec(read('202607180002_nava_fusion_v3.sql'));
  await db.exec(read('202607180003_nava_chronostate_v4.sql'));
  await db.exec('grant select,insert,update,delete on public.health_metric_snapshots to authenticated;');
  const ledger=read('202608270001_nava_fdnb_health.sql');
  await db.exec(ledger.slice(ledger.indexOf('CREATE TABLE IF NOT EXISTS public.growth_reward_ledger'),ledger.indexOf('CREATE INDEX IF NOT EXISTS health_feature_snapshots_user_date_idx')));
  await db.exec(read('202609230001_journal_workflow.sql'));
  await db.exec(read('202609230002_journal_mutation_grants.sql'));
  await db.exec(read('202609270001_journal_growth_rewards.sql'));
  await db.exec(read('202611201200_journal_optional_review_fields.sql'));
  const profileMigration=read('202609060001_cloud_data_completeness.sql');
  const profileFn=profileMigration.slice(profileMigration.indexOf('CREATE OR REPLACE FUNCTION public.handle_new_user()'));
  await db.exec(profileFn.slice(0,profileFn.indexOf('$$;')+3));
  await db.exec('create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();');
  await db.query('insert into auth.users(id) values($1),($2)',[a,b]);
  await actor(a);
  const old=record('mood',{mood:'Calm'});
  const legacy=await save(old);
  const oldHealth=id();
  await db.query('insert into health_metric_snapshots(id,user_id,record_date,resting_heart_rate) values($1,$2,$3,61)',[oldHealth,a,'2026-11-25']);
  await db.exec('reset role');
  await db.exec(read(migration));
  await actor(a);
  check('legacy value preserved',await scalar('select fields from journal_entries where id=$1',[old.id]),{mood:'Calm'});
  const baseline=(await db.query('select * from journal_entry_revisions where entry_id=$1',[old.id])).rows[0];
  check('legacy baseline does not invent a covered period',baseline.period_end_at,null);
  assert.ok(new Date(baseline.available_at)>=new Date(legacy.created_at));checks.push('baseline receipt is migration time, not historical creation');
  check('unknown baseline excluded from issue-time input',(await snap('2200-01-01T00:00:00Z')).length,0);
  check('legacy device measurement preserved',await scalar('select resting_heart_rate::int from health_metric_snapshots where id=$1',[oldHealth]),61);
  check('legacy device baseline period unknown',await scalar('select period_end_at from health_metric_snapshot_revisions where entry_id=$1',[oldHealth]),null);

  const samples={
    mood:{mood:'Calm',intensity:4,moodScore:75,stressScore:0,fatigueScore:null,firstContactTime:'09:15',socialMinutes:0},
    food:{foods:'Oats',meal:'晚餐',mealTime:'18:15',calories:400,protein:20,carbs:55,fat:10,fiber:8,waterMl:250,caffeineMg:0},
    focus:{task:'Read',durationMinutes:25,dayActivityStartTime:'08:30',screenMinutes:0},
    sport:{activity:'Walk',durationMinutes:30,steps:0,sedentaryMinutes:120,restingHrBpm:58,hrvSdnnMs:54.7,wearHours:18.5},
    sleep:{bedtime:'23:10',wakeTime:'07:00',bedDate:'2026-11-25',wakeDate:'2026-11-26',inBedTime:'22:55',inBedDate:'2026-11-25',outOfBedTime:'07:15',outOfBedDate:'2026-11-26',sleepLatencyMinutes:15,wasoMinutes:10,napMinutes:0},
    face:{feeling:'Alert',eyeArea:'Observed only',captureMode:'素颜'},
  };
  const savedSamples={};
  for(const [category,data] of Object.entries(samples)){
    const input=record(category,data,{observation:observation(),mutationId:id()});
    const saved=await save(input);savedSamples[category]={input,saved};
    check(`${category} optional values round trip`,saved.fields,data);
    check(`${category} readback history`,await scalar('select count(*)::int from journal_entry_revisions where entry_id=$1',[input.id]),1);
    await save(input);
    check(`${category} create retry no extra revision`,await scalar('select count(*)::int from journal_entry_revisions where entry_id=$1',[input.id]),1);
    assert.ok(new Date(saved.available_at)>new Date(saved.observation.observedAt));checks.push(`${category} backfill receipt separate from occurrence`);
  }
  check('daily explicit zero still gates whole day',new Date(savedSamples.mood.saved.observation.periodEndAt).toISOString(),'2026-11-26T16:00:00.000Z');
  check('nullable rating remains null',savedSamples.mood.saved.fields.fatigueScore,null);
  check('face retains only original fields',savedSamples.face.saved.fields,samples.face);
  check('meal does not become a fabricated daily total',savedSamples.food.saved.observation.coverage,'event');
  const wrapped=record('mood',{mood:'Wrapper compatibility',stressScore:0},{observation:observation(),mutationId:id()});
  const wrappedSaved=await scalar('select to_jsonb(public.nava_save_journal_entry_v2($1,null,$2))',[wrapped,'Asia/Shanghai']);
  check('existing timezone growth wrapper returns new fields',wrappedSaved.fields.stressScore,0);
  check('existing wrapper preserves server timing',typeof wrappedSaved.available_at,'string');
  check('backfill classified by local observation date',await scalar('select entry_type from journal_entry_revisions where entry_id=$1',[savedSamples.food.input.id]),'backfill');

  const edit={...savedSamples.food.input,mutationId:id(),data:{...samples.food,waterMl:500}};
  const edited=await save(edit,1);
  check('edit increments version once',edited.version,2);
  check('edit response-loss retry returns same version',(await save(edit,1)).version,2);
  const futureEdit={...edit,mutationId:id(),data:{...edit.data,waterMl:750}};
  await save(futureEdit,2);
  await rejects('older mutation retry cannot return stale journal success',()=>save(edit,1));
  await rejects('same mutation cannot change payload',()=>save({...edit,data:{...edit.data,waterMl:900}},1));
  await rejects('stale edit cannot overwrite',()=>save({...edit,mutationId:id(),data:{...edit.data,waterMl:800}},1));
  const earlier=(await snap(edited.available_at)).find(x=>x.entry_id===edit.id);
  check('historical issue retains original eligible edit',earlier.snapshot.fields.waterMl,500);
  const initial=(await snap(savedSamples.food.saved.available_at)).find(x=>x.entry_id===edit.id);
  check('later corrections do not rewrite an earlier snapshot',initial.snapshot.fields.waterMl,250);
  check('available time cannot be forged',(await save(record('food',{foods:'Tea'},{observation:observation(),availableAt:'2000-01-01T00:00:00Z'}))).available_at>'2000-01-01',true);

  const oldClient={id:edit.id,category:'food',recordDate:'2026-11-26',data:{foods:'Oats revised',meal:'晚餐',mealTime:'18:15',calories:410,protein:20,carbs:55,fat:10}};
  const preserved=await save(oldClient,3);
  check('old client preserves unknown new fields',preserved.fields.waterMl,750);
  check('old client preserves observation',preserved.observation,edited.observation);
  const clear=await save({...oldClient,data:{...oldClient.data,waterMl:null},observation:preserved.observation},4);
  check('explicit null clears optional value',clear.fields.waterMl,null);
  check('legacy edit retry without mutationId is idempotent',(await save({...oldClient,data:{...oldClient.data,waterMl:null},observation:preserved.observation},4)).version,5);

  // Single-connection PGlite queues these transactions; this tests the real SQL
  // version gate under competing expected versions, not multi-process locking.
  const competing=await Promise.allSettled([
    save({...oldClient,data:{...oldClient.data,foods:'First competing edit'},mutationId:id()},5),
    save({...oldClient,data:{...oldClient.data,foods:'Second competing edit'},mutationId:id()},5),
  ]);
  check('competing expected versions only one succeeds',competing.filter(x=>x.status==='fulfilled').length,1);

  const overnight=record('sleep',samples.sleep,{observation:observation('2026-11-26',{observedAt:'2026-11-26T07:15:00+08:00',periodStartAt:'2026-11-25T22:55:00+08:00',periodEndAt:'2026-11-26T07:15:00+08:00'})});
  const overnightSaved=await save(overnight);
  check('cross-midnight start retained',new Date(overnightSaved.observation.periodStartAt).toISOString(),'2026-11-25T14:55:00.000Z');
  check('sleep onset and bed time remain distinct',overnightSaved.fields.bedtime!==overnightSaved.fields.inBedTime,true);
  const focusActual={startedAt:'2026-11-26T08:15:00+08:00',endedAt:'2026-11-26T08:40:00+08:00',elapsedMs:1_500_000,plannedMs:5_400_000};
  const focusInput=record('focus',{task:'Actual timer',durationMinutes:90},{observation:observation(),focus:focusActual});
  const focusSaved=await save(focusInput);
  check('focus period covers actual timer end',new Date(focusSaved.observation.periodEndAt).toISOString(),'2026-11-26T00:40:00.000Z');
  check('focus guard does not replace elapsed with planned duration',focusSaved.focus.elapsedMs,1_500_000);
  check('focus normalization also supports legacy no-mutation retry',(await save(focusInput)).version,1);
  check('focus screen total still gates through local midnight',new Date((await save(record('focus',{task:'Timer with day total',durationMinutes:90,screenMinutes:0},{observation:observation(),focus:focusActual}))).observation.periodEndAt).toISOString(),'2026-11-26T16:00:00.000Z');
  check('focus self-report without timer timestamps remains valid',(await save(record('focus',{task:'Self report',durationMinutes:25},{observation:observation(),focus:{elapsedMs:1_500_000,provenance:'self-reported'}}))).focus.elapsedMs,1_500_000);
  check('incomplete timer does not invent an eligible end',(await save(record('focus',{task:'Incomplete',durationMinutes:25},{observation:observation(),focus:{startedAt:focusActual.startedAt}}))).observation.periodEndAt,null);
  await rejects('persisted focus numeric timestamp rejected',()=>save(record('focus',{task:'Bad timer',durationMinutes:25},{observation:observation(),focus:{startedAt:100}})));
  await rejects('persisted focus reversed interval rejected',()=>save(record('focus',{task:'Bad timer',durationMinutes:25},{observation:observation(),focus:{startedAt:focusActual.endedAt,endedAt:focusActual.startedAt}})));
  const bounds=[['mood','stressScore',101],['mood','intensity',0],['food','caffeineMg',5001],['food','fiber',1001],['sport','restingHrBpm',1.5],['sport','restingHrBpm',0],['sport','hrvSdnnMs',1001],['sport','wearHours',24.1],['focus','screenMinutes',-1],['sleep','inBedDate','2026-02-30']];
  for(const [category,key,value] of bounds)await rejects(`reject ${category}.${key} invalid value`,()=>save(record(category,{...samples[category],[key]:value},{observation:observation()})));
  await rejects('reject unknown metric rather than relabel RMSSD',()=>save(record('sport',{...samples.sport,hrvRmssdMs:44},{observation:observation()})));
  await rejects('reject getting out of bed before final waking',()=>save(record('sleep',{...samples.sleep,outOfBedTime:'06:00'},{observation:observation()})));
  await rejects('reject bedtime after sleep onset',()=>save(record('sleep',{...samples.sleep,inBedTime:'23:30'},{observation:observation()})));
  await rejects('reject nocturnal awake duration exceeding interval',()=>save(record('sleep',{...samples.sleep,wasoMinutes:500},{observation:observation()})));
  await rejects('reject invalid observation timezone',()=>save(record('mood',{mood:'Fine'},{observation:observation('2026-11-26',{timeZone:'Invalid/Zone'})})));
  await rejects('reject invalid period ordering',()=>save(record('mood',{mood:'Fine'},{observation:observation('2026-11-26',{periodStartAt:'2026-11-27T08:00:00+08:00'})})));
  await rejects('device precision cannot claim manual step',()=>save(record('sport',samples.sport,{observation:observation('2026-11-26',{provenance:'device'})})));
  await rejects('client cannot directly update a journal row',()=>db.query('update journal_entries set fields=$1 where id=$2',[{mood:'Bypass'},old.id]));
  await rejects('client cannot rewrite audit history',()=>db.query('update journal_entry_revisions set available_at=now() where entry_id=$1',[old.id]));
  await rejects('client cannot erase audit history',()=>db.query('delete from journal_entry_revisions where entry_id=$1',[old.id]));
  await actor(b);
  check('other owner cannot read journal history',await scalar('select count(*)::int from journal_entry_revisions'),0);
  check('other owner cannot read issue snapshot',(await snap('2200-01-01T00:00:00Z')).length,0);
  await rejects('other owner cannot mutate existing ID',()=>save({...old,observation:observation()}));
  check('other owner delete changes nothing',(await db.query('delete from journal_entries where id=$1 returning id',[old.id])).rows.length,0);
  await actor(a);

  const receipt=await scalar('select clock_timestamp()::text');
  const coveredTomorrow=new Date(Date.now()+86_400_000).toISOString();
  const gate=record('mood',{mood:'Original'},{observation:observation()});
  const gateSaved=await save(gate);
  const delayed={...gate,data:{mood:'Later period'},observation:observation('2026-11-26',{periodEndAt:coveredTomorrow}),mutationId:id()};
  await save(delayed,1);
  const beforeDelete=await scalar('select clock_timestamp()::text');
  check('filter eligible before choosing latest version',(await snap(beforeDelete)).find(x=>x.entry_id===gate.id).snapshot.fields.mood,'Original');
  await db.query('delete from journal_entries where id=$1',[gate.id]);
  const afterDelete=await scalar('select clock_timestamp()::text');
  check('tombstone does not inherit future coverage',(await snap(afterDelete)).some(x=>x.entry_id===gate.id),false);
  check('deletion does not rewrite historical snapshot',(await snap(gateSaved.available_at)).some(x=>x.entry_id===gate.id),true);
  await rejects('deleted identity cannot silently resurrect',()=>save(gate));
  const replayDeleted=record('mood',{mood:'Deleted mutation'},{observation:observation(),mutationId:id()});
  await save(replayDeleted);
  await db.query('delete from journal_entries where id=$1',[replayDeleted.id]);
  await rejects('deleted mutation cannot return false journal save success',()=>save(replayDeleted));
  assert.ok(new Date(receipt)<=new Date(afterDelete));

  const report={id:id(),recordDate:'2026-11-26',sourceLabel:'Test report',values:{systolic_mmhg:120,diastolic_mmhg:80,oral_temp_c:36.6,glucose_mmol_l:5.2,insulin_uiu_ml:7.5,triglycerides_mmol_l:1.2,hdl_mmol_l:1.4,hscrp_mg_l:0,creatinine_umol_l:null},observation:observation('2026-11-26',{provenance:'clinical_record',timeStepMin:null}),mutationId:id()};
  const reportSaved=await clinical(report);
  check('clinical numeric zero and null stay distinct',reportSaved.values,report.values);
  check('clinical retry is idempotent',(await clinical(report)).version,1);
  const reportEdit={...report,mutationId:id(),values:{glucose_mmol_l:5.5}};
  const reportEdited=await clinical(reportEdit,1);
  check('partial clinical correction preserves other metrics',reportEdited.values.systolic_mmhg,120);
  check('clinical earlier issue remains original',(await snap(reportSaved.available_at,'clinical_snapshot')).find(x=>x.entry_id===report.id).snapshot.values.glucose_mmol_l,5.2);
  check('clinical lost response retry',(await clinical(reportEdit,1)).version,2);
  await rejects('older mutation retry cannot return stale clinical success',()=>clinical(report));
  await rejects('clinical future actual measurement rejected',()=>clinical({...report,id:id(),mutationId:id(),recordDate:'2200-01-01',observation:observation('2200-01-01',{provenance:'clinical_record',timeStepMin:null})}));
  await rejects('clinical record date must match measurement local day',()=>clinical({...report,id:id(),mutationId:id(),recordDate:'2026-11-25'}));
  const clinicalBoundary={...report,id:id(),mutationId:id(),observation:observation('2026-11-26',{observedAt:'2026-11-25T16:30:00Z',periodStartAt:'2026-11-25T16:30:00Z',periodEndAt:'2026-11-25T16:30:00Z',provenance:'clinical_record',timeStepMin:null})};
  check('clinical date validates local day rather than UTC day',(await clinical(clinicalBoundary)).record_date,'2026-11-26');
  await rejects('clinical unknown units/keys refused',()=>clinical({...report,id:id(),mutationId:id(),values:{glucose_mg_dl:93}}));
  await rejects('clinical empty form not fabricated',()=>clinical({...report,id:id(),mutationId:id(),values:{glucose_mmol_l:null}}));
  await rejects('clinical direct write forbidden',()=>db.query('update clinical_records set values=$1 where id=$2',[{glucose_mmol_l:6},report.id]));
  await actor(b);
  check('clinical owner isolation',await scalar('select count(*)::int from clinical_records'),0);
  check('clinical history owner isolation',await scalar('select count(*)::int from clinical_record_revisions'),0);
  await actor(a);
  await db.query('delete from clinical_records where id=$1',[report.id]);
  check('clinical delete excludes current snapshot',(await snap('2200-01-01T00:00:00Z','clinical_snapshot')).some(x=>x.entry_id===report.id),false);
  check('clinical deletion retains audited versions',await scalar('select count(*)::int from clinical_record_revisions where entry_id=$1',[report.id]),3);
  await rejects('deleted mutation cannot return false clinical save success',()=>clinical(reportEdit,1));

  const healthId=id();
  await db.query('insert into health_metric_snapshots(id,user_id,record_date,resting_heart_rate,heart_rate_variability_sdnn) values($1,$2,$3,55,42)',[healthId,a,'2026-11-26']);
  check('legacy device metadata stays unknown',(await snap('2200-01-01T00:00:00Z','health_measurement_snapshot')).length,0);
  const deviceObservation=observation('2026-11-26',{observedAt:null,provenance:'device',timeStepMin:null});
  await db.query('update health_metric_snapshots set source_metadata=$1,raw_payload=$2,available_at=$3,revision=900 where id=$4',[{observation:deviceObservation},{sourceMetadata:{observation:deviceObservation}},'2000-01-01',healthId]);
  const deviceAudit=(await snap('2200-01-01T00:00:00Z','health_measurement_snapshot'))[0];
  check('device revision controlled by server',deviceAudit.version,2);
  check('device receipt cannot be backdated',new Date(deviceAudit.available_at).getUTCFullYear()>2000,true);
  check('device daily totals conservative end',new Date(deviceAudit.period_end_at).toISOString(),'2026-11-26T16:00:00.000Z');
  check('unknown device aggregate measurement instant stays null',deviceAudit.snapshot.observation.observedAt,null);
  check('HRV SDNN preserved by name',deviceAudit.snapshot.heart_rate_variability_sdnn,42);
  await rejects('device audit cannot be rewritten',()=>db.query('delete from health_metric_snapshot_revisions where entry_id=$1',[healthId]));
  await db.query('update health_metric_snapshots set raw_payload=$1 where id=$2',[{restingHeartRate:59},healthId]);
  check('old client sync cannot reuse stale collection metadata',await scalar('select period_end_at from health_metric_snapshot_revisions where entry_id=$1 order by version desc limit 1',[healthId]),null);
  await db.query('delete from health_metric_snapshots where id=$1',[healthId]);
  check('device delete tombstone works',(await snap('2200-01-01T00:00:00Z','health_measurement_snapshot')).length,0);

  await rejects('ordinary users cannot create research labels',()=>db.query("insert into research_assessments(user_id,record_date,rule,assessor,source,evidence,assessed_at,status,label) values($1,'2026-11-26','r','a','s','{\"basis\":\"independent\"}',now(),'assessed',1)",[a]));
  await actor(a,'service_role');
  await db.query("insert into research_assessments(user_id,record_date,rule,assessor,source,evidence,assessed_at,available_at,status,label) values($1,'2026-11-26','test-rule','test-assessor','independent assessment','{\"basis\":\"test evidence\"}',now(),'2000-01-01','assessed',1)",[a]);
  await rejects('research service may append but not rewrite assessments',()=>db.query('update research_assessments set label=0 where user_id=$1',[a]));
  await actor(a);
  check('research label receipt is server-owned',await scalar("select available_at>'2000-01-02'::timestamptz from research_assessments"),true);
  check('research assessment not included in journal inputs',(await snap('2200-01-01T00:00:00Z')).every(x=>x.snapshot.label===undefined),true);
  await actor(b);
  check('assessment ownership protected',await scalar('select count(*)::int from research_assessments'),0);
  await actor('');
  await rejects('RPC requires actual authenticated identity',()=>save(record('mood',{mood:'No identity'})));
  await db.exec('reset role');
  check('anon cannot invoke clinical save',await scalar("select has_function_privilege('anon','public.save_clinical_record(jsonb,integer)','execute')"),false);
  check('private timing helper is not client RPC',await scalar("select has_function_privilege('authenticated','public.normalize_record_observation(jsonb,date,boolean)','execute')"),false);
  await db.query('delete from auth.users where id=$1',[a]);
  check('account deletion still clears journal history',await scalar('select count(*)::int from journal_entry_revisions where user_id=$1',[a]),0);
  check('account deletion still clears clinical history',await scalar('select count(*)::int from clinical_record_revisions where user_id=$1',[a]),0);
  check('account deletion still clears device history',await scalar('select count(*)::int from health_metric_snapshot_revisions where user_id=$1',[a]),0);
  check('account deletion still clears research assessment',await scalar('select count(*)::int from research_assessments where user_id=$1',[a]),0);

  const smokeSql=readFileSync(path.join(repoRoot,'tools/verify-record-observations-live.sql'),'utf8');
  const smokeResults=await db.exec(smokeSql);
  const smoke=smokeResults.flatMap(result=>result.rows).find(row=>Object.hasOwn(row,'fixture_removed'));
  check('rollback smoke completes actual SQL/RLS in local fixture',smoke.passed,true);
  check('rollback smoke destroys its synthetic auth fixture before reporting',smoke.fixture_removed,true);
  check('rollback smoke invokes existing growth wrapper',smoke.growth_wrapper,'actual wrapper executed');
  check('outer rollback removes the temporary receipt',await scalar("select to_regclass('pg_temp.nava_record_smoke_receipt')"),null);
  const failingSmoke=smokeSql.replace("stage:='journal edit, response-loss retry and immutable earlier snapshot';","raise exception 'Forced failure after synthetic writes';");
  const failedSmokeResults=await db.exec(failingSmoke);
  const failedSmoke=failedSmokeResults.flatMap(result=>result.rows).find(row=>Object.hasOwn(row,'fixture_removed'));
  check('rollback smoke reports a controlled test failure',failedSmoke.passed,false);
  check('rollback smoke cleans synthetic fixture on failure too',failedSmoke.fixture_removed,true);
  check('rollback smoke returns role to original connection owner',await scalar('select current_user=session_user'),true);

  const output=process.env.NAVA_RECORD_DB_EVIDENCE||path.join(workspaceRoot,'Build/TestRuns/record-observations');
  mkdirSync(output,{recursive:true});
  const result={passed:true,migration,checks:checks.length,assertions:checks,runtime:'Local PGlite PostgreSQL',scope:'Actual SQL and RLS; queued competing edits on one connection, not independent PostgreSQL sessions or production validation.',deployed:false};
  writeFileSync(`${output}/database.json`,JSON.stringify(result,null,2));
  console.log(JSON.stringify({passed:true,checks:checks.length,evidence:`${output}/database.json`}));
}catch(error){
  console.error(JSON.stringify({passed:false,after:checks.at(-1),message:error.message,code:error.code,where:error.where,detail:error.detail}));
  process.exitCode=1;
}finally{await db.close();}
