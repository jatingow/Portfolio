import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  journeyBranches,
  journeyCommits,
  journeyFilters,
  timelineMarkers,
  openSourceContributions,
} from "../data/journeyData";
import JourneyGraph from "./JourneyGraph";
import JourneyDetails from "./JourneyDetails";
import ContributionLedger from "./ContributionLedger";
import styles from "./Experience.module.css";

export default function Experience() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeCommitId, setActiveCommitId] = useState(
    journeyCommits[journeyCommits.length - 1]?.id || null
  );
  const [direction, setDirection] = useState(1);

  // Only show filters that have backing commits (hide unnecessary filters when data is insufficient)
  const availableFilters = useMemo(() => {
    const hasMain = journeyCommits.some((c) => c.category === "main");
    const hasEducation = journeyCommits.some((c) => c.branchId === "education");
    const hasOpenSource = journeyCommits.some(
      (c) => c.branchId === "open-source"
    );
    const hasProfessional = journeyCommits.some(
      (c) => c.category === "professional"
    );

    return journeyFilters.filter((f) => {
      if (f.id === "all") return true;
      if (f.id === "main") return hasMain;
      if (f.id === "education") return hasEducation;
      if (f.id === "open-source") return hasOpenSource;
      if (f.id === "professional") return hasProfessional;
      return true;
    });
  }, []);

  const handleSelectCommit = (nextId) => {
    if (nextId === activeCommitId) return;
    const prevIdx = journeyCommits.findIndex((c) => c.id === activeCommitId);
    const nextIdx = journeyCommits.findIndex((c) => c.id === nextId);
    setDirection(nextIdx >= prevIdx ? 1 : -1);
    setActiveCommitId(nextId);
  };

  const handleFilterChange = (filterId) => {
    setActiveFilter(filterId);

    if (filterId === "all") return;

    const matchingCommit = journeyCommits.find((c) => {
      if (filterId === "main") return c.category === "main";
      if (filterId === "education") return c.branchId === "education";
      if (filterId === "open-source") return c.branchId === "open-source";
      if (filterId === "professional") return c.category === "professional";
      return true;
    });

    if (matchingCommit) {
      handleSelectCommit(matchingCommit.id);
    }
  };

  const activeCommit = useMemo(
    () => journeyCommits.find((c) => c.id === activeCommitId) || null,
    [activeCommitId]
  );

  const activeBranch = useMemo(
    () =>
      activeCommit
        ? journeyBranches.find((b) => b.id === activeCommit.branchId) || null
        : null,
    [activeCommit]
  );

  const showLedger =
    activeFilter === "open-source" ||
    activeCommit?.branchId === "open-source" ||
    activeCommit?.showLedger;

  return (
    <section className={styles.section} id="experience">
      <div className="container">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -40px 0px" }}
          transition={{ duration: 0.5 }}
          className={`section-header-eyebrow ${styles.headerRow}`}
        >
          <div className={`section-tag ${styles.headingTag}`}>
            <span>JOURNEY</span>
          </div>

          {/* Subtle Filter Controls */}
          {availableFilters.length > 1 && (
            <div
              className={styles.filterBar}
              role="group"
              aria-label="Filter journey branches"
            >
              {availableFilters.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => handleFilterChange(filter.id)}
                    className={`${styles.filterBtn} ${
                      isActive ? styles.filterBtnActive : ""
                    }`}
                    aria-pressed={isActive}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Asymmetric Split-Screen Layout: 40% Graph / 60% Details & Ledger */}
        <div className={styles.splitLayout}>
          <div className={styles.leftColumn}>
            <JourneyGraph
              branches={journeyBranches}
              commits={journeyCommits}
              timelineMarkers={timelineMarkers}
              activeCommitId={activeCommitId}
              activeFilter={activeFilter}
              onSelectCommit={handleSelectCommit}
            />
          </div>

          <div className={styles.rightColumn}>
            <JourneyDetails
              commit={activeCommit}
              branch={activeBranch}
              direction={direction}
            />

            {showLedger && (
              <ContributionLedger contributions={openSourceContributions} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
