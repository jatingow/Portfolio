import { useMemo, useState } from "react";
import styles from "./ContributionLedger.module.css";

function GitStatusIcon({ status }) {
  if (status === "merged") {
    return (
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-label="Merged pull request"
        className={styles.iconMerged}
      >
        <path d="M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z" />
      </svg>
    );
  }
  if (status === "open") {
    return (
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-label="Open pull request"
        className={styles.iconOpen}
      >
        <path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z" />
      </svg>
    );
  }
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-label="Git commit"
      className={styles.iconCommit}
    >
      <path d="M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5Zm-1.43-.75a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z" />
    </svg>
  );
}

export default function ContributionLedger({ contributions = [] }) {
  const [expandedId, setExpandedId] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [repoFilter, setRepoFilter] = useState("all");

  const types = useMemo(
    () => Array.from(new Set(contributions.map((c) => c.type).filter(Boolean))),
    [contributions]
  );

  const repos = useMemo(
    () => Array.from(new Set(contributions.map((c) => c.repo).filter(Boolean))),
    [contributions]
  );

  const showTypeFilters = contributions.length >= 2 && types.length > 1;
  const showRepoFilters = contributions.length >= 2 && repos.length > 1;

  const filteredContributions = useMemo(() => {
    return contributions.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (repoFilter !== "all" && item.repo !== repoFilter) return false;
      return true;
    });
  }, [contributions, typeFilter, repoFilter]);

  return (
    <section
      className={styles.ledgerSection}
      aria-label="Open-Source Contribution Ledger"
    >
      <div className={styles.ledgerHeader}>
        <div className={styles.ledgerTitleGroup}>
          <span className={styles.ledgerEyebrow}>CONTRIBUTION LEDGER</span>
          <span className={styles.ledgerCount}>
            {contributions.length === 0
              ? "0 VERIFIED ENTRIES"
              : `${filteredContributions.length} OF ${contributions.length}`}
          </span>
        </div>

        {(showTypeFilters || showRepoFilters) && (
          <div className={styles.ledgerFilters}>
            {showTypeFilters && (
              <div className={styles.filterGroup} role="group" aria-label="Filter by contribution type">
                <button
                  type="button"
                  onClick={() => setTypeFilter("all")}
                  className={`${styles.filterChip} ${
                    typeFilter === "all" ? styles.filterChipActive : ""
                  }`}
                >
                  All Types
                </button>
                {types.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`${styles.filterChip} ${
                      typeFilter === t ? styles.filterChipActive : ""
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}

            {showRepoFilters && (
              <select
                aria-label="Filter by repository"
                value={repoFilter}
                onChange={(e) => setRepoFilter(e.target.value)}
                className={styles.repoSelect}
              >
                <option value="all">All Repositories</option>
                {repos.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>

      {contributions.length === 0 ? (
        <div className={styles.emptyLedger}>
          <div className={styles.emptyIconRow}>
            <GitStatusIcon status="commit" />
            <span className={styles.emptyCode}>
              ledger.entries === 0 · waiting for verified PR links
            </span>
          </div>
          <p className={styles.emptyText}>
            Individual pull requests, commit hashes, and diff statistics are not
            hardcoded here without verified records. Add entries to{" "}
            <code>openSourceContributions</code> in{" "}
            <code>src/data/journeyData.js</code> to populate expandable rows and
            diffs.
          </p>
          <a
            href="https://github.com/jatingow"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.githubLink}
          >
            <span>View GitHub Activity (@jatingow)</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      ) : (
        <div className={styles.rowsList}>
          {filteredContributions.map((entry) => {
            const isExpanded = expandedId === entry.id;
            return (
              <div key={entry.id} className={styles.rowItem}>
                <button
                  type="button"
                  className={styles.rowTrigger}
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedId(isExpanded ? null : entry.id)
                  }
                >
                  <div className={styles.rowMain}>
                    <GitStatusIcon status={entry.status} />
                    <span className={styles.repoName}>{entry.repo}</span>
                    <span className={styles.entryTitle}>{entry.title}</span>
                  </div>

                  <div className={styles.rowMeta}>
                    {entry.type && (
                      <span className={styles.typeBadge}>{entry.type}</span>
                    )}
                    {entry.diffStats && (
                      <span className={styles.diffStats}>
                        <span className={styles.additions}>
                          +{entry.diffStats.additions}
                        </span>{" "}
                        <span className={styles.deletions}>
                          -{entry.diffStats.deletions}
                        </span>
                      </span>
                    )}
                    <span className={styles.entryDate}>{entry.date}</span>
                    <span className={styles.expandGlyph} aria-hidden="true">
                      {isExpanded ? "−" : "+"}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className={styles.rowDetails}>
                    {entry.summary && (
                      <p className={styles.entrySummary}>{entry.summary}</p>
                    )}

                    {entry.context && (
                      <dl className={styles.contextGrid}>
                        {entry.context.problem && (
                          <div className={styles.contextItem}>
                            <dt>Problem</dt>
                            <dd>{entry.context.problem}</dd>
                          </div>
                        )}
                        {entry.context.approach && (
                          <div className={styles.contextItem}>
                            <dt>Technical Approach</dt>
                            <dd>{entry.context.approach}</dd>
                          </div>
                        )}
                        {entry.context.changes && (
                          <div className={styles.contextItem}>
                            <dt>Changes Implemented</dt>
                            <dd>{entry.context.changes}</dd>
                          </div>
                        )}
                        {entry.context.impact && (
                          <div className={styles.contextItem}>
                            <dt>Result / Impact</dt>
                            <dd>{entry.context.impact}</dd>
                          </div>
                        )}
                      </dl>
                    )}

                    {entry.diff && entry.diff.length > 0 && (
                      <pre className={styles.diffViewer}>
                        <code>
                          {entry.diff.map((d, i) => (
                            <span
                              key={i}
                              className={
                                d.type === "add"
                                  ? styles.diffAdd
                                  : d.type === "del"
                                  ? styles.diffDel
                                  : styles.diffCtx
                              }
                            >
                              {d.type === "add"
                                ? "+ "
                                : d.type === "del"
                                ? "- "
                                : "  "}
                              {d.line}
                              {"\n"}
                            </span>
                          ))}
                        </code>
                      </pre>
                    )}

                    {entry.url && (
                      <a
                        href={entry.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.githubLink}
                      >
                        <span>Inspect on GitHub</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
