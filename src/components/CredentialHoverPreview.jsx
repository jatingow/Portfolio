import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import styles from "./Certifications.module.css";

const SPRING_CONFIG = { stiffness: 320, damping: 28, mass: 0.6 };

export default function CredentialHoverPreview({
  credential,
  pointerX,
  pointerY,
  isVisible,
}) {
  const prefersReducedMotion = useReducedMotion();

  const smoothX = useSpring(pointerX, SPRING_CONFIG);
  const smoothY = useSpring(pointerY, SPRING_CONFIG);

  // Subtle restrained horizontal tilt based on pointer X relative to viewport center
  const rotate = useTransform(smoothX, (val) => {
    if (prefersReducedMotion || typeof window === "undefined") return 0;
    const norm = (val / Math.max(1, window.innerWidth) - 0.5) * 2;
    return Math.max(-2.5, Math.min(2.5, norm * 2.5));
  });

  const assetSrc = credential?.thumbnail || credential?.highResAsset || null;
  const isPdf =
    typeof assetSrc === "string" && assetSrc.toLowerCase().endsWith(".pdf");

  return (
    <AnimatePresence>
      {isVisible && credential && assetSrc && (
        <motion.div
          key={credential.id}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.94, y: 8 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.94, y: 8 }
          }
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={styles.hoverPreviewPortal}
          style={{
            left: smoothX,
            top: smoothY,
            rotate,
          }}
          aria-hidden="true"
        >
          <div className={styles.hoverPreviewFrame}>
            {isPdf ? (
              <iframe
                src={`${encodeURI(assetSrc)}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
                title={`${credential.title} preview`}
                tabIndex={-1}
                className={styles.hoverPreviewPdf}
              />
            ) : (
              <img
                src={assetSrc}
                alt=""
                className={styles.hoverPreviewImg}
              />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
