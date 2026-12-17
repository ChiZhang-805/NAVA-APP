import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, webkit, expect } from '@playwright/test';
import { createServer } from './web-server.mjs';
import { applyProjectPublicEnv } from './project-env.mjs';

const output = 'Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/ai-streaming';
await mkdir(output, { recursive: true });
applyProjectPublicEnv(process.cwd());
const server = await createServer({ server: { host: '127.0.0.1', port: 5318, strictPort: true }, logLevel: 'silent' });
await server.listen();
const report = { passed: false, scope: 'Local demo transport verifies incremental rendering, atomic completion and scroll ownership; provider streaming is covered by the Edge contract.', results: [], errors: [] };
const user = '00000000-0000-4000-8000-000000000001';

try {
  for (const [engine, type] of [['chromium', chromium], ['webkit', webkit]]) {
    const browser = await type.launch();
    try {
      for (const width of [360, 375, 390, 430]) {
        const context = await browser.newContext({ viewport: { width, height: 820 }, isMobile: true, hasTouch: true });
        await context.addInitScript(({ user }) => {
          sessionStorage.setItem('nava.review.demo.auth.v1', 'signed-in');
          localStorage.setItem(`nava.onboarding.v3.${user}`, JSON.stringify({ completed: true, version: 3, answers: {} }));
          const now = Date.now();
          localStorage.setItem(`nava-demo-conversation:${user}`, JSON.stringify(Array.from({ length: 28 }, (_, index) => ({
            id: crypto.randomUUID(),
            role: index % 2 ? 'assistant' : 'user',
            content: `用于验证滚动归属的历史消息 ${index + 1}，内容保持足够长。`,
            created_at: new Date(now - (28 - index) * 60_000).toISOString(),
          }))));
        }, { user });
        const page = await context.newPage();
        page.on('pageerror', error => report.errors.push(`${engine}-${width}: ${error.message}`));
        await page.goto('http://127.0.0.1:5318/?demo=1#tab=ai', { waitUntil: 'networkidle' });
        if (await page.locator('.launch-sequence').isVisible().catch(() => false)) await page.locator('.launch-sequence').click();
        await expect(page.locator('.chat-composer')).toBeVisible();
        const assistantsBefore = await page.locator('.chat-message-row.assistant').count();
        await page.locator('.chat-input-shell input').fill('你好呀');
        await page.locator('.chat-send-button').click();
        await expect(page.locator('.ai-streaming-row')).toBeVisible();
        await expect.poll(async () => (await page.locator('.ai-streaming-content').textContent() ?? '').trim().length, { timeout: 7000 }).toBeGreaterThan(0);
        const partial = (await page.locator('.ai-streaming-content').textContent() ?? '').trim();
        assert(partial.length > 0);
        await expect(page.locator('.ai-streaming-row')).toHaveCount(0, { timeout: 7000 });
        await expect(page.locator('.chat-message-row.assistant')).toHaveCount(assistantsBefore + 1);
        const finalText = await page.locator('.chat-message-row.assistant').last().innerText();
        assert(finalText.includes('公开演示回应'));

        await page.locator('.chat-input-shell input').fill('再说一次你好');
        await page.locator('.chat-send-button').click();
        await expect(page.locator('.ai-streaming-row')).toBeVisible();
        await page.locator('.chat-list').evaluate(list => { list.scrollTop = 0; list.dispatchEvent(new Event('scroll')); });
        const scrollTopBefore = await page.locator('.chat-list').evaluate(list => list.scrollTop);
        await expect.poll(async () => (await page.locator('.ai-streaming-content').textContent() ?? '').trim().length, { timeout: 7000 }).toBeGreaterThan(0);
        const scrollTopDuring = await page.locator('.chat-list').evaluate(list => list.scrollTop);
        assert(scrollTopDuring <= scrollTopBefore + 2, `Streaming stole scroll ownership: ${scrollTopBefore} -> ${scrollTopDuring}`);
        await expect(page.locator('.ai-streaming-row')).toHaveCount(0, { timeout: 7000 });
        const scrollTopAfter = await page.locator('.chat-list').evaluate(list => list.scrollTop);
        assert(scrollTopAfter <= scrollTopBefore + 2, `Completion stole scroll ownership: ${scrollTopBefore} -> ${scrollTopAfter}`);
        await page.screenshot({ path: `${output}/${engine}-${width}.png` });
        report.results.push({ engine, width, partialObserved: true, atomicCompletion: true, assistantDelta: 1, scrollOwnershipPreserved: true });
        await context.close();
      }
    } finally { await browser.close(); }
  }
  assert.equal(report.errors.length, 0, report.errors.join('\n'));
  report.passed = true;
} catch (error) {
  report.errors.push(error.stack ?? String(error));
} finally {
  await server.close();
  await writeFile(`${output}/report.json`, JSON.stringify(report, null, 2));
}
if (!report.passed) throw new Error(report.errors.join('\n'));
console.log(`AI streaming UI: ${report.results.length} Chromium/WebKit width cases passed.`);
