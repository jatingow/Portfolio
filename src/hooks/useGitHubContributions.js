import { useEffect, useState } from "react";

export function useGitHubContributions() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        const res = await fetch("/data/github-contributions.json", {
          signal: controller.signal,
          cache: "no-cache",
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const json = await res.json();
        if (isMounted) {
          setData(json);
          setError(null);
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        if (isMounted) {
          setError(err.message || "Unable to load GitHub contributions");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  return {
    loading,
    error,
    username: data?.username || "jatingow",
    lastSynced: data?.lastSynced || null,
    isOutdated: Boolean(data?.isOutdated),
    calendar: data?.calendar || null,
  };
}
