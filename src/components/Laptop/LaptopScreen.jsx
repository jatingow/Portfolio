import BootSequence from "./BootSequence";
import Terminal from "./Terminal/Terminal";
import styles from "./HeroLaptop.module.css";

/**
 * Arch/Hyprland-inspired screen surface with minimal title bar,
 * expand control, BootSequence, and shared Terminal instance.
 */
export default function LaptopScreen({
  bootState,
  onBootComplete,
  isExpanded = false,
  onToggleExpand,
  expandBtnRef,
  terminalProps,
}) {
  return (
    <div className={styles.screenViewport}>
      <div className={styles.screenAmbient} aria-hidden="true" />

      {/* Minimal Waybar-inspired Title Bar */}
      <div className={styles.topBar}>
        <div className={styles.barLeft}>
          <span className={styles.osDot} aria-hidden="true" />
          <span className={styles.osTitle}>PORTFOLIO.OS</span>
        </div>

        <div className={styles.barCenter}>
          <span className={styles.branchPill}>arch · hyprland</span>
        </div>

        <div className={styles.barRight}>
          {onToggleExpand && (
            <button
              ref={expandBtnRef}
              type="button"
              onClick={onToggleExpand}
              className={styles.expandBtn}
              aria-label={isExpanded ? "Close expanded terminal" : "Expand terminal"}
              title={isExpanded ? "Close (Esc)" : "Expand terminal"}
            >
              {isExpanded ? "✕" : "⤢"}
            </button>
          )}
        </div>
      </div>

      {/* Screen Content */}
      <div className={styles.screenBody}>
        {bootState === "booting" || bootState === "waiting" ? (
          <BootSequence
            isActive={bootState === "booting"}
            onComplete={onBootComplete}
          />
        ) : (
          <Terminal {...terminalProps} isExpanded={isExpanded} />
        )}
      </div>
    </div>
  );
}
