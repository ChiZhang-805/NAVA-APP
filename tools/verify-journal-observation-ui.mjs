import {chromium,webkit,expect} from '@playwright/test';
import {createServer} from './web-server.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const engine=process.argv[2]||process.env.NAVA_LAYOUT_ENGINE||'chromium';
const quick=process.argv.includes('--quick');
const output=`Q:/NAVA-Workspace/App/Build/TestRuns/record-fields/${engine}${quick?'-quick':''}`;
await mkdir(output,{recursive:true});
const server=await createServer({logLevel:'error',server:{host:'127.0.0.1',port:engine==='webkit'?5383:5382,strictPort:true}});
await server.listen();
const browser=await({chromium,webkit}[engine]).launch();
const results=[],errors=[];
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;overflow:hidden}iframe{width:100%;height:100%;border:0}</style><iframe src="/journal/index.html?debug=1&category=mood"></iframe><script>window.requests=[];window.records=[];addEventListener('load',()=>{const channel=new MessageChannel();channel.port1.onmessage=({data})=>{requests.push(data);let result=null;if(data.method==='save'){result={...data.payload.record,version:(data.payload.expectedVersion||0)+1,availableAt:new Date().toISOString()};records=[result,...records.filter(r=>r.id!==result.id)]}else if(data.method==='history'){const r=records.find(r=>r.id===data.payload.id);result=r?[{version:r.version,operation:'update',entry_type:'correction',available_at:r.availableAt,snapshot:{category:r.category,fields:r.data,observation:r.observation}}]:[]}channel.port1.postMessage({id:data.id,result});};document.querySelector('iframe').contentWindow.postMessage({type:'nava-journal-connect',initial:{category:'mood',locale:'zh',records:[],settings:{'fluffy-first-guide-mood':true,'fluffy-first-guide-food':true,'fluffy-first-guide-sport':true,'fluffy-first-guide-focus':true,'fluffy-first-guide-sleep':true,'fluffy-first-guide-face':true}}},location.origin,[channel.port2]);});</script>`;
const samples={
  mood:{mood:'Calm',intensity:5,moodScore:0,stressScore:0,fatigueScore:10,firstContactTime:'08:10',socialMinutes:0},
  food:{foods:'Water and oats',calories:150,fiber:5,waterMl:250,caffeineMg:0},
  sport:{activity:'Walking',durationMinutes:30,steps:0,sedentaryMinutes:0,restingHrBpm:60,hrvSdnnMs:42.7,wearHours:12.5},
  focus:{task:'Read',durationMinutes:25,dayActivityStartTime:'09:00',screenMinutes:0},
  sleep:{bedtime:'00:15',wakeTime:'07:00',inBedTime:'23:45',inBedDate:'2026-12-01',outOfBedTime:'07:20',outOfBedDate:'2026-12-02',sleepLatencyMinutes:30,wasoMinutes:0,napMinutes:0},
  face:{feeling:'Rested',eyeArea:'No change'}
};
try{
 const page=await browser.newPage({reducedMotion:'reduce'});page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/__observation-fields',r=>r.fulfill({contentType:'text/html',body:fixture}));await page.goto(`${server.resolvedUrls.local[0]}__observation-fields`);
 await expect.poll(()=>page.frames().some(f=>f.url().includes('/journal/'))).toBe(true);const frame=page.frames().find(f=>f.url().includes('/journal/'));await frame.waitForFunction(()=>window.FluffyDebug?.animation.ready);
 for(const [width,height]of(quick?[[360,740]]:[[360,740],[375,812],[390,844],[430,932]]))for(const lang of ['zh','en'])for(const [category,data]of Object.entries(samples)){
  await page.setViewportSize({width,height});
  await frame.evaluate(({category,data,lang})=>{const d=window.FluffyDebug;window.NavaJournal.viewport({safeTop:59,safeBottom:34});d.changeLanguage(lang);d.openEntry(category,{recordDate:'2026-12-02'});d.fillForm(data);}, {category,data,lang});
  const collapsed=await frame.locator('#entry-form .record-extra[open]').count();assert.equal(collapsed,0);
  for(const summary of await frame.locator('#entry-form .record-extra > summary').all())await summary.click();
  const firstExtra=frame.locator('#entry-form .record-extra').first();await firstExtra.locator('summary').scrollIntoViewIfNeeded();
  await page.screenshot({path:`${output}/${width}-${lang}-${category}-expanded.png`});
  const extras=await frame.locator('#entry-form .record-extra input:not([type="hidden"])').all();
  for(const input of extras){await input.scrollIntoViewIfNeeded();const rect=await input.boundingBox();assert.ok(rect&&rect.width>100&&rect.height>=42);assert.ok(rect.x>=-1&&rect.x+rect.width<=width+1,JSON.stringify({width,lang,category,rect}));}
  const field=frame.locator('#observation-observedAt');await field.fill('2026-12-02T08:10');await field.dispatchEvent('change');
  await frame.locator('#observation-timeStepMin').selectOption('10');
  if(['mood','sport','sleep','focus'].includes(category)){await expect(frame.locator('#observation-coverage')).toHaveValue('day');await expect(frame.locator('#observation-coverage')).toBeDisabled();await expect(frame.locator('#observation-periodEndAt')).toHaveValue('2026-12-03T00:00');}
  const result=await frame.evaluate(()=>{const d=window.FluffyDebug;return __fluffyModules['catalog.js'].validate(d.state.category,d.rawForm(),true,{recordDate:d.state.recordDate});});
  assert.equal(result.ok,true,JSON.stringify({category,errors:result.errors}));
  for(const [key,value]of Object.entries(data))assert.equal(result.value[key],value,`${category}.${key}`);
  const geometry=await frame.evaluate(()=>{const panel=document.querySelector('#entry-panel'),button=document.querySelector('#confirm-entry').getBoundingClientRect(),back=document.querySelector('#back').getBoundingClientRect();return{horizontal:panel.scrollWidth-panel.clientWidth,button:{x:button.x,y:button.y,bottom:button.bottom,height:button.height},back:{y:back.y,height:back.height},locale:document.documentElement.lang};});
  assert.ok(geometry.horizontal<=1);assert.ok(geometry.button.bottom<=height-34+1);assert.ok(geometry.back.y>=59-1);
  if(lang==='en'){const labels=await frame.locator('#entry-form .field-name,#entry-form .record-extra summary,#entry-form .observation-fields .field-header').allTextContents();assert.ok(labels.every(s=>!/[\u3400-\u9fff]/.test(s)),JSON.stringify(labels));}
  await field.blur();await page.screenshot({path:`${output}/${width}-${lang}-${category}-fields.png`});
  results.push({width,height,lang,category,...geometry});
 }
 // Manual steps preserve existing precision; device transcription offers every minute.
 await frame.evaluate(()=>{const d=window.FluffyDebug;d.openEntry('sleep',{recordDate:'2026-12-02'});d.fillForm({bedtime:'23:03',wakeTime:'07:07'});});
 await frame.locator('[data-extra-title="observation"]').click();await frame.locator('#observation-timeStepMin').selectOption('15');
 await frame.locator('.time-part[data-key="bedtime"][data-part="1"]').click();assert.deepEqual(await frame.locator('#sleep-time-options .time-option').allTextContents(),['00','03','15','30','45']);
 await frame.locator('.time-part[data-key="bedtime"][data-part="1"]').press('Escape');
 await frame.locator('#observation-provenance').selectOption('device');await expect(frame.locator('#observation-timeStepMin')).toBeDisabled();
 await frame.locator('.time-part[data-key="wakeTime"][data-part="1"]').click();assert.equal(await frame.locator('#sleep-time-options .time-option').count(),60);await frame.locator('.time-part[data-key="wakeTime"][data-part="1"]').press('Escape');
 assert.equal(await frame.locator('#field-wakeTime').inputValue(),'07:07');
 // Real confirmation/save/read/edit round trip through the postMessage bridge.
 await frame.evaluate(()=>{const d=window.FluffyDebug;d.changeLanguage('zh');d.openEntry('mood',{recordDate:'2026-12-02'});d.fillForm({mood:'平静',stressScore:0,socialMinutes:0});});
 await frame.locator('#confirm-entry').click();
 await expect.poll(()=>frame.evaluate(()=>window.FluffyDebug.animation.scene)).toBe('record');
 await frame.evaluate(()=>{const d=window.FluffyDebug;d.animation.revealRecord();d.animation.time=d.animation.maximum();d.animation.render();d.continueGate.enteredAt=performance.now()-3000;});
 await frame.locator('#primary').click();await expect.poll(()=>page.evaluate(()=>records.length)).toBe(1);
 const saved=await page.evaluate(()=>records[0]);assert.equal(saved.data.stressScore,0);assert.equal(saved.data.socialMinutes,0);assert.equal(saved.observation.coverage,'day');assert.equal(saved.observation.observedAt,null);
 await frame.evaluate(record=>{const d=window.FluffyDebug;d.openEntry(record.category,record.data,record);},saved);
 assert.equal(await frame.locator('#field-socialMinutes').inputValue(),'0');
 await frame.locator('[data-extra-title="routine"]').click();await frame.locator('#field-socialMinutes').fill('30');
 await frame.locator('#confirm-entry').click();await expect.poll(()=>frame.evaluate(()=>window.FluffyDebug.animation.scene)).toBe('record');
 await frame.evaluate(()=>{const d=window.FluffyDebug;d.animation.revealRecord();d.animation.time=d.animation.maximum();d.animation.render();d.continueGate.enteredAt=performance.now()-3000;});await frame.locator('#primary').click();
 await expect.poll(()=>page.evaluate(()=>records[0]?.version)).toBe(2);const edited=await page.evaluate(()=>records[0]);assert.equal(edited.id,saved.id);assert.equal(edited.data.socialMinutes,30);assert.equal(edited.createdAt,saved.createdAt);
 await frame.evaluate(record=>window.FluffyDebug.review.recordSheet(record),edited);
 await frame.locator('#sheet-body details > summary').first().click();await expect.poll(()=>page.evaluate(()=>requests.some(r=>r.method==='history'))).toBe(true);await expect(frame.locator('#sheet-body')).toContainText('版本 2');
 assert.deepEqual(errors,[]);console.log(`${engine}: ${results.length} safe-area bilingual layouts and confirmation/save/edit/history passed`);
}finally{await writeFile(`${output}/results.json`,JSON.stringify({engine,results,errors,nativeIOS:false},null,2));await browser.close();await server.close();}
