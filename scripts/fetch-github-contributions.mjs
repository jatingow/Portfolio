import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_PATH = path.join(ROOT_DIR, "public", "data", "github-contributions.json");
const USERNAME = process.env.GITHUB_USERNAME || "jatingow";

async function readExistingCache() {
  try {
    const raw = await fs.readFile(OUTPUT_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { username: USERNAME, lastSynced: null, calendar: null };
  }
}

async function fetchContributionCalendar(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
                color
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "PortfolioContributionSync/1.0",
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors[0].message);
  }

  const calendar =
    payload?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar?.weeks) {
    throw new Error(`Contribution calendar unavailable for "${username}"`);
  }

  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };

  return {
    weeks: calendar.weeks.map((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: levelMap[day.contributionLevel] ?? 0,
        color: day.color || null,
      }))
    ),
  };
}

async function main() {
  const existing = await readExistingCache();
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    console.warn("GITHUB_TOKEN is not set; retaining existing cache.");
    process.exit(0);
  }

  let nextCalendar = existing.calendar;
  let isOutdated = false;
  let lastSynced = existing.lastSynced;

  try {
    nextCalendar = await fetchContributionCalendar(USERNAME, token);
    lastSynced = new Date().toISOString();
    console.log(`Synced GitHub contribution calendar for ${USERNAME}`);
  } catch (err) {
    console.warn(`GitHub sync failed (${err.message}); retaining cache.`);
    if (nextCalendar) isOutdated = true;
  }

  const output = {
    username: USERNAME,
    lastSynced,
    isOutdated,
    calendar: nextCalendar,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2) + "\n", "utf-8");
  console.log(`Wrote ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
