import { useCallback, useState } from "react";

const MAX_HISTORY_ITEMS = 50;

/**
 * Bounded command history with Up/Down arrow traversal.
 */
export function useCommandHistory() {
  const [history, setHistory] = useState([]);
  const [cursorIndex, setCursorIndex] = useState(-1);

  const pushCommand = useCallback((cmd) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    setHistory((prev) => {
      const next = prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed];
      return next.length > MAX_HISTORY_ITEMS
        ? next.slice(next.length - MAX_HISTORY_ITEMS)
        : next;
    });
    setCursorIndex(-1);
  }, []);

  const navigateUp = useCallback(() => {
    if (history.length === 0) return null;
    const nextIdx = cursorIndex === -1 ? history.length - 1 : Math.max(0, cursorIndex - 1);
    setCursorIndex(nextIdx);
    return history[nextIdx];
  }, [history, cursorIndex]);

  const navigateDown = useCallback(() => {
    if (history.length === 0 || cursorIndex === -1) return null;
    if (cursorIndex >= history.length - 1) {
      setCursorIndex(-1);
      return "";
    }
    const nextIdx = cursorIndex + 1;
    setCursorIndex(nextIdx);
    return history[nextIdx];
  }, [history, cursorIndex]);

  const resetCursor = useCallback(() => {
    setCursorIndex(-1);
  }, []);

  return {
    history,
    pushCommand,
    navigateUp,
    navigateDown,
    resetCursor,
  };
}
