import styles from "../Projects.module.css";

/**
 * Preconfigured ambient radial-gradient layers per project.
 * Crossfades strictly via opacity to avoid gradient recalculation during scroll.
 */
export default function AmbientBackground({ scenes, activeIndex }) {
  return (
    <div className={styles.ambientStage} aria-hidden="true">
      {scenes.map((scene, idx) => (
        <div
          key={scene.slug}
          className={`${styles.ambientLayer} ${
            idx === activeIndex ? styles.ambientLayerActive : ""
          }`}
          style={{ "--scene-ambient": scene.ambientColor }}
        />
      ))}
    </div>
  );
}
