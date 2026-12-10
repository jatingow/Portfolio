import { useSmoothScroll } from "../../context/SmoothScrollContext";
import styles from "../Projects.module.css";

export default function ProjectProgress({
  scenes,
  activeIndex,
  isVisible,
}) {
  const { scrollTo } = useSmoothScroll();
  if (!scenes.length) return null;

  const nextScene = scenes[activeIndex + 1] || null;

  const handleJump = (slug) => {
    scrollTo(`#project-${slug}`, { offset: 0 });
  };

  return (
    <nav
      className={`${styles.progressDock} ${
        isVisible ? styles.progressDockVisible : ""
      }`}
      aria-label="Projects exhibition progress"
      aria-hidden={!isVisible}
    >
      <div className={styles.progressTrack}>
        {scenes.map((scene, idx) => {
          const num = String(idx + 1).padStart(2, "0");
          const isActive = idx === activeIndex;
          return (
            <div key={scene.slug} className={styles.progressStep}>
              <button
                type="button"
                onClick={() => handleJump(scene.slug)}
                className={`${styles.progressBtn} ${
                  isActive ? styles.progressBtnActive : ""
                }`}
                aria-label={`Jump to project ${num}: ${scene.title}`}
                aria-current={isActive ? "step" : undefined}
                tabIndex={isVisible ? 0 : -1}
              >
                {num}
              </button>
              {idx < scenes.length - 1 && (
                <span
                  className={`${styles.progressLine} ${
                    idx < activeIndex ? styles.progressLinePassed : ""
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>

      {nextScene && (
        <div className={styles.nextHint} aria-hidden="true">
          <span className={styles.nextLabel}>NEXT</span>
          <span className={styles.nextTitle}>{nextScene.title}</span>
        </div>
      )}
    </nav>
  );
}
