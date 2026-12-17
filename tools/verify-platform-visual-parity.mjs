// Compare shared page geometry/styles under web and native Vite adapters.
// This is browser-hosted native-mode evidence, not an iPhone screenshot.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createServer} from './web-server.mjs';
import {webkit,expect} from '@playwright/test';
import {applyProjectPublicEnv} from './project-env.mjs';
applyProjectPublicEnv();
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/platform-parity';await mkdir(out,{recursive:true});
const browser=await webkit.launch(),results={};
try{for(const mode of ['development','native']){
 const server=await createServer({mode,cacheDir:`${out}/cache/${mode}`,server:{host:'127.0.0.1',port:0},logLevel:'silent'});await server.listen();
 try{for(const width of [360,390,430])for(const locale of ['zh','en']){
  const context=await browser.newContext({viewport:{width,height:width===430?932:844},reducedMotion:'reduce',timezoneId:'Asia/Shanghai'});
  await context.addInitScript(locale=>{sessionStorage.setItem('nava.review.demo.auth.v1','signed-in');sessionStorage.setItem('nava.launch.sequence.v1','seen');localStorage.setItem('nava.locale',locale);localStorage.setItem('nava.onboarding.v3.00000000-0000-4000-8000-000000000001',JSON.stringify({completed:true,version:3,answers:{}}));},locale);
  await context.route('**/*.supabase.co/**',r=>r.abort());
  const page=await context.newPage();
  for(const [name,hash,selectors] of [
   ['home','tab=today',['.option-two-home','.option-two-life-stage','.home-scene-notebook','.nava-mascot-hit-target','.home-record-shortcut-hint']],
   ['calendar','tab=today&view=calendar',['.home-calendar-screen','.home-experience-header','.home-calendar-card']],
   ['todos','tab=today&view=today-todos',['.phone-frame','h1']],
  ]){
   await page.goto(`${server.resolvedUrls.local[0]}?demo=1#${hash}`,{waitUntil:'networkidle'});
   await expect(page.locator(selectors[0])).toBeVisible();
   // Native env() is zero inside this browser harness. Give both adapters the
   // same simulated device lane before comparing their shared page geometry.
   await page.locator('.phone-frame').evaluate(el=>el.style.setProperty('--nava-system-safe-top','59px'));
   if(name==='home')await page.locator('.option-two-home').evaluate(el=>el.style.setProperty('--home-header-top','67px'));
   await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode().catch(()=>{}))));
   const geometry=await page.evaluate(selectors=>selectors.map(selector=>{
    const el=document.querySelector(selector);if(!el)throw Error(`Missing ${selector}`);const r=el.getBoundingClientRect(),s=getComputedStyle(el);
    return {selector,rect:[r.x,r.y,r.width,r.height].map(n=>Math.round(n*100)/100),color:s.color,background:s.backgroundImage.replaceAll(location.origin,''),font:s.fontSize,radius:s.borderRadius};
   }),selectors);
   const key=`${width}-${locale}-${name}`;
   if(mode==='development')results[key]=geometry;else assert.deepEqual(geometry,results[key],`Platform visual mismatch: ${key}`);
   if(width===390&&locale==='zh')await page.screenshot({path:`${out}/${mode}-${name}.png`});
  }await context.close();
 }}finally{await server.close();}
}}finally{await browser.close();}
await writeFile(`${out}/receipt.json`,JSON.stringify({passed:true,nativeDevice:false,comparisons:Object.keys(results).length,results},null,2));
console.log('Web/native-mode visual parity passed: 3 pages × 3 widths × 2 languages.');
