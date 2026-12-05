import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./JourneyGraph.module.css";

gsap.registerPlugin(ScrollTrigger);

const SVG_WIDTH = 360;
const SVG_HEIGHT = 440;
const TOP_Y = 44;
const BOTTOM_Y = 414;
const USABLE_H = BOTTOM_Y - TOP_Y;

function getLaneX(lane, totalLanes) {
  const startX = 112;
  const endX = 290;
  if (totalLanes <= 1) return startX;
  const step = Math.min(88, (endX - startX) / Math.max(1, totalLanes - 1));
  return startX + lane * step;
}

function getYFromRatio(ratio) {
  return TOP_Y + ratio * USABLE_H;
}

function buildBranchPath(branch, allBranches) {
  const totalLanes = allBranches.length;
  const targetX = getLaneX(branch.lane, totalLanes);

  if (!branch.forkFrom) {
    return `M ${targetX} ${TOP_Y} L ${targetX} ${BOTTOM_Y}`;
  }

  const parent = allBranches.find((b) => b.id === branch.forkFrom.branchId);
  const parentX = parent ? getLaneX(parent.lane, totalLanes) : targetX;
  const forkY = getYFromRatio(branch.forkFrom.yRatio);
  const settleY = Math.min(BOTTOM_Y - 24, forkY + 46);

  const c1x = parentX + (targetX - parentX) * 0.45;
  const c2x = parentX + (targetX - parentX) * 0.55;

  return `M ${parentX} ${forkY} C ${c1x} ${forkY}, ${c2x} ${settleY}, ${targetX} ${settleY} L ${targetX} ${BOTTOM_Y}`;
}

export default function JourneyGraph({
  branches,
  commits,
  timelineMarkers,
  activeCommitId,
  activeFilter,
  onSelectCommit,
}) {
  const containerRef = useRef(null);
  const pathRefs = useRef({});
  const nodeRefs = useRef({});
  const [hoveredBranchId, setHoveredBranchId] = useState(null);
  const [hoveredCommit, setHoveredCommit] = useState(null);

  const visibleBranchIds = useMemo(() => {
    if (activeFilter === "all") return new Set(branches.map((b) => b.id));
    return new Set(
      commits
        .filter((c) => {
          if (activeFilter === "main") return c.category === "main";
          if (activeFilter === "education") return c.branchId === "education";
          if (activeFilter === "open-source") return c.branchId === "open-source";
          if (activeFilter === "professional") return c.category === "professional";
          return true;
        })
        .map((c) => c.branchId)
    );
  }, [activeFilter, branches, commits]);

  const branchMap = useMemo(() => {
    const map = {};
    branches.forEach((b) => {
      map[b.id] = b;
    });
    return map;
  }, [branches]);

  const sortedCommits = useMemo(
    () => [...commits].sort((a, b) => a.yRatio - b.yRatio),
    [commits]
  );

  // GSAP ScrollTrigger progressive path draw + chronological commit reveal
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const pathEls = branches
        .map((b) => pathRefs.current[b.id])
        .filter(Boolean);
      const nodeEls = sortedCommits
        .map((c) => nodeRefs.current[c.id])
        .filter(Boolean);

      pathEls.forEach((pathEl) => {
        const len = pathEl.getTotalLength();
        gsap.set(pathEl, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
      });

      gsap.set(nodeEls, {
        opacity: 0,
        scale: 0.4,
        transformOrigin: "center center",
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 78%",
          once: true,
        },
      });

      tl.to(pathEls, {
        strokeDashoffset: 0,
        duration: 0.95,
        stagger: 0.16,
        ease: "power2.out",
      }).to(
        nodeEls,
        {
          opacity: 1,
          scale: 1,
          duration: 0.38,
          stagger: 0.1,
          ease: "back.out(1.7)",
        },
        "-=0.65"
      );
    }, containerRef);

    return () => ctx.revert();
  }, [branches, sortedCommits]);

  const handleNodeKeyDown = (e, commitIndex) => {
    let nextIndex = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      nextIndex = (commitIndex + 1) % sortedCommits.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      nextIndex =
        (commitIndex - 1 + sortedCommits.length) % sortedCommits.length;
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelectCommit(sortedCommits[commitIndex].id);
      return;
    }

    if (nextIndex !== null) {
      const nextCommit = sortedCommits[nextIndex];
      onSelectCommit(nextCommit.id);
      const nextEl = nodeRefs.current[nextCommit.id];
      if (nextEl) nextEl.focus();
    }
  };

  const handleBranchPillClick = (branchId) => {
    const firstCommitOnBranch = sortedCommits.find(
      (c) => c.branchId === branchId
    );
    if (firstCommitOnBranch) {
      onSelectCommit(firstCommitOnBranch.id);
    }
  };

  return (
    <div ref={containerRef} className={styles.graphWrapper}>
      {/* Interactive Branch Legend */}
      <div className={styles.branchLegend} role="group" aria-label="Git branches">
        {branches.map((branch) => {
          const isDimmed =
            (hoveredBranchId && hoveredBranchId !== branch.id) ||
            (activeFilter !== "all" && !visibleBranchIds.has(branch.id));
          const isActiveBranch =
            branchMap[
              sortedCommits.find((c) => c.id === activeCommitId)?.branchId
            ]?.id === branch.id;

          return (
            <button
              key={branch.id}
              type="button"
              className={`${styles.branchPill} ${
                isActiveBranch ? styles.branchPillActive : ""
              } ${isDimmed ? styles.dimmed : ""}`}
              onMouseEnter={() => setHoveredBranchId(branch.id)}
              onMouseLeave={() => setHoveredBranchId(null)}
              onClick={() => handleBranchPillClick(branch.id)}
              aria-label={`Select ${branch.label} branch (${branch.title})`}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="currentColor"
                className={styles.branchIcon}
                style={{ color: `var(${branch.colorVar}, ${branch.fallbackColor})` }}
                aria-hidden="true"
              >
                <path d="M9.5 3.25a2.25 2.25 0 1 1 3 2.122V6A2.5 2.5 0 0 1 10 8.5H6a1 1 0 0 0-1 1v1.128a2.251 2.251 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.5 0v1.836A2.493 2.493 0 0 1 6 7h4a1 1 0 0 0 1-1v-.628A2.25 2.25 0 0 1 9.5 3.25Zm-6 0a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Zm8.25-.75a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z" />
              </svg>
              <span>{branch.label}</span>
            </button>
          );
        })}
      </div>

      {/* SVG Git Graph */}
      <div className={styles.svgContainer}>
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className={styles.svg}
          role="img"
          aria-label="Interactive Git branching timeline of Jatin Kumar's engineering journey"
        >
          {/* Chronological horizontal grid markers */}
          {timelineMarkers.map((marker) => {
            const y = getYFromRatio(marker.yRatio);
            return (
              <g key={marker.label} className={styles.markerGroup}>
                <text x="8" y={y + 4} className={styles.yearLabel}>
                  {marker.label}
                </text>
                <line
                  x1="68"
                  y1={y}
                  x2={SVG_WIDTH - 12}
                  y2={y}
                  className={styles.yearRule}
                />
              </g>
            );
          })}

          {/* Parallel Branch Paths */}
          {branches.map((branch) => {
            const d = buildBranchPath(branch, branches);
            const isHighlighted = hoveredBranchId === branch.id;
            const isDimmed =
              (hoveredBranchId && hoveredBranchId !== branch.id) ||
              (activeFilter !== "all" && !visibleBranchIds.has(branch.id));

            return (
              <g
                key={branch.id}
                className={`${styles.branchGroup} ${
                  isDimmed ? styles.branchDimmed : ""
                }`}
                onMouseEnter={() => setHoveredBranchId(branch.id)}
                onMouseLeave={() => setHoveredBranchId(null)}
              >
                {/* Invisible wider hit path for comfortable hover */}
                <path
                  d={d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="18"
                  className={styles.hitPath}
                />
                <path
                  ref={(el) => {
                    pathRefs.current[branch.id] = el;
                  }}
                  d={d}
                  fill="none"
                  stroke={`var(${branch.colorVar}, ${branch.fallbackColor})`}
                  strokeWidth={isHighlighted ? 3.5 : 2.25}
                  strokeLinecap="round"
                  className={styles.branchPath}
                />
              </g>
            );
          })}

          {/* Commit Nodes */}
          {sortedCommits.map((commit, idx) => {
            const branch = branchMap[commit.branchId];
            if (!branch) return null;

            const cx = getLaneX(branch.lane, branches.length);
            const cy = getYFromRatio(commit.yRatio);
            const isActive = commit.id === activeCommitId;
            const isDimmed =
              (hoveredBranchId && hoveredBranchId !== branch.id) ||
              (activeFilter !== "all" && !visibleBranchIds.has(branch.id));
            const color = `var(${branch.colorVar}, ${branch.fallbackColor})`;

            return (
              <g
                key={commit.id}
                ref={(el) => {
                  nodeRefs.current[commit.id] = el;
                }}
                role="button"
                tabIndex={0}
                aria-label={`${commit.title} (${commit.branchId}, ${commit.dateLabel})`}
                aria-pressed={isActive}
                className={`${styles.commitNode} ${
                  isActive ? styles.commitActive : ""
                } ${isDimmed ? styles.branchDimmed : ""}`}
                onClick={() => onSelectCommit(commit.id)}
                onKeyDown={(e) => handleNodeKeyDown(e, idx)}
                onMouseEnter={() => {
                  setHoveredBranchId(branch.id);
                  setHoveredCommit({ ...commit, cx, cy, color });
                }}
                onMouseLeave={() => {
                  setHoveredBranchId(null);
                  setHoveredCommit(null);
                }}
                onFocus={() => setHoveredCommit({ ...commit, cx, cy, color })}
                onBlur={() => setHoveredCommit(null)}
              >
                {/* 44px+ accessible touch target */}
                <circle cx={cx} cy={cy} r="22" fill="transparent" />

                {/* Selection ring */}
                {isActive && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="13"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    className={styles.activeRing}
                  />
                )}

                {/* Commit outer dot */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 7.5 : 6}
                  fill="var(--bg)"
                  stroke={color}
                  strokeWidth={isActive ? 3 : 2.25}
                />

                {/* Commit inner core */}
                {isActive && <circle cx={cx} cy={cy} r="2.8" fill={color} />}
              </g>
            );
          })}
        </svg>

        {/* Commit Hover / Focus Tooltip */}
        {hoveredCommit && (
          <div
            className={styles.tooltip}
            style={{
              left: `${(hoveredCommit.cx / SVG_WIDTH) * 100}%`,
              top: `${(hoveredCommit.cy / SVG_HEIGHT) * 100}%`,
            }}
            role="status"
          >
            <span className={styles.tooltipDate}>{hoveredCommit.dateLabel}</span>
            <span className={styles.tooltipTitle}>{hoveredCommit.title}</span>
          </div>
        )}
      </div>
    </div>
  );
}
