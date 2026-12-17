import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  journeyBranches,
  journeyCommits,
  timelineMarkers,
  openSourceContributions,
} from "../data/journeyData";
import JourneyGraph from "./JourneyGraph";
import JourneyDetails from "./JourneyDetails";
import ContributionLedger from "./ContributionLedger";
import styles from "./Experience.module.css";

export default function Experience() {
  const defaultEngineeringCommit =
    [...journeyCommits].reverse().find((c) => c.branchId === "education") ||
    journeyCommits[journeyCommits.length - 1];
  const [activeCommitId, setActiveCommitId] = useState(
    defaultEngineeringCommit?.id || null
  );
  const [direction, setDirection] = useState(1);

  const handleSelectCommit = (nextId) => {
    if (nextId === activeCommitId) return;
    const prevIdx = journeyCommits.findIndex((c) => c.id === activeCommitId);
    const nextIdx = journeyCommits.findIndex((c) => c.id === nextId);
    setDirection(nextIdx >= prevIdx ? 1 : -1);
    setActiveCommitId(nextId);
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
    activeCommit?.branchId === "open-source" || activeCommit?.showLedger;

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
        </motion.div>

        {/* Asymmetric Split-Screen Layout: 40% Graph / 60% Details & Ledger */}
        <div className={styles.splitLayout}>
          <div className={styles.leftColumn}>
            <JourneyGraph
              branches={journeyBranches}
              commits={journeyCommits}
              timelineMarkers={timelineMarkers}
              activeCommitId={activeCommitId}
              activeFilter="all"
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
