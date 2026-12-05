import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import CodingProfiles from "./CodingProfiles";
import styles from "./JourneyDetails.module.css";

export default function JourneyDetails({ commit, branch, direction = 1 }) {
  const prefersReducedMotion = useReducedMotion();

  if (!commit) {
    return (
      <div className={styles.emptyState}>
        <p className={styles.emptyBranch}>git log --branch=work</p>
        <h3 className={styles.emptyTitle}>No Professional Experience Entries Yet</h3>
        <p className={styles.emptyDesc}>
          No employment or internship milestones have been added to the portfolio
          data yet. Future work branches can be added in{" "}
          <code>src/data/journeyData.js</code> and will render automatically.
        </p>
      </div>
    );
  }

  const branchColor = branch
    ? `var(${branch.colorVar}, ${branch.fallbackColor})`
    : "var(--accent-cyan)";

  const variants = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : {
        initial: { opacity: 0, y: direction * 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: direction * -10 },
      };

  return (
    <AnimatePresence mode="wait">
      <motion.article
        key={commit.id}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className={styles.detailsContainer}
        aria-live="polite"
      >
        {/* Git-inspired metadata bar */}
        <div className={styles.metaBar}>
          <span className={styles.branchTag}>
            <svg
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="currentColor"
              className={styles.branchIcon}
              style={{ color: branchColor }}
              aria-hidden="true"
            >
              <path d="M9.5 3.25a2.25 2.25 0 1 1 3 2.122V6A2.5 2.5 0 0 1 10 8.5H6a1 1 0 0 0-1 1v1.128a2.251 2.251 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.5 0v1.836A2.493 2.493 0 0 1 6 7h4a1 1 0 0 0 1-1v-.628A2.25 2.25 0 0 1 9.5 3.25Zm-6 0a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Zm8.25-.75a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z" />
            </svg>
            <span>branch: {branch?.label || commit.branchId}</span>
          </span>
          <span className={styles.metaDivider} aria-hidden="true">
            /
          </span>
          <span className={styles.durationText}>{commit.duration}</span>
        </div>

        {/* Title & Organisation */}
        <header className={styles.header}>
          <h3 className={styles.roleTitle}>{commit.role}</h3>
          <p className={styles.organization}>{commit.organization}</p>
        </header>

        {/* Description */}
        <div className={styles.bodyBlock}>
          {commit.summary && <p className={styles.summary}>{commit.summary}</p>}
          {commit.description && (
            <p className={styles.description}>{commit.description}</p>
          )}
        </div>

        {/* Responsibilities & Highlights (for non-engineering) or Algorithmic Practice (for engineering) */}
        {commit.branchId === "education" ? (
          <CodingProfiles />
        ) : (
          (commit.responsibilities?.length > 0 ||
            commit.achievements?.length > 0) && (
            <div className={styles.listsGrid}>
              {commit.responsibilities?.length > 0 && (
                <div className={styles.listSection}>
                  <h4 className={styles.subHeading}>Responsibilities</h4>
                  <ul className={styles.editorialList}>
                    {commit.responsibilities.map((item, idx) => (
                      <li key={idx} className={styles.editorialListItem}>
                        <span className={styles.bullet} aria-hidden="true">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {commit.achievements?.length > 0 && (
                <div className={styles.listSection}>
                  <h4 className={styles.subHeading}>Key Highlights</h4>
                  <ul className={styles.editorialList}>
                    {commit.achievements.map((item, idx) => (
                      <li key={idx} className={styles.editorialListItem}>
                        <span className={styles.bullet} aria-hidden="true">
                          →
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )
        )}

        {/* Technologies */}
        {commit.technologies?.length > 0 && (
          <div className={styles.footerRow}>
            <div className={styles.techGroup}>
              <span className={styles.subHeading}>Stack & Concepts</span>
              <div className={styles.techTags}>
                {commit.technologies.map((tech) => (
                  <span key={tech} className={styles.techTag}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {commit.links?.length > 0 && (
              <div className={styles.linksGroup}>
                <span className={styles.subHeading}>References</span>
                <div className={styles.linksList}>
                  {commit.links.map((link) => (
                    <a
                      key={link.href + link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.extLink}
                    >
                      <span>{link.label}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </motion.article>
    </AnimatePresence>
  );
}
