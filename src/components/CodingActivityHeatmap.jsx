import { useMemo, useState } from "react";
import {
  buildHeatmapGrid,
  mergeSubmissionCalendars,
} from "../config/codingProfiles";
import styles from "./CodingProfiles.module.css";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getIntensityLevel(count, maxCount) {
  if (!count || count <= 0) return 0;
  if (maxCount <= 1) return 4;
  const ratio = count / maxCount;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

export default function CodingActivityHeatmap({ leetcode, geeksforgeeks }) {
  const lcCal = leetcode?.submissionsByDate || null;
  const gfgCal = geeksforgeeks?.submissionsByDate || null;

  const hasLcHistory = Boolean(lcCal && Object.keys(lcCal).length > 0);
  const hasGfgHistory = Boolean(gfgCal && Object.keys(gfgCal).length > 0);
  const hasAnyHistory = hasLcHistory || hasGfgHistory;

  const defaultView = hasLcHistory && hasGfgHistory
    ? "combined"
    : hasLcHistory
    ? "leetcode"
    : hasGfgHistory
    ? "geeksforgeeks"
    : "combined";

  const [view, setView] = useState(defaultView);
  const [activeCell, setActiveCell] = useState(null);

  const activeMap = useMemo(() => {
    if (view === "leetcode") return lcCal || {};
    if (view === "geeksforgeeks") return gfgCal || {};
    return mergeSubmissionCalendars(lcCal || {}, gfgCal || {});
  }, [view, lcCal, gfgCal]);

  const cells = useMemo(() => buildHeatmapGrid(activeMap), [activeMap]);

  const weeksCount = Math.ceil(cells.length / 7);
  const maxCount = useMemo(
    () => cells.reduce((max, c) => Math.max(max, c.count), 0),
    [cells]
  );

  const totalSubmissions = useMemo(
    () => cells.reduce((sum, c) => sum + c.count, 0),
    [cells]
  );

  // Compute month labels aligned to the week column where each month begins
  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = -1;
    for (let w = 0; w < weeksCount; w++) {
      const cell = cells[w * 7];
      if (cell && cell.month !== lastMonth) {
        labels.push({ weekIndex: w, label: MONTH_NAMES[cell.month] });
        lastMonth = cell.month;
      }
    }
    return labels;
  }, [cells, weeksCount]);

  const viewOptions = [
    { id: "leetcode", label: "LeetCode", disabled: !hasLcHistory },
    { id: "geeksforgeeks", label: "GeeksforGeeks", disabled: !hasGfgHistory },
    { id: "combined", label: "Combined", disabled: !hasAnyHistory },
  ];

  const paletteClass =
    view === "leetcode"
      ? styles.paletteLeetcode
      : view === "geeksforgeeks"
      ? styles.paletteGfg
      : styles.paletteCombined;

  const platformLabel =
    view === "leetcode"
      ? "LeetCode"
      : view === "geeksforgeeks"
      ? "GeeksforGeeks"
      : "LeetCode + GeeksforGeeks";

  return (
    <div className={styles.heatmapContainer}>
      <div className={styles.heatmapTopBar}>
        <div className={styles.heatmapTitleBlock}>
          <span className={styles.heatmapTitle}>Submission Activity</span>
          <span className={styles.heatmapCaption}>
            Last 12 months (UTC) · Daily submissions (not unique problems)
            {hasAnyHistory ? ` · ${totalSubmissions} total` : ""}
          </span>
        </div>

        <div
          className={styles.viewSwitcher}
          role="group"
          aria-label="Select coding activity platform"
        >
          {viewOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={opt.disabled}
              aria-pressed={view === opt.id}
              onClick={() => {
                setView(opt.id);
                setActiveCell(null);
              }}
              className={`${styles.viewBtn} ${
                view === opt.id ? styles.viewBtnActive : ""
              }`}
              title={
                opt.disabled
                  ? `${opt.label} submission history unavailable`
                  : `Show ${opt.label} activity`
              }
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {!hasAnyHistory ? (
        <div className={styles.emptyHeatmap}>
          <p className={styles.statusNote}>
            Historical submission calendar is unavailable until platform
            usernames are configured and synced.
          </p>
        </div>
      ) : (
        <div className={`${styles.heatmapBody} ${paletteClass}`}>
          <div className={styles.heatmapScrollArea}>
            {/* Month Labels */}
            <div
              className={styles.monthsRow}
              style={{
                gridTemplateColumns: `28px repeat(${weeksCount}, 11px)`,
              }}
              aria-hidden="true"
            >
              <span />
              {Array.from({ length: weeksCount }).map((_, w) => {
                const found = monthLabels.find((m) => m.weekIndex === w);
                return (
                  <span key={w} className={styles.monthLabel}>
                    {found ? found.label : ""}
                  </span>
                );
              })}
            </div>

            <div className={styles.gridWithWeekdays}>
              {/* Weekday Labels */}
              <div className={styles.weekdaysCol} aria-hidden="true">
                <span />
                <span>Mon</span>
                <span />
                <span>Wed</span>
                <span />
                <span>Fri</span>
                <span />
              </div>

              {/* 52-53 Week Grid */}
              <div
                className={styles.cellsGrid}
                style={{
                  gridTemplateColumns: `repeat(${weeksCount}, 11px)`,
                }}
                role="grid"
                aria-label={`${platformLabel} daily submission calendar`}
              >
                {cells.map((cell) => {
                  const level = getIntensityLevel(cell.count, maxCount);
                  return (
                    <button
                      key={cell.date}
                      type="button"
                      className={`${styles.cell} ${styles[`level${level}`]}`}
                      aria-label={`${cell.date} (${platformLabel}): ${cell.count} submission${
                        cell.count === 1 ? "" : "s"
                      }`}
                      onMouseEnter={() => setActiveCell(cell)}
                      onMouseLeave={() => setActiveCell(null)}
                      onFocus={() => setActiveCell(cell)}
                      onBlur={() => setActiveCell(null)}
                      onClick={() => setActiveCell(cell)}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Bar: Active Tooltip Readout + Legend */}
          <div className={styles.heatmapFooter}>
            <div className={styles.cellReadout} role="status" aria-live="polite">
              {activeCell ? (
                <span>
                  <strong>{activeCell.date}</strong> · {platformLabel} ·{" "}
                  {activeCell.count} submission
                  {activeCell.count === 1 ? "" : "s"}
                </span>
              ) : (
                <span>Hover, focus, or tap a cell to inspect daily submissions</span>
              )}
            </div>

            <div className={styles.legend} aria-hidden="true">
              <span>Less</span>
              <span className={`${styles.legendCell} ${styles.level0}`} />
              <span className={`${styles.legendCell} ${styles.level1}`} />
              <span className={`${styles.legendCell} ${styles.level2}`} />
              <span className={`${styles.legendCell} ${styles.level3}`} />
              <span className={`${styles.legendCell} ${styles.level4}`} />
              <span>More</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
