import { useEffect, useRef } from "react";
import styles from "./Terminal.module.css";

export default function CommandOutput({ entries, isExpanded = false }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [entries]);

  return (
    <div
      ref={scrollRef}
      className={`${styles.outputArea} ${isExpanded ? styles.outputAreaExpanded : ""}`}
      data-lenis-prevent
      data-cursor="text"
      role="log"
      aria-live="polite"
      aria-label="Terminal output"
    >
      {entries.map((entry) => (
        <div key={entry.id} className={styles.entryBlock}>
          {entry.commandEcho && (
            <div className={styles.echoLine}>
              <span className={styles.promptUser}>jatin@portfolio</span>
              <span className={styles.promptSep}>:</span>
              <span className={styles.promptPath}>{entry.cwd || "~"}</span>
              <span className={styles.promptDollar}>$</span>{" "}
              <span className={styles.echoCmd}>{entry.commandEcho}</span>
            </div>
          )}

          {entry.blocks?.map((block, bIdx) => {
            if (block.type === "neofetch") {
              return (
                <div key={bIdx} className={styles.neofetchGrid}>
                  <pre className={styles.neofetchAscii} aria-hidden="true">
                    {block.ascii.join("\n")}
                  </pre>
                  <div className={styles.neofetchFields}>
                    {block.fields.map((f) => (
                      <div key={f.key} className={styles.neofetchRow}>
                        <span className={styles.neofetchKey}>{f.key}:</span>
                        <span className={styles.neofetchVal}>{f.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
            return null;
          })}

          {entry.lines?.map((line, lIdx) => {
            if (line.kind === "kv") {
              return (
                <div key={lIdx} className={styles.kvLine}>
                  <span className={styles.kvKey}>{line.key}</span>
                  <span className={styles.kvVal}>{line.val}</span>
                </div>
              );
            }

            const cls =
              line.kind === "heading"
                ? styles.lineHeading
                : line.kind === "accent"
                  ? styles.lineAccent
                  : line.kind === "error"
                    ? styles.lineError
                    : line.kind === "muted"
                      ? styles.lineMuted
                      : styles.lineText;

            return (
              <div key={lIdx} className={cls}>
                {line.text}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
