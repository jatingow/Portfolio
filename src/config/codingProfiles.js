/**
 * Central configuration for LeetCode & GeeksforGeeks profile integration.
 * Update your public usernames here — all UI components and the sync script
 * read from this single source of truth.
 */
export const CODING_PROFILE_CONFIG = {
  leetcode: {
    username: "Jatin_1304",
    profileBaseUrl: "https://leetcode.com/u/",
    label: "LeetCode",
  },
  geeksforgeeks: {
    username: "jating5za1",
    profileBaseUrl: "https://www.geeksforgeeks.org/profile/",
    label: "GeeksforGeeks",
  },
  cachedDataPath: "/data/coding-stats.json",
  cacheMaxAgeHours: 24,
};

export function getLeetCodeProfileUrl(username) {
  if (!username) return "https://leetcode.com/";
  return `${CODING_PROFILE_CONFIG.leetcode.profileBaseUrl}${encodeURIComponent(username)}/`;
}

export function getGfgProfileUrl(username) {
  if (!username) return "https://www.geeksforgeeks.org/";
  return `${CODING_PROFILE_CONFIG.geeksforgeeks.profileBaseUrl}${encodeURIComponent(username)}/`;
}

/**
 * Formats a Date into UTC YYYY-MM-DD so LeetCode (Unix UTC seconds) and
 * GeeksforGeeks daily counts aggregate under one consistent timezone.
 */
export function toUtcDateKey(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Builds an array of the last 365 days (aligned to Sunday start for a clean
 * GitHub-style week grid) with submission counts from the given date map.
 */
export function buildHeatmapGrid(submissionsByDate = {}, referenceDate = new Date()) {
  const todayUtc = new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate()
    )
  );

  // Start ~52 weeks ago on a Sunday
  const startUtc = new Date(todayUtc);
  startUtc.setUTCDate(startUtc.getUTCDate() - 364);
  const dayOfWeek = startUtc.getUTCDay(); // 0 = Sun
  startUtc.setUTCDate(startUtc.getUTCDate() - dayOfWeek);

  const cells = [];
  const cursor = new Date(startUtc);

  while (cursor <= todayUtc) {
    const key = toUtcDateKey(cursor);
    const count = Number(submissionsByDate[key] || 0);
    cells.push({
      date: key,
      count,
      month: cursor.getUTCMonth(),
      year: cursor.getUTCFullYear(),
      weekday: cursor.getUTCDay(),
    });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return cells;
}

/**
 * Aggregates two { "YYYY-MM-DD": number } maps into a combined map.
 */
export function mergeSubmissionCalendars(lcMap = {}, gfgMap = {}) {
  const combined = {};
  const keys = new Set([
    ...Object.keys(lcMap || {}),
    ...Object.keys(gfgMap || {}),
  ]);

  keys.forEach((key) => {
    const total = Number(lcMap?.[key] || 0) + Number(gfgMap?.[key] || 0);
    if (total > 0) combined[key] = total;
  });

  return combined;
}
