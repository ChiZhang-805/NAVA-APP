import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, webkit, expect } from "@playwright/test";
import { createServer } from "./web-server.mjs";
import { applyProjectPublicEnv } from "./project-env.mjs";

applyProjectPublicEnv(process.cwd());

const compactOnly = process.env.NAVA_NAV_COMPACT_ONLY === "1";
const output = `Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/navigation-gestures${compactOnly ? "/compact" : ""}`;
await mkdir(output, { recursive: true });
const report = { passed: false, checks: [], errors: [] };
const server = await createServer({ server: { host: "127.0.0.1", port: 0 }, logLevel: "silent" });
await server.listen();
const browsers = [];

async function assertSelector(page, tab) {
  // Include the spring's overshoot, rather than sampling the first moment it
  // crosses its destination. Lazy route mounting can schedule another layout.
  await page.waitForTimeout(650);
  const measure = () => page.locator(".bottom-nav").evaluate((nav, activeTab) => {
    const button = nav.querySelector(`[data-tab="${activeTab}"]`);
    const indicator = nav.querySelector(".nav-liquid-indicator");
    const b = button.getBoundingClientRect(), i = indicator.getBoundingClientRect();
    const a = nav.querySelector(".ai-nav-button").getBoundingClientRect();
    const style = getComputedStyle(button);
    return {
      dx: Math.abs(b.x + b.width / 2 - i.x - i.width / 2),
      dy: Math.abs(b.y + b.height / 2 - i.y - i.height / 2),
      opacity: Number(getComputedStyle(indicator).opacity),
      selectorAspectError: Math.abs(i.width - i.height),
      halo: getComputedStyle(button, "::after").content,
      border: Number.parseFloat(style.borderTopWidth),
      background: style.backgroundColor,
      width: button.offsetWidth, height: button.offsetHeight,
      buttonsOverlap: [...nav.querySelectorAll(".nav-button")].some((node, index, all) => index > 0 && all[index - 1].getBoundingClientRect().right > node.getBoundingClientRect().left + 1),
      orb: nav.querySelector(".ai-nav-button").offsetWidth,
      visibleGap: b.x < a.x ? a.left - i.right : i.left - a.right,
      labels: [...nav.querySelectorAll(".nav-button:not(.ai-nav-button) > span:last-child")].map((node) => node.textContent),
      textGap: (() => {
        const glyph = button.querySelector(".figma-nav-icon").getBoundingClientRect();
        return button.lastElementChild.getBoundingClientRect().top - glyph.bottom;
      })(),
      labelOverflows: button.lastElementChild.scrollWidth > button.clientWidth,
    };
  }, tab);
  await expect.poll(async () => {
    const current = await measure();
    return current.dx <= 1 && current.dy <= 1 && current.opacity > .99;
  }, { timeout: 1800, message: `selector must settle on ${tab} after motion` }).toBe(true);
  const geometry = await measure();
  assert.ok(geometry.dx <= 1 && geometry.dy <= 1, `selector must settle on ${tab}: ${JSON.stringify(geometry)}`);
  assert.equal(geometry.halo, "none", "selection must not stack a second ring");
  assert.equal(geometry.border, 0, "the button must not duplicate the selector border");
  assert.equal(geometry.background, "rgba(0, 0, 0, 0)");
  assert.ok(geometry.width >= 44 && geometry.height >= 44);
  assert.ok(Math.abs(geometry.width - geometry.height) <= 1, "ordinary navigation targets must stay square");
  assert.ok(geometry.selectorAspectError <= 1, "the settled selected surface must be circular, not a tall oval");
  assert.equal(geometry.buttonsOverlap, false, "all five hit targets stay disjoint");
  assert.ok(geometry.orb >= 76 && geometry.orb > geometry.width * 1.4, "preserve a proportionate AI entrance");
  assert.ok(geometry.visibleGap >= 3.9, `the visible selector must clear the central orb: ${JSON.stringify(geometry)}`);
  assert.deepEqual(geometry.labels, ["首页", "报告", "成长", "我的"]);
  assert.ok(geometry.textGap >= 2.5, "the icon and its label need a visible gap, including scaled previews");
  assert.equal(geometry.labelOverflows, false);
  assert.ok(geometry.opacity > .99);
}

try {
 for (const [engine, browserType] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await browserType.launch({ headless: true });
  browsers.push(browser);
  for (const [width, height, mode] of compactOnly ? [[320,740,"normal"]] : [[320,740,"normal"], [360,740,"normal"], [375,812,"normal"], [390,844,"normal"], [430,932,"normal"], [390,844,"scaled"], [390,844,"reduced"]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: mode === "reduced" ? "reduce" : "no-preference" });
  await context.addInitScript(() => {
    sessionStorage.setItem("nava.review.demo.auth.v1", "signed-in");
    localStorage.setItem("nava.onboarding.v3.00000000-0000-4000-8000-000000000001", JSON.stringify({ completed: true, version: 3, answers: {} }));
  });
  await context.route("**/*.supabase.co/**", (route) => route.fulfill({ json: [] }));
  const page = await context.newPage();
  page.on("pageerror", (error) => report.errors.push(error.message));
  await page.goto(`${server.resolvedUrls.local[0]}?demo=1#tab=today`, { waitUntil: "networkidle" });
  if (await page.locator(".launch-sequence").isVisible()) await page.locator(".launch-sequence").click();
  // Synthetic insets are labeled evidence, not a native-device claim.
  await page.addStyleTag({ content: `.phone-frame { --nava-system-safe-top: 54px; --nava-home-indicator-bottom: 18px; } ${mode === "scaled" ? '.phone-frame { transform: scale(.82) !important; transform-origin: top center; }' : ''}` });
  await expect(page.locator('.bottom-nav [data-tab="today"]')).toBeVisible();
  await assertSelector(page, "today");
  const prefix = `${engine}-${width}-${mode}-simulated-insets`;

  const home = page.locator('.bottom-nav [data-tab="today"]');
  const growth = page.locator('.bottom-nav [data-tab="trends"]');
  const homeBox = await home.boundingBox();
  const growthBox = await growth.boundingBox();
  assert.ok(homeBox && growthBox, "dock buttons must have geometry");
  await page.mouse.move(homeBox.x + homeBox.width / 2, homeBox.y + homeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(growthBox.x + growthBox.width / 2, growthBox.y + growthBox.height / 2, { steps: 8 });
  await expect(page.locator('.bottom-nav [data-tab="trends"]')).toHaveClass(/scrub-target/);
  await assertSelector(page, "trends");
  const liquid = await page.locator(".nav-liquid-indicator").evaluate((element) => {
    const style = getComputedStyle(element);
    return { opacity: Number(style.opacity), width: element.offsetWidth };
  });
  assert.ok(liquid.opacity > 0.8, "liquid selector must be visible during scrub");
  assert.ok(liquid.width >= 44, "liquid selector must preserve a touch-sized target");
  await page.locator(".bottom-nav").screenshot({ path: `${output}/${prefix}-scrub.png` });
  await page.mouse.up();
  await expect(page).toHaveURL(/#tab=trends$/);
  await assertSelector(page, "trends");
  await page.locator(".bottom-nav").screenshot({ path: `${output}/${prefix}-growth.png` });
  report.checks.push("dock scrub commits the highlighted tab");

  if (mode === "normal" && width === 390) {
  const zone = page.locator(".edge-back-gesture-zone");
  await expect(zone).toBeVisible();
  const zoneBox = await zone.boundingBox();
  assert.ok(zoneBox, "edge-back zone must have geometry");
  const startY = zoneBox.y + Math.min(zoneBox.height * 0.45, 360);
  await page.mouse.move(3, startY);
  await page.mouse.down();
  await page.mouse.move(122, startY + 4, { steps: 8 });
  await expect(page.locator(".phone-frame")).toHaveClass(/is-edge-back-dragging/);
  await page.waitForTimeout(160);
  const backAffordanceOpacity = Number(await page.locator(".edge-back-affordance").evaluate((element) => getComputedStyle(element).opacity));
  assert.ok(backAffordanceOpacity > 0.35, "edge-back affordance must follow gesture progress");
  await page.screenshot({ path: `${output}/${prefix}-edge-back.png` });
  await page.mouse.up();
  await expect(page).toHaveURL(/#tab=today$/, { timeout: 3000 });
  report.checks.push("left-edge swipe returns through in-app history");
  }

  for (const tab of ["record", "profile", "today", "trends", "today"]) {
    await page.locator(`.bottom-nav [data-tab="${tab}"]`).click();
    await assertSelector(page, tab);
    await expect(page.locator(`.bottom-nav [data-tab="${tab}"]`)).toHaveAttribute("aria-current", "page");
    await page.locator(".bottom-nav").screenshot({ path: `${output}/${prefix}-${tab}.png` });
  }

  // The central action gets its own single orb; the shared lens disappears
  // during a drag over it and a cancelled gesture restores the active tab.
  const h = await home.boundingBox();
  const a = await page.locator('.bottom-nav [data-tab="ai"]').boundingBox();
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2, { steps: 8 });
  await expect(page.locator('.bottom-nav [data-tab="ai"]')).toHaveClass(/scrub-target/);
  await page.waitForTimeout(200);
  assert.equal(await page.locator(".nav-liquid-indicator").evaluate((node) => Number(getComputedStyle(node).opacity)), 0);
  await page.evaluate(() => window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 1 })));
  await page.mouse.up();
  await expect(page).toHaveURL(/#tab=today$/);
  await assertSelector(page, "today");

  const activeLabel = await page.locator('.bottom-nav [data-tab="today"]').getAttribute("aria-current");
  assert.equal(activeLabel, "page", "click/keyboard semantics remain active");
  report.checks.push(`${prefix}: single aligned selector across click, drag, cancel and tab changes`);
  assert.deepEqual(report.errors, []);
  await context.close();
  }
 }
 report.passed = true;
} catch (error) {
  report.errors.push(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
} finally {
  await writeFile(`${output}/report.json`, JSON.stringify(report, null, 2));
  await Promise.all(browsers.map((browser) => browser.close()));
  await server.close();
  console.log(JSON.stringify(report));
}

