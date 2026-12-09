import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CredentialRow from "./CredentialRow";
import styles from "./Certifications.module.css";

gsap.registerPlugin(ScrollTrigger);

export default function CredentialDirectory({ credentials }) {
  const prefersReducedMotion = useReducedMotion();
  const listRef = useRef(null);
  const rowRefs = useRef([]);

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

  return (
    <ul ref={listRef} className={styles.directoryList}>
      {credentials.map((cred, idx) => (
        <CredentialRow
          key={cred.id}
          credential={cred}
          rowRef={(el) => {
            rowRefs.current[idx] = el;
          }}
        />
      ))}
    </ul>
  );
}
