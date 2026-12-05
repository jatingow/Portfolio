import { useEffect, useState } from "react";
import { CODING_PROFILE_CONFIG } from "../config/codingProfiles";

/**
 * Loads cached LeetCode & GeeksforGeeks profile statistics from /data/coding-stats.json.
 * Handles loading, network errors, unconfigured usernames, and stale (>24h) cache states
 * without making direct third-party API calls on every visitor load.
 */
export function useCodingStats() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function loadCachedStats() {
      try {
        setLoading(true);
        const res = await fetch(CODING_PROFILE_CONFIG.cachedDataPath, {
          signal: controller.signal,
          cache: "no-cache",
        });

        if (!res.ok) {
          throw new Error(`Failed to load cached coding stats (HTTP ${res.status})`);
        }

        const json = await res.json();
        if (isMounted) {
          setData(json);
          setError(null);
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        if (isMounted) {
          setError(err.message || "Unable to load coding profile cache");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadCachedStats();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  const lcUsername = CODING_PROFILE_CONFIG.leetcode.username.trim();
  const gfgUsername = CODING_PROFILE_CONFIG.geeksforgeeks.username.trim();
  const hasAnyUsername = Boolean(lcUsername || gfgUsername);

  const isCacheStale = (() => {
    if (!data?.lastSynced) return false;
    const syncedTime = new Date(data.lastSynced).getTime();
    if (Number.isNaN(syncedTime)) return false;
    const ageHours = (Date.now() - syncedTime) / (1000 * 60 * 60);
    return ageHours > CODING_PROFILE_CONFIG.cacheMaxAgeHours;
  })();

  return {
    loading,
    error,
    lastSynced: data?.lastSynced || null,
    isCacheStale,
    hasAnyUsername,
    configuredUsernames: {
      leetcode: lcUsername,
      geeksforgeeks: gfgUsername,
    },
    leetcode: data?.leetcode || null,
    geeksforgeeks: data?.geeksforgeeks || null,
  };
}
