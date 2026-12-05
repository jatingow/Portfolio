import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValue, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CredentialRow from "./CredentialRow";
import CredentialHoverPreview from "./CredentialHoverPreview";
import styles from "./Certifications.module.css";

gsap.registerPlugin(ScrollTrigger);

const PREVIEW_W = 320;
const PREVIEW_H = 226;
const VIEWPORT_PAD = 18;

export default function CredentialDirectory({
  credentials,
  isViewerOpen,
  onViewCredential,
  registerTriggerRef,
}) {
  const prefersReducedMotion = useReducedMotion();
  const listRef = useRef(null);
  const rowRefs = useRef([]);

  const [hoveredCred, setHoveredCred] = useState(null);
  const [isFinePointer, setIsFinePointer] = useState(true);

  const pointerX = useMotionValue(-999);
  const pointerY = useMotionValue(-999);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // GSAP ScrollTrigger staggered row entrance
  useEffect(() => {
    if (prefersReducedMotion || !listRef.current) return;

    const ctx = gsap.context(() => {
      const els = rowRefs.current.filter(Boolean);
      if (!els.length) return;

      gsap.from(els, {
        y: 16,
        opacity: 0,
        duration: 0.48,
        stagger: 0.065,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: listRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, listRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const updateClampedPointer = useCallback(
    (e) => {
      if (!isFinePointer || isViewerOpen) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // Offset slightly right & above the pointer so title and View credential remain unobstructed
      let targetX = e.clientX + 24;
      let targetY = e.clientY - PREVIEW_H - 18;

      if (targetX + PREVIEW_W + VIEWPORT_PAD > vw) {
        targetX = e.clientX - PREVIEW_W - 24;
      }
      targetX = Math.max(VIEWPORT_PAD, Math.min(vw - PREVIEW_W - VIEWPORT_PAD, targetX));

      if (targetY < VIEWPORT_PAD) {
        targetY = Math.min(vh - PREVIEW_H - VIEWPORT_PAD, e.clientY + 24);
      }

      pointerX.set(targetX);
      pointerY.set(targetY);
    },
    [isFinePointer, isViewerOpen, pointerX, pointerY]
  );

  const handleHoverStart = useCallback(
    (cred, e) => {
      if (!isFinePointer || isViewerOpen) return;
      updateClampedPointer(e);
      setHoveredCred(cred);
    },
    [isFinePointer, isViewerOpen, updateClampedPointer]
  );

  const handleHoverEnd = useCallback(() => {
    setHoveredCred(null);
  }, []);

  return (
    <>
      <ul ref={listRef} className={styles.directoryList}>
        {credentials.map((cred, idx) => (
          <CredentialRow
            key={cred.id}
            credential={cred}
            rowRef={(el) => {
              rowRefs.current[idx] = el;
            }}
            registerTriggerRef={(el) => registerTriggerRef(cred.id, el)}
            onHoverStart={handleHoverStart}
            onHoverMove={updateClampedPointer}
            onHoverEnd={handleHoverEnd}
            onViewCredential={onViewCredential}
          />
        ))}
      </ul>

      {isFinePointer && (
        <CredentialHoverPreview
          credential={hoveredCred}
          pointerX={pointerX}
          pointerY={pointerY}
          isVisible={Boolean(hoveredCred) && !isViewerOpen}
        />
      )}
    </>
  );
}
