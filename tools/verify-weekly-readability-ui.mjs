// Local, explicitly demo-only layout fixtures. No claim of live AI verification.
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, webkit, expect } from "@playwright/test";
import { createServer } from "./web-server.mjs";
import { applyProjectPublicEnv } from "./project-env.mjs";

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
applyProjectPublicEnv(process.cwd());
const engine = process.env.NAVA_LAYOUT_ENGINE === "webkit" ? "webkit" : "chromium";
const output = path.join(workspaceRoot, "Build/TestRuns/App-Checks/weekly-readability" + (engine === "webkit" ? "-webkit" : ""));
await mkdir(output, { recursive: true });
await writeFile(`${output}/report.json`, JSON.stringify({ passed: false }));
const server = await createServer({ server: { host: "127.0.0.1", port: 5236, strictPort: true }, logLevel: "silent" });
await server.listen();
const browser = await (engine === "webkit" ? webkit : chromium).launch({ headless: true });
const results = [];
try {
  for (const [width, height] of [[320, 568], [360, 740], [375, 812], [390, 844], [430, 932]]) {
    const context = await browser.newContext({ locale: "zh-CN", viewport: { width, height }, reducedMotion: "reduce", timezoneId: "Asia/Shanghai" });
    try {
      await context.addInitScript(() => {
        sessionStorage.setItem("nava.review.demo.auth.v1", "signed-in");
        localStorage.setItem("nava.onboarding.v3.00000000-0000-4000-8000-000000000001", JSON.stringify({ completed: true, version: 3, answers: {} }));
      });
      const page = await context.newPage();
      await page.addLocatorHandler(page.locator(".completion-celebration-layer"), async () => {
        await page.frameLocator(".completion-celebration-layer iframe").getByRole("button", { name: /Continue|继续/ }).click();
      });
      page.setDefaultTimeout(15000);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      // A fixed local QA clock keeps recorded and missing weeks deterministic.
      await page.clock.setFixedTime(new Date("2026-09-30T12:00:00+08:00"));
      const open = async (fixture = true, locale = "zh") => {
        await page.addInitScript((value) => localStorage.setItem("nava.locale", value), locale);
        await page.goto(`http://127.0.0.1:5236/?demo=1${fixture ? "&qa=weekly-ai" : ""}#tab=record`, { waitUntil: "domcontentloaded" });
        if (await page.locator(".launch-sequence").isVisible()) await page.locator(".launch-sequence").click();
        await expect(page.locator('[data-health-explorer]')).toHaveAttribute('data-category', 'all');
        await expect(page.locator(".weekly-period-controls strong")).toHaveText("2026-09-21 — 2026-09-27");
        await expect(page.locator(".weekly-period-controls button").last()).toBeDisabled();
        await expect(page.locator(".weekly-insight-mascot")).toHaveCount(0);
      };
      await open();
      await expect(page.locator(".weekly-insight-copy")).toHaveAttribute("data-available-insights", "5");
      const measure = async (state) => {
        const data = await page.locator(".weekly-health-report").evaluate((report) => {
          const box = (node) => { const r = node.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
          const font = (node) => parseFloat(getComputedStyle(node).fontSize);
          const card = report.querySelector(".weekly-insight-card");
          const text = [...card.querySelectorAll("p, li > span")].filter((node) => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden");
          const chart = report.querySelector(".weekly-trend-card");
          const svg = chart.querySelector("svg[role=img]") ?? chart.querySelector(".line-trend-chart svg, .weekly-radar-chart svg");
          const svgText = [...chart.querySelectorAll(".trend-date, .trend-value, .weekly-radar-caption, .weekly-radar-score")];
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            reportOverflow: report.scrollWidth - report.clientWidth,
            chart: box(chart), svg: svg ? box(svg) : null,
            scoreCards: report.querySelectorAll(".weekly-score-card").length,
            shadows: [chart, card].map(node => getComputedStyle(node).boxShadow),
            posterIconOnly: card.querySelector("header button")?.textContent.trim() === "",
            chartText: svgText.map((node) => ({ ...box(node), font: font(node), kind: node.classList.contains("trend-date") ? "date" : "value" })),
            card: box(card), mascot: card.querySelector(".weekly-insight-mascot") ? box(card.querySelector(".weekly-insight-mascot")) : null,
            text: text.map((node) => {
              const range = document.createRange();
              range.selectNodeContents(node);
              return { ...box(node), font: font(node), bullet: Boolean(node.closest("li")), lines: range.getClientRects().length, clipped: node.scrollHeight > node.clientHeight + 1 || node.scrollWidth > node.clientWidth + 1 };
            }),
            date: font(report.querySelector(".weekly-period-controls strong")),
            heading: font(chart.querySelector("header strong")),
          };
        });
        assert(data.overflow <= 1 && data.reportOverflow <= 1, `${width}/${state}: horizontal overflow`);
        assert.equal(data.scoreCards, 0, `${width}/${state}: obsolete weekly stats card must be absent`);
        assert.deepEqual(data.shadows, ["none", "none"]);
        assert(data.posterIconOnly);
        assert(data.chart.height >= 175, `${width}/${state}: chart did not reclaim the removed stats height`);
        assert(data.date >= 13);
        for (const item of data.text) {
          assert(item.font >= (item.bullet ? 12.5 : 14) && !item.clipped, `${width}/${state}: text is too small or clipped ${JSON.stringify(item)}`);
          if (item.bullet && state !== "empty") assert.equal(item.lines, 1, `${width}/${state}: weekly AI point must remain on one line`);
          assert(item.left >= data.card.left - 1 && item.right <= data.card.right + 1 && item.bottom <= data.card.bottom + 1, `${width}/${state}: text outside card ${JSON.stringify({ item, card: data.card, mascot: data.mascot })}`);
        }
        for (const label of data.chartText) assert(label.left >= data.chart.left && label.right <= data.chart.right && label.top >= data.chart.top && label.bottom <= data.chart.bottom, `${width}/${state}: chart label outside card`);
        const dateLabels = data.chartText.filter((label) => label.kind === "date").sort((left, right) => left.left - right.left);
        for (let index = 1; index < dateLabels.length; index += 1) {
          assert(dateLabels[index - 1].right + 1 <= dateLabels[index].left, `${width}/${state}: chart dates overlap`);
        }
        results.push({ width, height, state, ...data });
      };
      await measure("populated-trend");
      const visible = await page.locator(".weekly-ai-summary-list li").count();
      assert.equal(visible, 5, "Populated weekly reports must show five insights");
      const insightText = await page.locator(".weekly-ai-summary-list li span").allTextContents();
      assert(insightText.every((text) => /^\p{Script=Han}{14}$/u.test(text)), `${width}: every Chinese insight must be fourteen Han characters`);
      await expect(page.locator(".weekly-trend-card > header strong")).toHaveCSS("font-size", "16px");
      if (height >= 812) {
        const fits = await page.locator(".weekly-insight-card").evaluate((card) =>
          card.getBoundingClientRect().bottom <= card.closest(".health-explorer-weekly-content").getBoundingClientRect().bottom + 1
        );
        assert(fits, `${width}: weekly report must fit on its first screen`);
      }
      await page.screenshot({ path: `${output}/${width}-populated-top.png` });
      await page.locator(".weekly-ai-summary-list li").last().scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${output}/${width}-populated-insights.png` });
      const footerClear = await page.locator(".weekly-insight-card").evaluate((card) => {
        const main = card.closest(".health-explorer-weekly-content");
        if (main) main.scrollTop = main.scrollHeight;
        const cardBottom = card.getBoundingClientRect().bottom;
        const navTop = document.querySelector(".bottom-nav").getBoundingClientRect().top;
        return { clear: cardBottom <= navTop, cardBottom, navTop, scrollTop: main?.scrollTop ?? 0, scrollHeight: main?.scrollHeight ?? 0, clientHeight: main?.clientHeight ?? 0, mainClass: main?.className ?? "", paddingBottom: main ? getComputedStyle(main).paddingBottom : "" };
      });
      assert(footerClear.clear, `${width}: report cannot scroll clear of navigation ${JSON.stringify(footerClear)}`);
      await expect(page.locator(".weekly-ai-summary-list").getByRole("button")).toHaveCount(0);
      await expect(page.locator(".weekly-ai-summary-list svg")).toHaveCount(0);
      await page.getByRole("button", { name: "分享节律海报" }).click();
      const poster = page.getByRole("dialog", { name: "分享前确认" });
      await expect(poster.getByRole("img", { name: "即将分享的完整海报" })).toBeVisible();
      await expect(poster.getByRole("button", { name: "确认并分享 / 保存" })).toBeEnabled();
      await page.screenshot({ path: `${output}/${width}-poster.png` });
      await poster.getByRole("button", { name: "关闭分享预览" }).click();
      await page.locator(".weekly-chart-switch").click();
      await expect(page.locator(".weekly-radar-caption")).toHaveCount(6);
      await measure("populated-radar");
      await page.screenshot({ path: `${output}/${width}-radar.png` });
      await open(false);
      for (let i = 0; i < 8; i++) await page.getByRole("button", { name: "上一周", exact: true }).click();
      await expect(page.locator(".weekly-trajectory-placeholder-day")).toHaveCount(7);
      await expect(page.locator(".weekly-ai-summary-list li")).toHaveCount(3);
      await expect(page.locator(".weekly-insight-card header")).toContainText("AI 周节律洞察");
      await measure("empty");
      await page.screenshot({ path: `${output}/${width}-empty.png` });
      await open(true, "en");
      await expect(page.locator(".weekly-insight-copy")).toHaveAttribute("data-available-insights", "5");
      await measure("english");
      await page.screenshot({ path: `${output}/${width}-english.png` });
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
  await writeFile(`${output}/report.json`, JSON.stringify({ passed: true, engine, results }, null, 2));
  console.log("Weekly readability: populated, empty, radar, English and share preview passed at five viewports.");
} finally { await browser.close(); await server.close(); }
