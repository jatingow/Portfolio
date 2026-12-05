import {
  getLeetCodeProfileUrl,
  getGfgProfileUrl,
} from "../config/codingProfiles";
import styles from "./CodingProfiles.module.css";

export default function CodingProfileStats({
  platform,
  username,
  data,
  loading,
}) {
  const isLeetCode = platform === "leetcode";
  const label = isLeetCode ? "LeetCode" : "GeeksforGeeks";
  const logoSrc = isLeetCode ? "/logos/LeetCode.webp" : "/logos/GFG.svg";
  const profileUrl = isLeetCode
    ? getLeetCodeProfileUrl(username)
    : getGfgProfileUrl(username);

  const easy = data?.easySolved ?? 0;
  const medium = data?.mediumSolved ?? 0;
  const hard = data?.hardSolved ?? 0;
  const lcTotal = data?.totalSolved ?? easy + medium + hard;

  const easyPct = lcTotal > 0 ? (easy / lcTotal) * 100 : 0;
  const mediumPct = lcTotal > 0 ? (medium / lcTotal) * 100 : 0;
  const hardPct = lcTotal > 0 ? (hard / lcTotal) * 100 : 0;

  // GeeksforGeeks difficulty breakdown (basic, easy, medium, hard, school)
  const gfgOrder = ["school", "basic", "easy", "medium", "hard"];
  const gfgTiers = data?.difficultyBreakdown
    ? gfgOrder
        .map((tier) => {
          const val = data.difficultyBreakdown[tier];
          const count =
            typeof val === "object" && val !== null ? val.count : val;
          return count != null && count > 0 ? { tier, count } : null;
        })
        .filter(Boolean)
    : [];

  return (
    <div className={styles.profileBlock}>
      <div className={styles.profileHeader}>
        <div className={styles.profileIdentity}>
          <span className={styles.logoFrame}>
            <img
              src={logoSrc}
              alt={`${label} logo`}
              width={20}
              height={20}
              className={styles.platformLogo}
            />
          </span>
          <span className={styles.platformName}>{label}</span>
          {username && (
            <span className={styles.usernameHandle}>@{username}</span>
          )}
        </div>

        {username && (
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor-color={isLeetCode ? "#FFA116" : "#2F8D46"}
            className={
              isLeetCode ? styles.lcExternalLink : styles.gfgExternalLink
            }
            aria-label={`Open ${label} profile for ${username}`}
          >
            <span className={styles.profileLinkLabel}>Profile</span>
            <span className={styles.profileLinkArrow} aria-hidden="true">
              ↗
            </span>
          </a>
        )}
      </div>

      {loading ? (
        <p className={styles.statusNote}>Loading cached {label} stats…</p>
      ) : !username ? (
        <p className={styles.statusNote}>
          Set your {label} username in{" "}
          <code>src/config/codingProfiles.js</code> and run{" "}
          <code>node scripts/fetch-coding-stats.mjs</code>.
        </p>
      ) : !data ? (
        <p className={styles.statusNote}>
          {label} statistics are currently unavailable in cache.
        </p>
      ) : isLeetCode ? (
        <div className={styles.statsBody}>
          {/* Primary Metric + Secondary Rankings */}
          <div className={styles.metricsStack}>
            <div className={styles.primaryMetric}>
              <span className={styles.primaryValue}>{lcTotal}</span>
              <span className={styles.primaryLabel}>Total Problems Solved</span>
            </div>

            <div className={styles.secondaryMetrics}>
              {data.globalRanking != null && (
                <div className={styles.secondaryItem}>
                  <span className={styles.secondaryValue}>
                    #{Number(data.globalRanking).toLocaleString()}
                  </span>
                  <span className={styles.secondaryLabel}>Global Rank</span>
                </div>
              )}

              {data.contestRating != null && (
                <div className={styles.secondaryItem}>
                  <span className={styles.secondaryValue}>
                    {data.contestRating}
                  </span>
                  <span className={styles.secondaryLabel}>Contest Rating</span>
                </div>
              )}
            </div>
          </div>

          {/* Segmented Difficulty Progress Bar */}
          <div className={styles.difficultySection}>
            <div
              className={styles.progressTrack}
              role="img"
              aria-label={`Difficulty distribution: ${easy} Easy, ${medium} Medium, ${hard} Hard`}
            >
              {easyPct > 0 && (
                <div
                  className={styles.barEasy}
                  style={{ width: `${easyPct}%` }}
                />
              )}
              {mediumPct > 0 && (
                <div
                  className={styles.barMedium}
                  style={{ width: `${mediumPct}%` }}
                />
              )}
              {hardPct > 0 && (
                <div
                  className={styles.barHard}
                  style={{ width: `${hardPct}%` }}
                />
              )}
            </div>

            <div className={styles.difficultyCounts}>
              <span className={styles.diffEasy}>Easy {easy}</span>
              <span className={styles.diffMedium}>Med {medium}</span>
              <span className={styles.diffHard}>Hard {hard}</span>
            </div>
          </div>

          {data.isOutdated && (
            <p className={styles.staleHint}>
              Cached data may be outdated (last sync failed).
            </p>
          )}
        </div>
      ) : (
        <div className={styles.statsBody}>
          {/* Primary Metric + Secondary Score/Rank */}
          <div className={styles.metricsStack}>
            {data.totalSolved != null && (
              <div className={styles.primaryMetric}>
                <span className={styles.primaryValue}>{data.totalSolved}</span>
                <span className={styles.primaryLabel}>
                  Total Problems Solved
                </span>
              </div>
            )}

            <div className={styles.secondaryMetrics}>
              {data.codingScore != null && (
                <div className={styles.secondaryItem}>
                  <span className={styles.secondaryValue}>
                    {data.codingScore}
                  </span>
                  <span className={styles.secondaryLabel}>Coding Score</span>
                </div>
              )}

              {data.instituteRank != null && (
                <div className={styles.secondaryItem}>
                  <span className={styles.secondaryValue}>
                    #{Number(data.instituteRank).toLocaleString()}
                  </span>
                  <span className={styles.secondaryLabel}>Institute Rank</span>
                </div>
              )}
            </div>
          </div>

          {/* Difficulty Breakdown */}
          {gfgTiers.length > 0 && (
            <div className={styles.difficultySection}>
              <div
                className={styles.progressTrack}
                role="img"
                aria-label={`GFG difficulty breakdown: ${gfgTiers
                  .map((t) => `${t.count} ${t.tier}`)
                  .join(", ")}`}
              >
                {gfgTiers.map(({ tier, count }) => {
                  const total =
                    data.totalSolved ||
                    gfgTiers.reduce((acc, t) => acc + t.count, 0);
                  const pct = total > 0 ? (count / total) * 100 : 0;
                  return (
                    <div
                      key={tier}
                      className={styles[`gfgBar_${tier}`] || styles.barEasy}
                      style={{ width: `${pct}%` }}
                    />
                  );
                })}
              </div>

              <div className={styles.difficultyCounts}>
                {gfgTiers.map(({ tier, count }) => (
                  <span
                    key={tier}
                    className={styles[`gfgText_${tier}`] || styles.gfgTier}
                  >
                    {tier} {count}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(data.isOutdated || data.historyOutdated) && (
            <p className={styles.staleHint}>
              Cached data may be outdated (last sync failed).
            </p>
          )}
        </div>
      )}
    </div>
  );
}
