export const DAILY_REWARD_MODULES = [
  "sleep",
  "exercise",
  "mood",
  "nutrition",
  "focus",
  "face",
] as const;

export type DailyRewardModule = (typeof DAILY_REWARD_MODULES)[number];

export const DAILY_MODULE_REWARD_POINTS = 10;
export const DAILY_MAX_REWARD_POINTS = DAILY_REWARD_MODULES.length * DAILY_MODULE_REWARD_POINTS;

/** Device-zone name is resolved again at the operation boundary (travel/DST).
 * The database locks the account's reward timezone on first use and derives
 * the reward day from its own clock, never from an arbitrary client date. */
export function growthRewardTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function isMissingGrowthRpc(error: { code?: string } | null) {
  return error?.code === "PGRST202";
}

export function normalizeDailyRewardModule(value: string): DailyRewardModule | null {
  switch (value.trim().toLowerCase()) {
    case "mood":
      return "mood";
    case "sleep":
      return "sleep";
    case "sport":
    case "exercise":
      return "exercise";
    case "food":
    case "nutrition":
      return "nutrition";
    case "focus":
      return "focus";
    case "face":
      return "face";
    default:
      return null;
  }
}

/** First confirmed valid record per day in each of the 6 modules qualifies (+10 each, max 60/day).
 * No 20-minute sport or 25-minute focus reward threshold; valid positive duration still required. */
export function journalGrowthTargets(
  records: Array<{ category: string; data: Record<string, unknown> }>,
  legacyFocusMinutes = 0,
) {
  const targets = new Set<DailyRewardModule>();
  if (Number.isFinite(legacyFocusMinutes) && legacyFocusMinutes > 0) {
    targets.add("focus");
  }
  for (const record of records) {
    const { category, data } = record;
    if (category === "mood" || category === "sleep" || category === "face") {
      targets.add(category);
      continue;
    }
    if (category === "food") {
      targets.add("nutrition");
      continue;
    }
    if (category === "sport") {
      const minutes = Number(data.durationMinutes);
      if (Number.isFinite(minutes) && minutes > 0) targets.add("exercise");
      continue;
    }
    if (category === "focus") {
      const minutes = Number(data.durationMinutes);
      if (Number.isFinite(minutes) && minutes > 0) targets.add("focus");
    }
  }
  return targets;
}
