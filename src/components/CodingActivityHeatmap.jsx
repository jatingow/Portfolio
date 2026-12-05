import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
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

const CELL_SIZE = 10;
const CELL_GAP = 3;
const STEP = CELL_SIZE + CELL_GAP;
const LEFT_LABEL_W = 30;
const TOP_LABEL_H = 18;

const UNDERLINE_SPRING = {
  type: "spring",
  stiffness: 400,
  damping: 35,
  mass: 0.8,
};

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
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef(null);
  const viewBtnRefs = useRef([]);

  const lcCal = leetcode?.submissionsByDate || null;
  const gfgCal = geeksforgeeks?.submissionsByDate || null;

  const hasLcHistory = Boolean(lcCal && Object.keys(lcCal).length > 0);
  const hasGfgHistory = Boolean(gfgCal && Object.keys(gfgCal).length > 0);
  const hasBothHistories = hasLcHistory && hasGfgHistory;
  const hasAnyHistory = hasLcHistory || hasGfgHistory;

  const defaultView = hasBothHistories
    ? "combined"
    : hasLcHistory
    ? "leetcode"
    : hasGfgHistory
    ? "geeksforgeeks"
    : "leetcode";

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

  // Subtle progressive reveal of heatmap cells on initial mount only
  useEffect(() => {
    if (prefersReducedMotion || !svgRef.current || !hasAnyHistory) return;

    const ctx = gsap.context(() => {
      const cellEls = svgRef.current.querySelectorAll(`.${styles.svgCell}`);
      if (!cellEls.length) return;

      gsap.fromTo(
        cellEls,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.28,
          stagger: { amount: 0.35, from: "start" },
          ease: "power1.out",
          clearProps: "opacity",
        }
      );
    }, svgRef);

    return () => ctx.revert();
  }, [hasAnyHistory, prefersReducedMotion]);

  // Use Wednesday of each week to determine its dominant month, and allow the final
  // month (e.g. Dec) to render cleanly with >= 3 week columns spacing
  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = -1;
    let lastPlacedWeek = -4;

    for (let w = 0; w < weeksCount; w++) {
      const sampleIdx = Math.min(cells.length - 1, w * 7 + 3);
      const cell = cells[sampleIdx];
      if (!cell) continue;
      if (cell.month !== lastMonth) {
        if (w - lastPlacedWeek >= 3) {
          labels.push({ weekIndex: w, label: MONTH_NAMES[cell.month] });
          lastPlacedWeek = w;
        }
        lastMonth = cell.month;
      }
    }
    return labels;
  }, [cells, weeksCount]);

  const viewOptions = [
    {
      id: "leetcode",
      label: "LeetCode",
      disabled: !hasLcHistory,
      cursorColor: "#FFA116",
      tabClass: styles.tabLeetcode,
      underlineClass: styles.underlineLeetcode,
    },
    {
      id: "geeksforgeeks",
      label: "GeeksforGeeks",
      disabled: !hasGfgHistory,
      cursorColor: "#2F8D46",
      tabClass: styles.tabGfg,
      underlineClass: styles.underlineGfg,
    },
    {
      id: "combined",
      label: "Combined",
      disabled: !hasBothHistories,
      cursorColor: "var(--accent-cyan)",
      tabClass: styles.tabCombined,
      underlineClass: styles.underlineCombined,
    },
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
      : "Combined (LC + GFG)";

  const formatCellMetric = (count) => {
    if (view === "leetcode") {
      return `${count} submission${count === 1 ? "" : "s"}`;
    }
    if (view === "geeksforgeeks") {
      return `${count} problem${count === 1 ? "" : "s"} solved`;
    }
    return `${count} recorded activit${count === 1 ? "y" : "ies"}`;
  };

  const handleSwitcherKeyDown = (e, idx) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const step = e.key === "ArrowRight" ? 1 : -1;
    for (let offset = 1; offset <= viewOptions.length; offset++) {
      const nextIdx =
        (idx + step * offset + viewOptions.length) % viewOptions.length;
      const opt = viewOptions[nextIdx];
      if (!opt.disabled) {
        setView(opt.id);
        setActiveCell(null);
        viewBtnRefs.current[nextIdx]?.focus();
        break;
      }
    }
  };

  const svgWidth = LEFT_LABEL_W + weeksCount * STEP + 14;
  const svgHeight = TOP_LABEL_H + 7 * STEP;

  return (
    <div className={styles.heatmapContainer}>
      <div className={styles.heatmapTopRow}>
        <span className={styles.heatmapTitle}>Coding activity</span>
        <span className={styles.heatmapCaption}>Last 12 months</span>
      </div>

      {/* Animated Underline Tabs */}
      <div
        className={styles.tabsRow}
        role="tablist"
        aria-label="Select coding activity platform"
      >
        {viewOptions.map((opt, idx) => {
          const isActive = view === opt.id;
          const disabledReason =
            opt.id === "combined" && !hasBothHistories
              ? "Combined view requires activity history from both platforms"
              : `${opt.label} activity history unavailable`;

          return (
            <button
              key={opt.id}
              ref={(el) => {
                viewBtnRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={opt.disabled}
              data-cursor-color={opt.disabled ? undefined : opt.cursorColor}
              onClick={() => {
                setView(opt.id);
                setActiveCell(null);
              }}
              onKeyDown={(e) => handleSwitcherKeyDown(e, idx)}
              className={`${styles.tabBtn} ${opt.tabClass} ${
                isActive ? styles.tabBtnActive : ""
              }`}
              title={
                opt.disabled ? disabledReason : `Show ${opt.label} activity`
              }
            >
              <span className={styles.tabLabelWrapper}>
                <span className={styles.tabLabelText}>{opt.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="coding-activity-tab-underline"
                    className={`${styles.tabUnderline} ${opt.underlineClass}`}
                    transition={
                      prefersReducedMotion ? { duration: 0 } : UNDERLINE_SPRING
                    }
                    aria-hidden="true"
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {!hasAnyHistory ? (
        <div className={styles.emptyHeatmap}>
          <p className={styles.statusNote}>
            Historical coding activity is currently unavailable. Sync cached
            platform data to populate the 12-month calendar.
          </p>
        </div>
      ) : (
        <div className={`${styles.heatmapBody} ${paletteClass}`}>
          <div className={styles.heatmapScrollArea}>
            <svg
              ref={svgRef}
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className={styles.heatmapSvg}
              role="grid"
              aria-label={`${platformLabel} daily coding activity calendar`}
            >
              {/* Month Labels */}
              {monthLabels.map((m) => (
                <text
                  key={`${m.label}-${m.weekIndex}`}
                  x={LEFT_LABEL_W + m.weekIndex * STEP}
                  y={11}
                  className={styles.svgMonthLabel}
                >
                  {m.label}
                </text>
              ))}

              {/* Weekday Labels (Mon, Wed, Fri) */}
              {[
                { row: 1, label: "Mon" },
                { row: 3, label: "Wed" },
                { row: 5, label: "Fri" },
              ].map((wd) => (
                <text
                  key={wd.label}
                  x={0}
                  y={TOP_LABEL_H + wd.row * STEP + 8}
                  className={styles.svgWeekdayLabel}
                >
                  {wd.label}
                </text>
              ))}

              {/* Daily Cells */}
              {cells.map((cell, index) => {
                const weekIdx = Math.floor(index / 7);
                const dayIdx = index % 7;
                const x = LEFT_LABEL_W + weekIdx * STEP;
                const y = TOP_LABEL_H + dayIdx * STEP;
                const level = getIntensityLevel(cell.count, maxCount);
                const isSelected = activeCell?.date === cell.date;

                return (
                  <rect
                    key={cell.date}
                    x={x}
                    y={y}
                    width={CELL_SIZE}
                    height={CELL_SIZE}
                    rx={2}
                    ry={2}
                    tabIndex={0}
                    role="gridcell"
                    aria-label={`${cell.date} (${platformLabel}): ${formatCellMetric(
                      cell.count
                    )}`}
                    className={`${styles.svgCell} ${styles[`level${level}`]} ${
                      isSelected ? styles.svgCellSelected : ""
                    }`}
                    onMouseEnter={() => setActiveCell(cell)}
                    onMouseLeave={() => setActiveCell(null)}
                    onFocus={() => setActiveCell(cell)}
                    onBlur={() => setActiveCell(null)}
                    onClick={() => setActiveCell(cell)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveCell(cell);
                      }
                    }}
                  />
                );
              })}
            </svg>
          </div>

          {/* Bottom Bar: Active Tooltip Readout + Legend */}
          <div className={styles.heatmapFooter}>
            <div className={styles.cellReadout} role="status" aria-live="polite">
              {activeCell ? (
                <span className={styles.tooltipPill}>
                  <strong>{activeCell.date}</strong>
                  <span className={styles.tooltipSep} aria-hidden="true">
                    ·
                  </span>
                  <span>{platformLabel}</span>
                  <span className={styles.tooltipSep} aria-hidden="true">
                    ·
                  </span>
                  <span>{formatCellMetric(activeCell.count)}</span>
                </span>
              ) : (
                view !== "leetcode" && (
                  <span className={styles.partialNote}>
                    GFG reflects solved-problem timestamps (UTC)
                  </span>
                )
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
