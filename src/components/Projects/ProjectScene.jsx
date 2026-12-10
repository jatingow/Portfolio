import ProjectInformation from "./ProjectInformation";
import ProjectVisual from "./ProjectVisual";
import styles from "../Projects.module.css";

export default function ProjectScene({
  scene,
  index,
  onOpenLiveDemo,
}) {
  const isReversed = index % 2 === 1;
  const num = String(index + 1).padStart(2, "0");

  return (
    <article
      id={`project-${scene.slug}`}
      className={`${styles.scene} ${isReversed ? styles.sceneReversed : ""}`}
      data-project-scene={index}
      aria-label={`Project ${num}: ${scene.title}`}
    >
      {/* Oversized decorative background typography */}
      <div
        className={`${styles.bgTypo} ${
          isReversed ? styles.bgTypoLeft : styles.bgTypoRight
        }`}
        data-bg-typo
        aria-hidden="true"
      >
        <span className={styles.bgTypoNum}>{num}</span>
        <span className={styles.bgTypoTitle}>{scene.title.toUpperCase()}</span>
      </div>

      <div className={`container ${styles.sceneContainer}`}>
        <div
          className={`${styles.sceneGrid} ${
            isReversed ? styles.sceneGridReversed : ""
          }`}
        >
          <ProjectInformation
            scene={scene}
            index={index}
            onOpenLiveDemo={onOpenLiveDemo}
          />

          <ProjectVisual
            scene={scene}
            index={index}
            onOpenLiveDemo={onOpenLiveDemo}
          />
        </div>
      </div>
    </article>
  );
}
