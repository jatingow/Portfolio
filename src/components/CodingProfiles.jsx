import { motion, useReducedMotion } from "framer-motion";
import { useCodingStats } from "../hooks/useCodingStats";
import CodingProfileStats from "./CodingProfileStats";
import CodingActivityHeatmap from "./CodingActivityHeatmap";
import styles from "./CodingProfiles.module.css";

function formatSyncDate(isoString) {
  if (!isoString) return null;
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function CodingProfiles() {
  const prefersReducedMotion = useReducedMotion();
  const {
    loading,
    error,
    lastSynced,
    isCacheStale,
    configuredUsernames,
    leetcode,
    geeksforgeeks,
  } = useCodingStats();

  const syncedLabel = formatSyncDate(lastSynced);

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={styles.section}
      aria-label="Algorithmic Practice"
    >
      <div className={styles.sectionHeader}>
        <h4 className={styles.sectionTitle}>Algorithmic Practice</h4>
        <div className={styles.syncMeta}>
          {syncedLabel && (
            <span className={styles.syncText}>
              Last synced: {syncedLabel}
              {isCacheStale ? " (outdated)" : ""}
            </span>
          )}
          {error && (
            <span className={styles.errorText}>Cache unavailable</span>
          )}
        </div>
      </div>

      {/* Side-by-side on desktop, stacked on mobile */}
      <div className={styles.profilesGrid}>
        <CodingProfileStats
          platform="leetcode"
          username={configuredUsernames.leetcode}
          data={leetcode}
          loading={loading}
        />
        <CodingProfileStats
          platform="geeksforgeeks"
          username={configuredUsernames.geeksforgeeks}
          data={geeksforgeeks}
          loading={loading}
        />
      </div>

      {/* Shared 12-Month Interactive Coding Activity Heatmap */}
      <CodingActivityHeatmap
        leetcode={leetcode}
        geeksforgeeks={geeksforgeeks}
      />
    </motion.section>
  );
}
