/**
 * Scheduled / manual sync script for LeetCode & GeeksforGeeks public profile stats.
 * Reads usernames from src/config/codingProfiles.js and writes public/data/coding-stats.json.
 *
 * Usage:
 *   node scripts/fetch-coding-stats.mjs
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CODING_PROFILE_CONFIG,
  getGfgProfileUrl,
  toUtcDateKey,
} from "../src/config/codingProfiles.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_PATH = path.join(ROOT_DIR, "public", "data", "coding-stats.json");

async function readExistingCache() {
  try {
    const raw = await fs.readFile(OUTPUT_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { lastSynced: null, leetcode: null, geeksforgeeks: null };
  }
}

async function fetchLeetCode(username) {
  if (!username) return null;

  const query = `
    query getUserProfile($username: String!) {
      matchedUser(username: $username) {
        username
        profile {
          ranking
        }
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
        userCalendar {
          submissionCalendar
        }
      }
      userContestRanking(username: $username) {
        rating
        attendedContestsCount
      }
    }
  `;

  const response = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Referer": "https://leetcode.com",
    },
    body: JSON.stringify({ query, variables: { username } }),
  });

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL HTTP ${response.status}`);
  }

  const payload = await response.json();
  const user = payload?.data?.matchedUser;
  if (!user) {
    throw new Error(`LeetCode user "${username}" not found`);
  }

  const acList = user.submitStatsGlobal?.acSubmissionNum || [];
  const getCount = (diff) =>
    acList.find((item) => item.difficulty === diff)?.count ?? 0;

  // Convert LeetCode's Unix-seconds JSON map into UTC YYYY-MM-DD counts
  const rawCal = JSON.parse(user.userCalendar?.submissionCalendar || "{}");
  const submissionsByDate = {};
  for (const [unixSec, count] of Object.entries(rawCal)) {
    const dateKey = toUtcDateKey(new Date(Number(unixSec) * 1000));
    submissionsByDate[dateKey] =
      (submissionsByDate[dateKey] || 0) + Number(count);
  }

  const contest = payload?.data?.userContestRanking;

  return {
    username: user.username,
    totalSolved: getCount("All"),
    easySolved: getCount("Easy"),
    mediumSolved: getCount("Medium"),
    hardSolved: getCount("Hard"),
    globalRanking: user.profile?.ranking || null,
    contestRating: contest?.attendedContestsCount
      ? Math.round(contest.rating)
      : null,
    submissionsByDate,
    fetchedAt: new Date().toISOString(),
    isOutdated: false,
  };
}

async function fetchGeeksforGeeksSolvedHistory(username) {
  const response = await fetch(
    "https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioSync/1.0)",
      },
      body: JSON.stringify({
        handle: username,
        requestType: "",
        year: "",
        month: "",
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`GFG submissions HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (payload?.status === "failed" || !payload?.result) {
    throw new Error("GFG solved-problem history unavailable");
  }

  const difficultyBreakdown = {};
  const solvedByDate = {};

  for (const [difficulty, problems] of Object.entries(payload.result)) {
    const entries = Object.values(problems || {});
    difficultyBreakdown[difficulty.toLowerCase()] = entries.length;

    for (const item of entries) {
      if (!item?.user_subtime) continue;
      // GFG user_subtime is "YYYY-MM-DD HH:MM:SS" (IST +05:30); normalize to UTC YYYY-MM-DD
      const isoCandidate = `${item.user_subtime.replace(" ", "T")}+05:30`;
      const parsed = new Date(isoCandidate);
      if (!Number.isNaN(parsed.getTime())) {
        const dateKey = toUtcDateKey(parsed);
        solvedByDate[dateKey] = (solvedByDate[dateKey] || 0) + 1;
      }
    }
  }

  return { difficultyBreakdown, solvedByDate };
}

async function fetchGeeksforGeeks(username, existingGfg = null) {
  if (!username) return null;

  // 1. Fetch profile summary (total_problems_solved, score, institute_rank)
  const url = getGfgProfileUrl(username);
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; PortfolioSync/1.0)",
    },
  });

  if (!response.ok) {
    throw new Error(`GeeksforGeeks HTTP ${response.status}`);
  }

  const html = await response.text();

  const extractInt = (key) => {
    const match = html.match(new RegExp(`\\\\"${key}\\\\":(\\d+|null)`));
    if (!match || match[1] === "null") return null;
    return Number(match[1]);
  };

  let totalSolved = extractInt("total_problems_solved");
  let codingScore = extractInt("score");
  let instituteRank = extractInt("institute_rank");

  // Fallback to __NEXT_DATA__ if present
  if (totalSolved === null && codingScore === null) {
    const nextDataMatch = html.match(
      /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/
    );
    if (nextDataMatch) {
      const nextData = JSON.parse(nextDataMatch[1]);
      const userInfo =
        nextData?.props?.pageProps?.userInfo ||
        nextData?.props?.pageProps?.userData ||
        null;
      if (userInfo) {
        totalSolved = userInfo.total_problems_solved ?? null;
        codingScore = userInfo.score ?? null;
        instituteRank = userInfo.institute_rank || null;
      }
    }
  }

  if (totalSolved === null && codingScore === null && instituteRank === null) {
    throw new Error("GeeksforGeeks public profile data unavailable");
  }

  // 2. Fetch solved-problem history & user_subtime timestamps
  let difficultyBreakdown = existingGfg?.difficultyBreakdown ?? null;
  let submissionsByDate = existingGfg?.submissionsByDate ?? null;
  let historyOutdated = false;

  try {
    const history = await fetchGeeksforGeeksSolvedHistory(username);
    difficultyBreakdown = history.difficultyBreakdown;
    submissionsByDate = history.solvedByDate;
  } catch (err) {
    console.warn(`GFG solved history sync failed (${err.message}); preserving cached history if any.`);
    historyOutdated = Boolean(submissionsByDate);
  }

  return {
    username,
    totalSolved,
    codingScore,
    instituteRank,
    difficultyBreakdown,
    submissionsByDate,
    historyOutdated,
    fetchedAt: new Date().toISOString(),
    isOutdated: false,
  };
}

async function main() {
  const existing = await readExistingCache();
  const lcUser = CODING_PROFILE_CONFIG.leetcode.username.trim();
  const gfgUser = CODING_PROFILE_CONFIG.geeksforgeeks.username.trim();

  let nextLc = existing.leetcode;
  let nextGfg = existing.geeksforgeeks;

  if (lcUser) {
    try {
      nextLc = await fetchLeetCode(lcUser);
      console.log(`Synced LeetCode profile: ${lcUser}`);
    } catch (err) {
      console.warn(`LeetCode sync failed (${err.message}); retaining cache.`);
      if (nextLc) nextLc = { ...nextLc, isOutdated: true, error: err.message };
    }
  } else {
    nextLc = null;
  }

  if (gfgUser) {
    try {
      nextGfg = await fetchGeeksforGeeks(gfgUser, existing.geeksforgeeks);
      console.log(`Synced GeeksforGeeks profile: ${gfgUser}`);
    } catch (err) {
      console.warn(`GeeksforGeeks sync failed (${err.message}); retaining cache.`);
      if (nextGfg) nextGfg = { ...nextGfg, isOutdated: true, error: err.message };
    }
  } else {
    nextGfg = null;
  }

  const output = {
    lastSynced: new Date().toISOString(),
    leetcode: nextLc,
    geeksforgeeks: nextGfg,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2) + "\n", "utf-8");
  console.log(`Wrote ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
