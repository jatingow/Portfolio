import { useCallback, useEffect, useRef, useState } from "react";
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

const SWITCH_THRESHOLD = 0.48;

function checkVerticalClearance() {
  if (typeof window === "undefined") return false;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  return finePointer && window.innerWidth >= 1120 && window.innerHeight >= 540;
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

export default function MorphingPillNav({ theme = "dark" }) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  const [isVisible, setIsVisible] = useState(false);
  const [orientation, setOrientation] = useState("horizontal"); // "horizontal" | "vertical"
  const [activeHref, setActiveHref] = useState("#hero");
  const [canDockVertical, setCanDockVertical] = useState(checkVerticalClearance);

  const isVisibleRef = useRef(false);
  const orientationRef = useRef("horizontal");
  const canDockRef = useRef(canDockVertical);
  const snakeRef = useRef(null);
  const entranceRef = useRef(null);
  const entranceTweenRef = useRef(null);

  isVisibleRef.current = isVisible;
  orientationRef.current = orientation;
  canDockRef.current = canDockVertical;

  // Evaluate right-side & height clearance on resize
  useEffect(() => {
    const handleResize = () => {
      const allowed = checkVerticalClearance();
      setCanDockVertical(allowed);
      if (!allowed && orientationRef.current === "vertical") {
        setOrientation("horizontal");
        if (snakeRef.current) {
          gsap.set(snakeRef.current, { x: 0, y: 0, rotate: 0 });
        }
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const playPlayfulEntrance = useCallback(() => {
    const el = entranceRef.current;
    if (!el) return;

    entranceTweenRef.current?.kill();

    if (prefersReducedMotion) {
      gsap.set(el, { clearProps: "all", opacity: 1 });
      return;
    }

    const tl = gsap.timeline();
    tl.fromTo(
      el,
      {
        y: 120,
        rotate: -8,
        scaleX: 0.9,
        scaleY: 1.1,
        opacity: 0,
      },
      {
        y: -12,
        rotate: 1.5,
        scaleX: 1.04,
        scaleY: 0.95,
        opacity: 1,
        duration: 0.52,
        ease: "power3.out",
      }
    ).to(el, {
      y: 0,
      rotate: 0,
      scaleX: 1,
      scaleY: 1,
      duration: 0.38,
      ease: "back.out(1.6)",
      clearProps: "transform",
    });

    entranceTweenRef.current = tl;
  }, [prefersReducedMotion]);

  const playHideExit = useCallback(() => {
    const el = entranceRef.current;
    if (!el) return;

    entranceTweenRef.current?.kill();

    if (prefersReducedMotion) {
      gsap.set(el, { opacity: 0 });
      return;
    }

    entranceTweenRef.current = gsap.to(el, {
      y: 90,
      opacity: 0,
      duration: 0.28,
      ease: "power2.in",
    });
  }, [prefersReducedMotion]);

  // GSAP ScrollTrigger: Lifecycle, Continuous Scroll-Driven Snake Travel & Active-Section Tracking
  useEffect(() => {
    const aboutEl = document.getElementById("about");
    if (!aboutEl) return undefined;

    const snakeEl = snakeRef.current;
    const setX = snakeEl
      ? gsap.quickTo(snakeEl, "x", {
          duration: prefersReducedMotion ? 0 : 0.22,
          ease: "power2.out",
        })
      : null;
    const setY = snakeEl
      ? gsap.quickTo(snakeEl, "y", {
          duration: prefersReducedMotion ? 0 : 0.22,
          ease: "power2.out",
        })
      : null;
    const setRot = snakeEl
      ? gsap.quickTo(snakeEl, "rotate", {
          duration: prefersReducedMotion ? 0 : 0.22,
          ease: "power2.out",
        })
      : null;

    const applyTravelAtProgress = (p) => {
      if (!snakeEl || !canDockRef.current || prefersReducedMotion) {
        if (snakeEl) gsap.set(snakeEl, { x: 0, y: 0, rotate: 0 });
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxX = Math.max(0, vw * 0.5 - 92);
      const maxY = Math.max(0, vh * 0.5 - 54);

      const nextOrientation = p >= SWITCH_THRESHOLD ? "vertical" : "horizontal";
      if (orientationRef.current !== nextOrientation) {
        orientationRef.current = nextOrientation;
        setOrientation(nextOrientation);
      }

      if (nextOrientation === "horizontal") {
        const t = easeInOutSine(Math.min(1, Math.max(0, p / SWITCH_THRESHOLD)));
        const x = maxX * t;
        const y = -18 * Math.sin(t * Math.PI * 0.5);
        const rot = -2.8 * Math.sin(t * Math.PI);
        setX?.(x);
        setY?.(y);
        setRot?.(rot);
      } else {
        const t = easeInOutSine(
          Math.min(1, Math.max(0, (p - SWITCH_THRESHOLD) / (1 - SWITCH_THRESHOLD)))
        );
        const x = -12 * Math.sin((1 - t) * Math.PI);
        const y = (maxY - 18) * (1 - t);
        const rot = 2.8 * Math.sin((1 - t) * Math.PI);
        setX?.(x);
        setY?.(y);
        setRot?.(rot);
      }
    };

    const ctx = gsap.context(() => {
      // 1. Reveal / Hide PillNav when About Me enters or leaves back to Hero
      const revealTrigger = ScrollTrigger.create({
        trigger: aboutEl,
        start: "top 75%",
        end: "max",
        onEnter: () => {
          if (!isVisibleRef.current) {
            isVisibleRef.current = true;
            setIsVisible(true);
            playPlayfulEntrance();
          }
        },
        onLeaveBack: () => {
          if (isVisibleRef.current) {
            isVisibleRef.current = false;
            setIsVisible(false);
            playHideExit();
          }
        },
      });

      // 2. Continuous scroll-driven snake crawl from bottom-center -> bottom-right -> center-right
      const travelTrigger = ScrollTrigger.create({
        trigger: aboutEl,
        start: "top 18%",
        end: "70% top",
        scrub: true,
        onUpdate: (self) => {
          applyTravelAtProgress(self.progress);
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

      // Sync initial deep-scroll / page refresh state immediately
      if (revealTrigger.isActive) {
        isVisibleRef.current = true;
        setIsVisible(true);
        if (entranceRef.current) {
          gsap.set(entranceRef.current, { opacity: 1, y: 0, rotate: 0 });
        }
        applyTravelAtProgress(travelTrigger.progress);
      } else {
        isVisibleRef.current = false;
        setIsVisible(false);
        if (entranceRef.current) {
          gsap.set(entranceRef.current, { opacity: 0 });
        }
      }
    });

    return () => {
      entranceTweenRef.current?.kill();
      ctx.revert();
    };
  }, [playPlayfulEntrance, playHideExit, prefersReducedMotion]);

  const handleItemClick = useCallback(
    (item, _, event) => {
      if (!item.href?.startsWith("#")) return;
      event.preventDefault();
      setActiveHref(item.href);
      scrollTo(item.href, { offset: 0 });
    },
    [scrollTo]
  );

  const isHidden = !isVisible;

  return (
    <div
      className={`${styles.fixedStage} ${
        orientation === "vertical" ? styles.dockRight : styles.dockBottom
      } ${isHidden ? styles.isHidden : styles.isVisible}`}
    >
      <div ref={snakeRef} className={styles.snakeWrapper}>
        <div ref={entranceRef} className={styles.entranceShell}>
          <PillNav
            items={NAV_ITEMS}
            activeHref={activeHref}
            onItemClick={handleItemClick}
            theme={theme}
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
            isHidden={isHidden}
            ariaLabel="Section navigation"
          />
        </div>
      </div>
    </div>
  );
}
