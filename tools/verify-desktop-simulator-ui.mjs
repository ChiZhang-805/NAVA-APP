import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit, expect } from '@playwright/test';
import { createServer } from './web-server.mjs';
import { applyProjectPublicEnv } from './project-env.mjs';

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
applyProjectPublicEnv(process.cwd());
const output = path.join(workspaceRoot, 'Build/TestRuns/App-Checks/desktop-simulator');
await mkdir(output, { recursive: true });
const server = await createServer({ cacheDir: path.join(output, 'vite-cache'), server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
await server.listen();
const results = [];

const EXTREME_TIERS = [
  { id: 'iphone-se-3', width: 375, height: 667, safeTop: 20, cutout: 'none', density: 'compact', hasIndicator: false },
  { id: 'iphone-13-mini', width: 375, height: 812, safeTop: 50, cutout: 'notch', density: 'compact', hasIndicator: true },
  { id: 'iphone-16e', width: 390, height: 844, safeTop: 47, cutout: 'notch', density: 'regular', hasIndicator: true },
  { id: 'iphone-16', width: 393, height: 852, safeTop: 59, cutout: 'dynamic-island', density: 'regular', hasIndicator: true },
  { id: 'iphone-17-pro', width: 402, height: 874, safeTop: 62, cutout: 'dynamic-island', density: 'regular', hasIndicator: true },
  { id: 'iphone-air', width: 420, height: 912, safeTop: 68, cutout: 'dynamic-island', density: 'spacious', hasIndicator: true },
  { id: 'iphone-17-pro-max', width: 440, height: 956, safeTop: 62, cutout: 'dynamic-island', density: 'spacious', hasIndicator: true },
];

try {
  for (const [engine, launcher] of Object.entries({ chromium, webkit })) {
    const browser = await launcher.launch();
    try {
      const context = await browser.newContext({ viewport: { width: 1365, height: 1000 }, locale: 'zh-CN' });
      await context.route('**/*.supabase.co/**', (route) => route.fulfill({ json: [] }));
      await context.addInitScript(() => {
        // Legacy localStorage key must not hijack the default device.
        localStorage.setItem('nava.desktop-preview-device.v1', 'iphone-14');
        const uid = '00000000-0000-4000-8000-000000000001';
        localStorage.setItem(`nava.onboarding.v3.${uid}`, JSON.stringify({ completed: true, version: 3, answers: {}, completedAt: new Date().toISOString() }));
        const date = new Date().toLocaleDateString('en-CA');
        localStorage.setItem(`nava-growth-activities:${uid}:${date}:v1`, JSON.stringify(['checkin']));
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));

      for (const route of ['', '?demo=1#tab=today', '?demo=1#tab=today&view=calendar', '?demo=1#tab=record']) {
        if (route) await page.evaluate(() => sessionStorage.setItem('nava.review.demo.auth.v1', 'signed-in'));
        await page.goto(server.resolvedUrls.local[0] + route, { waitUntil: 'domcontentloaded' });
        await expect(page.locator(route ? '.phone-frame' : '.auth-screen')).toBeVisible({ timeout: 30000 });
        for (const [width, height] of [[1920, 1080], [1365, 1000], [901, 740], [700, 700], [1280, 600]]) {
          await page.setViewportSize({ width, height });
          await page.waitForTimeout(200);
          await expect(page.locator('.nava-preview-controls,.nava-device-selector,.nava-focus-event-simulator,.ios-system-layer')).toHaveCount(0);
          await expect(page.getByTestId('nava-preview-device-toggle')).toBeVisible();
          await expect(page.locator('#nava-device-switcher-panel')).toHaveCount(0);
          const state = await page.evaluate(() => {
            const stage = document.querySelector('.nava-app-stage');
            const rect = (selector) => {
              const r = document.querySelector(selector)?.getBoundingClientRect();
              return r ? { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom } : null;
            };
            return {
              device: stage.dataset.navaPreviewDevice,
              cutout: stage.dataset.navaPreviewCutout,
              chrome: rect('.nava-device-preview'),
              content: rect('.nava-app-stage > .phone-frame,.nava-app-stage > .auth-screen'),
              overflow: document.documentElement.scrollWidth > innerWidth,
            };
          });
          assert.equal(state.device, 'iphone-15-plus');
          assert.equal(state.cutout, 'dynamic-island');
          assert.equal(state.overflow, false);
          const { chrome, content } = state;
          assert(Math.abs(chrome.x + chrome.width / 2 - width / 2) < 1, 'Phone must be centered');
          assert(Math.abs(chrome.width / chrome.height - 430 / 932) < 0.001, 'Phone proportions changed');
          assert(chrome.x >= 20 && chrome.right <= width - 20 && chrome.y >= 20 && chrome.bottom <= height - 20, 'Phone bezel does not fit');
          for (const key of ['x', 'y', 'width', 'height']) {
            assert(Math.abs(content[key] - chrome[key]) < 1, `Content and phone mismatch: ${JSON.stringify(state)}`);
          }
          results.push({ engine, route: route || 'login', width, height, ...state });
        }
      }

      // Exercise the 6 structural tiers + 13 mini via the collapsed switcher on Home & Calendar.
      await page.setViewportSize({ width: 1440, height: 1040 });
      await page.goto(`${server.resolvedUrls.local[0]}?demo=1#tab=today`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('.option-two-home')).toBeVisible({ timeout: 30000 });
      await page.getByTestId('nava-preview-device-toggle').click();
      await expect(page.locator('#nava-device-switcher-panel')).toBeVisible();
      await expect(page.locator('.nava-device-tier-chip')).toHaveCount(6);
      await expect(page.getByTestId('nava-preview-device-select').locator('option')).toHaveCount(20);

      for (const tier of EXTREME_TIERS) {
        await page.getByTestId('nava-preview-device-select').selectOption(tier.id);
        await page.waitForTimeout(180);
        const check = await page.evaluate(() => {
          const stage = document.querySelector('.nava-app-stage');
          const frame = document.querySelector('.phone-frame')?.getBoundingClientRect();
          const header = document.querySelector('.option-two-header')?.getBoundingClientRect();
          const status = document.querySelector('.nava-device-status-bar')?.getBoundingClientRect();
          const indicator = document.querySelector('.nava-device-home-indicator');
          return {
            device: stage?.dataset.navaPreviewDevice,
            cutout: stage?.dataset.navaPreviewCutout,
            density: stage?.dataset.navaDensityTier,
            frame: frame ? { width: frame.width, height: frame.height, top: frame.top } : null,
            headerTopOffset: frame && header ? header.top - frame.top : null,
            statusBottomOffset: frame && status ? status.bottom - frame.top : null,
            hasIndicator: Boolean(indicator),
          };
        });
        assert.equal(check.device, tier.id);
        assert.equal(check.cutout, tier.cutout);
        assert.equal(check.density, tier.density);
        assert.equal(check.hasIndicator, tier.hasIndicator);
        assert(Math.abs(check.frame.width - tier.width) < 1.5, `${tier.id} width mismatch: ${JSON.stringify(check)}`);
        assert(Math.abs(check.frame.height - tier.height) < 1.5, `${tier.id} height mismatch: ${JSON.stringify(check)}`);
        assert(check.headerTopOffset >= check.statusBottomOffset + 4, `${tier.id} home header overlapped status lane: ${JSON.stringify(check)}`);
        if (engine === 'chromium' && ['iphone-se-3', 'iphone-air', 'iphone-17-pro-max'].includes(tier.id)) {
          await page.getByTestId('nava-preview-device-toggle').click();
          await page.waitForTimeout(100);
          await page.screenshot({ path: path.join(output, `${engine}-home-${tier.id}.png`) });
          await page.getByTestId('nava-preview-device-toggle').click();
        }
        results.push({ engine, mode: 'tier-home', ...check });
      }

      // Close drawer and verify query param direct selection (?device=iphone-air).
      await page.goto(`${server.resolvedUrls.local[0]}?demo=1&device=iphone-air#tab=today&view=calendar`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('.home-calendar-screen')).toBeVisible({ timeout: 30000 });
      const airCalendar = await page.evaluate(() => {
        const stage = document.querySelector('.nava-app-stage');
        const frame = document.querySelector('.phone-frame')?.getBoundingClientRect();
        const header = document.querySelector('.home-calendar-screen .home-experience-header')?.getBoundingClientRect();
        const status = document.querySelector('.nava-device-status-bar')?.getBoundingClientRect();
        return {
          device: stage?.dataset.navaPreviewDevice,
          headerTopOffset: frame && header ? header.top - frame.top : null,
          statusBottomOffset: frame && status ? status.bottom - frame.top : null,
        };
      });
      assert.equal(airCalendar.device, 'iphone-air');
      assert(airCalendar.headerTopOffset >= airCalendar.statusBottomOffset - 1, `iPhone Air calendar header entered safe lane: ${JSON.stringify(airCalendar)}`);
      results.push({ engine, mode: 'query-air-calendar', ...airCalendar });

      assert.deepEqual(errors, []);
      await context.close();

      // A physical mobile browser retains its usable edge-to-edge app canvas with zero desktop chrome/switcher.
      const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const mobilePage = await mobile.newPage();
      await mobilePage.goto(server.resolvedUrls.local[0]);
      await expect(mobilePage.locator('.auth-screen')).toBeVisible();
      await expect(mobilePage.locator('.nava-device-preview')).toBeHidden();
      await expect(mobilePage.locator('.nava-device-switcher')).toBeHidden();
      await expect(mobilePage.locator('.nava-preview-controls')).toHaveCount(0);
      await mobile.close();
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
  await writeFile(path.join(output, 'ui.json'), JSON.stringify({ results }, null, 2));
}
console.log(`Multi-iPhone desktop preview & mobile isolation passed: ${results.length} states across Chromium + WebKit.`);
