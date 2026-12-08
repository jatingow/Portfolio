import styles from "./HeroLaptop.module.css";

/**
 * 2.5D matte-graphite industrial laptop hardware shell.
 * Floating animation lives on .laptopFloat so outer Hero wrappers
 * (scroll, entrance, mouse-tilt) never compete with it.
 */
export default function LaptopShell({ isPaused = false, children }) {
  return (
    <div className={`${styles.laptopFloat} ${isPaused ? styles.paused : ""}`}>
      <div className={styles.laptopBody}>
        <div className={styles.lid}>
          <div className={styles.lidRim} aria-hidden="true" />
          <div className={styles.cameraDot} aria-hidden="true" />
          <div className={styles.bezel}>
            {children}
            <div className={styles.glassSheen} aria-hidden="true" />
          </div>
        </div>

        <div className={styles.hinge} aria-hidden="true" />
        <div className={styles.baseDeck} aria-hidden="true">
          <div className={styles.thumbNotch} />
        </div>
      </div>

      <div className={styles.groundShadow} aria-hidden="true" />
    </div>
  );
}
