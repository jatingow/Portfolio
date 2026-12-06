import { motion, useReducedMotion } from "framer-motion";
import { useSmoothScroll } from "../context/SmoothScrollContext";
import styles from "./Footer.module.css";

export default function Footer() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  const handleBackToTop = () => {
    if (prefersReducedMotion) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    scrollTo(0, { duration: 1.1 });
  };

  return (
    <footer className={styles.footer}>
      <div className="container">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -20px 0px" }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className={styles.footerInner}
        >
          {/* Copyright & Credit */}
          <div className={styles.leftCol}>
            <span className={styles.copyright}>
              © {new Date().getFullYear()} JATIN KUMAR
            </span>
            <span className={styles.divider} aria-hidden="true">
              ·
            </span>
            <span className={styles.techCredit}>
              DESIGNED & ENGINEERED WITH REACT
            </span>
          </div>

          {/* Borderless Inline Back to Top */}
          <button
            type="button"
            onClick={handleBackToTop}
            className={styles.backToTopBtn}
            data-cursor-color="var(--accent-cyan)"
            data-cursor-state="up"
            aria-label="Back to top of page"
          >
            <span>BACK TO TOP</span>
            <span className={styles.topArrow} aria-hidden="true">
              ↑
            </span>
          </button>
        </motion.div>
      </div>
    </footer>
  );
}
