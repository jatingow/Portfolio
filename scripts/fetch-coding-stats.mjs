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

async function fetchGeeksforGeeks(username) {
  if (!username) return null;

  // GFG does not offer an official public API; parse public Next.js SSR/RSC payload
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

  // 1. Try legacy __NEXT_DATA__ if present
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
      return {
        username,
        totalSolved: userInfo.total_problems_solved ?? null,
        codingScore: userInfo.score ?? null,
        instituteRank: userInfo.institute_rank || null,
        difficultyBreakdown: userInfo.solvedStats || null,
        submissionsByDate: userInfo.submissionsByDate || null,
        fetchedAt: new Date().toISOString(),
        isOutdated: false,
      };
    }
  }

  // 2. Parse Next.js App Router escaped RSC payload
  const extractInt = (key) => {
    const match = html.match(new RegExp(`\\\\"${key}\\\\":(\\d+|null)`));
    if (!match || match[1] === "null") return null;
    return Number(match[1]);
  };

  const totalSolved = extractInt("total_problems_solved");
  const codingScore = extractInt("score");
  const instituteRank = extractInt("institute_rank");

  if (totalSolved === null && codingScore === null && instituteRank === null) {
    throw new Error("GeeksforGeeks public profile data unavailable");
  }

  return {
    username,
    totalSolved,
    codingScore,
    instituteRank,
    difficultyBreakdown: null,
    submissionsByDate: null,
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
      nextGfg = await fetchGeeksforGeeks(gfgUser);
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
