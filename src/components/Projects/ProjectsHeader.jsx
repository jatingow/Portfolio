import { motion, useReducedMotion } from "framer-motion";
import styles from "../Projects.module.css";

export default function ProjectsHeader({ projectCount }) {
  const prefersReducedMotion = useReducedMotion();
  const formattedCount = String(projectCount).padStart(2, "0");

  return (
    <div className="container">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -50px 0px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`section-header-eyebrow ${styles.headerRow}`}
      >
        <div className="section-tag">
          <span>PROJECTS</span>
        </div>

        <span className={styles.editorialMeta}>
          <span className={styles.editorialCount}>{formattedCount}</span>
          <span className={styles.editorialSlash} aria-hidden="true">
            /
          </span>
          <span>SELECTED WORK</span>
        </span>
      </motion.div>
    </div>
  );
}
