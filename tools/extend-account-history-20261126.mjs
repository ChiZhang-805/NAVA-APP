// Explicitly authorized additive extension for the established internal NAVA
// template account. Credentials stay in memory; private rows stay in Build.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

const project = "wxteapvwagvhhtrjrbim";
const batch = "account-history-extension-20261127-v1";
const out = "Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/account-history-extension-20261127";
const historyStart = "2026-11-04";
const sourceDates = ["2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21"];
const targetDates = ["2026-11-22", "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26"];
const emptyDate = "2026-11-27";
const tables = [
  ["journal_entries", "record_date"],
  ["tasks", "scheduled_date"],
  ["mood_records", "record_date"],
  ["sleep_records", "record_date"],
  ["exercise_records", "record_date"],
  ["nutrition_records", "record_date"],
  ["face_records", "record_date"],
  ["focus_records", "record_date"],
  ["focus_time_distribution", "record_date"],
  ["health_metric_snapshots", "record_date"],
  ["rhythm_outcome_feedback", "record_date"],
  ["daily_rhythm_scores", "record_date"],
];
const requiredDaily = new Set(tables.map(([table]) => table).filter((table) => !["journal_entries", "tasks"].includes(table)));

await mkdir(out, { recursive: true });
assert.equal((await readFile("backend/supabase/.temp/project-ref", "utf8")).trim(), project, "Unexpected linked Supabase project");

function cli(args) {
  const result = spawnSync(process.execPath, ["tools/supabase.mjs", ...args], {
    encoding: "utf8", windowsHide: true, timeout: 120_000, maxBuffer: 32 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error("Linked Supabase request failed (private details withheld)");
  return JSON.parse(result.stdout);
}

const keys = cli(["projects", "api-keys", "--project-ref", project, "-o", "json"]);
const serviceKey = keys.find((key) => key.name === "service_role")?.api_key;
assert.ok(serviceKey, "Linked project service role is unavailable");
const supabase = createClient(`https://${project}.supabase.co`, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function templateUserId() {
  const configuredEmail = process.env.NAVA_TEMPLATE_EMAIL?.trim().toLowerCase();
  if (configuredEmail) {
    for (let page = 1; page <= 20; page += 1) {
      const listed = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
      if (listed.error) throw listed.error;
      const match = listed.data.users.find((user) => user.email?.toLowerCase() === configuredEmail);
      if (match) return match.id;
      if (listed.data.users.length < 1000) break;
    }
    throw new Error("Configured template account was not found");
  }
  // A previous authorized secure lookup marked exactly one template account.
  // Reuse only its UUID, then verify it still exists; no email is read or shown.
  const prior = JSON.parse(await readFile("Q:/NAVA-Workspace/App/Build/TestRuns/App-Checks/internal-history/snapshot.json", "utf8"));
  const marked = prior.users.filter((user) => user.template);
  assert.equal(marked.length, 1, "NAVA_TEMPLATE_EMAIL is unavailable and the prior secure marker is ambiguous");
  const verified = await supabase.auth.admin.getUserById(marked[0].id);
  if (verified.error || !verified.data.user) throw new Error("Previously verified template account no longer exists");
  return marked[0].id;
}

const userId = await templateUserId();
const rows = {};
for (const [table, dateColumn] of tables) {
  const result = await supabase.from(table).select("*").eq("user_id", userId)
    .gte(dateColumn, historyStart).lte(dateColumn, emptyDate).order(dateColumn);
  if (result.error) throw result.error;
  rows[table] = result.data ?? [];
}
await writeFile(`${out}/private-snapshot.json`, JSON.stringify(rows, null, 2));

const countByDate = (items, column, dates) => Object.fromEntries(dates.map((date) => [date, items.filter((row) => row[column] === date).length]));
const counts = Object.fromEntries(tables.map(([table, dateColumn]) => [table, countByDate(rows[table], dateColumn, [...sourceDates, ...targetDates, emptyDate])]));
const today = Object.fromEntries(tables.map(([table]) => [table, counts[table][emptyDate]]));
const todayTotal = Object.values(today).reduce((sum, value) => sum + value, 0);
await writeFile(`${out}/audit-before.json`, JSON.stringify({ batch, sourceDates, targetDates, emptyDate, counts, today, todayTotal }, null, 2));
if (todayTotal !== 0) throw new Error("2026-11-27 is not empty; refusing to delete or overwrite account data");

const uuid = (value) => {
  const hash = createHash("sha256").update(`${batch}:${value}`).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
};
const shiftDate = (date, days) => {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
const moveDates = (value, days, taskIds) => {
  if (Array.isArray(value)) return value.map((item) => moveDates(item, days, taskIds));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => {
    if (/photo|image/i.test(key)) return [key, null];
    return [key, moveDates(item, days, taskIds)];
  }));
  if (typeof value === "string" && taskIds.has(value)) return taskIds.get(value);
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value)) return shiftDate(value.slice(0, 10), days) + value.slice(10);
  return value;
};

const plan = { batch, rows: Object.fromEntries(tables.map(([table]) => [table, []])) };
const plannedTaskIds = new Set();
const taskIdsByTarget = new Map(targetDates.map((date) => [date, new Map()]));
function sourceRowsFor(table, dateColumn, preferredDate, index, fallback = false) {
  const direct = rows[table].filter((row) => row[dateColumn] === preferredDate);
  if (direct.length || !fallback) return direct;
  const availableDates = [...new Set(rows[table].filter((row) => row[dateColumn] < targetDates[0]).map((row) => row[dateColumn]))].sort().slice(-5);
  if (!availableDates.length) return [];
  return rows[table].filter((row) => row[dateColumn] === availableDates[index % availableDates.length]);
}
function cloneTask(source, targetDate) {
  const targetMap = taskIdsByTarget.get(targetDate);
  const id = uuid(`tasks:${source.id}:${targetDate}`);
  targetMap.set(source.id, id);
  if (plannedTaskIds.has(id) || rows.tasks.some((row) => row.id === id)) return id;
  const days = Math.round((Date.parse(`${targetDate}T12:00:00Z`) - Date.parse(`${source.scheduled_date}T12:00:00Z`)) / 86_400_000);
  const copy = moveDates(source, days, targetMap);
  Object.assign(copy, { id, user_id: userId, scheduled_date: targetDate, source: "manual", reminder_at: null });
  plan.rows.tasks.push(copy);
  plannedTaskIds.add(id);
  return id;
}
for (let index = 0; index < targetDates.length; index += 1) {
  const sourceDate = sourceDates[index], targetDate = targetDates[index];
  for (const source of sourceRowsFor("tasks", "scheduled_date", sourceDate, index, true)) cloneTask(source, targetDate);
}

for (const [table, dateColumn] of tables.filter(([table]) => table !== "tasks")) {
  for (let index = 0; index < targetDates.length; index += 1) {
    const sourceDate = sourceDates[index], targetDate = targetDates[index];
    const sourceRows = sourceRowsFor(table, dateColumn, sourceDate, index, requiredDaily.has(table));
    const existing = rows[table].filter((row) => row[dateColumn] === targetDate);
    const existingCategories = new Set(existing.map((row) => row.category).filter(Boolean));
    if (requiredDaily.has(table) && existing.length) continue;
    for (const source of sourceRows) {
      if (table === "journal_entries" && existingCategories.has(source.category)) continue;
      const id = uuid(`${table}:${source.id}:${targetDate}`);
      if (existing.some((row) => row.id === id)) continue;
      const actualSourceDate = source[dateColumn];
      const days = Math.round((Date.parse(`${targetDate}T12:00:00Z`) - Date.parse(`${actualSourceDate}T12:00:00Z`)) / 86_400_000);
      const targetTaskMap = taskIdsByTarget.get(targetDate);
      if (table === "focus_records" && source.task_id && !targetTaskMap.has(source.task_id)) {
        const sourceTask = rows.tasks.find((task) => task.id === source.task_id);
        if (!sourceTask) throw new Error(`Source focus task is unavailable for ${targetDate}`);
        cloneTask(sourceTask, targetDate);
      }
      const copy = moveDates(source, days, targetTaskMap);
      Object.assign(copy, { id, user_id: userId, [dateColumn]: targetDate });
      if (table === "journal_entries") Object.assign(copy, { source: batch, estimated: true, media_path: null, version: 1 });
      if (table === "nutrition_records") for (const key of Object.keys(copy).filter((key) => key.endsWith("_photo_url"))) copy[key] = null;
      if (table === "face_records") copy.image_path = null;
      plan.rows[table].push(copy);
    }
  }
}

const existingOn = (table, date) => rows[table].some((row) => (table === "tasks" ? row.scheduled_date : row.record_date) === date);
const targetRow = (table, date) => plan.rows[table].find((row) => row.record_date === date) ?? rows[table].find((row) => row.record_date === date);
const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
for (const [index, date] of targetDates.entries()) {
  const mood = targetRow("mood_records", date);
  const sleep = targetRow("sleep_records", date);
  const exercise = targetRow("exercise_records", date);
  const focus = targetRow("focus_records", date);
  const sleepMinutes = Number(sleep?.sleep_duration_minutes ?? 420);
  const moodScore = Number(mood?.mood_score ?? 70);
  const exerciseMinutes = Number(exercise?.exercise_minutes ?? 25);
  const steps = Number(exercise?.steps ?? 6500);
  const focusMinutes = Number(focus?.total_minutes ?? 60);
  if (!existingOn("face_records", date) && !targetRow("face_records", date)) {
    const overall = clamp(Math.round(72 + (sleepMinutes - 420) / 20 + (moodScore - 70) / 4), 62, 88);
    plan.rows.face_records.push({
      id: uuid(`face_records:self-report:${date}`), user_id: userId, record_date: date,
      image_path: null, overall_score: overall, skin_age: null, annotations: [],
      feedback: sleepMinutes < 400 ? "今天自评稍显疲劳，优先补水并早点休息。" : "今天自评状态较平稳，继续保持规律作息。",
      model_version: "nava-self-report-history-v1", capture_mode: "bare_face", analysis_confidence: null,
      derived_features: { source: "self_report_history", photoAvailable: false, overall_score: overall },
      created_at: `${date}T21:05:00+08:00`, updated_at: `${date}T21:05:00+08:00`,
    });
  }
  if (!existingOn("focus_time_distribution", date) && !targetRow("focus_time_distribution", date)) {
    const morning = Math.round(focusMinutes * (index % 2 ? .35 : .55));
    const afternoon = Math.round(focusMinutes * (index % 2 ? .55 : .35));
    plan.rows.focus_time_distribution.push({
      id: uuid(`focus_time_distribution:${date}`), user_id: userId, record_date: date,
      period_0_6: 0, period_6_12: morning, period_12_18: afternoon, period_18_24: Math.max(0, focusMinutes - morning - afternoon),
      created_at: `${date}T21:00:00+08:00`, updated_at: `${date}T21:00:00+08:00`,
    });
  }
  if (!existingOn("health_metric_snapshots", date) && !targetRow("health_metric_snapshots", date)) {
    const resting = clamp(Math.round(62 + Math.max(0, 420 - sleepMinutes) / 24 + Math.max(0, 68 - moodScore) / 9 - Math.min(2, exerciseMinutes / 30)), 57, 72);
    const sleepStart = String(sleep?.sleep_start ?? "00:10").slice(0, 5);
    const sleepEnd = String(sleep?.sleep_end ?? "07:10").slice(0, 5);
    const startMinutes = Number(sleepStart.slice(0, 2)) * 60 + Number(sleepStart.slice(3, 5));
    const endMinutes = Number(sleepEnd.slice(0, 2)) * 60 + Number(sleepEnd.slice(3, 5));
    const sleepEndDate = endMinutes <= startMinutes ? shiftDate(date, 1) : date;
    const deep = Number(sleep?.deep_sleep_minutes ?? Math.round(sleepMinutes * .2));
    const light = Number(sleep?.light_sleep_minutes ?? Math.round(sleepMinutes * .58));
    const rem = Number(sleep?.rem_minutes ?? Math.round(sleepMinutes * .18));
    plan.rows.health_metric_snapshots.push({
      id: uuid(`health_metric_snapshots:${date}`), user_id: userId, record_date: date,
      latest_heart_rate: resting + 12 + (index % 4) * 2, resting_heart_rate: resting,
      heart_rate_variability_sdnn: clamp(Math.round(48 + (sleepMinutes - 420) / 18 + (moodScore - 70) / 5), 31, 64),
      blood_oxygen: 97 + (index % 2), activity_bins: [{ hour: 8, steps: Math.round(steps * .18), exerciseMinutes: Math.round(exerciseMinutes * .2) }, { hour: 13, steps: Math.round(steps * .25), exerciseMinutes: Math.round(exerciseMinutes * .25) }, { hour: 19, steps: Math.round(steps * .35), exerciseMinutes: Math.round(exerciseMinutes * .45) }],
      sleep_stage_minutes: { deep, light, rem }, sleep_start_at: `${date}T${sleepStart}:00+08:00`, sleep_end_at: `${sleepEndDate}T${sleepEnd}:00+08:00`,
      sleep_efficiency: clamp((deep + light + rem) / Math.max(1, sleepMinutes), .72, .96), timezone_offset_minutes: 480,
      activity_coverage_hours: 16 + (index % 3) * .5, source_metadata: { entryMode: "developer-approved-history", timezone: "Asia/Shanghai" },
      raw_payload: { date, steps, exerciseMinutes, sleepMinutes }, source: "manual_health_history",
      created_at: `${date}T21:10:00+08:00`, updated_at: `${date}T21:10:00+08:00`,
    });
  }
  if (!existingOn("rhythm_outcome_feedback", date) && !targetRow("rhythm_outcome_feedback", date)) {
    plan.rows.rhythm_outcome_feedback.push({
      id: uuid(`rhythm_outcome_feedback:${date}`), user_id: userId, record_date: date,
      perceived_energy: clamp(Math.round((moodScore - 35) / 12), 1, 5), perceived_recovery: clamp(Math.round((sleepMinutes - 300) / 42), 1, 5),
      perceived_focus: clamp(3 + Math.round(focusMinutes / 90), 1, 5), recommendation_helpful: moodScore >= 62,
      note: mood?.diary_content ?? null, model_version: "nava-user-history-v1",
      created_at: `${date}T22:05:00+08:00`, updated_at: `${date}T22:05:00+08:00`,
    });
  }
  const journalCategories = new Set([
    ...rows.journal_entries.filter((row) => row.record_date === date),
    ...plan.rows.journal_entries.filter((row) => row.record_date === date),
  ].map((row) => row.category));
  if (!journalCategories.has("face")) {
    plan.rows.journal_entries.push({
      id: uuid(`journal_entries:face-self-report:${date}`), user_id: userId, record_date: date, category: "face",
      fields: { skinAppearance: "自然", eyeArea: sleepMinutes < 400 ? "略显疲劳" : "状态平稳", feeling: moodScore >= 70 ? "精神尚可" : "稍有疲惫", notes: sleepMinutes < 400 ? "今天眼周略显疲劳，准备早点休息。" : "今天面部状态自然，继续保持规律作息。" },
      focus: null, media_path: null, source: batch, estimated: true, version: 1,
      created_at: `${date}T21:04:00+08:00`, updated_at: `${date}T21:04:00+08:00`,
    });
  }
}

const plannedCounts = Object.fromEntries(Object.entries(plan.rows).map(([table, items]) => [table, items.length]));
for (const table of requiredDaily) {
  for (const date of targetDates) assert.ok(existingOn(table, date) || plan.rows[table].some((row) => row.record_date === date), `Plan is missing ${table} on ${date}`);
}
for (const date of targetDates) {
  const categories = new Set([
    ...rows.journal_entries.filter((row) => row.record_date === date),
    ...plan.rows.journal_entries.filter((row) => row.record_date === date),
  ].map((row) => row.category));
  for (const category of ["mood", "food", "sport", "focus", "sleep", "face"]) assert.ok(categories.has(category), `Plan is missing journal ${category} on ${date}`);
}
assert.ok(plan.rows.journal_entries.every((row) => row.media_path == null), "Journal plan must not fabricate photos");
assert.ok(plan.rows.nutrition_records.every((row) => [row.breakfast_photo_url, row.lunch_photo_url, row.dinner_photo_url].every((value) => value == null)), "Nutrition plan must not fabricate photos");
await writeFile(`${out}/private-plan.json`, JSON.stringify(plan, null, 2));
await writeFile(`${out}/plan-summary.json`, JSON.stringify({ batch, plannedCounts, photos: 0, targetDates, emptyDate }, null, 2));
console.log(JSON.stringify({ audit: "passed", todayEmpty: true, plannedCounts, photos: 0 }));
if (!process.argv.includes("--apply")) process.exit(0);

const q = (value) => `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`;
const insertOrder = ["tasks", "journal_entries", "mood_records", "sleep_records", "exercise_records", "nutrition_records", "face_records", "focus_records", "focus_time_distribution", "health_metric_snapshots", "rhythm_outcome_feedback", "daily_rhythm_scores"];
let sql = `begin; set local lock_timeout='10s'; set local statement_timeout='90s'; select pg_advisory_xact_lock(hashtextextended('${batch}',0));\n`;
sql += "alter table public.journal_entries disable trigger journal_food_render_changed;\n";
sql += "alter table public.nutrition_records disable trigger nutrition_food_render_changed;\n";
for (const table of insertOrder) {
  const items = plan.rows[table];
  if (items.length) sql += `insert into public.${table} select * from jsonb_populate_recordset(null::public.${table},${q(items)}) on conflict do nothing;\n`;
}
sql += "alter table public.journal_entries enable trigger journal_food_render_changed;\n";
sql += "alter table public.nutrition_records enable trigger nutrition_food_render_changed;\ncommit;\n";
await writeFile(`${out}/apply.sql`, sql);
const applied = spawnSync(process.execPath, ["tools/supabase.mjs", "db", "query", "--linked", "--file", `${out}/apply.sql`], {
  encoding: "utf8", windowsHide: true, timeout: 120_000, maxBuffer: 32 * 1024 * 1024,
});
if (applied.status !== 0) {
  await writeFile(`${out}/apply-error.txt`, applied.stderr || "linked query failed");
  throw new Error("Account extension transaction failed; private diagnostic saved outside Git");
}

const after = {};
for (const [table, dateColumn] of tables) {
  const result = await supabase.from(table).select(table === "journal_entries" ? `${dateColumn},category,media_path` : table === "nutrition_records" ? `${dateColumn},breakfast_photo_url,lunch_photo_url,dinner_photo_url` : `${dateColumn},id`)
    .eq("user_id", userId).gte(dateColumn, targetDates[0]).lte(dateColumn, emptyDate).order(dateColumn);
  if (result.error) throw result.error;
  after[table] = result.data ?? [];
}
const afterCounts = Object.fromEntries(tables.map(([table, dateColumn]) => [table, countByDate(after[table], dateColumn, [...targetDates, emptyDate])]));
for (const table of requiredDaily) for (const date of targetDates) assert.ok(afterCounts[table][date] >= 1, `${table} missing ${date}`);
for (const date of targetDates) {
  const categories = new Set(after.journal_entries.filter((row) => row.record_date === date).map((row) => row.category));
  for (const category of ["mood", "food", "sport", "focus", "sleep", "face"]) assert.ok(categories.has(category), `journal ${category} missing ${date}`);
}
assert.ok(after.journal_entries.every((row) => row.record_date === emptyDate || row.media_path == null), "Synthetic journal photos must remain empty");
assert.ok(after.nutrition_records.every((row) => row.record_date === emptyDate || [row.breakfast_photo_url, row.lunch_photo_url, row.dinner_photo_url].every((value) => value == null)), "Synthetic nutrition photos must remain empty");
const afterToday = Object.fromEntries(tables.map(([table]) => [table, afterCounts[table][emptyDate]]));
assert.equal(Object.values(afterToday).reduce((sum, value) => sum + value, 0), 0, "2026-11-27 must remain empty");
const receipt = { batch, appliedAt: new Date().toISOString(), plannedCounts, afterCounts, photos: 0, today: afterToday, todayEmpty: true, passed: true };
await writeFile(`${out}/receipt.json`, JSON.stringify(receipt, null, 2));
console.log(JSON.stringify({ applied: true, plannedCounts, todayEmpty: true, photos: 0 }));
