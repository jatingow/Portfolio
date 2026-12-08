import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { personalInfo } from "../data/data";
import { useSmoothScroll } from "../context/SmoothScrollContext";
import HeroLaptop from "./Laptop/HeroLaptop";
import styles from "./Hero.module.css";

gsap.registerPlugin(ScrollTrigger);

export default function Hero({
  theme,
  toggleTheme,
  setThemePreference,
  onOpenProject,
  onOpenResume,
  revealActive = true,
}) {
  const { scrollTo } = useSmoothScroll();
  const heroRef = useRef(null);
  const heroScaleRef = useRef(null);
  const topRowRef = useRef(null);
  const titleScrollRef = useRef(null);
  const titleParallaxRef = useRef(null);
  const bottomRowRef = useRef(null);
  const bottomEntranceRef = useRef(null);
  const spotlightRef = useRef(null);
  const laptopScrollRef = useRef(null);
  const laptopEntranceRef = useRef(null);
  const laptopTiltRef = useRef(null);
  const hasPlayedRevealRef = useRef(false);
  const [isLaptopPaused, setIsLaptopPaused] = useState(!revealActive);

  // Demand-driven, delta-time mouse parallax (isolated on inner wrapper; suspended offscreen/idle)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return undefined;

    const PARALLAX_RESPONSIVENESS = 3.4; // Matches ~0.055 per frame at 60Hz
    const SETTLE_EPSILON = 0.002;
    const MAX_DELTA_SEC = 0.05;

    const fineQuery = window.matchMedia("(pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let isFinePointer = fineQuery.matches;
    let prefersReducedMotion = motionQuery.matches;
    let isHeroVisible = true;
    let isTouchSuppressed = false;

    let halfWidth = window.innerWidth / 2 || 1;
    let halfHeight = window.innerHeight / 2 || 1;

    let mouseTargetX = 0;
    let mouseTargetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;
    let lastFrameTime = 0;

    const applyTransforms = (x, y) => {
      if (titleParallaxRef.current) {
        titleParallaxRef.current.style.transform = `translate3d(${(x * 14).toFixed(2)}px, ${(y * 10).toFixed(2)}px, 0)`;
      }
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate(calc(-50% + ${(x * 45).toFixed(2)}px), calc(-50% + ${(y * 35).toFixed(2)}px))`;
      }
      if (laptopTiltRef.current) {
        const rx = (-y * 5.2).toFixed(2);
        const ry = (x * 6.4).toFixed(2);
        const tx = (x * -8).toFixed(2);
        const ty = (y * -6).toFixed(2);
        laptopTiltRef.current.style.transform = `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(${tx}px, ${ty}px, 0)`;
      }
    };

    const resetTransformsImmediate = () => {
      mouseTargetX = 0;
      mouseTargetY = 0;
      currentX = 0;
      currentY = 0;
      if (titleParallaxRef.current) {
        titleParallaxRef.current.style.transform = "";
      }
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = "";
      }
      if (laptopTiltRef.current) {
        laptopTiltRef.current.style.transform = "";
      }
    };

    const isSuspended = () =>
      !isHeroVisible ||
      !isFinePointer ||
      prefersReducedMotion ||
      isTouchSuppressed ||
      document.hidden;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const render = (now) => {
      if (isSuspended()) {
        rafId = null;
        return;
      }

      const dt = Math.min(
        MAX_DELTA_SEC,
        Math.max(0.001, (now - lastFrameTime) / 1000)
      );
      lastFrameTime = now;

      const dx = mouseTargetX - currentX;
      const dy = mouseTargetY - currentY;

      if (Math.abs(dx) <= SETTLE_EPSILON && Math.abs(dy) <= SETTLE_EPSILON) {
        currentX = mouseTargetX;
        currentY = mouseTargetY;
        applyTransforms(currentX, currentY);
        rafId = null;
        return;
      }

      const alpha = 1 - Math.exp(-dt * PARALLAX_RESPONSIVENESS);
      currentX += dx * alpha;
      currentY += dy * alpha;
      applyTransforms(currentX, currentY);

      rafId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (rafId || isSuspended()) return;
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(render);
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === "touch") {
        if (!isTouchSuppressed) {
          isTouchSuppressed = true;
          stopLoop();
          resetTransformsImmediate();
        }
        return;
      }
      if (isTouchSuppressed) {
        isTouchSuppressed = false;
      }
      if (isSuspended()) return;

      mouseTargetX = Math.max(-1, Math.min(1, (e.clientX - halfWidth) / halfWidth));
      mouseTargetY = Math.max(-1, Math.min(1, (e.clientY - halfHeight) / halfHeight));
      startLoop();
    };

    const relaxToCenter = () => {
      mouseTargetX = 0;
      mouseTargetY = 0;
      if (!isSuspended()) {
        startLoop();
      }
    };

    const handleResize = () => {
      halfWidth = window.innerWidth / 2 || 1;
      halfHeight = window.innerHeight / 2 || 1;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
        mouseTargetX = 0;
        mouseTargetY = 0;
        setIsLaptopPaused(true);
      } else if (isHeroVisible && revealActive) {
        setIsLaptopPaused(false);
      }
    };

    const handleMotionChange = (e) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        stopLoop();
        resetTransformsImmediate();
      }
    };

    const handleFinePointerChange = (e) => {
      isFinePointer = e.matches;
      if (!isFinePointer) {
        stopLoop();
        resetTransformsImmediate();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isHeroVisible = entry.isIntersecting;
        setIsLaptopPaused(!isHeroVisible || document.hidden || !revealActive);
        if (!isHeroVisible) {
          stopLoop();
          mouseTargetX = 0;
          mouseTargetY = 0;
        } else if (
          (Math.abs(currentX) > SETTLE_EPSILON ||
            Math.abs(currentY) > SETTLE_EPSILON) &&
          !isSuspended()
        ) {
          // Smoothly settle back to neutral when Hero re-enters viewport
          startLoop();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(heroEl);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    heroEl.addEventListener("pointerleave", relaxToCenter, { passive: true });
    window.addEventListener("blur", relaxToCenter);
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);
    fineQuery.addEventListener("change", handleFinePointerChange);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      heroEl.removeEventListener("pointerleave", relaxToCenter);
      window.removeEventListener("blur", relaxToCenter);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      fineQuery.removeEventListener("change", handleFinePointerChange);
      resetTransformsImmediate();
    };
  }, []);

  // GSAP ScrollTrigger continuous scroll scrub (owns outer scroll wrapper exclusively)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ctx = null;

    const setupScrollAnimations = () => {
      ctx?.revert();
      ctx = null;
      if (motionQuery.matches || !heroRef.current) return;

      ctx = gsap.context(() => {
        // Parallax scroll on Title outer wrapper: moves down, scales slightly down, fades out
        gsap.to(titleScrollRef.current, {
          y: 120,
          scale: 0.92,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });

        // Bottom Row fades out faster on scroll
        gsap.to(bottomRowRef.current, {
          y: 50,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "45% top",
            scrub: 0.8,
          },
        });

        // Laptop gently recedes on scroll exit
        if (laptopScrollRef.current) {
          gsap.to(laptopScrollRef.current, {
            y: -48,
            scale: 0.92,
            opacity: 0,
            ease: "none",
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        }
      }, heroRef);
    };

    setupScrollAnimations();
    motionQuery.addEventListener("change", setupScrollAnimations);

    return () => {
      motionQuery.removeEventListener("change", setupScrollAnimations);
      ctx?.revert();
    };
  }, []);

  // Phase 5 — Synchronized Hero masked text reveal & subtle scale (1.035 -> 1)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (motionQuery.matches) {
      hasPlayedRevealRef.current = true;
      setIsLaptopPaused(false);
      const texts = heroEl.querySelectorAll(`.${styles.titleText}`);
      gsap.set(texts, { yPercent: 0 });
      if (heroScaleRef.current) gsap.set(heroScaleRef.current, { scale: 1 });
      if (topRowRef.current) gsap.set(topRowRef.current, { opacity: 1, y: 0 });
      if (bottomEntranceRef.current)
        gsap.set(bottomEntranceRef.current, { opacity: 1, y: 0 });
      if (laptopEntranceRef.current)
        gsap.set(laptopEntranceRef.current, { opacity: 1, y: 0, scale: 1 });
      return undefined;
    }

    if (hasPlayedRevealRef.current) return undefined;

    const ctx = gsap.context(() => {
      const texts = heroEl.querySelectorAll(`.${styles.titleText}`);

      if (!revealActive) {
        setIsLaptopPaused(true);
        gsap.set(texts, { yPercent: 105 });
        if (heroScaleRef.current) gsap.set(heroScaleRef.current, { scale: 1.035 });
        if (topRowRef.current) gsap.set(topRowRef.current, { opacity: 0, y: 12 });
        if (bottomEntranceRef.current) {
          gsap.set(bottomEntranceRef.current, { opacity: 0, y: 14 });
        }
        if (laptopEntranceRef.current) {
          gsap.set(laptopEntranceRef.current, { opacity: 0, y: 24, scale: 0.95 });
        }
        return;
      }

      setIsLaptopPaused(false);

      const tl = gsap.timeline({
        onComplete: () => {
          hasPlayedRevealRef.current = true;
        },
      });

      if (heroScaleRef.current) {
        tl.fromTo(
          heroScaleRef.current,
          { scale: 1.035 },
          { scale: 1, duration: 0.72, ease: "power2.out" },
          0
        );
      }

      tl.fromTo(
        texts,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.68,
          stagger: 0.1,
          ease: "power3.out",
        },
        0
      );

      if (topRowRef.current) {
        tl.fromTo(
          topRowRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.52, ease: "power2.out" },
          0.12
        );
      }

      if (bottomEntranceRef.current) {
        tl.fromTo(
          bottomEntranceRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.52, ease: "power2.out" },
          0.24
        );
      }

      if (laptopEntranceRef.current) {
        tl.fromTo(
          laptopEntranceRef.current,
          { opacity: 0, y: 24, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out" },
          0.16
        );
      }
    }, heroRef);

    return () => ctx.revert();
  }, [revealActive]);

  const handleScrollToNext = () => {
    scrollTo("#about", { offset: 0 });
  };

  const handleScrollToHero = (e) => {
    e.preventDefault();
    scrollTo("#hero", { offset: 0 });
  };

  return (
    <section ref={heroRef} className={styles.heroSection} id="hero">
      {/* Subtle sparse space starfield */}
      <div className={styles.heroStars} aria-hidden="true" />
      {/* Background subtle radial spotlight with mouse drift */}
      <div ref={spotlightRef} className={styles.ambientSpotlight} aria-hidden="true" />

      <div ref={heroScaleRef} className={styles.heroContainer}>
        {/* Top Canvas Bar: Jatin Kumar (Left) & Controls (Right) */}
        <div ref={topRowRef} className={styles.heroTopRow}>
          <a
            href="#hero"
            onClick={handleScrollToHero}
            className={styles.heroBrand}
            aria-label="Jatin Kumar Portfolio"
          >
            Jatin Kumar
          </a>

          <div className={styles.heroTopControls}>
            <button
              className={styles.themeToggleBtn}
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title="Toggle theme"
              type="button"
            >
              {theme === "dark" ? (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Main Title Left-Aligned with Layered Parallax (Scroll outer, Parallax inner) */}
        <div className={styles.titleArea}>
          <div ref={titleScrollRef} className={styles.titleWrapper}>
            <div ref={titleParallaxRef} className={styles.titleParallax}>
              <h1 className={styles.heroTitle}>
                <span className={styles.titleMask}>
                  <span className={`${styles.titleLine} ${styles.titleText}`}>
                    FULL-STACK
                  </span>
                </span>
                <span className={styles.titleMask}>
                  <span className={`${styles.titleLine} ${styles.titleText}`}>
                    DEVELOPER
                  </span>
                </span>
              </h1>
            </div>
          </div>

          {/* Right-side interactive Linux laptop with isolated transform wrappers */}
          <div className={styles.laptopSlot}>
            <div ref={laptopScrollRef} className={styles.laptopLayer}>
              <div ref={laptopEntranceRef} className={styles.laptopLayer}>
                <div ref={laptopTiltRef} className={styles.laptopLayer}>
                  <HeroLaptop
                    revealActive={revealActive}
                    isPaused={isLaptopPaused}
                    onOpenProject={onOpenProject}
                    onOpenResume={onOpenResume}
                    onSetThemePreference={setThemePreference}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Controls Row: Scroll Down Badge (Left) & Open To Work (Right) */}
        <div ref={bottomRowRef} className={styles.heroBottomRow}>
          <div ref={bottomEntranceRef} className={styles.heroBottomRow} style={{ paddingTop: 0 }}>
            {/* Bottom Left: Circular Rotating "SCROLL DOWN" Stamp */}
            <button
              onClick={handleScrollToNext}
              className={styles.scrollBadgeBtn}
              aria-label="Scroll down to content"
            >
              <svg viewBox="0 0 100 100" className={styles.scrollSvg}>
                <defs>
                  <path
                    id="scrollTextPath"
                    d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                  />
                </defs>
                <text className={styles.scrollSvgText}>
                  <textPath xlinkHref="#scrollTextPath" startOffset="0%">
                    SCROLL DOWN ✱ SCROLL DOWN ✱
                  </textPath>
                </text>
              </svg>
              <div className={styles.centerAsterisk}>✱</div>
            </button>

            {/* Bottom Right: Open To Work & Location */}
            <div className={styles.openToWorkBox}>
              <div className={styles.openToWorkHeader}>
                <span className={styles.openToWorkText}>OPEN TO WORK</span>
                <span className={styles.sparkleIcon}>✱</span>
              </div>
              <span className={styles.locationSubtext}>Based in {personalInfo.location}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
