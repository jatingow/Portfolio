import { useEffect, useRef, useState } from "react";
import styles from "./Terminal/Terminal.module.css";

const BOOT_STEPS = [
  "Initializing portfolio environment",
  "Mounting virtual filesystem",
  "Loading developer profile",
  "Loading project archive",
  "Starting terminal services",
  "System ready",
];

/**
 * Simulated ~1.25s Linux boot sequence inside the virtual laptop screen.
 * Automatically skips under prefers-reduced-motion and provides a manual Skip control.
 */
export default function BootSequence({ isActive, onComplete }) {
  const [visibleCount, setVisibleCount] = useState(0);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!isActive) return undefined;

    completedRef.current = false;
    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      completedRef.current = true;
      onCompleteRef.current?.();
      return undefined;
    }

    setVisibleCount(1);
    const timers = [];

    BOOT_STEPS.forEach((_, idx) => {
      if (idx === 0) return;
      const t = setTimeout(() => {
        setVisibleCount(idx + 1);
      }, idx * 185);
      timers.push(t);
    });

    const finishTimer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
    }, BOOT_STEPS.length * 185 + 140);
    timers.push(finishTimer);

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [isActive]);

  const handleSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current?.();
  };

  return (
    <div className={styles.bootContainer} role="status" aria-live="polite">
      <div className={styles.bootHeader}>
        <span className={styles.bootBrand}>PORTFOLIO.OS · Browser Simulation</span>
        <button
          type="button"
          onClick={handleSkip}
          className={styles.skipBootBtn}
          aria-label="Skip boot sequence"
        >
          Skip
        </button>
      </div>

      <div className={styles.bootLines}>
        {BOOT_STEPS.slice(0, visibleCount).map((msg, idx) => {
          const isReady = idx === BOOT_STEPS.length - 1;
          return (
            <div key={msg} className={styles.bootLine}>
              <span className={isReady ? styles.bootOkAccent : styles.bootOk}>
                [ OK ]
              </span>
              <span className={isReady ? styles.bootMsgReady : styles.bootMsg}>
                {msg}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
