import styles from "../Projects.module.css";

/**
 * Free-floating project visual with isolated transform layers:
 * 1. .visualSlot (editorial grid placement)
 * 2. [data-visual-scroll] (scroll-linked y, scale, opacity)
 * 3. [data-visual-depth] (3D perspective & resting rotation)
 * 4. .visualFrame (hover lift + minimal browser chrome)
 */
export default function ProjectVisual({
  scene,
  index,
  onOpenLiveDemo,
}) {
  return (
    <div className={styles.visualSlot}>
      <div className={styles.visualLayer} data-visual-scroll>
        <div className={styles.visualLayer} data-visual-depth>
          <button
            type="button"
            onClick={() => onOpenLiveDemo?.(scene)}
            className={styles.visualFrame}
            data-cursor="view"
            aria-label={`Open ${scene.title} interactive live demo`}
          >
            {/* Minimal browser bar representing the live web application */}
            <div className={styles.browserBar} aria-hidden="true">
              <div className={styles.browserDots}>
                <span />
                <span />
                <span />
              </div>
              <span className={styles.browserUrl}>
                {scene.live?.replace(/^https?:\/\//, "").replace(/\/$/, "") || scene.slug}
              </span>
            </div>

            <div className={styles.screenshotWrap}>
              <img
                src={scene.image}
                alt={`${scene.title} — ${scene.subtitle}`}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                className={styles.screenshotImg}
              />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
