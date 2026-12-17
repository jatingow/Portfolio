import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValue } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { contactConfig } from "../data/contactData";
import { useGitHubContributions } from "../hooks/useGitHubContributions";
import GitHubHeatmapPreview from "./GitHubHeatmapPreview";
import styles from "./Contact.module.css";

gsap.registerPlugin(ScrollTrigger);

const PREVIEW_W = 460;
const PREVIEW_H = 190;
const VIEWPORT_PAD = 16;

function EnvelopeIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function OfficialLogo({ src, alt, className }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <span className={styles.missingLogoMark} aria-hidden="true" />;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`${styles.brandLogoImg} ${className || ""}`}
      onError={() => setFailed(true)}
    />
  );
}

export default function Contact() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const categoryRefs = useRef([]);
  const itemRefs = useRef([]);
  const copyTimerRef = useRef(null);

  const [copyStatus, setCopyStatus] = useState("idle"); // "idle" | "copied" | "error"
  const [isFinePointer, setIsFinePointer] = useState(true);
  const [isGhFloatingOpen, setIsGhFloatingOpen] = useState(false);
  const [isGhInlineOpen, setIsGhInlineOpen] = useState(false);

  const ghPointerX = useMotionValue(-999);
  const ghPointerY = useMotionValue(-999);

  const ghContributions = useGitHubContributions();

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);

    return () => {
      mq.removeEventListener("change", update);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // GSAP ScrollTrigger editorial entrance choreography
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });

      const lines = lineRefs.current.filter(Boolean);
      if (lines.length) {
        tl.from(lines, {
          yPercent: 105,
          opacity: 0,
          duration: 0.52,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      const cats = categoryRefs.current.filter(Boolean);
      if (cats.length) {
        tl.from(
          cats,
          {
            opacity: 0,
            y: 8,
            duration: 0.32,
            stagger: 0.05,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          "-=0.2"
        );
      }

      const items = itemRefs.current.filter(Boolean);
      if (items.length) {
        tl.from(
          items,
          {
            opacity: 0,
            y: 12,
            duration: 0.38,
            stagger: 0.06,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          "-=0.2"
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const updateGhPreviewPosition = useCallback(
    (anchorEl, mouseEvent) => {
      if (!isFinePointer || !anchorEl) return;
      const rect = anchorEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const width = Math.min(PREVIEW_W, vw - VIEWPORT_PAD * 2);

      const logoCenterX = rect.left + rect.width / 2;
      const subtleOffset = mouseEvent
        ? (mouseEvent.clientX - logoCenterX) * 0.25
        : 0;

      let x = logoCenterX - width / 2 + subtleOffset;
      x = Math.max(VIEWPORT_PAD, Math.min(vw - width - VIEWPORT_PAD, x));

      let y = rect.top - PREVIEW_H - 16;
      if (y < VIEWPORT_PAD) {
        y = Math.min(vh - PREVIEW_H - VIEWPORT_PAD, rect.bottom + 14);
      }

      ghPointerX.set(x);
      ghPointerY.set(y);
    },
    [isFinePointer, ghPointerX, ghPointerY]
  );

  const handleCopyEmail = async () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);

    let status = "copied";
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(contactConfig.email.address);
      } else {
        const ta = document.createElement("textarea");
        ta.value = contactConfig.email.address;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
    } catch {
      status = "error";
    }

    setCopyStatus(status);
    copyTimerRef.current = setTimeout(() => {
      setCopyStatus("idle");
    }, 2000);
  };

  const { email, github, linkedin } = contactConfig;

  return (
    <section ref={sectionRef} className={styles.section} id="contact">
      <div className="container">
        {/* Two-Line Manrope Editorial Headline */}
        <h2 className={styles.headline}>
          <span className={styles.lineMask}>
            <span
              ref={(el) => {
                lineRefs.current[0] = el;
              }}
              className={styles.lineInner}
            >
              {contactConfig.headline.line1}
            </span>
          </span>
          <span className={styles.lineMask}>
            <span
              ref={(el) => {
                lineRefs.current[1] = el;
              }}
              className={styles.lineInner}
            >
              {contactConfig.headline.line2Lead}
              <span className={styles.headlineAccent}>
                {contactConfig.headline.line2Accent}
              </span>
            </span>
          </span>
        </h2>

        {/* Balanced 3-Column Contact Directory: Write (40%) / Follow (60%: GitHub 30% + LinkedIn 30%) */}
        <div className={styles.directoryGrid}>
          {/* Group 1: Write -> Email */}
          <div className={styles.groupCol}>
            <span
              ref={(el) => {
                categoryRefs.current[0] = el;
              }}
              className={styles.categoryLabel}
            >
              {email.group}
            </span>

            <div
              ref={(el) => {
                itemRefs.current[0] = el;
              }}
              className={styles.contactItem}
              style={{ "--item-accent": email.accentColor }}
              data-cursor-color={email.cursorColor}
            >
              <a
                href={email.href}
                className={styles.logoLink}
                data-cursor-color={email.cursorColor}
                aria-label={`Email ${email.address}`}
              >
                <EnvelopeIcon />
              </a>
            </div>
          </div>

          {/* Group 2: Follow -> GitHub + LinkedIn */}
          <div className={styles.groupColFollow}>
            <span
              ref={(el) => {
                categoryRefs.current[1] = el;
              }}
              className={styles.categoryLabel}
            >
              {github.group}
            </span>

            <div className={styles.followPairGrid}>
              {/* GitHub */}
              <div
                ref={(el) => {
                  itemRefs.current[1] = el;
                }}
                className={styles.contactItem}
                style={{ "--item-accent": github.accentColor }}
                data-cursor-color={github.cursorColor}
              >
                <a
                  href={github.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.ghLogoLink}
                  data-cursor-color={github.logoCursorColor}
                  aria-label="GitHub profile (hover logo for contribution heatmap)"
                  onMouseEnter={(e) => {
                    if (!isFinePointer) return;
                    updateGhPreviewPosition(e.currentTarget, e);
                    setIsGhFloatingOpen(true);
                  }}
                  onMouseMove={(e) =>
                    updateGhPreviewPosition(e.currentTarget, e)
                  }
                  onMouseLeave={() => setIsGhFloatingOpen(false)}
                  onFocus={(e) => {
                    if (!isFinePointer) return;
                    updateGhPreviewPosition(e.currentTarget);
                    setIsGhFloatingOpen(true);
                  }}
                  onBlur={() => setIsGhFloatingOpen(false)}
                >
                  <OfficialLogo
                    src={github.logo}
                    alt="GitHub logo"
                    className={styles.logoRounded}
                  />
                </a>

                {!isFinePointer && (
                  <button
                    type="button"
                    onClick={() => setIsGhInlineOpen((prev) => !prev)}
                    aria-expanded={isGhInlineOpen}
                    className={styles.actionBtn}
                  >
                    <span className={styles.actionText}>
                      {isGhInlineOpen ? "Hide activity" : "Activity"}
                    </span>
                  </button>
                )}

                {!isFinePointer && (
                  <GitHubHeatmapPreview
                    isVisible={isGhInlineOpen}
                    mode="inline"
                    pointerX={ghPointerX}
                    pointerY={ghPointerY}
                    username={ghContributions.username}
                    lastSynced={ghContributions.lastSynced}
                    isOutdated={ghContributions.isOutdated}
                    calendar={ghContributions.calendar}
                    loading={ghContributions.loading}
                    logoSrc={github.logo}
                  />
                )}
              </div>

              {/* LinkedIn */}
              <div
                ref={(el) => {
                  itemRefs.current[2] = el;
                }}
                className={styles.contactItem}
                style={{ "--item-accent": linkedin.accentColor }}
                data-cursor-color={linkedin.cursorColor}
              >
                <a
                  href={linkedin.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.linkedinLogoLink}
                  data-cursor-color={linkedin.cursorColor}
                  aria-label="LinkedIn profile"
                >
                  <OfficialLogo
                    src={linkedin.logo}
                    alt="LinkedIn logo"
                    className={styles.linkedinLogoImg}
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating GitHub Contribution Heatmap Preview (Above GitHub Logo) */}
      {isFinePointer && (
        <GitHubHeatmapPreview
          isVisible={isGhFloatingOpen}
          mode="floating"
          pointerX={ghPointerX}
          pointerY={ghPointerY}
          username={ghContributions.username}
          lastSynced={ghContributions.lastSynced}
          isOutdated={ghContributions.isOutdated}
          calendar={ghContributions.calendar}
          loading={ghContributions.loading}
          logoSrc={github.logo}
        />
      )}
    </section>
  );
}
