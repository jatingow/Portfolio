import { useMemo } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import styles from "./Contact.module.css";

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

const CELL = 6;
const GAP = 2;
const STEP = CELL + GAP;
const LEFT_W = 24;
const TOP_H = 14;

function HeatmapCardContent({
  username,
  lastSynced,
  isOutdated,
  calendar,
  loading,
  logoSrc,
}) {
  const weeks = calendar?.weeks || [];
  const weeksCount = weeks.length;

  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = -1;
    let lastPlaced = -4;

    weeks.forEach((week, w) => {
      const sample = week[Math.min(week.length - 1, 3)] || week[0];
      if (!sample?.date) return;
      const monthIdx = new Date(`${sample.date}T00:00:00Z`).getUTCMonth();
      if (monthIdx !== lastMonth) {
        if (w - lastPlaced >= 3) {
          labels.push({ w, label: MONTH_NAMES[monthIdx] });
          lastPlaced = w;
        }
        lastMonth = monthIdx;
      }
    });

    return labels;
  }, [weeks]);

  const syncedDate = useMemo(() => {
    if (!lastSynced) return null;
    const d = new Date(lastSynced);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [lastSynced]);

  const svgWidth = LEFT_W + Math.max(1, weeksCount) * STEP + 10;
  const svgHeight = TOP_H + 7 * STEP;

  return (
    <div className={styles.ghPreviewCard}>
      <div className={styles.ghPreviewHeader}>
        <div className={styles.ghPreviewIdentity}>
          {logoSrc && (
            <img
              src={logoSrc}
              alt=""
              width={16}
              height={16}
              className={styles.ghPreviewLogo}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
          <span className={styles.ghPreviewHandle}>@{username}</span>
        </div>

        <span className={styles.ghPreviewSynced}>
          {syncedDate
            ? `Contribution activity · ${syncedDate}${isOutdated ? " (cached)" : ""}`
            : "Contribution activity"}
        </span>
      </div>

      {loading ? (
        <p className={styles.ghPreviewEmpty}>Loading contribution calendar…</p>
      ) : !calendar || weeksCount === 0 ? (
        <p className={styles.ghPreviewEmpty}>
          GitHub contribution data not yet synced. Run the{" "}
          <code>Sync GitHub Contributions</code> workflow to populate{" "}
          <code>public/data/github-contributions.json</code>.
        </p>
      ) : (
        <>
          <div className={styles.ghSvgScroll}>
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className={styles.ghSvg}
              role="img"
              aria-label={`GitHub contribution heatmap for ${username} over the last 12 months`}
            >
              {monthLabels.map((m) => (
                <text
                  key={`${m.label}-${m.w}`}
                  x={LEFT_W + m.w * STEP}
                  y={9}
                  className={styles.ghSvgLabel}
                >
                  {m.label}
                </text>
              ))}

              {[
                { row: 1, label: "Mon" },
                { row: 3, label: "Wed" },
                { row: 5, label: "Fri" },
              ].map((wd) => (
                <text
                  key={wd.label}
                  x={0}
                  y={TOP_H + wd.row * STEP + 5.5}
                  className={styles.ghSvgLabel}
                >
                  {wd.label}
                </text>
              ))}

              {weeks.map((week, wIdx) =>
                week.map((day, dIdx) => (
                    <rect
                      key={day.date}
                      x={LEFT_W + wIdx * STEP}
                      y={TOP_H + dIdx * STEP}
                      width={CELL}
                      height={CELL}
                      rx={1.5}
                      ry={1.5}
                      className={styles[`ghLevel${day.level ?? 0}`]}
                    >
                      <title>{`${day.date}: ${day.count} contribution${
                        day.count === 1 ? "" : "s"
                      }`}</title>
                    </rect>
                ))
              )}
            </svg>
          </div>

          <div className={styles.ghLegend} aria-hidden="true">
            <span>Less</span>
            <span className={`${styles.ghLegendCell} ${styles.ghLevel0}`} />
            <span className={`${styles.ghLegendCell} ${styles.ghLevel1}`} />
            <span className={`${styles.ghLegendCell} ${styles.ghLevel2}`} />
            <span className={`${styles.ghLegendCell} ${styles.ghLevel3}`} />
            <span className={`${styles.ghLegendCell} ${styles.ghLevel4}`} />
            <span>More</span>
          </div>
        </>
      )}
    </div>
  );
}

export default function GitHubHeatmapPreview({
  isVisible,
  mode = "floating",
  pointerX,
  pointerY,
  username,
  lastSynced,
  isOutdated,
  calendar,
  loading,
  logoSrc,
}) {
  const prefersReducedMotion = useReducedMotion();

  const smoothX = useSpring(pointerX, { stiffness: 320, damping: 28, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 320, damping: 28, mass: 0.6 });

  if (mode === "inline") {
    return (
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.98 }
            }
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={styles.ghInlineWrapper}
          >
            <HeatmapCardContent
              username={username}
              lastSynced={lastSynced}
              isOutdated={isOutdated}
              calendar={calendar}
              loading={loading}
              logoSrc={logoSrc}
            />
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.96, y: 8 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.96, y: 8 }
          }
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={styles.ghFloatingPortal}
          style={{ left: smoothX, top: smoothY }}
          aria-hidden="true"
        >
          <HeatmapCardContent
            username={username}
            lastSynced={lastSynced}
            isOutdated={isOutdated}
            calendar={calendar}
            loading={loading}
            logoSrc={logoSrc}
          />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
