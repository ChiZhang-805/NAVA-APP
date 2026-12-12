import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { completionSceneForReward } from "../src/services/rewardPresentation.ts";
import { journalGrowthTargets, isMissingGrowthRpc } from "../src/services/growthRewardContract.ts";

test("all category actors remain reachable across eight installed completion backgrounds", () => {
  const window: { NavaCompletionScenes?: { choose: (record: object, hour: number) => string; assetSources: (scene: string) => string[]; scenes: Record<string, { cat?: string; inkDuration?: number; actorMotion?: string; zh?: string }> } } = {};
  vm.runInNewContext(readFileSync("apps/web-mobile/public/journal/js/completion-scene.js", "utf8"), { window });
  const api = window.NavaCompletionScenes!;
  assert.equal(Object.keys(api.scenes).length, 9);
  for (const key of ["mood", "nutrition", "exercise", "face", "sleep", "focus", "task", "ai", "checkin", "share", "goal"]) {
    assert.equal(api.choose({ eventKey: `today:${key}` }, 12), completionSceneForReward(`today:${key}`, 12));
  }
  assert.equal(api.choose({ category: "focus", data: { task: "编程" } }, 12), "03");
  assert.equal(api.choose({ category: "focus", data: { task: "阅读" } }, 12), "02");
  assert.equal(api.choose({}, 22), "09");assert.equal(api.choose({}, 12), "01");
  for (const suffix of ["01", "02", "03", "04", "05", "06", "07", "08", "09"]) assert.ok(api.scenes[suffix]);
  for (const suffix of ["01", "02", "03", "04", "05", "06", "07", "08", "09"]) {
    const [background, actor] = api.assetSources(suffix);
    assert.equal(background, `assets/completion/scene-${suffix === "01" ? "09" : suffix}.webp`);
    assert.match(actor, /\.webp$|\.png$/);
  }
  assert.equal(api.choose({ dailyCompletionScene: "06", category: "mood" }, 12), "06");
  assert.equal(api.choose({ dailyCompletionScene: "01", category: "mood" }, 12), "08");
  assert.deepEqual(
    { cat: api.scenes["03"].cat, inkDuration: api.scenes["03"].inkDuration, actorMotion: api.scenes["03"].actorMotion },
    { cat: "scene-03-cat-laptop.png", inkDuration: 3.2, actorMotion: "typing" },
  );
  assert.match(api.scenes["03"].zh ?? "", /每一份努力都在发光\s*✧/);
});

test("journal task display rewards any valid daily record without 20/25-minute thresholds", () => {
  assert.deepEqual([...journalGrowthTargets([{ category: "sport", data: { durationMinutes: 0 } }])], []);
  assert.deepEqual([...journalGrowthTargets([{ category: "sport", data: { durationMinutes: 1 } }])], ["exercise"]);
  assert.deepEqual([...journalGrowthTargets([{ category: "sport", data: { durationMinutes: 19 } }])], ["exercise"]);
  assert.deepEqual([...journalGrowthTargets([{ category: "focus", data: { durationMinutes: 0 } }])], []);
  assert.ok(journalGrowthTargets([{ category: "focus", data: { durationMinutes: 5 } }]).has("focus"));
  assert.ok(journalGrowthTargets([], 5).has("focus"));
  assert.deepEqual(
    [...journalGrowthTargets([
      { category: "mood", data: { mood: "平静" } },
      { category: "sleep", data: { bedtime: "23:00", wakeTime: "07:00" } },
      { category: "sport", data: { durationMinutes: 10 } },
      { category: "food", data: { foods: "燕麦" } },
      { category: "focus", data: { durationMinutes: 10 } },
      { category: "face", data: { feeling: "精神不错" } },
    ])].sort(),
    ["exercise", "face", "focus", "mood", "nutrition", "sleep"],
  );
});

test("only a missing RPC permits rolling-release fallback", () => {
  assert.ok(isMissingGrowthRpc({ code: "PGRST202" }));
  for (const error of [null, { code: "42501" }, { code: "23505" }, { code: "500" }, { code: "PGRST301" }]) assert.equal(isMissingGrowthRpc(error), false);
});

test("completion presentation cannot award points or resurrect the trophy popup", () => {
  for (const file of ["apps/web-mobile/public/journal/js/completion-scene.js", "apps/web-mobile/public/journal/js/completion-host.js", "apps/web-mobile/public/journal/js/celebration-garden.js", "apps/web-mobile/src/components/RewardCelebration.tsx"]) {
    const source = readFileSync(file, "utf8");
    assert.doesNotMatch(source, /\.rpc\(|reward-points|reward-trophy|visiblePoints|setInterval\(/);
  }
  const app = readFileSync("apps/web-mobile/src/App.tsx", "utf8");
  assert.match(app, /onSaved=\{markJournalChanged\}/);
  assert.match(app, /claimGrowthAfterChange\(\)/);
  assert.doesNotMatch(app, /rewardQueue|setRewardQueue/);
});

test("browser preview omits developer scene controls while completion rendering stays available", () => {
  const chrome = readFileSync("apps/web-mobile/src/components/DesktopDevicePreviewChrome.tsx", "utf8");
  const celebration = readFileSync("apps/web-mobile/src/components/RewardCelebration.tsx", "utf8");
  const host = readFileSync("apps/web-mobile/public/journal/js/completion-host.js", "utf8");
  const journalCelebration = readFileSync("apps/web-mobile/public/journal/js/celebration-garden.js", "utf8");
  const styles = readFileSync("apps/web-mobile/public/journal/css/celebration-garden.css", "utf8");
  assert.doesNotMatch(chrome, /data-preview-completion|onCompletionPreview|nava-preview-controls/);
  assert.match(celebration, /sceneOverride \?\? completionSceneForReward/);
  assert.match(celebration, /completion\.html\?scene=/);
  assert.match(celebration, /data-ready/);
  assert.match(host, /hintedPreload/);
  assert.match(journalCelebration, /NavaCompletionScenes\.preload/);
  assert.match(styles, /garden-actor\[data-motion="typing"\]/);
  assert.match(styles, /left:12%;right:12%/);
  assert.match(styles, /border:0;outline:0;appearance:none;background:#79bda4;box-shadow:none/);
  assert.match(styles, /font-size:clamp\(23px,6vw,27px\)/);
  assert.match(styles, /scene-continue:focus-visible\{outline:0;filter:brightness\(\.9\)\}/);
  assert.doesNotMatch(styles, /background:var\(--scene-color\)|outline:\d+px solid|box-shadow:0 0 0 9px/);
});
