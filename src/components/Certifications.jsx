import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { credentialsDeck } from "../data/credentialsData";
import CredentialDirectory from "./CredentialDirectory";
import CertificateViewer from "./CertificateViewer";
import styles from "./Certifications.module.css";

export default function Certifications() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const triggerRefs = useRef({});
  const activeTriggerRef = useRef(null);

  const total = credentialsDeck.length;

  const registerTriggerRef = useCallback((id, el) => {
    triggerRefs.current[id] = el;
  }, []);

  const handleViewCredential = useCallback((cred) => {
    const idx = credentialsDeck.findIndex((c) => c.id === cred.id);
    if (idx !== -1) {
      setActiveIndex(idx);
    }
    activeTriggerRef.current = triggerRefs.current[cred.id] || null;
    setIsViewerOpen(true);
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  return (
    <section className={styles.section} id="certifications">
      <div className="container">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -50px 0px" }}
          transition={{ duration: 0.55 }}
          className="section-header-eyebrow"
        >
          <div className={`section-tag ${styles.headingTag}`}>
            <span>CREDENTIALS</span>
          </div>
        </motion.div>

        <CredentialDirectory
          credentials={credentialsDeck}
          isViewerOpen={isViewerOpen}
          onViewCredential={handleViewCredential}
          registerTriggerRef={registerTriggerRef}
        />
      </div>

      {/* Morphing Document Viewer */}
      <AnimatePresence>
        {isViewerOpen && (
          <CertificateViewer
            isOpen={isViewerOpen}
            credentials={credentialsDeck}
            activeIndex={activeIndex}
            onClose={() => setIsViewerOpen(false)}
            onNext={handleNext}
            onPrev={handlePrev}
            returnFocusRef={activeTriggerRef}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
