import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import { createServer } from './web-server.mjs';
import { applyProjectPublicEnv } from './project-env.mjs';

applyProjectPublicEnv(process.cwd());
const output = 'Q:/NAVA-Workspace/App/Build/TestRuns/record-integration/clinical-ui';
await mkdir(output, { recursive: true });
const user = 'a0000000-0000-4000-8000-000000000001';
const report = { passed: false, boundary: 'Browser with mocked HTTP; production SQL is verified separately', cases: [] };
const server = await createServer({ server: { host: '127.0.0.1', port: 5261, strictPort: true }, logLevel: 'error', plugins: [{ name: 'clinical-test-fixture', configureServer(server) {
  server.middlewares.use('/clinical-fixture', async (_req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.end(await server.transformIndexHtml('/clinical-fixture', `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body><main id="root"></main><script type="module">
      import React from 'react';
      import {createRoot} from 'react-dom/client';
      import ClinicalRecords from '/src/features/profile/ClinicalRecords.tsx';
      import '/src/styles/global.css'; import '/src/styles/product-ui.css'; import '/src/styles/app-skins.css';
      const en=new URLSearchParams(location.search).get('locale')==='en';
      createRoot(document.getElementById('root')).render(React.createElement('div',{className:'nava-app-stage'},React.createElement('div',{className:'phone-frame','data-app-skin':'glacier-mist',style:{width:'100%',minHeight:'100dvh',padding:'54px 12px 34px',boxSizing:'border-box',overflow:'visible'}},React.createElement(ClinicalRecords,{userId:'${user}',locale:en?'en':'zh',onChanged:()=>{window.savedChanges=(window.savedChanges||0)+1}}))));
    </script></body></html>`));
  });
} }] });
await server.listen();
const browser = await chromium.launch({ headless: true });
try {
  for (const [width, height] of [[360,740],[375,812],[390,844],[430,932]]) for (const locale of ['zh','en']) {
    const context = await browser.newContext({ viewport: { width, height }, locale: locale === 'zh' ? 'zh-CN' : 'en-GB', timezoneId: 'Asia/Shanghai', isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const rows = [], revisions = [], payloads = [], errors = [];
    let failSave = true;
    await context.route('**/*.supabase.co/**', async route => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/rpc/save_clinical_record')) {
        const payload = route.request().postDataJSON(); payloads.push(payload);
        if (failSave) { failSave = false; return route.fulfill({status:503,json:{message:'Temporary transport failure'}}); }
        const input = payload.p_record, old = rows.find(row => row.id === input.id);
        assert.equal(payload.p_expected_version, old?.version ?? null);
        const row = { id: input.id, user_id:user, record_date:input.recordDate, observation:input.observation, values:input.values, source_label:input.sourceLabel, version:(old?.version??0)+1, available_at:new Date().toISOString(), created_at:old?.created_at??new Date().toISOString(), updated_at:new Date().toISOString() };
        if (old) rows.splice(rows.indexOf(old),1);
        rows.push(row); revisions.unshift({id:crypto.randomUUID(),entry_id:row.id,version:row.version,available_at:row.available_at,snapshot:row});
        return route.fulfill({json:row});
      }
      if (url.pathname.endsWith('/clinical_record_revisions')) return route.fulfill({json:revisions});
      if (url.pathname.endsWith('/clinical_records')) {
        assert.equal(url.searchParams.get('user_id'), `eq.${user}`);
        if (route.request().method()==='DELETE') { const id=url.searchParams.get('id').slice(3); rows.splice(rows.findIndex(row=>row.id===id),1); return route.fulfill({json:[{id}]}); }
        return route.fulfill({json:rows});
      }
      return route.fulfill({json:[]});
    });
    const page = await context.newPage(); page.on('pageerror', e=>errors.push(e.message));
    await page.goto(`http://127.0.0.1:5261/clinical-fixture?locale=${locale}`, {waitUntil:'networkidle'});
    await expect(page.locator('.clinical-records')).toBeVisible();
    await page.locator('.clinical-actions button').first().click();
    await page.locator('input[type=datetime-local]').fill('2026-11-26T00:05');
    await page.locator('input[maxlength="120"]').fill(locale==='zh'?'家庭测量设备':'Home measurement device');
    await page.locator('input[type=number]').nth(0).fill('120');
    await page.locator('input[type=number]').nth(7).fill('0');
    await page.locator('.clinical-save').click();
    await expect(page.locator('[role=alert]')).toContainText(locale==='zh'?'保存未确认':'Save was not confirmed');
    await expect(page.locator('input[type=number]').first()).toHaveValue('120');
    await page.locator('.clinical-save').click();
    await expect(page.locator('.clinical-entry')).toHaveCount(1);
    assert.equal(payloads[0].p_record.mutationId,payloads[1].p_record.mutationId,'retry retains mutation identity');
    assert.equal(rows[0].values.hscrp_mg_l,0); assert.equal(rows[0].values.glucose_mmol_l,null);
    assert.equal(rows[0].observation.observedAt,'2026-11-25T16:05:00.000Z');
    await page.locator('.clinical-entry .clinical-actions button').first().click();
    // Correct schedules focus for the next frame. Wait for it before editing a different input.
    await expect(page.locator('.clinical-editor input[type=datetime-local]')).toBeFocused();
    const systolic = page.locator('.clinical-editor input[type=number]').first();
    await systolic.fill('118');
    await expect(systolic).toHaveValue('118');
    await page.screenshot({path:`${output}/editor-${locale}-${width}.png`,fullPage:true});
    const geometry = await page.locator('.clinical-records').evaluate(root=>({overflow:root.scrollWidth-root.clientWidth, controls:[...root.querySelectorAll('button,input:not([type=file])')].filter(n=>n.getBoundingClientRect().width>0).map(n=>({tag:n.tagName,w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height}))}));
    assert.ok(geometry.overflow<=1,`${locale}/${width} content overflows`);
    assert.ok(geometry.controls.every(c=>c.h>=43.5),`${locale}/${width} touch target too short`);
    await page.locator('.clinical-save').click();
    await expect(page.locator('.clinical-entry')).toContainText('118');
    await page.locator('.clinical-entry .clinical-actions button').nth(1).click();
    await expect(page.locator('.clinical-history details')).toHaveCount(2);
    await page.locator('.clinical-history details').last().locator('summary').click();
    await expect(page.locator('.clinical-history')).toContainText('120');
    await page.screenshot({path:`${output}/history-${locale}-${width}.png`,fullPage:true});
    await page.reload({waitUntil:'networkidle'});
    await expect(page.locator('.clinical-entry')).toContainText('118');
    await page.locator('.clinical-entry .clinical-actions button').nth(2).click();
    await page.locator('.clinical-delete-confirm button').last().click();
    await expect(page.locator('.clinical-entry')).toHaveCount(0);
    await page.locator('input[type=file]').setInputFiles({name:'report.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({recordDate:'2026-11-26',sourceLabel:'Imported device report',observation:{observedAt:'2026-11-26T08:05:12+08:00',timeZone:'Asia/Shanghai'},values:{glucose_mmol_l:5.253}}))});
    await expect(page.locator('.clinical-editor')).toBeVisible();
    assert.equal(rows.length,0,'import must await confirmation');
    await page.locator('.clinical-save').click();
    await expect(page.locator('.clinical-entry')).toHaveCount(1);
    assert.equal(rows[0].observation.observedAt,'2026-11-26T08:05:12+08:00');
    assert.equal(rows[0].observation.provenance,'imported');
    assert.equal(rows[0].values.glucose_mmol_l,5.253);
    await context.addInitScript(locale => {
      sessionStorage.setItem('nava.review.demo.auth.v1','signed-in');
      localStorage.setItem('nava.locale',locale);
      localStorage.setItem('nava.onboarding.v3.00000000-0000-4000-8000-000000000001',JSON.stringify({completed:true,version:3,answers:{}}));
    },locale);
    await page.goto(`http://127.0.0.1:5261/?demo=1#tab=profile`,{waitUntil:'networkidle'});
    if (await page.locator('.launch-sequence').isVisible()) await page.locator('.launch-sequence').click();
    await page.screenshot({path:`${output}/shell-entry-${locale}-${width}.png`});
    await expect(page.locator('.profile-overview')).toBeVisible({timeout:20000});
    await page.locator('[data-profile-target="clinical"]').click();
    await expect(page.locator('.clinical-records')).toBeVisible({timeout:20000});
    await page.locator('.clinical-actions button').first().click();
    await page.locator('.clinical-save').scrollIntoViewIfNeeded();
    await expect(page.locator('.clinical-save')).toBeInViewport();
    const bottom = await page.locator('.clinical-save').boundingBox();
    const dock = await page.locator('.bottom-nav').count() ? await page.locator('.bottom-nav').boundingBox() : null;
    if (dock) assert.ok(bottom.y+bottom.height<=dock.y+1,'save action must clear the dock');
    await page.screenshot({path:`${output}/shell-bottom-${locale}-${width}.png`});
    await page.locator('.clinical-editor-heading').scrollIntoViewIfNeeded();
    await page.screenshot({path:`${output}/shell-editor-${locale}-${width}.png`});
    assert.deepEqual(errors,[]);
    report.cases.push({width,height,locale,geometry,passed:true});
    await context.close();
  }
  report.passed=true;
  console.log('Clinical browser create, retry, edit, history, reload, delete and 8 bilingual layouts passed.');
} finally { await writeFile(`${output}/report.json`,JSON.stringify(report,null,2)); await browser.close(); await server.close(); }
