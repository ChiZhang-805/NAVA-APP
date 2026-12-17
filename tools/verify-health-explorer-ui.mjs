import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, webkit, expect } from '@playwright/test';
import { createServer } from './web-server.mjs';
import { applyProjectPublicEnv } from './project-env.mjs';
import { inspectHealthExplorer } from './health-explorer-checks.mjs';

const root = process.cwd();
const output = 'Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/health-report-explorer-flip';
const version = 'centered-empty-state';
applyProjectPublicEnv(root);
await mkdir(output, { recursive: true });
const server = await createServer({ root, server: { host: '127.0.0.1', port: 5248 }, logLevel: 'error' });
await server.listen();
const url = server.resolvedUrls.local[0].replace(/\/$/, '');
const sizes = [{width:320,height:568},{width:320,height:740},{width:360,height:740},{width:375,height:812},{width:390,height:844},{width:430,height:932}];
const report = [];
const quick = process.argv.includes('--quick');
const preview = process.argv.includes('--preview');
const finalEvidence = process.argv.includes('--final-evidence');
const selectedEngine = process.argv.find(value => value.startsWith('--engine='))?.split('=')[1];
const selectedSize = process.argv.find(value => value.startsWith('--size='))?.split('=')[1];
const selectedLocale = process.argv.find(value => value.startsWith('--locale='))?.split('=')[1];
let currentPage;
let currentCase;
try {
  for (const [engine, launcher] of Object.entries(quick || preview ? (selectedEngine === 'webkit' ? { webkit } : { chromium }) : { chromium, webkit })) {
    if (selectedEngine && selectedEngine !== engine) continue;
    const browser = await launcher.launch();
    try {
      for (const viewport of preview ? sizes.filter((size) => size.width === 390) : quick ? sizes.filter((size) => [320,390].includes(size.width)) : finalEvidence ? sizes.filter((size) => size.height === 568 || [375,390].includes(size.width)) : sizes) {
        if (selectedSize && selectedSize !== `${viewport.width}x${viewport.height}`) continue;
        for (const locale of quick || preview ? ['zh'] : ['zh','en']) {
          if (selectedLocale && selectedLocale !== locale) continue;
          const context = await browser.newContext({ viewport, locale: locale === 'zh' ? 'zh-CN' : 'en-US', isMobile: true, hasTouch: true, timezoneId:'Asia/Shanghai', reducedMotion:'reduce' });
          await context.addInitScript((locale) => {
            sessionStorage.setItem('nava.review.demo.auth.v1', 'signed-in');
            localStorage.setItem('nava.locale', locale);
            localStorage.setItem('nava.onboarding.v3.00000000-0000-4000-8000-000000000001', JSON.stringify({completed:true,completedAt:new Date().toISOString(),version:3,answers:{},source:'local'}));
          },locale);
          const page = await context.newPage();
          currentPage = page;
          currentCase = `${engine}-${viewport.width}x${viewport.height}-${locale}`;
          const errors = [];
          page.on('pageerror',(error)=>errors.push(error.message));
          await page.goto(`${url}?demo=1#tab=record`,{waitUntil:'networkidle'});
          const launch = page.locator('.launch-sequence');
          if (await launch.isVisible().catch(()=>false)) await launch.click();
          await expect(page.locator('[data-health-explorer]')).toBeVisible();
          await expect(page.locator('[data-health-explorer]')).toHaveAttribute('data-category', 'all');
          for (const state of preview ? ['populated'] : ['populated','empty']) {
            if (state === 'empty') {
              await page.evaluate(()=> {
                const now = new Date();
                const date = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
                localStorage.setItem('nava.review.demo.empty-snapshot-date.v1',date);
              });
              await page.reload({waitUntil:'networkidle'});
              await expect(page.locator('[data-health-explorer]')).toBeVisible();
              await expect(page.locator('[data-health-explorer]')).toHaveAttribute('data-category', 'all');
            }
            await expect(page.locator('[data-health-category]:not([data-health-category=all])')).toHaveCount(7); // Demo sensor values are not Apple Health provenance.
            await expect(page.locator('[data-health-category=all]')).toHaveCount(1);
            await expect(page.locator('.health-explorer-pagination, .health-explorer-bottom, .health-explorer-toolbar input, .health-explorer-all, .health-explorer-sheet')).toHaveCount(0);
            if (!quick) {
              await expect(page.locator('.health-explorer-categories img')).toHaveCount(8);
              await expect.poll(() => page.locator('.health-explorer-categories img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
            }
            await page.locator('[data-health-category="mood"]').click();
            await page.screenshot({ path:path.join(output,`${version}-${engine}-${viewport.width}${viewport.height < 640 ? '-short' : ''}-${locale}-${state}.png`) });
            const geometry = await inspectHealthExplorer(page);
            for (const category of ['mood','face','focus','sleep','exercise','diet','energy']) {
              const tab = page.locator(`[data-health-category="${category}"]`);
              await tab.click(); // Locator click re-resolves if a data refresh replaces the tab.
              await expect(page.locator('[data-health-explorer]')).toHaveAttribute('data-category',category);
              await inspectHealthExplorer(page);
              const active = page.locator('.health-explorer-card[data-active="true"]');
              if (state === 'empty') {
                const front = active.locator('.health-explorer-front');
                const empty = front.locator('.health-explorer-empty');
                await expect(empty).toHaveText(locale === 'zh' ? '记下一笔，让趋势慢慢出现。' : 'Add an entry to begin your trend.');
                await expect(front.locator('.health-explorer-value, .health-explorer-plot')).toHaveCount(0);
                const card = await front.boundingBox();
                const icon = await empty.locator('svg').boundingBox();
                const prompt = await empty.locator('p').boundingBox();
                const offset = ((icon.y + prompt.y + prompt.height) / 2 - card.y) / card.height;
                if (offset < .51 || offset > .62 || icon.y + icon.height > prompt.y) {
                  throw new Error(`Empty hint should be grouped slightly below center (${category}, ${offset.toFixed(3)})`);
                }
              }
              if (category === 'diet') {
                await expect(active).toHaveAttribute('data-card-kind',state === 'empty' ? 'empty-meal' : 'meal');
                await expect(active.locator('.line-trend-chart')).toHaveCount(0);
                await expect(active.locator('img[src$="/health-report/diet.webp"]')).toHaveCount(0);
                if (state === 'populated') {
                  await expect(active.locator('.health-explorer-meal-visual')).toHaveAttribute('data-photo-kind','illustration');
                  await expect.poll(() => active.locator('.health-explorer-meal-visual img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
                  await expect(active.locator('[data-front-nutrient]')).toHaveCount(4);
                  await expect(active.locator('[data-front-nutrient=calories]')).toHaveAttribute('data-front-nutrient-value','360');
                  await expect(active.locator('[data-front-nutrient][data-missing=true]')).toHaveCount(3);
                  const rows = await active.locator('[data-front-nutrient]').evaluateAll(nodes => nodes.map(node => { const label = node.querySelector('dt').getBoundingClientRect(), value = node.querySelector('dd').getBoundingClientRect(); return {top:label.top,left:label.left,bottom:label.bottom,valueRight:value.right}; }));
                  for(let index=1; index<rows.length; index++) if(rows[index].top<rows[index-1].bottom || Math.abs(rows[index].left-rows[0].left)>1 || Math.abs(rows[index].valueRight-rows[0].valueRight)>1) throw new Error('Front nutrition rows do not align');
                }
              }
              if (category === 'diet' || category === 'energy') await page.screenshot({path:path.join(output,`${version}-${engine}-${viewport.width}${viewport.height<640?'-short':''}-${locale}-${state}-${category}-front.png`)});
              const plotted = await active.locator('.trend-point').evaluateAll(nodes => nodes.filter(node => node.querySelector('circle')).map(node => ({label:node.dataset.label,value:Number(node.dataset.value)})));
              await active.locator('.health-explorer-flip').click();
              await expect(active).toHaveAttribute('data-side','back');
              await expect.poll(() => active.locator('.health-explorer-back').evaluate(node=>getComputedStyle(node).opacity)).toBe('1');
              const records = await active.locator('[data-record-date]').evaluateAll(nodes => nodes.map(node => ({date:node.dataset.recordDate,value:Number(node.dataset.recordValue)})));
              if (category === 'diet') {
                await expect(active.locator('[data-nutrient]')).toHaveCount(state === 'empty' ? 0 : 1);
                if (state === 'populated') await expect(active.locator('[data-nutrient=calories]')).toHaveAttribute('data-nutrient-value','360');
              }
              if (records.length !== Math.min(5,plotted.length)) throw new Error('Backside added or lost entries');
              for (const record of records) {
                const label=`${Number(record.date.slice(5,7))}/${Number(record.date.slice(8))}`;
                if (!plotted.some(point => point.label === label && point.value === record.value)) throw new Error('Backside value differs from actual chart');
              }
              await inspectHealthExplorer(page);
              if (['mood','diet','energy'].includes(category)) await page.screenshot({path:path.join(output,`${version}-${engine}-${viewport.width}${viewport.height<640?'-short':''}-${locale}-${state}-${category}-back.png`)});
              await active.locator('.health-explorer-flip').click();
              await expect(active).toHaveAttribute('data-side','front');
              const id = await active.getAttribute('data-chart-id');
              if (await page.locator('.health-explorer-card').count() > 1) {
                await page.locator('.health-explorer-track').press('ArrowRight');
                await expect(active).not.toHaveAttribute('data-chart-id',id);
                await page.locator('.health-explorer-track').press('ArrowLeft');
                await expect(active).toHaveAttribute('data-chart-id',id);
              }
            }
            await page.locator('[data-health-category=focus]').click();
            await page.locator('.health-explorer-track').press('ArrowRight');
            await expect(page.locator('[data-health-explorer]')).toHaveAttribute('data-category','focus');
            await expect(page.locator('.health-explorer-card[data-active="true"]')).toHaveAttribute('data-chart-id','focus-sessions');
            await inspectHealthExplorer(page);
            if (viewport.height < 640) await page.screenshot({ path:path.join(output,`${version}-${engine}-${viewport.width}-short-${locale}-${state}-scrolled.png`) });
            await page.locator('[data-health-category=mood]').scrollIntoViewIfNeeded();
            await page.locator('[data-health-category=mood]').click();
            await page.locator('[data-health-category=mood]').press('ArrowRight');
            await expect(page.locator('[data-health-explorer]')).toHaveAttribute('data-category','face');
            await page.locator('[data-health-category=mood]').click();
            report.push({engine,viewport,locale,state,geometry});
          }
          // Existing weekly report and recording routes still work independently of selection.
          await page.locator('[data-health-category=all]').scrollIntoViewIfNeeded();
          await page.locator('[data-health-category=all]').click();
          await expect(page.locator('.weekly-health-report')).toBeVisible();
          await expect(page.locator('.health-explorer-categories')).toBeVisible();
          await expect(page.locator('.health-explorer-card')).toHaveCount(0);
          await page.locator('[data-health-category=mood]').click();
          await page.locator('[data-health-category=diet]').scrollIntoViewIfNeeded();
          await page.locator('[data-health-category=diet]').click();
          await page.locator('.health-explorer-card[data-active="true"] .health-explorer-flip').click();
          await page.locator('.health-explorer-card[data-active="true"] .health-explorer-record').click();
          await expect(page.locator('.journal-experience iframe')).toBeVisible();
          await expect.poll(()=>new URL(page.url()).hash).toContain('module=diet');
          if(errors.length)throw new Error(errors.join('\n'));
          await context.close();
          console.log(`${engine} ${viewport.width}x${viewport.height} ${locale}: empty/populated, categories, carousel, flip details, weekly, entry passed`);
        }
      }
    } catch (error) {
      if (currentPage && !currentPage.isClosed()) {
        await currentPage.screenshot({path:path.join(output,`${version}-failure-${currentCase}.png`)}).catch(()=>undefined);
        await writeFile(path.join(output,`${version}-failure-${currentCase}.html`),await currentPage.content()).catch(()=>undefined);
      }
      throw error;
    } finally { await browser.close(); }
  }
} finally { await server.close(); await writeFile(path.join(output, version+'-'+(preview?'preview-report.json':quick?'quick-report.json':finalEvidence?'evidence-report.json':'report.json')),JSON.stringify(report,null,2)); }
console.log(`Health explorer passed ${report.length} viewport/locale/state cases.`);
