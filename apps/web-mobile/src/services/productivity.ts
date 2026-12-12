export type TodoItem = {
  id: string;
  title: string;
  scheduledDate: string;
  scheduledTime?: string;
  completed: boolean;
  source: "manual" | "ai";
  createdAt: string;
  focusMinutes?: number;
  focusSessions?: number;
  estimatedSeconds?: number;
  important?: boolean | null;
  urgent?: boolean | null;
  priorityRank?: number | null;
};

export type GrowthTask = {
  id: string;
  titleZh: string;
  titleEn: string;
  detailZh: string;
  detailEn: string;
  xp: number;
  completed: boolean;
  category: "daily";
  target: DailyRewardModule;
};

export type GrowthActivityKind = "checkin" | "share" | "ai";

import type { TodaySnapshot } from "../types";
import { getTodaySnapshot } from "./records";
import { todayISO } from "./date";
import { isCompleteFaceRecord, isCompleteNutritionRecord, isCompleteSleepRecord } from "./healthReportPresentation";
import { isDemoMode } from "./demo";
import { supabase } from "./supabaseClient";
import { growthRewardRpc } from "./growthRewardRpc";
import {
  DAILY_MODULE_REWARD_POINTS,
  DAILY_REWARD_MODULES,
  journalGrowthTargets,
  normalizeDailyRewardModule,
  type DailyRewardModule,
} from "./growthRewardContract";
import { getJournalRecords } from "./journal";
import type { GrowthProgressVisit } from "./growthProgressPresentation";
import type { FocusPlan } from "./focusPlanning.ts";

const productivityEvent = "nava-productivity-change";

function readJson<T>(key: string, fallback: T): T {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) ?? "null") as T | null;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function emitChange() {
  window.dispatchEvent(new CustomEvent(productivityEvent));
}

function todoStorageKey(userId: string) {
  return `nava-todos:${userId}`;
}

function todoMigrationKey(userId: string) {
  return `nava-todos-migrated:${userId}:v2`;
}

function reminderAt(scheduledDate: string, scheduledTime?: string) {
  if (!scheduledTime || !/^\d{2}:\d{2}$/.test(scheduledTime)) return null;
  const value = new Date(`${scheduledDate}T${scheduledTime}:00`);
  return Number.isNaN(value.getTime()) ? null : value.toISOString();
}

function scheduledTimeFromReminder(value: unknown) {
  if (typeof value !== "string" || !value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function writeTodos(userId: string, items: TodoItem[]) {
  window.localStorage.setItem(todoStorageKey(userId), JSON.stringify(items.slice(0, 40)));
  emitChange();
  return items.slice(0, 40);
}

export function loadTodos(userId: string): TodoItem[] {
  return readJson<TodoItem[]>(todoStorageKey(userId), []);
}

/** Calendar markers represent unfinished tasks, not health records or cached activity. */
export async function pendingTodoDates(userId: string, start: string, end: string): Promise<string[]> {
  if (isDemoMode()) return [...new Set(loadTodos(userId).filter(item => !item.completed && item.scheduledDate >= start && item.scheduledDate <= end).map(item => item.scheduledDate))];
  const dates = new Set<string>();
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase.from("tasks").select("id,scheduled_date")
      .eq("user_id", userId).eq("category", "todo").eq("completed", false)
      .gte("scheduled_date", start).lte("scheduled_date", end)
      .order("id").range(offset, offset + 999);
    if (error) throw error;
    for (const row of data ?? []) if (row.scheduled_date) dates.add(row.scheduled_date);
    if (!data || data.length < 1000) return [...dates];
  }
}

export async function syncTodos(userId: string): Promise<TodoItem[]> {
  const cached = loadTodos(userId);
  if (isDemoMode()) return cached;

  const needsMigration = window.localStorage.getItem(todoMigrationKey(userId)) !== "done";
  if (needsMigration && cached.length > 0) {
    const migrated = await supabase.from("tasks").upsert(cached.map((item) => ({
      id: item.id,
      user_id: userId,
      title: item.title,
      scheduled_date: item.scheduledDate,
      estimated_minutes: item.focusMinutes ?? null,
      focus_sessions: item.focusSessions ?? null,
      reminder_at: reminderAt(item.scheduledDate, item.scheduledTime),
      completed: item.completed,
      category: "todo",
      source: item.source,
    })), { onConflict: "id" });
    if (migrated.error) throw migrated.error;
    window.localStorage.setItem(todoMigrationKey(userId), "done");
  } else if (needsMigration) {
    window.localStorage.setItem(todoMigrationKey(userId), "done");
  }

  const result = await supabase
    .from("tasks")
    .select("id,title,scheduled_date,completed,created_at,estimated_minutes,focus_sessions,reminder_at,source,important,urgent,priority_rank")
    .eq("user_id", userId)
    .eq("category", "todo")
    .order("created_at", { ascending: false })
    .limit(40);
  if (result.error) {
    throw result.error;
  }
  return writeTodos(userId, (result.data ?? []).map((row) => {
    const previous = cached.find((item) => item.id === String(row.id));
    return {
      id: String(row.id),
      title: String(row.title ?? ""),
      scheduledDate: String(row.scheduled_date ?? todayISO()),
      scheduledTime: scheduledTimeFromReminder(row.reminder_at) ?? previous?.scheduledTime,
      completed: row.completed === true,
      source: row.source === "ai" ? "ai" : "manual",
      createdAt: String(row.created_at ?? new Date().toISOString()),
      focusMinutes: Number(row.estimated_minutes) > 0 ? Number(row.estimated_minutes) : previous?.focusMinutes,
      focusSessions: Number(row.focus_sessions) > 0 ? Number(row.focus_sessions) : previous?.focusSessions,
      estimatedSeconds: Number(previous?.estimatedSeconds) > 0
        ? Number(previous?.estimatedSeconds)
        : Number(row.estimated_minutes) > 0 ? Number(row.estimated_minutes) * 60 : undefined,
      important: typeof row.important === "boolean" ? row.important : null,
      urgent: typeof row.urgent === "boolean" ? row.urgent : null,
      priorityRank: Number(row.priority_rank) >= 1 && Number(row.priority_rank) <= 12 ? Number(row.priority_rank) : null,
    };
  }));
}

export async function addTodo(
  userId: string,
  title: string,
  source: TodoItem["source"] = "manual",
  scheduledDate = todayISO(),
  scheduledTime?: string,
  focusPlan?: { focusMinutes?: number; focusSessions?: number; estimatedSeconds?: number },
  sourceActionId?: string,
) {
  const normalized = title.trim();
  if (!normalized) throw new Error("待办事项不能为空。");
  const nextItem: TodoItem = {
    id: sourceActionId ?? crypto.randomUUID(),
    title: normalized,
    scheduledDate,
    scheduledTime,
    completed: false,
    source,
    createdAt: new Date().toISOString(),
    focusMinutes: focusPlan?.focusMinutes,
    focusSessions: focusPlan?.focusSessions,
    estimatedSeconds: focusPlan?.estimatedSeconds,
    important: null,
    urgent: null,
    priorityRank: null,
  };
  if (isDemoMode()) {
    writeTodos(userId, [nextItem, ...loadTodos(userId)]);
    return nextItem;
  }

  const created = await supabase.from("tasks").insert({
    id: nextItem.id,
    user_id: userId,
    title: nextItem.title,
    scheduled_date: nextItem.scheduledDate,
    estimated_minutes: nextItem.focusMinutes ?? null,
    focus_sessions: nextItem.focusSessions ?? null,
    reminder_at: reminderAt(nextItem.scheduledDate, nextItem.scheduledTime),
    completed: false,
    category: "todo",
    source: nextItem.source,
  }).select("id,title,scheduled_date,completed,created_at").single();
  if (created.error?.code === "23505" && sourceActionId) {
    const existing = await supabase.from("tasks").select("id,title,scheduled_date,completed,created_at").eq("user_id", userId).eq("id", sourceActionId).maybeSingle();
    if (existing.error) throw existing.error;
    if (existing.data) return nextItem;
  }
  if (created.error) throw created.error;
  writeTodos(userId, [nextItem, ...loadTodos(userId)]);
  return nextItem;
}

export async function toggleTodo(userId: string, id: string) {
  const item = loadTodos(userId).find((candidate) => candidate.id === id);
  if (!item) return loadTodos(userId);
  return setTodoCompleted(userId, id, !item.completed);
}

/** Deletes only the authenticated user's explicit to-do selection in one database statement. */
export async function deleteTodos(userId: string, ids: string[]) {
  const requested = [...new Set(ids.filter((id) => typeof id === "string" && id.length > 0))];
  const current = loadTodos(userId);
  if (requested.length === 0) return current;
  const existing = new Set(current.map((item) => item.id));
  if (requested.some((id) => !existing.has(id))) throw new Error("待办选择已变化，请刷新后重试。");
  if (!isDemoMode()) {
    const removed = await supabase
      .from("tasks")
      .delete()
      .eq("user_id", userId)
      .eq("category", "todo")
      .in("id", requested)
      .select("id");
    if (removed.error) throw removed.error;
    const removedIds = new Set((removed.data ?? []).map((row) => String(row.id)));
    if (requested.some((id) => !removedIds.has(id))) {
      throw new Error("部分待办没有从共享数据库删除，请刷新后重试。");
    }
  }
  const requestedIds = new Set(requested);
  return writeTodos(userId, current.filter((item) => !requestedIds.has(item.id)));
}

/** Explicit desired state is safe to retry after a lost acknowledgement. */
export async function setTodoCompleted(userId: string, id: string, completed: boolean) {
  const current = loadTodos(userId);
  const item = current.find((candidate) => candidate.id === id);
  if (!item) return current;
  if (!isDemoMode()) {
    const updated = await supabase
      .from("tasks")
      .update({ completed })
      .eq("id", id)
      .eq("user_id", userId)
      .eq("category", "todo")
      .select("id")
      .maybeSingle();
    if (updated.error) throw updated.error;
    if (!updated.data) throw new Error("待办更新没有写入共享数据库，请刷新后重试。");
  }
  return writeTodos(userId, current.map((candidate) => candidate.id === id ? { ...candidate, completed } : candidate));
}

export async function saveTodoFocusPlan(userId: string, id: string, plan: FocusPlan) {
  const current = loadTodos(userId);
  const item = current.find((candidate) => candidate.id === id);
  if (!item) return current;
  const focusMinutes = Math.min(180, Math.max(1, Math.round(plan.focusMinutes)));
  const focusSessions = Math.min(12, Math.max(1, Math.round(plan.focusSessions)));
  if (item.focusMinutes === focusMinutes && item.focusSessions === focusSessions) return current;
  if (!isDemoMode()) {
    const updated = await supabase
      .from("tasks")
      .update({ estimated_minutes: focusMinutes, focus_sessions: focusSessions })
      .eq("id", id)
      .eq("user_id", userId)
      .eq("category", "todo")
      .select("id")
      .maybeSingle();
    if (updated.error) throw updated.error;
    if (!updated.data) throw new Error("待办专注计划没有写入共享数据库，请刷新后重试。");
  }
  return writeTodos(userId, current.map((candidate) => candidate.id === id
    ? { ...candidate, focusMinutes, focusSessions }
    : candidate));
}

export type TodoQuadrant = "unclassified" | "do" | "plan" | "delegate" | "later";

export function todoQuadrant(item: Pick<TodoItem, "important" | "urgent">): TodoQuadrant {
  if (item.important == null || item.urgent == null) return "unclassified";
  if (item.important && item.urgent) return "do";
  if (item.important) return "plan";
  if (item.urgent) return "delegate";
  return "later";
}

export async function saveTodoQuadrant(userId: string, id: string, quadrant: TodoQuadrant) {
  const current = loadTodos(userId);
  const item = current.find((candidate) => candidate.id === id);
  if (!item) throw new Error("待办不存在，请刷新后重试。");
  const flags = quadrant === "unclassified" ? { important: null, urgent: null }
    : { important: quadrant === "do" || quadrant === "plan", urgent: quadrant === "do" || quadrant === "delegate" };
  if (item.important === flags.important && item.urgent === flags.urgent) return current;
  if (!isDemoMode()) {
    const updated = await supabase.from("tasks").update(flags)
      .eq("id", id).eq("user_id", userId).eq("category", "todo")
      .select("id,important,urgent").maybeSingle();
    if (updated.error) throw updated.error;
    if (!updated.data || updated.data.important !== flags.important || updated.data.urgent !== flags.urgent) {
      throw new Error("四象限分类没有写入共享数据库，请刷新后重试。");
    }
  }
  return writeTodos(userId, current.map((candidate) => candidate.id === id ? { ...candidate, ...flags } : candidate));
}

export async function saveTodoPriorityOrder(userId: string, ids: string[]) {
  const current = loadTodos(userId);
  if (ids.length < 2 || ids.length > 12 || new Set(ids).size !== ids.length
    || ids.some((id) => !current.some((task) => task.id === id && !task.completed))) {
    throw new Error("排序包含无效待办，请刷新后重新生成建议。");
  }
  if (!isDemoMode()) {
    const { data, error } = await supabase.rpc("nava_set_task_priority_order", { task_ids: ids });
    if (error) throw error;
    if (Number(data) !== ids.length) throw new Error("待办顺序没有完整写入共享数据库，请刷新后重试。");
  }
  const ranks = new Map(ids.map((id, index) => [id, index + 1]));
  return writeTodos(userId, current.map((task) => ({ ...task, priorityRank: ranks.get(task.id) ?? task.priorityRank ?? null })));
}

const defaultGrowthTasks: Omit<GrowthTask, "completed">[] = [
  {
    id: "sleep-window",
    titleZh: "记录今日睡眠",
    titleEn: "Log today's sleep",
    detailZh: "今日首次确认保存睡眠记录，+10 分",
    detailEn: "Save your first sleep record today for +10 XP",
    xp: DAILY_MODULE_REWARD_POINTS,
    category: "daily",
    target: "sleep",
  },
  {
    id: "move-break",
    titleZh: "记录今日运动",
    titleEn: "Log today's exercise",
    detailZh: "今日首次确认保存有效运动记录，+10 分",
    detailEn: "Save your first valid exercise record today for +10 XP",
    xp: DAILY_MODULE_REWARD_POINTS,
    category: "daily",
    target: "exercise",
  },
  {
    id: "mood-checkin",
    titleZh: "记录今日情绪",
    titleEn: "Log today's mood",
    detailZh: "今日首次确认保存情绪记录，+10 分",
    detailEn: "Save your first mood record today for +10 XP",
    xp: DAILY_MODULE_REWARD_POINTS,
    category: "daily",
    target: "mood",
  },
  {
    id: "nutrition-log",
    titleZh: "记录今日饮食",
    titleEn: "Log today's meals",
    detailZh: "今日首次确认保存饮食记录，三餐共享 +10 分",
    detailEn: "Save your first meal today (+10 XP shared across meals)",
    xp: DAILY_MODULE_REWARD_POINTS,
    category: "daily",
    target: "nutrition",
  },
  {
    id: "focus-block",
    titleZh: "记录今日专注",
    titleEn: "Log today's focus",
    detailZh: "今日首次确认保存有效专注记录，+10 分",
    detailEn: "Save your first valid focus record today for +10 XP",
    xp: DAILY_MODULE_REWARD_POINTS,
    category: "daily",
    target: "focus",
  },
  {
    id: "face-check",
    titleZh: "记录今日面部",
    titleEn: "Log today's face check",
    detailZh: "今日首次确认保存面部记录，+10 分",
    detailEn: "Save your first face record today for +10 XP",
    xp: DAILY_MODULE_REWARD_POINTS,
    category: "daily",
    target: "face",
  },
];

type GrowthCache = { date: string; tasks: GrowthTask[] };

const growthTaskCacheKey = (userId: string) => `nava-growth-state:${userId}:v2`;
const demoRewardLedgerKey = "nava-demo-growth-reward-ledger:v2";

export function tasksFromRewardModules(claimedModules: Iterable<string>): GrowthTask[] {
  const claimed = new Set<DailyRewardModule>();
  for (const raw of claimedModules) {
    const normalized = normalizeDailyRewardModule(raw);
    if (normalized) claimed.add(normalized);
  }
  return defaultGrowthTasks.map((task) => ({
    ...task,
    completed: claimed.has(task.target),
  }));
}

export function loadGrowthTasks(userId: string): GrowthTask[] {
  const cache = readJson<GrowthCache | null>(growthTaskCacheKey(userId), null);
  if (cache?.date === todayISO() && Array.isArray(cache.tasks) && cache.tasks.length === defaultGrowthTasks.length) {
    return cache.tasks;
  }
  return defaultGrowthTasks.map((task) => ({ ...task, completed: false }));
}

function demoTaskCompleted(task: Omit<GrowthTask, "completed">, snapshot: TodaySnapshot) {
  switch (task.target) {
    case "sleep":
      return isCompleteSleepRecord(snapshot.sleep);
    case "exercise":
      return Number(snapshot.exercise?.exercise_minutes ?? 0) > 0 || Number(snapshot.exercise?.steps ?? 0) > 0;
    case "mood":
      return Boolean(snapshot.mood);
    case "nutrition":
      return isCompleteNutritionRecord(snapshot.nutrition);
    case "focus":
      return snapshot.focusMinutes > 0;
    case "face":
      return isCompleteFaceRecord(snapshot.face);
  }
}

async function loadCloudTodayRewardModules(userId: string, rewardDay = todayISO()): Promise<DailyRewardModule[]> {
  const eventKeys = DAILY_REWARD_MODULES.map((module) => `${rewardDay}:${module}`);
  const { data, error } = await supabase
    .from("growth_reward_ledger")
    .select("event_key")
    .eq("user_id", userId)
    .in("event_key", eventKeys);
  if (error) throw error;
  const modules = new Set<DailyRewardModule>();
  for (const row of data ?? []) {
    const key = typeof row.event_key === "string" ? row.event_key : "";
    const suffix = key.split(":").pop() ?? "";
    const normalized = normalizeDailyRewardModule(suffix);
    if (normalized) modules.add(normalized);
  }
  return [...modules];
}

export async function resolveGrowthTasks(
  userId: string,
  authoritativeModules?: Iterable<string>,
  rewardDay?: string,
): Promise<GrowthTask[]> {
  const date = rewardDay || todayISO();
  let tasks: GrowthTask[];
  if (isDemoMode()) {
    const [snapshot, journal] = await Promise.all([getTodaySnapshot(userId), getJournalRecords(userId, date, date)]);
    const claimed = new Set(readJson<string[]>(demoRewardLedgerKey, []));
    const journalTargets = journalGrowthTargets(journal, snapshot.focusMinutes);
    tasks = defaultGrowthTasks.map((task) => ({
      ...task,
      completed:
        claimed.has(`${date}:${task.target}`)
        || journalTargets.has(task.target)
        || demoTaskCompleted(task, snapshot),
    }));
  } else {
    const modules = authoritativeModules !== undefined
      ? authoritativeModules
      : await loadCloudTodayRewardModules(userId, date);
    tasks = tasksFromRewardModules(modules);
  }
  window.localStorage.setItem(growthTaskCacheKey(userId), JSON.stringify({ date, tasks } satisfies GrowthCache));
  emitChange();
  return tasks;
}

/** Login, report sharing, and AI chat rewards are retired under the 6x10 daily record rule. */
export async function recordGrowthActivity(userId: string, activity: GrowthActivityKind): Promise<GrowthRewardGrant | null> {
  void userId;
  void activity;
  return null;
}

export function growthXp(tasks: GrowthTask[]) {
  return tasks.filter((task) => task.completed).reduce((sum, task) => sum + task.xp, 0);
}

export async function loadGrowthTotalPoints(userId = "") {
  if (isDemoMode()) return growthXp(loadGrowthTasks(userId));
  const { data, error } = await supabase.rpc("nava_reward_points_balance");
  if (error) {
    throw error;
  }
  const points = Number(data);
  if (!Number.isFinite(points) || points < 0) throw new Error("成长积分服务没有返回有效的可用积分。");
  return Math.round(points);
}

export type GrowthRewardGrant = {
  eventKey: string;
  points: number;
  source: string;
};

export type GrowthSummary = {
  totalPoints: number;
  availablePoints: number;
  rewardDay?: string;
  rewardTimezone?: string;
  todayModules?: DailyRewardModule[];
  badges: string[];
  awarded: GrowthRewardGrant[];
};

type GrowthProgressCache = {
  points: number;
  taskKeys: string[];
};

function growthProgressStorageKey(userId: string) {
  return `nava-growth-progress-view:${userId}:v1`;
}

export function loadLastViewedGrowthPoints(userId: string) {
  const cached = readJson<GrowthProgressCache | null>(growthProgressStorageKey(userId), null);
  return cached && Number.isFinite(cached.points) && cached.points >= 0 ? Math.round(cached.points) : null;
}

export function loadLastViewedGrowthTaskKeys(userId: string) {
  const cached = readJson<GrowthProgressCache | null>(growthProgressStorageKey(userId), null);
  return cached && Array.isArray(cached.taskKeys) ? cached.taskKeys.filter((key): key is string => typeof key === "string") : null;
}

function writeGrowthProgressCache(userId: string, points: number, taskKeys: string[]) {
  window.localStorage.setItem(growthProgressStorageKey(userId), JSON.stringify({
    points: Math.max(0, Math.round(points)),
    taskKeys: [...new Set(taskKeys.filter((key) => typeof key === "string" && key.length > 0))],
  } satisfies GrowthProgressCache));
}

export async function readGrowthProgress(userId: string, tasks: GrowthTask[], currentPoints: number): Promise<GrowthProgressVisit> {
  if (isDemoMode()) return readLocalGrowthProgress(userId, tasks, currentPoints);
  const { data, error } = await supabase.rpc("nava_read_growth_progress");
  if (error) {
    throw error;
  }
  return parseGrowthProgressVisit(data, currentPoints);
}

export async function acknowledgeGrowthProgress(userId: string, visit: GrowthProgressVisit) {
  writeGrowthProgressCache(userId, visit.currentPoints, visit.currentTaskKeys);
  if (isDemoMode()) return;
  const { error } = await supabase.rpc("nava_ack_growth_progress", {
    acknowledged_points: visit.currentPoints,
    acknowledged_task_keys: visit.currentTaskKeys,
  });
  if (error) throw error;
}

function parseGrowthProgressVisit(data: unknown, fallbackPoints: number): GrowthProgressVisit {
  const value = data && typeof data === "object" ? data as Record<string, unknown> : {};
  const currentPoints = finiteNonNegative(value.currentPoints, fallbackPoints);
  const previousPoints = Math.min(currentPoints, finiteNonNegative(value.previousPoints, currentPoints));
  const delta = Math.max(0, finiteNonNegative(value.delta, currentPoints - previousPoints));
  return {
    isFirstVisit: value.isFirstVisit === true,
    previousPoints,
    currentPoints,
    delta,
    currentTaskKeys: stringArray(value.currentTaskKeys),
    newTaskKeys: stringArray(value.newTaskKeys),
  };
}

function finiteNonNegative(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : Math.max(0, Math.round(fallback));
}

function stringArray(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.length > 0) : [];
}

function readLocalGrowthProgress(userId: string, tasks: GrowthTask[], currentPoints: number): GrowthProgressVisit {
  const storageKey = growthProgressStorageKey(userId);
  const cached = readJson<GrowthProgressCache | null>(storageKey, null);
  const currentTaskKeys = tasks.filter((task) => task.completed).map((task) => task.category === "daily" ? `${todayISO()}:${task.id}` : task.id);
  if (!cached) {
    writeGrowthProgressCache(userId, currentPoints, currentTaskKeys);
    return { isFirstVisit: true, previousPoints: currentPoints, currentPoints, delta: 0, currentTaskKeys, newTaskKeys: [] };
  }
  const previousPoints = Math.min(currentPoints, finiteNonNegative(cached.points, currentPoints));
  const seenKeys = new Set(cached.taskKeys);
  return {
    isFirstVisit: false,
    previousPoints,
    currentPoints,
    delta: Math.max(0, currentPoints - previousPoints),
    currentTaskKeys,
    newTaskKeys: currentTaskKeys.filter((key) => !seenKeys.has(key)),
  };
}

export async function reconcileGrowthRewards(tasks: GrowthTask[] = []): Promise<GrowthSummary> {
  if (isDemoMode()) return reconcileDemoGrowthRewards(tasks);
  const { data, error } = await growthRewardRpc("nava_reconcile_growth_rewards");
  if (error) {
    throw error;
  }
  const result = data && typeof data === "object" ? data as Record<string, unknown> : {};
  const totalPoints = Number(result.totalPoints);
  if (!Number.isFinite(totalPoints) || totalPoints < 0) throw new Error("成长积分服务没有返回有效的真实积分总数。");
  const parsedAvailable = Number(result.availablePoints);
  const availablePoints = Number.isFinite(parsedAvailable) && parsedAvailable >= 0
    ? Math.round(parsedAvailable)
    : await loadGrowthTotalPoints();
  const rewardDay = typeof result.rewardDay === "string" && result.rewardDay.length > 0 ? result.rewardDay : undefined;
  const rewardTimezone = typeof result.rewardTimezone === "string" && result.rewardTimezone.length > 0 ? result.rewardTimezone : undefined;
  const todayModules = Array.isArray(result.todayModules)
    ? result.todayModules.flatMap((item) => {
      if (typeof item !== "string") return [];
      const normalized = normalizeDailyRewardModule(item);
      return normalized ? [normalized] : [];
    })
    : undefined;
  return {
    totalPoints: Math.round(totalPoints),
    availablePoints,
    rewardDay,
    rewardTimezone,
    todayModules,
    badges: Array.isArray(result.badges) ? result.badges.filter((item): item is string => typeof item === "string") : [],
    awarded: Array.isArray(result.awarded) ? result.awarded.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const reward = item as Record<string, unknown>;
      const eventKey = typeof reward.eventKey === "string" ? reward.eventKey : "";
      const points = Number(reward.points);
      if (!eventKey || !Number.isFinite(points) || points <= 0) return [];
      return [{ eventKey, points: Math.round(points), source: typeof reward.source === "string" ? reward.source : "verified_record" }];
    }) : [],
  };
}

function reconcileDemoGrowthRewards(tasks: GrowthTask[]): GrowthSummary {
  const date = todayISO();
  const initialLedger = window.localStorage.getItem(demoRewardLedgerKey);
  const claimed = new Set(initialLedger === null ? [] : readJson<string[]>(demoRewardLedgerKey, []));
  const completed = tasks.filter((task) => task.completed).map((task) => ({
    task,
    eventKey: `${date}:${task.target}`,
  }));
  if (initialLedger === null) {
    for (const { eventKey } of completed) claimed.add(eventKey);
    window.localStorage.setItem(demoRewardLedgerKey, JSON.stringify([...claimed]));
    const todayModules = tasks.filter((task) => claimed.has(`${date}:${task.target}`)).map((task) => task.target);
    const totalPoints = claimed.size * DAILY_MODULE_REWARD_POINTS;
    return { totalPoints, availablePoints: totalPoints, rewardDay: date, todayModules, badges: totalPoints >= 100 ? ["rhythm_observer"] : [], awarded: [] };
  }
  const awarded = completed.flatMap<GrowthRewardGrant>(({ task, eventKey }) => {
    if (claimed.has(eventKey)) return [];
    claimed.add(eventKey);
    return [{ eventKey, points: task.xp, source: "verified_record" }];
  });
  window.localStorage.setItem(demoRewardLedgerKey, JSON.stringify([...claimed]));
  const todayModules = defaultGrowthTasks.filter((task) => claimed.has(`${date}:${task.target}`)).map((task) => task.target);
  const totalPoints = claimed.size * DAILY_MODULE_REWARD_POINTS;
  return { totalPoints, availablePoints: totalPoints, rewardDay: date, todayModules, badges: totalPoints >= 100 ? ["rhythm_observer"] : [], awarded };
}

export function subscribeProductivity(callback: () => void) {
  window.addEventListener(productivityEvent, callback);
  return () => window.removeEventListener(productivityEvent, callback);
}
