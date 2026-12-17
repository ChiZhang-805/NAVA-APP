import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit, expect } from '@playwright/test';
import { createServer } from './web-server.mjs';
import { applyProjectPublicEnv } from './project-env.mjs';

applyProjectPublicEnv(process.cwd());
const output='Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/home-navigation-insets';
await mkdir(output,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'silent'});
await server.listen();
const results=[];
try {
  for (const [engine,type] of Object.entries({chromium,webkit})) {
    const browser=await type.launch();
    try {
      for (const [width,height,safe] of [[320,568,20],[360,740,24],[375,812,44],[390,844,59],[402,874,62],[430,932,59]]) {
        const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
        await context.addInitScript(() => {
          sessionStorage.setItem('nava.review.demo.auth.v1','signed-in');
          localStorage.setItem('nava.locale','zh');
          localStorage.setItem('nava.onboarding.v3.00000000-0000-4000-8000-000000000001',JSON.stringify({completed:true,version:3,answers:{}}));
          const viewport=window.visualViewport;
          const native=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(viewport),'height');
          let keyboardHeight;
          Object.defineProperty(viewport,'height',{get:()=>keyboardHeight??native.get.call(viewport)});
          window.setKeyboardHeight=value=>{keyboardHeight=value;viewport.dispatchEvent(new Event('resize'));};
        });
        await context.route('**/rest/v1/rpc/nava_miyou',route=>route.fulfill({json:{registered:true,me:{name:'本地布局',code:'layout-only'},friends:[],catalog:[]}}));
        const page=await context.newPage();
        const errors=[];page.on('pageerror',error=>errors.push(error.message));
        await page.goto(`${server.resolvedUrls.local[0]}?demo=1#tab=today&view=friend-space`);
        if(await page.locator('.launch-sequence').isVisible())await page.locator('.launch-sequence').click();
        await expect(page.locator('.miyou-search input')).toBeVisible();
        // Desktop browsers report env(safe-area-inset-top)=0. Inject the same
        // shell inset via its existing preview metric to exercise real CSS.
        await page.evaluate(top=>document.querySelector('.phone-frame').style.setProperty('--nava-system-safe-top',`${top}px`),safe);
        const header=page.locator('.miyou-header');
        const before=await header.boundingBox();assert(before.y>=safe,JSON.stringify({engine,width,height,safe,before}));
        await page.locator('.miyou-search input').focus();
        await page.evaluate(h=>window.setKeyboardHeight(h-300),height);
        await expect(page.locator('html')).toHaveAttribute('data-keyboard-open','true');
        const open=await header.boundingBox();assert(Math.abs(open.y-before.y)<1);
        await page.locator('.miyou-search input').blur();
        await page.evaluate(()=>window.setKeyboardHeight(undefined));
        await expect(page.locator('html')).not.toHaveAttribute('data-keyboard-open','true');
        const closed=await header.boundingBox();assert(Math.abs(closed.y-before.y)<1);
        if(width===390)await page.screenshot({path:`${output}/${engine}-miyou-closed.png`});
        await page.getByRole('button',{name:'添加好友',exact:true}).click();
        await expect(header.locator('.lucide-arrow-left')).toBeVisible();
        await page.getByRole('button',{name:'返回',exact:true}).click();
        await expect(header.locator('.lucide-house')).toBeVisible();
        await page.getByRole('button',{name:'返回首页',exact:true}).click();
        await expect(page.locator('.option-two-home')).toBeVisible();
        await page.getByRole('button',{name:'展开快捷入口',exact:true}).click();
        const language=page.getByRole('button',{name:'Switch to English',exact:true});
        await expect(language).toBeVisible();
        const box=await language.boundingBox();assert(box.width>=44&&box.height>=44&&box.y+box.height<=height,JSON.stringify({engine,width,height,box}));
        await expect(language).toHaveCSS('opacity','1');
        if(width===390)await page.screenshot({path:`${output}/${engine}-home-menu.png`});
        await language.click();
        await expect(page.locator('html')).toHaveAttribute('lang','en');
        assert.equal(await page.evaluate(()=>localStorage.getItem('nava.locale')),'en');
        await expect(page.locator('.option-two-side-actions')).toHaveClass(/is-open/);
        await page.getByRole('button',{name:'切换到中文',exact:true}).click();
        await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
        await expect(page.locator('.option-two-side-actions')).toHaveClass(/is-open/);
        await page.getByRole('button',{name:'Switch to English',exact:true}).click();
        await expect(page.locator('html')).toHaveAttribute('lang','en');
        await expect(page.locator('.option-two-side-actions')).toHaveClass(/is-open/);
        await page.getByRole('button',{name:'切换到中文',exact:true}).click();
        const notebook=page.getByRole('button',{name:'打开待办记事册',exact:true});
        await notebook.locator('img').evaluate(async img=>{await img.decode();});
        const notebookBox=await notebook.boundingBox();
        const catBox=await page.locator('.nava-mascot-hit-target').boundingBox();
        assert(notebookBox.width>=44&&notebookBox.height>=44);
        assert(notebookBox.x>=0&&notebookBox.x+notebookBox.width<catBox.x+catBox.width);
        await page.getByRole('button',{name:'收起快捷入口',exact:true}).click();
        await expect(page.locator('[data-home-shortcut=language]')).toHaveCSS('opacity','0');
        for(const skin of width===390?['violet-dusk','sky-ripple','glacier-mist']:['violet-dusk']) {
          await page.locator('.phone-frame').evaluate((el,value)=>el.dataset.appSkin=value,skin);
          await page.screenshot({path:`${output}/${engine}-${width}-${skin}-notebook.png`});
        }
        await notebook.click();
        await expect(page).toHaveURL(/view=today-todos/);
        await page.getByRole('button',{name:'返回首页',exact:true}).click();
        await expect(page.locator('.option-two-home')).toBeVisible();

        if(width===390) {
          for (const tab of ['ai','record','trends','profile']) {
            await page.evaluate(value=>{location.hash=`tab=${value}`;},tab);
            const home=page.locator('.app-header').getByRole('button',{name:'返回首页',exact:true});
            await expect(home).toBeVisible();
            await expect(home.locator('.lucide-house')).toBeVisible();
            await home.click();await expect(page).toHaveURL(/#tab=today$/);
          }
          await page.evaluate(()=>{location.hash='tab=profile&view=health';});
          await expect(page.locator('.app-header .lucide-arrow-left')).toBeVisible();
        }

        await page.evaluate(()=>{location.hash='tab=today&view=calendar';});
        const calendar=page.locator('[data-calendar-layout]');
        await expect(calendar).toBeVisible();
        const calendarHeader=calendar.locator('.home-experience-header');
        const calendarTop=(await calendarHeader.boundingBox()).y;
        assert(calendarTop>=safe);
        // Calendar has no text field. Exercise the keyboard CSS contract
        // explicitly; actual visualViewport/focus transitions are tested above.
        await page.evaluate(()=>{document.documentElement.dataset.keyboardOpen='true';});
        assert(Math.abs((await calendarHeader.boundingBox()).y-calendarTop)<1);
        await page.evaluate(()=>{delete document.documentElement.dataset.keyboardOpen;});
        assert(Math.abs((await calendarHeader.boundingBox()).y-calendarTop)<1);
        await page.getByRole('button',{name:'展开整月',exact:true}).click();
        await calendar.evaluate(el=>{el.scrollTop=1000;});
        const viewportTop=await page.locator('.app-content--today').evaluate(el=>el.getBoundingClientRect().top);
        assert(viewportTop>=safe,'Scrolling calendar must remain clipped below system lane');
        await calendar.evaluate(el=>{el.scrollTop=0;});
        await page.getByRole('button',{name:'更多月历操作'}).click();
        assert((await page.getByRole('menu').boundingBox()).y>=safe);
        assert.deepEqual(errors,[]);
        results.push({engine,width,height,safe,headerY:closed.y,keyboardStable:true,languagePersists:true});
        await context.close();
      }
    } finally {await browser.close();}
  }
  await writeFile(`${output}/receipt.json`,JSON.stringify({passed:true,simulatedInsets:true,results},null,2));
  console.log(`Passed ${results.length} layouts: safe top, keyboard cycle, language and Home navigation.`);
} finally {await server.close();}
