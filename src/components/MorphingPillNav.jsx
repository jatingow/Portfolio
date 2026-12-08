import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSmoothScroll } from "../context/SmoothScrollContext";
import PillNav from "./PillNav";
import styles from "./MorphingPillNav.module.css";

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Stack", href: "#stack" },
  { label: "Journey", href: "#experience" },
  { label: "Credentials", href: "#certifications" },
  { label: "Contact", href: "#contact" },
];

function checkVerticalClearance() {
  if (typeof window === "undefined") return false;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  return finePointer && window.innerWidth >= 1120 && window.innerHeight >= 540;
}

export default function MorphingPillNav({
  theme = "dark",
  themePreference = "system",
  onThemePreferenceChange,
}) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  // Logical states: "hidden" | "horizontal" | "transitioning" | "docked-collapsed" | "docked-expanded"
  const [navState, setNavState] = useState("hidden");
  const [orientation, setOrientation] = useState("horizontal"); // "horizontal" | "vertical"
  const [activeHref, setActiveHref] = useState("#hero");
  const [canDockVertical, setCanDockVertical] = useState(checkVerticalClearance);

  const navStateRef = useRef("hidden");
  const orientationRef = useRef("horizontal");
  const canDockRef = useRef(canDockVertical);

  const stageRef = useRef(null);
  const drawerRegionRef = useRef(null);
  const handleRef = useRef(null);
  const drawerNavRef = useRef(null);

  const stageTweenRef = useRef(null);
  const drawerTlRef = useRef(null);
  const closeTimerRef = useRef(null);
  const transitionTokenRef = useRef(0);
  const pendingPhaseRef = useRef(null);

  navStateRef.current = navState;
  orientationRef.current = orientation;
  canDockRef.current = canDockVertical;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  // Build or rebuild the reversible GSAP timeline for the vertical hover drawer
  const setupVerticalDrawerTimeline = useCallback(() => {
    const handleEl = handleRef.current;
    const navEl = drawerNavRef.current;
    if (!handleEl || !navEl) return;

    drawerTlRef.current?.kill();

    const offscreenX = () => Math.max(navEl.offsetWidth + 44, 240);

    // Default docked state is always collapsed: nav offscreen & hidden, only handle visible
    gsap.set(navEl, {
      x: offscreenX(),
      opacity: 0,
      visibility: "hidden",
      pointerEvents: "none",
    });

    const tl = gsap.timeline({
      paused: true,
      onReverseComplete: () => {
        gsap.set(navEl, { visibility: "hidden", pointerEvents: "none" });
        if (
          orientationRef.current === "vertical" &&
          navStateRef.current !== "transitioning" &&
          navStateRef.current !== "hidden"
        ) {
          navStateRef.current = "docked-collapsed";
          setNavState("docked-collapsed");
        }
      },
    });

    tl.to(
      handleEl,
      {
        x: 48,
        opacity: 0,
        pointerEvents: "none",
        duration: 0.22,
        ease: "power2.in",
      },
      0
    ).to(
      navEl,
      {
        x: 0,
        opacity: 1,
        duration: 0.4,
        ease: "power3.out",
      },
      0.04
    );

    drawerTlRef.current = tl;
  }, []);

  // Open vertical drawer on hover / click / focus
  const openDrawer = useCallback(() => {
    if (orientationRef.current !== "vertical") return;
    if (
      navStateRef.current !== "docked-collapsed" &&
      navStateRef.current !== "docked-expanded"
    ) {
      return;
    }

    clearCloseTimer();
    navStateRef.current = "docked-expanded";
    setNavState("docked-expanded");

    const navEl = drawerNavRef.current;
    const handleEl = handleRef.current;
    if (navEl) {
      gsap.set(navEl, { visibility: "visible", pointerEvents: "auto" });
    }

    if (prefersReducedMotion) {
      if (handleEl) gsap.set(handleEl, { x: 48, opacity: 0, pointerEvents: "none" });
      if (navEl) gsap.set(navEl, { x: 0, opacity: 1 });
      return;
    }

    drawerTlRef.current?.play();
  }, [clearCloseTimer, prefersReducedMotion]);

  // Close vertical drawer immediately (e.g. Escape or MENU toggle)
  const closeDrawerNow = useCallback(() => {
    clearCloseTimer();
    if (orientationRef.current !== "vertical") return;
    if (navStateRef.current !== "docked-expanded") return;

    const navEl = drawerNavRef.current;
    const handleEl = handleRef.current;

    if (prefersReducedMotion) {
      if (navEl) {
        gsap.set(navEl, {
          x: Math.max(navEl.offsetWidth + 44, 240),
          opacity: 0,
          visibility: "hidden",
          pointerEvents: "none",
        });
      }
      if (handleEl) {
        gsap.set(handleEl, { x: 0, opacity: 1, pointerEvents: "auto" });
      }
      navStateRef.current = "docked-collapsed";
      setNavState("docked-collapsed");
      return;
    }

    drawerTlRef.current?.reverse();
  }, [clearCloseTimer, prefersReducedMotion]);

  // Schedule drawer close with 175ms debounce to avoid accidental closing
  const scheduleCloseDrawer = useCallback(() => {
    if (orientationRef.current !== "vertical") return;
    if (navStateRef.current !== "docked-expanded") return;

    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      closeDrawerNow();
    }, 175);
  }, [clearCloseTimer, closeDrawerNow]);

  // Phase 1 -> 2: Playful elastic entrance from below viewport on reaching About Me
  const playPlayfulEntrance = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    clearCloseTimer();
    const token = ++transitionTokenRef.current;
    stageTweenRef.current?.kill();

    navStateRef.current = "horizontal";
    setNavState("horizontal");

    if (drawerNavRef.current) {
      gsap.set(drawerNavRef.current, {
        clearProps: "x,opacity,visibility,pointerEvents",
      });
    }

    if (prefersReducedMotion) {
      gsap.set(stageEl, {
        x: 0,
        y: 0,
        rotate: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
      });
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (token !== transitionTokenRef.current) return;
        navStateRef.current = "horizontal";
        setNavState("horizontal");
      },
    });

    tl.fromTo(
      stageEl,
      {
        x: 0,
        y: 120,
        rotate: -8,
        scaleX: 0.85,
        scaleY: 1.12,
        opacity: 0,
      },
      {
        y: -14,
        rotate: 1.5,
        scaleX: 1.04,
        scaleY: 0.95,
        opacity: 1,
        duration: 0.52,
        ease: "power3.out",
      }
    ).to(stageEl, {
      y: 0,
      rotate: 0,
      scaleX: 1,
      scaleY: 1,
      duration: 0.4,
      ease: "elastic.out(1, 0.72)",
    });

    stageTweenRef.current = tl;
  }, [clearCloseTimer, prefersReducedMotion]);

  // Returning to Hero: downward exit animation, then hide completely
  const playHideExit = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    clearCloseTimer();
    const token = ++transitionTokenRef.current;
    stageTweenRef.current?.kill();
    drawerTlRef.current?.kill();
    pendingPhaseRef.current = null;

    navStateRef.current = "transitioning";
    setNavState("transitioning");

    const finalizeHide = () => {
      if (token !== transitionTokenRef.current) return;
      navStateRef.current = "hidden";
      setNavState("hidden");
      if (orientationRef.current !== "horizontal") {
        orientationRef.current = "horizontal";
        setOrientation("horizontal");

        if (drawerNavRef.current) {
          gsap.set(drawerNavRef.current, {
            clearProps: "x,opacity,visibility,pointerEvents",
          });
        }
      }
    };

    if (prefersReducedMotion) {
      gsap.set(stageEl, { opacity: 0 });
      finalizeHide();
      return;
    }

    const tl = gsap.timeline({ onComplete: finalizeHide });
    tl.to(stageEl, {
      y: -10,
      rotate: 1.2,
      scaleX: 1.03,
      scaleY: 0.96,
      duration: 0.18,
      ease: "power2.out",
    }).to(stageEl, {
      y: 130,
      rotate: -7,
      scaleX: 0.88,
      scaleY: 1.08,
      opacity: 0,
      duration: 0.36,
      ease: "power3.in",
    });

    stageTweenRef.current = tl;
  }, [clearCloseTimer, prefersReducedMotion]);

  // Horizontal -> Vertical sequential exit-then-handle-enter
  const dockToRight = useCallback(() => {
    if (!canDockRef.current) return;
    if (
      orientationRef.current === "vertical" &&
      navStateRef.current !== "transitioning"
    ) {
      return;
    }

    const stageEl = stageRef.current;
    if (!stageEl) return;

    clearCloseTimer();
    const token = ++transitionTokenRef.current;
    stageTweenRef.current?.kill();
    drawerTlRef.current?.kill();

    navStateRef.current = "transitioning";
    setNavState("transitioning");

    const switchOffscreenToVertical = () => {
      if (token !== transitionTokenRef.current) return;
      pendingPhaseRef.current = { type: "enterHandle", token };
      orientationRef.current = "vertical";
      setOrientation("vertical");
    };

    if (prefersReducedMotion) {
      switchOffscreenToVertical();
      return;
    }

    // Step 2: Entire horizontal navbar exits vertically downwards through bottom
    stageTweenRef.current = gsap.to(stageEl, {
      x: 0,
      y: 140,
      rotate: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 0,
      duration: 0.44,
      ease: "power3.in",
      onComplete: switchOffscreenToVertical,
    });
  }, [clearCloseTimer, prefersReducedMotion]);

  // Vertical -> Horizontal reverse scroll sequential exit-then-bottom-enter
  const undockToBottom = useCallback(() => {
    if (
      orientationRef.current === "horizontal" &&
      navStateRef.current !== "transitioning"
    ) {
      return;
    }

    clearCloseTimer();
    const token = ++transitionTokenRef.current;
    stageTweenRef.current?.kill();
    drawerTlRef.current?.kill();

    navStateRef.current = "transitioning";
    setNavState("transitioning");

    const switchOffscreenToHorizontal = () => {
      if (token !== transitionTokenRef.current) return;
      pendingPhaseRef.current = { type: "enterHorizontal", token };
      orientationRef.current = "horizontal";
      setOrientation("horizontal");
    };

    if (prefersReducedMotion) {
      switchOffscreenToHorizontal();
      return;
    }

    const tl = gsap.timeline({ onComplete: switchOffscreenToHorizontal });
    if (drawerNavRef.current) {
      tl.to(
        drawerNavRef.current,
        {
          x: () => Math.max(drawerNavRef.current.offsetWidth + 44, 240),
          opacity: 0,
          duration: 0.28,
          ease: "power3.in",
        },
        0
      );
    }
    if (handleRef.current) {
      tl.to(
        handleRef.current,
        {
          x: 56,
          opacity: 0,
          duration: 0.28,
          ease: "power3.in",
        },
        0
      );
    }

    stageTweenRef.current = tl;
  }, [clearCloseTimer, prefersReducedMotion]);

  // Step 3 & Step 6 completion: after React commits new orientation DOM offscreen, reveal the target
  useLayoutEffect(() => {
    const phase = pendingPhaseRef.current;
    if (!phase) return;
    if (phase.token !== transitionTokenRef.current) {
      pendingPhaseRef.current = null;
      return;
    }

    if (phase.type === "enterHandle" && orientation === "vertical") {
      pendingPhaseRef.current = null;
      const stageEl = stageRef.current;
      const handleEl = handleRef.current;
      if (!stageEl || !handleEl) return;

      gsap.set(stageEl, {
        x: 0,
        y: 0,
        rotate: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
      });

      setupVerticalDrawerTimeline();

      if (prefersReducedMotion) {
        gsap.set(handleEl, { x: 0, opacity: 1, pointerEvents: "auto" });
        navStateRef.current = "docked-collapsed";
        setNavState("docked-collapsed");
        return;
      }

      // Slide ONLY the compact vertical MENU handle into view from the right edge (300-400ms)
      stageTweenRef.current = gsap.fromTo(
        handleEl,
        { x: 56, opacity: 0, pointerEvents: "auto" },
        {
          x: 0,
          opacity: 1,
          duration: 0.35,
          ease: "power3.out",
          onComplete: () => {
            if (phase.token !== transitionTokenRef.current) return;
            navStateRef.current = "docked-collapsed";
            setNavState("docked-collapsed");
          },
        }
      );
    } else if (
      phase.type === "enterHorizontal" &&
      orientation === "horizontal"
    ) {
      pendingPhaseRef.current = null;
      const stageEl = stageRef.current;
      if (!stageEl) return;

      if (drawerNavRef.current) {
        gsap.set(drawerNavRef.current, {
          clearProps: "x,opacity,visibility,pointerEvents",
        });
      }

      if (prefersReducedMotion) {
        gsap.set(stageEl, {
          x: 0,
          y: 0,
          rotate: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
        });
        navStateRef.current = "horizontal";
        setNavState("horizontal");
        return;
      }

      stageTweenRef.current = gsap.fromTo(
        stageEl,
        { x: 0, y: 120, rotate: 0, scaleX: 1, scaleY: 1, opacity: 0 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.44,
          ease: "back.out(1.2)",
          onComplete: () => {
            if (phase.token !== transitionTokenRef.current) return;
            navStateRef.current = "horizontal";
            setNavState("horizontal");
          },
        }
      );
    }
  }, [orientation, prefersReducedMotion, setupVerticalDrawerTimeline]);

  // Responsive clearance check on resize
  useEffect(() => {
    const handleResize = () => {
      const allowed = checkVerticalClearance();
      canDockRef.current = allowed;
      setCanDockVertical(allowed);

      if (!allowed && orientationRef.current === "vertical") {
        clearCloseTimer();
        transitionTokenRef.current += 1;
        pendingPhaseRef.current = null;
        stageTweenRef.current?.kill();
        drawerTlRef.current?.kill();

        orientationRef.current = "horizontal";
        setOrientation("horizontal");

        if (drawerNavRef.current) {
          gsap.set(drawerNavRef.current, {
            clearProps: "x,opacity,visibility,pointerEvents",
          });
        }

        if (navStateRef.current !== "hidden") {
          navStateRef.current = "horizontal";
          setNavState("horizontal");
          if (stageRef.current) {
            gsap.set(stageRef.current, {
              x: 0,
              y: 0,
              rotate: 0,
              scaleX: 1,
              scaleY: 1,
              opacity: 1,
            });
          }
        }
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [clearCloseTimer]);

  // Escape key closes expanded vertical drawer
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        event.key === "Escape" &&
        orientationRef.current === "vertical" &&
        navStateRef.current === "docked-expanded"
      ) {
        const focusWasInside = drawerRegionRef.current?.contains(
          document.activeElement
        );
        closeDrawerNow();
        if (focusWasInside) {
          handleRef.current?.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeDrawerNow]);

  // GSAP ScrollTrigger: Lifecycle thresholds with hysteresis & active-section tracking
  useEffect(() => {
    const aboutEl = document.getElementById("about");
    const stageEl = stageRef.current;
    if (!aboutEl || !stageEl) return undefined;

    const ctx = gsap.context(() => {
      // 1. Reveal PillNav on entering About Me (hysteresis: enter top 75%, leave back top 82%)
      const revealEnterTrigger = ScrollTrigger.create({
        trigger: aboutEl,
        start: "top 75%",
        end: "max",
        onEnter: () => {
          if (
            navStateRef.current === "hidden" ||
            navStateRef.current === "transitioning"
          ) {
            if (orientationRef.current !== "horizontal") {
              orientationRef.current = "horizontal";
              setOrientation("horizontal");
            }
            playPlayfulEntrance();
          }
        },
      });

      ScrollTrigger.create({
        trigger: aboutEl,
        start: "top 82%",
        end: "max",
        onLeaveBack: () => {
          if (navStateRef.current !== "hidden") {
            playHideExit();
          }
        },
      });

      // 2. Docking thresholds (hysteresis: 32% top -> dock right, 22% top -> undock bottom)
      const dockEnterTrigger = ScrollTrigger.create({
        trigger: aboutEl,
        start: "32% top",
        end: "max",
        onEnter: () => {
          if (
            canDockRef.current &&
            navStateRef.current !== "hidden" &&
            orientationRef.current !== "vertical"
          ) {
            dockToRight();
          }
        },
      });

      ScrollTrigger.create({
        trigger: aboutEl,
        start: "22% top",
        end: "max",
        onLeaveBack: () => {
          if (
            navStateRef.current !== "hidden" &&
            orientationRef.current === "vertical"
          ) {
            undockToBottom();
          }
        },
      });

      // 3. Active-section tracking across all portfolio sections
      NAV_ITEMS.forEach((item) => {
        const target = document.querySelector(item.href);
        if (!target) return;

        ScrollTrigger.create({
          trigger: target,
          start: "top 45%",
          end: "bottom 45%",
          onEnter: () => setActiveHref(item.href),
          onEnterBack: () => setActiveHref(item.href),
        });
      });

      ScrollTrigger.refresh();

      // Sync initial deep-scroll / page refresh state immediately without stray animations
      if (revealEnterTrigger.isActive) {
        gsap.set(stageEl, {
          x: 0,
          y: 0,
          rotate: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
        });
        if (dockEnterTrigger.isActive && canDockRef.current) {
          orientationRef.current = "vertical";
          setOrientation("vertical");
          navStateRef.current = "docked-collapsed";
          setNavState("docked-collapsed");
          requestAnimationFrame(() => {
            setupVerticalDrawerTimeline();
            if (handleRef.current) {
              gsap.set(handleRef.current, {
                x: 0,
                opacity: 1,
                pointerEvents: "auto",
              });
            }
          });
        } else {
          orientationRef.current = "horizontal";
          setOrientation("horizontal");
          navStateRef.current = "horizontal";
          setNavState("horizontal");
        }
      } else {
        navStateRef.current = "hidden";
        setNavState("hidden");
        gsap.set(stageEl, { opacity: 0 });
      }
    });

    return () => {
      clearCloseTimer();
      stageTweenRef.current?.kill();
      drawerTlRef.current?.kill();
      ctx.revert();
    };
  }, [
    clearCloseTimer,
    dockToRight,
    playHideExit,
    playPlayfulEntrance,
    setupVerticalDrawerTimeline,
    undockToBottom,
  ]);

  const handleItemClick = useCallback(
    (item, _, event) => {
      if (!item.href?.startsWith("#")) return;
      event.preventDefault();
      setActiveHref(item.href);
      scrollTo(item.href, { offset: 0 });
    },
    [scrollTo]
  );

  const isStageHidden = navState === "hidden";
  const isVertical = orientation === "vertical";
  const isExpanded = navState === "docked-expanded";

  // Hidden navigation links must never receive keyboard focus
  const areLinksHidden =
    navState === "hidden" ||
    navState === "transitioning" ||
    (isVertical && !isExpanded);

  return (
    <div
      className={`${styles.fixedStage} ${
        isVertical ? styles.dockRight : styles.dockBottom
      } ${isStageHidden ? styles.isHidden : styles.isVisible}`}
    >
      {/* Layer 1: Stage wrapper owned by GSAP horizontal entrance/exit */}
      <div ref={stageRef} className={styles.stageShell}>
        {/* Layer 2: Shared interaction region (MENU handle + vertical PillNav, zero dead space) */}
        <div
          ref={drawerRegionRef}
          className={`${styles.drawerRegion} ${
            isVertical ? styles.drawerRegionVertical : ""
          }`}
          onMouseEnter={() => {
            if (isVertical) openDrawer();
          }}
          onMouseLeave={() => {
            if (isVertical) scheduleCloseDrawer();
          }}
          onFocus={() => {
            if (isVertical) openDrawer();
          }}
          onBlur={(e) => {
            if (
              isVertical &&
              !e.currentTarget.contains(e.relatedTarget)
            ) {
              scheduleCloseDrawer();
            }
          }}
        >
          {isVertical && (
            <div className={styles.handleAnchor}>
              <button
                ref={handleRef}
                type="button"
                className={styles.rightHandle}
                aria-label="Open section navigation"
                aria-expanded={isExpanded}
                onClick={() => {
                  if (isExpanded) {
                    closeDrawerNow();
                  } else {
                    openDrawer();
                  }
                }}
              >
                <span className={styles.handleBar} aria-hidden="true" />
                <span className={styles.handleLabel}>MENU</span>
              </button>
            </div>
          )}

          {/* Layer 3: Vertical drawer slide wrapper owned by GSAP timeline */}
          <div
            ref={drawerNavRef}
            className={`${styles.drawerNavShell} ${
              isVertical ? styles.drawerNavShellVertical : ""
            }`}
          >
            {/* Layer 4: PillNav internal spring glide & active indicator engine */}
            <PillNav
              items={NAV_ITEMS}
              activeHref={activeHref}
              onItemClick={handleItemClick}
              theme={theme}
              highlightColor={theme === "dark" ? "#FFE81F" : "#9A7200"}
              highlightTextColor={theme === "dark" ? "#080808" : "#FFFFFF"}
              orientation={orientation}
              panelDirection="up"
              layout="joined"
              itemStyle="plain"
              hoverEffect="glide"
              indicator="pill"
              surface="solid"
              size="md"
              bounce={0.4}
              stretch={0.6}
              intro={false}
              collapse="auto"
              isHidden={areLinksHidden}
              ariaLabel="Section navigation"
            />

            {onThemePreferenceChange && (
              <div
                className={styles.themeCapsule}
                role="group"
                aria-label="Theme preference"
              >
                <button
                  type="button"
                  className={`${styles.themeOptionBtn} ${
                    themePreference === "light" ? styles.themeOptionActive : ""
                  }`}
                  onClick={() => onThemePreferenceChange("light")}
                  aria-label="Light theme"
                  aria-pressed={themePreference === "light"}
                  title="Light theme"
                  tabIndex={areLinksHidden ? -1 : undefined}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                </button>
                <button
                  type="button"
                  className={`${styles.themeOptionBtn} ${
                    themePreference === "dark" ? styles.themeOptionActive : ""
                  }`}
                  onClick={() => onThemePreferenceChange("dark")}
                  aria-label="Dark theme"
                  aria-pressed={themePreference === "dark"}
                  title="Dark theme"
                  tabIndex={areLinksHidden ? -1 : undefined}
                >
                  <svg
                    width="13"
                    height="13"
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
                </button>
                <button
                  type="button"
                  className={`${styles.themeOptionBtn} ${
                    themePreference === "system" ? styles.themeOptionActive : ""
                  }`}
                  onClick={() => onThemePreferenceChange("system")}
                  aria-label="System theme"
                  aria-pressed={themePreference === "system"}
                  title="System theme"
                  tabIndex={areLinksHidden ? -1 : undefined}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="3" width="20" height="14" rx="2" />
                    <path d="M8 21h8M12 17v4" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
