import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium, expect } from "@playwright/test";
import { createServer } from "./web-server.mjs";
import { applyProjectPublicEnv } from "./project-env.mjs";

const root = process.cwd();
const outputDir = "Q:\\NAVA-Workspace\\App\\Build\\TestRuns\\App-Checks\\today-todos-loading";
const port = 5226;
const userId = "00000000-0000-4000-8000-000000000001";
const viewports = [
  { name: "360x740", width: 360, height: 740 },
  { name: "375x812", width: 375, height: 812 },
  { name: "390x844", width: 390, height: 844 },
  { name: "430x932", width: 430, height: 932 },
];

applyProjectPublicEnv(root);
await mkdir(outputDir, { recursive: true });
const server = await createServer({ root, server: { host: "127.0.0.1", port }, logLevel: "silent" });
await server.listen();
const baseUrl = server.resolvedUrls?.local[0]?.replace(/\/$/, "") ?? `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true });
const report = [];

function assertContained(label, geometry) {
  if (geometry.documentOverflow > 1 || geometry.frameOverflow > 1 || geometry.pageLeft < -1 || geometry.pageRight > geometry.viewportWidth + 1) {
    throw new Error(`${label}: page overflow ${JSON.stringify(geometry)}`);
  }
}

async function swipeTodoCards(page, forward = true) {
  const rect = await page.locator(".today-todo-card-carousel").boundingBox();
  if (!rect) throw new Error("Today to-do card carousel has no swipe geometry");
  const session = await page.context().newCDPSession(page);
  // Keep the reverse gesture away from the viewport edge so mobile browsers
  // do not interpret it as history navigation instead of carousel panning.
  const start = rect.x + rect.width * (forward ? .9 : .24);
  const end = rect.x + rect.width * (forward ? .1 : .92);
  const y = rect.y + Math.min(rect.height * .52, 220);
  try {
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: start, y }] });
    for (let step = 1; step <= 12; step += 1) {
      await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: start + (end - start) * step / 12, y }] });
      await new Promise((resolve) => setTimeout(resolve, 18));
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } finally {
    await session.detach();
  }
}

async function assertDurationPopoverContained(page, field, label) {
  const geometry = await page.evaluate((durationField) => {
    const trigger = document.querySelector(`[data-duration-field="${durationField}"]`)?.getBoundingClientRect();
    const popup = document.querySelector(".duration-unit-popover")?.getBoundingClientRect();
    const card = document.querySelector(".today-todo-compose")?.getBoundingClientRect();
    const submit = document.querySelector(".today-todo-submit")?.getBoundingClientRect();
    const steps = document.querySelector(".today-todo-steps");
    return trigger && popup && card && submit && steps ? {
      trigger: trigger.toJSON(), popup: popup.toJSON(), card: card.toJSON(), submit: submit.toJSON(),
      stepsVisibility: getComputedStyle(steps).visibility, stepsOpacity: getComputedStyle(steps).opacity,
    } : null;
  }, field);
  if (!geometry || geometry.popup.top < geometry.trigger.bottom + 5 || geometry.popup.top < geometry.card.top - 1
    || geometry.popup.left < geometry.card.left - 1 || geometry.popup.right > geometry.card.right + 1
    || geometry.popup.bottom > geometry.submit.top || geometry.stepsVisibility !== "visible" || geometry.stepsOpacity !== "1") {
    throw new Error(`${label}: duration popover must remain contained without hiding the detailed steps ${JSON.stringify(geometry)}`);
  }
  return geometry;
}

async function dismissLaunchAndReward(page) {
  const launch = page.locator(".launch-sequence");
  if (await launch.isVisible().catch(() => false)) await launch.click();
  const reward = page.locator(".reward-celebration-layer");
  if (await reward.isVisible().catch(() => false)) await reward.locator("button").first().click();
}

try {
  const loadingContext = await browser.newContext({ locale: "zh-CN", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const loadingPage = await loadingContext.newPage();
  await loadingPage.goto(`${baseUrl}?demo=1`, { waitUntil: "domcontentloaded" });
  await dismissLaunchAndReward(loadingPage);
  await expect(loadingPage.locator('.auth-screen')).toBeVisible();
  await expect(loadingPage.locator(".nava-loading-scene")).toHaveCount(0);
  const loadingGeometry = await loadingPage.locator('.auth-screen').evaluate((element) => {
    const box = element.getBoundingClientRect();
    return {
      top: box.top,
      bottom: box.bottom,
      height: box.height,
      viewportHeight: window.innerHeight,
      horizontalOverflow: element.scrollWidth - element.clientWidth,
    };
  });
  if (loadingGeometry.top < -1 || loadingGeometry.bottom > loadingGeometry.viewportHeight + 1 || loadingGeometry.horizontalOverflow > 1) {
    throw new Error(`signed-out entry must fill the current viewport: ${JSON.stringify(loadingGeometry)}`);
  }
  await loadingPage.screenshot({ path: path.join(outputDir, "loading-390x844.png") });
  report.push({ mode: "signed-out-entry", loadingGeometry, standaloneLoadingScene: false });
  await loadingContext.close();

  const journalContext = await browser.newContext({ locale: "zh-CN", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await journalContext.addInitScript(({ userId: demoUserId }) => {
    sessionStorage.setItem("nava.review.demo.auth.v1", "signed-in");
    localStorage.setItem(`nava.onboarding.v3.${demoUserId}`, JSON.stringify({ completed: true, completedAt: new Date().toISOString(), version: 3, answers: {}, source: "local" }));
  }, { userId });
  const journalPage = await journalContext.newPage();
  await journalPage.addLocatorHandler(journalPage.locator(".completion-celebration-layer"), async () => {
    await journalPage.frameLocator(".completion-celebration-layer iframe").getByRole("button", { name: /Continue|继续/ }).click();
  });
  let releaseJournal;
  const journalPaused = new Promise((resolve) => { releaseJournal = resolve; });
  await journalPage.route("**/journal/js/app.js*", async (route) => {
    await journalPaused;
    await route.continue();
  });
  await journalPage.goto(`${baseUrl}?demo=1#tab=record&module=mood`, { waitUntil: "domcontentloaded" });
  const journalLaunch = journalPage.locator(".launch-sequence");
  if (await journalLaunch.isVisible().catch(() => false)) await journalLaunch.click();
  await expect(journalPage.locator(".journal-experience.is-staged iframe")).toBeAttached();
  await expect(journalPage.locator(".option-two-home")).toBeVisible();
  await expect(journalPage.locator(".journal-experience, [data-page-skeleton]").filter({ visible: true })).toHaveCount(0);
  await journalPage.screenshot({ path: path.join(outputDir, "journal-waiting-on-home-390x844.png"), timeout: 3000 });
  releaseJournal();
  await expect(journalPage.locator(".journal-experience iframe")).toBeVisible();
  report.push({ mode: "journal-ready-navigation", standaloneLoadingScene: false });
  await journalContext.close();

  for (const locale of process.argv.includes('--loading-only') ? [] : ["zh", "en"]) {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        locale: locale === "zh" ? "zh-CN" : "en-US",
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: true,
        hasTouch: true,
        timezoneId: "Asia/Shanghai",
      });
      await context.addInitScript(({ userId: demoUserId, language }) => {
        sessionStorage.setItem("nava.review.demo.auth.v1", "signed-in");
        localStorage.setItem("nava.locale", language);
        localStorage.setItem(`nava.onboarding.v3.${demoUserId}`, JSON.stringify({ completed: true, completedAt: new Date().toISOString(), version: 3, answers: {}, source: "local" }));
        class MockSpeechRecognition {
          continuous = false; interimResults = false; lang = ""; onresult = null; onerror = null; onend = null;
          start() { window.setTimeout(() => this.onresult?.({ results: [{ 0: { transcript: language === "zh" ? "完成一次48分钟的有氧跑" : "run for 48 minutes" }, isFinal: true, length: 1 }], resultIndex: 0 }), 20); }
          stop() { this.onend?.(); }
          abort() { this.onend?.(); }
        }
        Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: MockSpeechRecognition });
        Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: MockSpeechRecognition });
      }, { userId, language: locale });
      const page = await context.newPage();
      await page.addLocatorHandler(page.locator(".completion-celebration-layer"), async () => {
        await page.frameLocator(".completion-celebration-layer iframe").getByRole("button", { name: /Continue|继续/ }).click();
      });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      await page.goto(`${baseUrl}?demo=1#tab=today`, { waitUntil: "networkidle" });
      await dismissLaunchAndReward(page);
      await expect(page.locator(".option-two-home")).toBeVisible();
      await page.locator(".option-two-menu-toggle").click();
      await expect(page.locator('[data-home-shortcut="shop"]')).toBeVisible();
      await expect(page.locator('[data-home-shortcut="today-todos"]')).toBeVisible();
      await expect(page.locator('[data-home-shortcut="admin"]')).toHaveCount(0);
      await page.locator('[data-home-shortcut="today-todos"]').click();
      const todoPage = page.locator("[data-today-todo-page]");
      await expect(todoPage).toBeVisible();
      await expect(page.locator(".bottom-nav")).toHaveCount(0);
      await expect(page.locator(".today-todo-header h1")).toHaveText(locale === "zh" ? "今日待办" : "Today's to-do");
      await expect(page.locator(".today-todo-header")).not.toContainText(/NAVA TODAY/i);
      await expect(page.locator(".today-todo-header .home-experience-back")).toBeVisible();
      await expect(page.locator(".today-todo-intro p")).toHaveCount(0);
      await expect(page.locator(".today-todo-empty p")).toHaveCount(0);
      await expect(page.locator(".today-todo-empty")).toContainText(locale === "zh" ? "这一天还没有待办" : "Nothing here yet");
      const estimateButton = page.locator(".today-todo-compose-heading button");
      await expect(estimateButton).toBeDisabled();

      const carouselGeometry = await page.evaluate(() => {
        const carousel = document.querySelector(".today-todo-card-carousel");
        const cards = [...document.querySelectorAll(".today-todo-card-carousel > .today-todo-compose, .today-todo-card-carousel > .today-todo-list-section")];
        return carousel ? {
          overflowX: getComputedStyle(carousel).overflowX,
          snap: getComputedStyle(carousel).scrollSnapType,
          width: carousel.getBoundingClientRect().width,
          height: carousel.getBoundingClientRect().height,
          cardHeights: cards.map((card) => card.getBoundingClientRect().height),
          cardWidths: cards.map((card) => card.getBoundingClientRect().width),
        } : null;
      });
      if (!carouselGeometry || carouselGeometry.overflowX !== "auto" || !carouselGeometry.snap.includes("x")
        || carouselGeometry.cardHeights.length !== 2 || carouselGeometry.cardHeights.some((height) => Math.abs(height - carouselGeometry.height) > 1)
        || carouselGeometry.cardWidths.some((width) => Math.abs(width - carouselGeometry.width) > 1)) {
        throw new Error(`${locale}-${viewport.name}: to-do panels are not equal-height horizontal pages ${JSON.stringify(carouselGeometry)}`);
      }
      await expect(page.locator(".today-todo-card-pagination button")).toHaveCount(2);
      await expect(page.locator(".today-todo-card-pagination button").nth(0)).toHaveAttribute("aria-selected", "true");
      const entryGeometry = await page.evaluate(() => {
        const title = document.querySelector(".today-todo-draft input")?.getBoundingClientRect();
        const duration = document.querySelector(".today-todo-duration")?.getBoundingClientRect();
        const steps = document.querySelector(".today-todo-steps textarea")?.getBoundingClientRect();
        const voice = document.querySelector(".today-todo-submit.is-voice")?.getBoundingClientRect();
        const card = document.querySelector(".today-todo-compose")?.getBoundingClientRect();
        const pagination = document.querySelector(".today-todo-card-pagination")?.getBoundingClientRect();
        const page = document.querySelector(".today-todo-page")?.getBoundingClientRect();
        return title && duration && steps && voice && card && pagination && page ? {
          title: title.toJSON(), duration: duration.toJSON(), steps: steps.toJSON(), voice: voice.toJSON(), card: card.toJSON(), pagination: pagination.toJSON(), page: page.toJSON(),
        } : null;
      });
      if (!entryGeometry || entryGeometry.title.height < 41 || entryGeometry.title.height > 50
        || entryGeometry.duration.top - entryGeometry.title.bottom > 14 || entryGeometry.duration.top < entryGeometry.title.bottom
        || entryGeometry.steps.top - entryGeometry.duration.bottom > 36 || entryGeometry.steps.top < entryGeometry.duration.bottom
        || entryGeometry.steps.height < 67
        || entryGeometry.voice.top - entryGeometry.steps.bottom > 14 || entryGeometry.voice.top < entryGeometry.steps.bottom
        || entryGeometry.card.bottom - entryGeometry.voice.bottom > 20
        || entryGeometry.card.bottom > entryGeometry.pagination.top + 1 || entryGeometry.pagination.bottom > entryGeometry.page.bottom) {
        throw new Error(`${locale}-${viewport.name}: entry card height or carousel pagination spacing is incorrect ${JSON.stringify(entryGeometry)}`);
      }
      if (locale === "zh" && viewport.name === "390x844") await page.screenshot({ path: path.join(outputDir, "zh-390x844-entry-carousel.png") });
      await swipeTodoCards(page, true);
      await expect.poll(() => page.locator(".today-todo-card-carousel").evaluate((element) => element.scrollLeft / element.clientWidth)).toBeGreaterThan(.8);
      await expect(page.locator(".today-todo-card-pagination button").nth(1)).toHaveAttribute("aria-selected", "true");

      const geometry = await todoPage.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const frame = document.querySelector(".phone-frame");
        return {
          viewportWidth: window.innerWidth,
          pageLeft: box.left,
          pageRight: box.right,
          documentOverflow: document.documentElement.scrollWidth - window.innerWidth,
          frameOverflow: frame ? frame.scrollWidth - frame.clientWidth : 0,
          scrollHeight: element.scrollHeight,
          clientHeight: element.clientHeight,
        };
      });
      assertContained(`${locale}-${viewport.name}`, geometry);
      if (geometry.scrollHeight > geometry.clientHeight + 1) throw new Error(`${locale}-${viewport.name}: empty to-do page is not one screen ${JSON.stringify(geometry)}`);
      const emptyGeometry = await page.evaluate(() => {
        const empty = document.querySelector(".today-todo-empty");
        const emptyTitle = document.querySelector(".today-todo-empty strong");
        const emptyIcon = document.querySelector(".today-todo-empty svg");
        const list = document.querySelector(".today-todo-list-section");
        const selection = document.querySelector(".today-todo-list-section > header button");
        if (!empty || !emptyTitle || !emptyIcon || !list || !selection) return null;
        const emptyRect = empty.getBoundingClientRect();
        const listRect = list.getBoundingClientRect();
        const contentCenter = (emptyIcon.getBoundingClientRect().top + emptyTitle.getBoundingClientRect().bottom) / 2;
        return {
          centeredDelta: Math.abs(contentCenter - (emptyRect.top + emptyRect.bottom) / 2),
          listHeight: listRect.height,
          selectionBackground: getComputedStyle(selection).backgroundColor,
        };
      });
      if (!emptyGeometry || emptyGeometry.centeredDelta > 10 || emptyGeometry.selectionBackground !== "rgba(0, 0, 0, 0)") {
        throw new Error(`${locale}-${viewport.name}: empty state is not centered or selection action is not bare ${JSON.stringify(emptyGeometry)}`);
      }

      await swipeTodoCards(page, false);
      await expect.poll(() => page.locator(".today-todo-card-carousel").evaluate((element) => element.scrollLeft / element.clientWidth)).toBeLessThan(.2);
      await expect(page.locator(".today-todo-card-pagination button").nth(0)).toHaveAttribute("aria-selected", "true");

      const voiceButton = page.locator(".today-todo-submit.is-voice");
      await expect(voiceButton).toContainText(locale === "zh" ? "和小猫说说今天想做的事" : "Tell the cat what you want to do");
      await voiceButton.click();
      await expect(page.locator(".today-todo-draft input")).toHaveValue(locale === "zh" ? "完成一次48分钟的有氧跑" : "run for 48 minutes");
      await expect(page.locator('[data-duration-field="minutes"] strong')).toHaveText("48");
      await expect(page.locator(".today-todo-duration > small")).toContainText(locale === "zh" ? "已识别句中时长" : "Duration found in task");
      await page.locator(".today-todo-draft input").fill("");
      await page.locator('[data-duration-field="minutes"]').click();
      await page.getByRole("listbox", { name: locale === "zh" ? "分钟" : "Minutes" }).getByRole("option", { name: "00", exact: true }).click();
      await expect(voiceButton).toBeVisible();

      const title = `${locale === "zh" ? "整理明天资料" : "Prepare tomorrow's notes"} ${viewport.name}`;
      await page.locator(".today-todo-draft input").fill(title);
      await page.locator(".today-todo-steps textarea").fill(locale === "zh" ? "先整理资料，再列出明天要确认的三项内容。" : "Gather the notes, then list the three items to confirm tomorrow.");
      await expect(estimateButton).toBeEnabled();
      await expect(page.locator(".today-todo-duration-trigger")).toHaveCount(3);
      const durationGeometry = await page.locator(".today-todo-duration-trigger").evaluateAll((triggers) => triggers.map((trigger) => {
        const number = trigger.querySelector("strong")?.getBoundingClientRect();
        const unit = trigger.querySelector("small")?.getBoundingClientRect();
        return { number: number?.toJSON() ?? null, unit: unit?.toJSON() ?? null, svgCount: trigger.querySelectorAll("svg").length };
      }));
      if (durationGeometry.some(({ number, unit, svgCount }) => !number || !unit || svgCount !== 0 || number.left >= unit.left)) {
        throw new Error(`${locale}-${viewport.name}: duration fields did not keep number left and unit right ${JSON.stringify(durationGeometry)}`);
      }
      await page.locator('[data-duration-field="minutes"]').click();
      await expect(page.locator('[data-duration-initial="true"]')).toHaveAttribute("aria-label", locale === "zh" ? "分钟" : "Minutes");
      await expect(page.locator(".duration-wheel-overlay")).toHaveCount(0);
      const inlineGeometry = await assertDurationPopoverContained(page, "minutes", `${locale}-${viewport.name}:minutes`);
      if (Math.abs((inlineGeometry.trigger.left + inlineGeometry.trigger.right) / 2 - (inlineGeometry.popup.left + inlineGeometry.popup.right) / 2) > 1) throw new Error(`${locale}-${viewport.name}: duration menu is not centered to the selected field ${JSON.stringify(inlineGeometry)}`);
      if (locale === "zh" && viewport.name === "390x844") await page.screenshot({ path: path.join(outputDir, "zh-390x844-duration-inline.png") });
      await page.getByRole("listbox", { name: locale === "zh" ? "分钟" : "Minutes" }).getByRole("option", { name: "02", exact: true }).click();
      await page.locator('[data-duration-field="hours"]').click();
      await assertDurationPopoverContained(page, "hours", `${locale}-${viewport.name}:hours`);
      await page.getByRole("listbox", { name: locale === "zh" ? "小时" : "Hours" }).getByRole("option", { name: "01", exact: true }).click();
      await page.locator('[data-duration-field="seconds"]').click();
      await assertDurationPopoverContained(page, "seconds", `${locale}-${viewport.name}:seconds`);
      await page.getByRole("listbox", { name: locale === "zh" ? "秒钟" : "Seconds" }).getByRole("option", { name: "03", exact: true }).click();
      await page.locator('.today-todo-submit').click();
      await swipeTodoCards(page, true);
      await expect.poll(() => page.locator(".today-todo-card-carousel").evaluate((element) => element.scrollLeft / element.clientWidth)).toBeGreaterThan(.8);
      const row = page.locator(".today-todo-items article", { hasText: title });
      await expect(row).toBeVisible();
      await expect(row).toContainText(locale === "zh" ? "1小时 2分钟 3秒" : "1 h 2 m 3 s");
      await row.locator(".today-todo-check").click();
      await expect(row).toHaveClass(/is-completed/);
      for (const extraTitle of [
        `${locale === "zh" ? "确认明天会议资料" : "Review tomorrow's meeting notes"} ${viewport.name}`,
        `${locale === "zh" ? "完成晚间拉伸" : "Finish evening stretches"} ${viewport.name}`,
        `${locale === "zh" ? "整理书桌和文件" : "Tidy the desk and files"} ${viewport.name}`,
        `${locale === "zh" ? "准备明早的早餐" : "Prepare tomorrow's breakfast"} ${viewport.name}`,
        `${locale === "zh" ? "给家人回个电话" : "Call the family back"} ${viewport.name}`,
      ]) {
        await swipeTodoCards(page, false);
        await expect.poll(() => page.locator(".today-todo-card-carousel").evaluate((element) => element.scrollLeft / element.clientWidth)).toBeLessThan(.2);
        await page.locator(".today-todo-draft input").fill(extraTitle);
        await page.locator(".today-todo-submit").click();
        await expect(page.locator(".today-todo-items article", { hasText: extraTitle })).toBeAttached();
      }
      await swipeTodoCards(page, true);
      await expect.poll(() => page.locator(".today-todo-card-carousel").evaluate((element) => element.scrollLeft / element.clientWidth)).toBeGreaterThan(.8);
      const itemHeightsBeforeSelection = await page.locator(".today-todo-items article").evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));
      await page.locator(".today-todo-list-section > header button").click();
      await expect(page.locator(".today-todo-selection-actions")).toBeVisible();
      const selectionGeometry = await page.evaluate(() => {
        const list = document.querySelector(".today-todo-items");
        const rows = [...document.querySelectorAll(".today-todo-items article")].map((item) => item.getBoundingClientRect().height);
        return list ? {
          rows,
          overflowY: getComputedStyle(list).overflowY,
          scrollable: list.scrollHeight > list.clientHeight,
          scrollbarWidth: list.offsetWidth - list.clientWidth,
        } : null;
      });
      if (!selectionGeometry || selectionGeometry.overflowY !== "auto" || selectionGeometry.rows.length !== itemHeightsBeforeSelection.length
        || selectionGeometry.rows.some((height, index) => height < 64 || Math.abs(height - itemHeightsBeforeSelection[index]) > 1)) {
        throw new Error(`${locale}-${viewport.name}: selection mode changed row height or failed to keep an internal scroll region ${JSON.stringify({ itemHeightsBeforeSelection, selectionGeometry })}`);
      }
      if (locale === "zh" && viewport.name === "390x844") {
        await page.screenshot({ path: path.join(outputDir, "zh-390x844-selection-mode.png") });
      }
      await page.locator(".today-todo-list-section > header button").click();
      await expect(page.locator(".today-todo-selection-actions")).toHaveCount(0);
      const populatedGeometry = await todoPage.evaluate((element) => {
        const list = element.querySelector(".today-todo-list-section")?.getBoundingClientRect();
        return { scrollHeight: element.scrollHeight, clientHeight: element.clientHeight, list: list?.toJSON() ?? null, bottom: element.getBoundingClientRect().bottom };
      });
      if (populatedGeometry.scrollHeight > populatedGeometry.clientHeight + 1 || !populatedGeometry.list || populatedGeometry.list.bottom > populatedGeometry.bottom + 1) {
        throw new Error(`${locale}-${viewport.name}: populated to-do page must remain within its canvas ${JSON.stringify(populatedGeometry)}`);
      }
      await page.screenshot({ path: path.join(outputDir, `${locale}-${viewport.name}-today-todos.png`), fullPage: true });

      await page.reload({ waitUntil: "networkidle" });
      await dismissLaunchAndReward(page);
      await expect(page.locator("[data-today-todo-page]")).toBeVisible();
      await expect(page.locator(".today-todo-items article", { hasText: title })).toHaveClass(/is-completed/);
      await page.locator(".today-todo-header .home-experience-back").click();
      await expect(page.locator(".option-two-home")).toBeVisible();
      const actionableErrors = errors.filter((message) => !/ERR_NETWORK_IO_SUSPENDED|ERR_ABORTED/.test(message));
      if (actionableErrors.length) throw new Error(`${locale}-${viewport.name}: browser errors ${JSON.stringify(actionableErrors)}`);
      report.push({ locale, viewport: viewport.name, geometry, persisted: true });
      await context.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}

await writeFile(path.join(outputDir, "report.json"), JSON.stringify(report, null, 2));
console.log(`Today to-do and loading UI verification passed (${report.length} scenarios).`);
