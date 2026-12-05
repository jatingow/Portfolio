import {
  getLeetCodeProfileUrl,
  getGfgProfileUrl,
} from "../config/codingProfiles";
import styles from "./CodingProfiles.module.css";

function LeetCodeLogo() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={styles.platformLogo}
    >
      <path
        d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0Zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z"
        fill="#FFA116"
      />
    </svg>
  );
}

function GeeksforGeeksLogo() {
  return (
    <svg
      width="18"
      height="16"
      viewBox="0 0 32 20"
      fill="none"
      aria-hidden="true"
      className={styles.platformLogo}
    >
      <path
        d="M14.5 10c0 3.59-2.91 6.5-6.5 6.5S1.5 13.59 1.5 10 4.41 3.5 8 3.5c1.82 0 3.46.75 4.64 1.95l-1.95 1.95A3.75 3.75 0 0 0 8 6.25 3.75 3.75 0 0 0 4.25 10 3.75 3.75 0 0 0 8 13.75c1.61 0 2.98-1.01 3.51-2.44H8V8.81h6.38c.08.39.12.78.12 1.19Zm16 0c0 3.59-2.91 6.5-6.5 6.5s-6.5-2.91-6.5-6.5 2.91-6.5 6.5-6.5c1.82 0 3.46.75 4.64 1.95l-1.95 1.95A3.75 3.75 0 0 0 24 6.25 3.75 3.75 0 0 0 20.25 10 3.75 3.75 0 0 0 24 13.75c1.61 0 2.98-1.01 3.51-2.44H24V8.81h6.38c.08.39.12.78.12 1.19Z"
        fill="#2F8D46"
      />
    </svg>
  );
}

export default function CodingProfileStats({
  platform,
  username,
  data,
  loading,
}) {
  const isLeetCode = platform === "leetcode";
  const label = isLeetCode ? "LeetCode" : "GeeksforGeeks";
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

  return (
    <div className={styles.profileBlock}>
      <div className={styles.profileHeader}>
        <div className={styles.profileIdentity}>
          {isLeetCode ? <LeetCodeLogo /> : <GeeksforGeeksLogo />}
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
            className={
              isLeetCode ? styles.lcExternalLink : styles.gfgExternalLink
            }
            aria-label={`Open ${label} profile for ${username}`}
          >
            <span>Profile</span>
            <span aria-hidden="true">↗</span>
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
          <div className={styles.primaryMetrics}>
            <div className={styles.metricItem}>
              <span className={styles.metricValue}>{lcTotal}</span>
              <span className={styles.metricLabel}>Problems Solved</span>
            </div>

            {data.globalRanking != null && (
              <div className={styles.metricItem}>
                <span className={styles.metricValue}>
                  #{Number(data.globalRanking).toLocaleString()}
                </span>
                <span className={styles.metricLabel}>Global Rank</span>
              </div>
            )}

            {data.contestRating != null && (
              <div className={styles.metricItem}>
                <span className={styles.metricValue}>{data.contestRating}</span>
                <span className={styles.metricLabel}>Contest Rating</span>
              </div>
            )}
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
          <div className={styles.primaryMetrics}>
            {data.totalSolved != null && (
              <div className={styles.metricItem}>
                <span className={styles.metricValue}>{data.totalSolved}</span>
                <span className={styles.metricLabel}>Problems Solved</span>
              </div>
            )}

            {data.codingScore != null && (
              <div className={styles.metricItem}>
                <span className={styles.metricValue}>{data.codingScore}</span>
                <span className={styles.metricLabel}>Coding Score</span>
              </div>
            )}

            {data.instituteRank != null && (
              <div className={styles.metricItem}>
                <span className={styles.metricValue}>
                  #{data.instituteRank}
                </span>
                <span className={styles.metricLabel}>Institute Rank</span>
              </div>
            )}
          </div>

          {data.difficultyBreakdown && (
            <div className={styles.difficultyCounts}>
              {Object.entries(data.difficultyBreakdown).map(([tier, val]) => {
                const count =
                  typeof val === "object" && val !== null ? val.count : val;
                if (count == null) return null;
                return (
                  <span key={tier} className={styles.gfgTier}>
                    {tier} {count}
                  </span>
                );
              })}
            </div>
          )}

          {data.isOutdated && (
            <p className={styles.staleHint}>
              Cached data may be outdated (last sync failed).
            </p>
          )}
        </div>
      )}
    </div>
  );
}
