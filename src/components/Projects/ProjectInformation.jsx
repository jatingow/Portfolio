import styles from "../Projects.module.css";

export default function ProjectInformation({
  scene,
  index,
  onOpenLiveDemo,
}) {
  const num = String(index + 1).padStart(2, "0");

  return (
    <div className={styles.infoColumn} data-scene-info>
      <div className={styles.infoMetaRow}>
        <span className={styles.sceneNumber} data-scene-num>
          {num}
        </span>
        <span className={styles.sceneType}>
          {scene.type} · {scene.year}
        </span>
      </div>

      <h3 className={styles.sceneTitle}>
        <span className={styles.titleMask}>
          <span className={styles.titleInner} data-scene-title>
            {scene.title}
          </span>
        </span>
      </h3>

      <p className={styles.sceneSubtitle} data-scene-body>
        {scene.subtitle}
      </p>

      <p className={styles.sceneDesc} data-scene-body>
        {scene.desc}
      </p>

      <ul className={styles.techList} aria-label={`${scene.title} technologies`} data-scene-body>
        {scene.tags.map((tag) => (
          <li key={tag} className={styles.techItem}>
            {tag}
          </li>
        ))}
      </ul>

      <div className={styles.actionsRow} data-scene-actions>
        {onOpenLiveDemo && (
          <button
            type="button"
            onClick={() => onOpenLiveDemo(scene)}
            className={styles.primaryActionBtn}
            data-cursor="view"
          >
            <span>Live Demo</span>
            <span aria-hidden="true">↗</span>
          </button>
        )}

        {scene.live && (
          <a
            href={scene.live}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.secondaryActionLink}
            data-cursor="open"
          >
            <span>Visit</span>
            <span aria-hidden="true">↗</span>
          </a>
        )}

        {scene.github && (
          <a
            href={scene.github}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.secondaryActionLink}
            data-cursor="open"
          >
            <span>Code</span>
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </div>
  );
}
