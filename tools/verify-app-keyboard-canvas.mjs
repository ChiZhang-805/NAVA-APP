import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createServer} from './web-server.mjs';
import {chromium,webkit,expect} from '@playwright/test';
import {applyProjectPublicEnv} from './project-env.mjs';
applyProjectPublicEnv();
const out='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/app-keyboard-canvas';
await mkdir(out,{recursive:true});
const server=await createServer({cacheDir:`${out}/cache`,server:{host:'127.0.0.1',port:0},logLevel:'silent'});await server.listen();
const styles=await Promise.all(['global','product-ui','shared-overlays','app-skins','mobile-viewport'].map(async name=>(await readFile(`apps/web-mobile/src/styles/${name}.css`,'utf8')).replace(/env\(safe-area-inset-top(?:,\s*0px)?\)/g,'59px').replaceAll('../assets/','/src/assets/')));
const results=[];
async function edgePixels(page){
 const png=(await page.screenshot()).toString('base64');
 return page.evaluate(async png=>{const image=new Image();image.src='data:image/png;base64,'+png;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);return [0,canvas.width-1].flatMap(x=>Array.from(ctx.getImageData(x,0,1,150).data));},png);
}
try{for(const [engine,type] of Object.entries({chromium,webkit})){
 const browser=await type.launch();try{for(const [width,height] of [[360,740],[375,812],[390,844],[430,932]])for(const skin of ['glacier-mist','violet-dusk','sky-ripple']){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
  await context.addInitScript(skin=>{sessionStorage.setItem('nava.review.demo.auth.v1','signed-in');sessionStorage.setItem('nava.launch.sequence.v1','seen');localStorage.setItem('nava.app-skin.v1:00000000-0000-4000-8000-000000000001',skin);localStorage.setItem('nava.onboarding.v3.00000000-0000-4000-8000-000000000001',JSON.stringify({completed:true,version:3,answers:{}}));},skin);
  await context.route('**/*.supabase.co/**',r=>r.fulfill({json:[]}));
  const page=await context.newPage();await page.goto(`${server.resolvedUrls.local[0]}?demo=1#tab=today&view=today-todos`,{waitUntil:'networkidle'});
  await page.addStyleTag({content:styles.join('\n')});
  await expect(page.locator('.today-todo-page')).toBeVisible();
  await page.locator('.phone-frame').evaluate(el=>el.style.setProperty('--nava-system-safe-top','59px'));
  await page.waitForTimeout(300);
  const before=await page.locator('.app-canvas-backdrop').boundingBox();
  const pixelsBefore=await edgePixels(page);
  await page.locator('.today-todo-draft input').fill('测试：整理明日资料');
  await page.evaluate(({height})=>{document.documentElement.dataset.nativeAppCanvas='true';window.dispatchEvent(new CustomEvent('nava:auth-viewport',{detail:{height,visibleHeight:height-360}}));},{height});
  await expect(page.locator('html')).toHaveAttribute('data-keyboard-open','true');await page.waitForTimeout(300);
  assert.deepEqual(await page.locator('.app-canvas-backdrop').boundingBox(),before,`${engine}/${width}/${skin}: wallpaper moved`);
  const pixelsAfter=await edgePixels(page);
  // Both edges cross the safe-area boundary without containing UI controls.
  pixelsBefore.forEach((value,index)=>assert.ok(Math.abs(value-pixelsAfter[index])<=2,`${engine}/${width}/${skin}: background pixel changed at edge index ${index}`));
  assert.equal(await page.locator('.home-experience').evaluate(el=>getComputedStyle(el).backgroundImage),'none');
  assert.ok((await page.locator('.today-todo-header').boundingBox()).y>=59);
  await expect(page.locator('.today-todo-draft input')).toBeFocused();
  if(width===430&&skin==='violet-dusk')await page.screenshot({path:`${out}/${engine}-todo-keyboard-simulated.png`});
  await page.evaluate(height=>window.dispatchEvent(new CustomEvent('nava:auth-viewport',{detail:{height,visibleHeight:height}})),height);
  await expect(page.locator('html')).not.toHaveAttribute('data-keyboard-open','true');
  assert.deepEqual(await page.locator('.app-canvas-backdrop').boundingBox(),before);
  results.push({engine,width,height,skin});await context.close();
 }}finally{await browser.close();}
}}finally{await server.close();}
await writeFile(`${out}/receipt.json`,JSON.stringify({passed:true,nativeDevice:false,results},null,2));console.log(`Stable keyboard background: ${results.length} nonzero safe-area scenarios passed.`);
