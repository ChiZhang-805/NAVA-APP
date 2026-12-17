import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium, expect } from "@playwright/test";
import { createServer } from "./web-server.mjs";
import { applyProjectPublicEnv } from "./project-env.mjs";

const root = process.cwd();
const outputDir = "Q:\\NAVA-Workspace\\App\\Build\\TestRuns\\workspace-runs\\home-companion-bubble-20261126";
const port = 5202;
const viewports = [
  { name: "360x740", width: 360, height: 740 },
  { name: "375x812", width: 375, height: 812 },
  { name: "390x844", width: 390, height: 844 },
  { name: "430x932", width: 430, height: 932 },
];

async function login(page) {
  await page.addInitScript(() => {
    const demoUserId = "00000000-0000-4000-8000-000000000001";
    localStorage.setItem(`nava.onboarding.v3.${demoUserId}`, JSON.stringify({
      completed: true,
      completedAt: new Date().toISOString(),
      version: 3,
      answers: {},
      source: "local",
    }));
  });
  await page.goto(`${baseUrl}?demo=1`, { waitUntil: "networkidle" });
  const launch = page.locator(".launch-sequence");
  if (await launch.isVisible().catch(() => false)) await launch.click();
  await page.locator('input[autocomplete="username"]').fill("13800138000");
  await page.locator('input[autocomplete="current-password"]').fill("12345678");
  await page.locator(".auth-submit").click();
  await expect(page.locator(".phone-frame")).toBeVisible();
}

async function dismissRewardIfPresent(page) {
  const reward = page.locator(".reward-celebration-layer");
  await reward.waitFor({ state: "visible", timeout: 1_500 }).catch(() => null);
  if (await reward.isVisible().catch(() => false)) await reward.locator(".reward-celebration-card > button").click();
  await reward.waitFor({ state: "hidden", timeout: 3_000 }).catch(() => null);
}

applyProjectPublicEnv(root);
await mkdir(outputDir, { recursive: true });
const server = await createServer({ root, server: { host: "127.0.0.1", port }, logLevel: "silent" });
await server.listen();
const baseUrl = server.resolvedUrls?.local[0]?.replace(/\/$/, "") ?? `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true });
const results = [];

function assertNear(actual, expected, tolerance, label) {
  if (Math.abs(actual - expected) > tolerance) throw new Error(`${label}: expected ${expected}±${tolerance}, got ${actual}`);
}

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({ locale: "zh-CN", viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    await login(page);
    await dismissRewardIfPresent(page);

    const home = page.locator(".option-two-home");
    const guidance = page.locator(".option-two-guidance");
    const mascot = page.locator(".nava-mascot");
    await expect(home).toHaveAttribute("data-home-phase", /^(dawn|day|evening|night)$/);
    await expect(home).not.toHaveAttribute("data-home-guidance", "loading");
    await expect(guidance).toBeVisible();
    await expect(guidance.locator("p")).toHaveCount(1);
    await expect(mascot).toHaveAttribute("data-context-motion", /^(wave|tail|read|sleep|lift)$/);
    const mascotImage = mascot.locator("canvas");
    await expect(mascotImage).toHaveAttribute("data-clip", /home-idle.*\.webp/);
    await expect(mascotImage).toHaveAttribute("data-ready", "true");

    const geometry = await page.evaluate(() => {
      const rect = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const box = element.getBoundingClientRect();
        return { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height };
      };
      const frame = document.querySelector(".phone-frame");
      const navButtons = [...document.querySelectorAll(".bottom-nav .nav-button")].map((element) => element.getBoundingClientRect());
      return {
        documentOverflow: document.documentElement.scrollWidth - window.innerWidth,
        frameOverflow: frame ? frame.scrollWidth - frame.clientWidth : null,
        guidance: rect(".option-two-guidance"),
        guidanceShape: rect(".option-two-guidance-shape"),
        mascotStage: rect(".option-two-life-stage"),
        guidanceCopy: (() => {
          const element = document.querySelector(".option-two-guidance > p");
          if (!element) return null;
          const style = getComputedStyle(element);
          const box = element.getBoundingClientRect();
          const lines = [...element.querySelectorAll("span")].map((line) => {
            const lineBox = line.getBoundingClientRect();
            return { text: line.textContent ?? "", width: lineBox.width, height: lineBox.height };
          });
          return { left: box.left, top: box.top, right: box.right, bottom: box.bottom, clientHeight: element.clientHeight, scrollHeight: element.scrollHeight, fontFamily: style.fontFamily, fontSize: Number.parseFloat(style.fontSize), fontWeight: Number.parseInt(style.fontWeight, 10), lineHeight: Number.parseFloat(style.lineHeight), textAlign: style.textAlign, text: element.textContent ?? "", overflow: style.overflow, lineClamp: style.webkitLineClamp, lines };
        })(),
        menuToggle: rect(".option-two-menu-toggle"),
        scores: rect(".option-two-scores"),
        navTop: navButtons.length ? Math.min(...navButtons.map((box) => box.top)) : null,
      };
    });
    if ((geometry.documentOverflow ?? 0) > 1 || (geometry.frameOverflow ?? 0) > 1) throw new Error(`${viewport.name}: home guidance overflows horizontally ${JSON.stringify(geometry)}`);
    if (!geometry.guidance || geometry.guidance.left < 0 || geometry.guidance.right > viewport.width + 1) throw new Error(`${viewport.name}: guidance is clipped ${JSON.stringify(geometry)}`);
    if (!geometry.guidanceCopy || geometry.guidanceCopy.fontSize < 15.4 || geometry.guidanceCopy.fontWeight < 600 || !/rounded|pingfang|yahei/i.test(geometry.guidanceCopy.fontFamily)) throw new Error(`${viewport.name}: guidance typography is not legible and rounded enough ${JSON.stringify(geometry.guidanceCopy)}`);
    if (geometry.guidanceCopy.textAlign !== "left") throw new Error(`${viewport.name}: guidance copy is not naturally aligned ${JSON.stringify(geometry.guidanceCopy)}`);
    if (geometry.guidanceCopy.scrollHeight > geometry.guidanceCopy.clientHeight + 1 || geometry.guidanceCopy.lineClamp !== "none") throw new Error(`${viewport.name}: guidance copy is clipped ${JSON.stringify(geometry.guidanceCopy)}`);
    const guidanceCenterY = geometry.guidance.top + geometry.guidance.height * .39;
    const guidanceCopyCenterY = (geometry.guidanceCopy.top + geometry.guidanceCopy.bottom) / 2;
    if (Math.abs(guidanceCenterY - guidanceCopyCenterY) > 3) throw new Error(`${viewport.name}: guidance copy is not vertically centered ${JSON.stringify({ guidanceCenterY, guidanceCopyCenterY })}`);
    if (!geometry.guidanceCopy.text.trim()) throw new Error(`${viewport.name}: guidance copy is empty`);
    if (geometry.guidanceCopy.lines.length > 2) throw new Error(`${viewport.name}: guidance uses more than two lines ${JSON.stringify(geometry.guidanceCopy.lines)}`);
    if (geometry.guidanceCopy.lines.length === 2) {
      const [firstLine, secondLine] = geometry.guidanceCopy.lines;
      const firstLength = [...firstLine.text.replace(/\s/gu, "")].length;
      const secondLength = [...secondLine.text.replace(/\s/gu, "")].length;
      if (Math.abs(firstLength - secondLength) > 2) throw new Error(`${viewport.name}: guidance lines are not balanced by character count ${JSON.stringify(geometry.guidanceCopy.lines)}`);
      if (Math.abs(firstLine.width - secondLine.width) > geometry.guidanceCopy.fontSize * 2.1) throw new Error(`${viewport.name}: guidance lines leave excessive blank space ${JSON.stringify(geometry.guidanceCopy.lines)}`);
    }
    if (!geometry.guidanceShape || Math.abs(geometry.guidanceShape.left - geometry.guidance.left) > 1 || Math.abs(geometry.guidanceShape.right - geometry.guidance.right) > 1 || Math.abs(geometry.guidanceShape.bottom - geometry.guidance.bottom) > 1) throw new Error(`${viewport.name}: guidance is not rendered as one integrated silhouette ${JSON.stringify(geometry)}`);
    if (!geometry.mascotStage || Math.abs((geometry.guidance.right - geometry.guidance.width * .03) - (geometry.mascotStage.left + geometry.mascotStage.width / 2)) > geometry.mascotStage.width * .28) throw new Error(`${viewport.name}: integrated guidance tail does not point toward the mascot ${JSON.stringify(geometry)}`);
    if (geometry.scores && geometry.guidance.top < geometry.scores.bottom + 8) throw new Error(`${viewport.name}: guidance overlaps the score row ${JSON.stringify(geometry)}`);
    if (geometry.scores && geometry.menuToggle) {
      const scoreCenter = (geometry.scores.top + geometry.scores.bottom) / 2;
      const menuCenter = (geometry.menuToggle.top + geometry.menuToggle.bottom) / 2;
      if (Math.abs(scoreCenter - menuCenter) > 1) throw new Error(`${viewport.name}: score row and menu are not center-aligned ${JSON.stringify({ scoreCenter, menuCenter })}`);
    }
    if (geometry.navTop != null && geometry.guidance.bottom > geometry.navTop - 8) throw new Error(`${viewport.name}: guidance collides with navigation ${JSON.stringify(geometry)}`);
    if (viewport.name === "430x932") {
      if (geometry.guidance.width < 142 || geometry.guidance.width > 224 || geometry.guidance.height < 54 || geometry.guidance.height > 112) throw new Error(`430x932 guidance does not size compactly to its copy: ${JSON.stringify(geometry.guidance)}`);
      assertNear(geometry.guidance.right, viewport.width / 2 + 4, 2, "430x932 guidance tail anchor");
      assertNear(geometry.scores.left, 18, 2, "430x932 score row left");
      assertNear(geometry.scores.top, 8, 2, "430x932 score row top");
      assertNear(geometry.scores.height, 44, 2, "430x932 score row height");
      assertNear(geometry.navTop, 811, 3, "430x932 center navigation top");
    }

    await page.screenshot({ path: path.join(outputDir, `${viewport.name}-guidance.png`) });

    if (viewport.name === "430x932") {
      await page.locator(".option-two-menu-toggle").click();
      await expect(page.locator(".option-two-side-actions")).toHaveClass(/is-open/);
      await page.waitForTimeout(420);
      const shortcutGeometry = await page.locator(".option-two-side-actions").evaluate((rail) => {
        const style = getComputedStyle(rail);
        const buttons = [...rail.querySelectorAll(".option-two-side-shortcut")].map((button) => {
          const box = button.getBoundingClientRect();
          return {
            after: getComputedStyle(button, "::after").content,
            height: box.height,
            width: box.width,
          };
        });
        return { background: style.backgroundColor, buttons, width: rail.getBoundingClientRect().width };
      });
      if (
        Math.abs(shortcutGeometry.width - 48) > 1
        || shortcutGeometry.background !== "rgba(0, 0, 0, 0)"
        || shortcutGeometry.buttons.length < 5
        || shortcutGeometry.buttons.some((button) => Math.abs(button.width - 44) > 1 || Math.abs(button.height - 44) > 1 || button.after !== "none")
      ) {
        throw new Error(`Home shortcut rail is not icon-only: ${JSON.stringify(shortcutGeometry)}`);
      }
      await page.screenshot({ path: path.join(outputDir, `${viewport.name}-shortcut-icons.png`) });
      await page.locator(".option-two-menu-toggle").click();
      await expect(page.locator(".option-two-side-actions")).toHaveClass(/is-collapsed/);
    }

    // Exercise the ephemeral bubble before its real ten-second dismissal, not after
    // screenshots, swipes and animation loading have consumed that lifetime.
    if (viewport.name === "375x812" || viewport.name === "430x932") {
      await guidance.click();
      await expect.poll(() => new URL(page.url()).hash).not.toBe("#tab=today");
      if (viewport.name === "430x932") await expect.poll(() => new URL(page.url()).hash).toContain("tab=record");
      await page.locator('.nav-button[data-tab="today"]').click();
      await expect.poll(() => new URL(page.url()).hash).toContain("tab=today");
      await expect(guidance).toHaveCount(0);
    }

    const homeBox = await home.boundingBox();
    if (!homeBox) throw new Error(`${viewport.name}: home has no swipe geometry`);
    const swipeX = homeBox.x + homeBox.width * .5;
    const swipeStartY = homeBox.y + homeBox.height * .78;
    await page.mouse.move(swipeX, swipeStartY);
    await page.mouse.down();
    await page.mouse.move(swipeX + 3, swipeStartY - Math.max(150, homeBox.height * .2), { steps: 8 });
    await page.mouse.up();
    await expect(home).toHaveAttribute("data-health-menu-open", "true");
    const healthEntries = page.locator(".option-two-health-entry");
    await expect(healthEntries).toHaveCount(6);
    await healthEntries.last().waitFor({ state: "visible" });
    await page.waitForTimeout(620);
    const expandedGeometry = await page.evaluate(() => {
      const disc = document.querySelector(".option-two-health-disc")?.getBoundingClientRect();
      const mascotStage = document.querySelector(".option-two-life-stage");
      const mascot = document.querySelector(".nava-mascot");
      const mascotImage = document.querySelector(".nava-mascot > canvas");
      const geometryFor = (element) => {
        if (!element) return null;
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height, transform: style.transform, animation: style.animationName };
      };
      const entries = [...document.querySelectorAll(".option-two-health-entry")].map((entry) => {
        const box = entry.getBoundingClientRect();
        return { centerX: box.left + box.width / 2, centerY: box.top + box.height / 2, width: box.width, height: box.height };
      });
      return { discTop: disc?.top ?? null, entries, mascotStage: geometryFor(mascotStage), mascot: geometryFor(mascot), mascotImage: geometryFor(mascotImage) };
    });
    if (expandedGeometry.discTop == null || expandedGeometry.discTop < viewport.height * .68 || expandedGeometry.discTop > viewport.height * .76) throw new Error(`${viewport.name}: expanded glass dome misses the Figma anchor ${JSON.stringify(expandedGeometry)}`);
    if (expandedGeometry.entries.some((entry) => Math.abs(entry.width - entry.height) > 1)) throw new Error(`${viewport.name}: expanded module entries are not circular ${JSON.stringify(expandedGeometry)}`);
    if (expandedGeometry.entries.some((entry, index, entries) => index > 0 && entry.centerX <= entries[index - 1].centerX)) throw new Error(`${viewport.name}: expanded module entries are not ordered along the arc ${JSON.stringify(expandedGeometry)}`);
    if (viewport.name === "430x932") {
      assertNear(expandedGeometry.mascotImage.left, expandedGeometry.mascotStage.left, 1, "430x932 expanded mascot x alignment");
      assertNear(expandedGeometry.mascotImage.top, expandedGeometry.mascotStage.top, 1, "430x932 expanded mascot y alignment");
    }
    await page.screenshot({ path: path.join(outputDir, `${viewport.name}-expanded.png`) });
    await page.waitForTimeout(500);
    await page.locator(".option-two-scores").click();
    await expect(home).toHaveAttribute("data-health-menu-open", "false");

    const preferredMotion = await mascot.getAttribute("data-context-motion");
    const mascotBox = await mascot.boundingBox();
    if (!mascotBox) throw new Error(`${viewport.name}: mascot has no interaction geometry`);
    await mascot.click({ position: { x: mascotBox.width * .5, y: mascotBox.height * .65 } });
    await expect(mascot).toHaveAttribute("data-mascot-motion", preferredMotion);
    await expect(mascotImage).toHaveAttribute("data-clip", /(?:home-|module-exercise).*\.webp/);
    await expect(mascotImage).toHaveAttribute("data-ready", "true");
    await page.screenshot({ path: path.join(outputDir, `${viewport.name}-context-motion.png`) });

    if (viewport.name === "360x740") {
      await page.waitForTimeout(10_100);
      await expect(guidance).toBeHidden();
    } else if (viewport.name === "390x844") {
      await page.locator('.nav-button[data-tab="record"]').click();
      await expect.poll(() => new URL(page.url()).hash).toContain("tab=record");
      await page.locator('.nav-button[data-tab="today"]').click();
      await expect.poll(() => new URL(page.url()).hash).toContain("tab=today");
      await expect(guidance).toHaveCount(0);
    }
    if (errors.length) throw new Error(`${viewport.name}: browser errors ${JSON.stringify(errors)}`);
    results.push({ viewport, preferredMotion, geometry, expandedGeometry });
    await context.close();
  }
  const reducedContext = await browser.newContext({ locale: "zh-CN", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const reducedPage = await reducedContext.newPage();
  await login(reducedPage);
  await dismissRewardIfPresent(reducedPage);
  const reducedMascot = reducedPage.locator(".nava-mascot");
  await expect(reducedMascot).toHaveAttribute("data-player-phase", "static");
  await expect(reducedMascot.locator("img")).toHaveAttribute("src", /home-(?:mascot|idle-poster)/);
  await reducedMascot.locator(".nava-mascot-hit-target").click();
  await expect(reducedMascot.locator("img")).toBeVisible();
  await expect(reducedMascot.locator("canvas")).toBeHidden();
  await expect(reducedMascot).toHaveAttribute("data-motion-run", "0");
  await reducedPage.screenshot({ path: path.join(outputDir, "390x844-reduced-motion.png") });
  results.push({ reducedMotion: "static fallback verified" });
  await reducedContext.close();
} finally {
  await browser.close();
  await server.close();
}

await writeFile(path.join(outputDir, "report.json"), `${JSON.stringify(results, null, 2)}\n`, "utf8");
console.log(`Home guidance and expanded-module visual verification passed at ${viewports.map((item) => item.name).join(", ")}.`);
console.log(`Evidence: ${outputDir}`);
