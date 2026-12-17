import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium,webkit,expect} from '@playwright/test';
import {createServer} from './web-server.mjs';
import {applyProjectPublicEnv} from './project-env.mjs';
applyProjectPublicEnv(process.cwd());
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/home-scene';
await mkdir(out,{recursive:true});
const server=await createServer({cacheDir:`${out}/cache`,server:{host:'127.0.0.1',port:0},logLevel:'silent'});await server.listen();
const results=[];
try{for(const [engine,type] of Object.entries({chromium,webkit})){
 const browser=await type.launch();
 try{for(const [width,height,safe] of [[320,568,0],[360,740,0],[375,812,0],[390,844,59],[430,932,59]]){
  const context=await browser.newContext({viewport:{width,height},locale:'zh-CN',timezoneId:'Asia/Shanghai',reducedMotion:'no-preference'});
  await context.addInitScript(()=>{
   sessionStorage.setItem('nava.review.demo.auth.v1','signed-in');sessionStorage.setItem('nava.launch.sequence.v1','seen');
   localStorage.setItem('nava.locale','zh');
   localStorage.setItem('nava.app-skin.v1:00000000-0000-4000-8000-000000000001','violet-dusk');
   localStorage.setItem('nava.onboarding.v3.00000000-0000-4000-8000-000000000001',JSON.stringify({completed:true,version:3,answers:{}}));
   const d=new Date();localStorage.setItem('nava.review.demo.empty-snapshot-date.v1',`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`);
  });
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*.supabase.co/**',route=>route.abort());
  await page.goto(`${server.resolvedUrls.local[0]}?demo=1#tab=today`,{waitUntil:'networkidle'});
  if(await page.locator('.launch-sequence').isVisible())await page.locator('.launch-sequence').click();
  const home=page.locator('.option-two-home');await expect(home).toBeVisible();
  // Browser env() has zero safe insets. Simulate the physical top lane explicitly.
  await home.evaluate((el,safe)=>el.style.setProperty('--home-header-top',`${safe+8}px`),safe);
  const cat=page.locator('.nava-mascot'),canvas=cat.locator('canvas');
  await expect(canvas).toHaveAttribute('data-ready','true',{timeout:20000});
  await expect(canvas).toHaveAttribute('data-clip',/home-idle/);
  await expect(cat.locator('.nava-mascot-fallback')).toBeHidden();
  if(process.argv.includes('--capture-poster') && engine==='chromium' && width===390){
   // Capture the actual application's compositor, preserving the approved cat.
   const data=await canvas.evaluate(el=>el.toDataURL('image/webp',.96));
   await writeFile('apps/web-mobile/src/assets/figma/home-option2/home-idle-poster.webp',Buffer.from(data.split(',')[1],'base64'));
  }
  await page.locator('.home-scene-notebook img').evaluate(img=>img.decode());
  const hits=await page.evaluate(()=>{
   const book=document.querySelector('.home-scene-notebook'),cat=document.querySelector('.nava-mascot-hit-target');
   const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};};
   return {book:rect(book),cat:rect(cat),bookBackground:getComputedStyle(book).backgroundColor,catBackground:getComputedStyle(cat).backgroundColor,
    bookCenterOwnsHit:document.elementFromPoint(book.getBoundingClientRect().x+book.clientWidth/2,book.getBoundingClientRect().y+book.clientHeight/2)?.closest('button')===book,
    bookCornerOwnsHit:document.elementFromPoint(book.getBoundingClientRect().x+1,book.getBoundingClientRect().y+1)?.closest('button')===book,
    hint:[...document.querySelectorAll('.home-record-shortcut-hint')].filter(el=>el.getBoundingClientRect().width).map(rect)};
  });
  const center=r=>({x:r.x+r.w/2,y:r.y+r.h/2,r:r.w/2});const b=center(hits.book),c=center(hits.cat);
  assert(Math.hypot(b.x-c.x,b.y-c.y)>b.r+c.r+4,'Invisible circles must have a gap');
  assert(hits.book.w>=44&&hits.cat.w>=44);
  assert.equal(hits.bookCenterOwnsHit,true);assert.equal(hits.bookCornerOwnsHit,false);
  assert.equal(hits.bookBackground,'rgba(0, 0, 0, 0)');assert.equal(hits.catBackground,'rgba(0, 0, 0, 0)');
  for(const r of hits.hint){const x=Math.max(r.x,Math.min(b.x,r.x+r.w)),y=Math.max(r.y,Math.min(b.y,r.y+r.h));assert(Math.hypot(x-b.x,y-b.y)>=b.r,JSON.stringify({message:'Notebook must not overlap quick record',width,b,r}));}
  const state=await canvas.evaluate(el=>({clip:el.dataset.clip,frame:el.dataset.frame,phase:el.parentElement.dataset.playerPhase,ready:el.dataset.ready,reducedMotion:matchMedia('(prefers-reduced-motion:reduce)').matches,fallbackVisible:getComputedStyle(el.nextElementSibling).visibility,box:el.getBoundingClientRect().toJSON()}));
  await page.screenshot({path:`${out}/${engine}-${width}-normal.png`});
  assert.equal(state.reducedMotion,false);assert.equal(state.fallbackVisible,'hidden');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(cat.locator('.nava-mascot-fallback')).toBeVisible();
  await expect(cat.locator('.nava-mascot-fallback')).toHaveAttribute('src',/home-idle-poster/);
  await page.screenshot({path:`${out}/${engine}-${width}-reduced.png`});
  await page.getByRole('button',{name:'打开待办记事册',exact:true}).click();await expect(page).toHaveURL(/view=today-todos/);
  assert.deepEqual(errors,[]);results.push({engine,width,height,state,hits});await context.close();
 }}finally{await browser.close();}
}}
finally{await server.close();}
await writeFile(`${out}/receipt.json`,JSON.stringify({passed:true,localDemo:true,nativeDevice:false,safeInsets:'simulated',results},null,2));
console.log('Normal-motion scene checked with live idle canvas (not static fallback), empty local records and notebook navigation.');
