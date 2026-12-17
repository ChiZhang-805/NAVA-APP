import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { createServer } from './web-server.mjs';
import { applyProjectPublicEnv } from './project-env.mjs';

applyProjectPublicEnv(process.cwd());
const output = 'Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/auth-background';
await mkdir(output, { recursive:true });
const server = await createServer({ cacheDir:`${output}/vite-cache`, server:{ host:'127.0.0.1', port:0 }, logLevel:'silent' });
await server.listen();
const results = [];
try {
  for (const [engine, launcher] of Object.entries({ chromium, webkit })) {
    const browser = await launcher.launch();
    try {
      for (const touch of [true, false]) {
        const context = await browser.newContext({ viewport:{ width:650, height:828 }, hasTouch:touch, isMobile:touch });
        try {
          await context.route('**/*.supabase.co/**', route => route.fulfill({ json:[] }));
          const page = await context.newPage();
          await page.goto(server.resolvedUrls.local[0]);
          await page.locator('.auth-screen').waitFor();
          for (const [width,height] of [[650,828],[975,1242],[1365,900],[975,650],[390,844]]) {
            await page.setViewportSize({ width,height });
            await page.waitForTimeout(250);
            const state = await page.evaluate(() => {
              const selectors = ['.nava-app-stage','.auth-screen','.auth-backdrop'];
              const layers = selectors.map(selector => {
                const element = document.querySelector(selector);
                const style = getComputedStyle(element);
                const box = element.getBoundingClientRect();
                return { selector, texture:style.backgroundImage.includes('auth-texture'), x:box.x, y:box.y, width:box.width, height:box.height };
              });
              const simulator = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 700px)').matches;
              return { layers, simulator, pseudo:getComputedStyle(document.querySelector('.auth-screen'),'::after').content, overflow:document.documentElement.scrollWidth > innerWidth };
            });
            assert.equal(state.layers.filter(layer => layer.texture).length, 1, `${engine}/${width}: repeated wallpaper ${JSON.stringify(state)}`);
            assert.equal(state.pseudo, 'none');
            assert.equal(state.overflow, false);
            if (!state.simulator) {
              const stage = state.layers[0];
              assert(stage.texture && stage.x === 0 && stage.y === 0 && stage.width === width && stage.height >= height,
                'The single texture must cover the full browser window');
            }
            results.push({ engine,touch,width,height,...state });
            if (width === 650 || width === 975) await page.screenshot({ path:`${output}/${engine}-${touch ? 'touch' : 'mouse'}-${width}x${height}.png` });
          }
        } finally { await context.close(); }
      }
    } finally { await browser.close(); }
  }
} finally {
  await writeFile(`${output}/receipt.json`, JSON.stringify(results,null,2));
  await server.close();
}
console.log(`Auth background: ${results.length} resize/device-mode states passed; one texture per canvas.`);
