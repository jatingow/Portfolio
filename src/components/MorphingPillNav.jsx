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

function checkVerticalClearance() {
  if (typeof window === "undefined") return false;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  return finePointer && window.innerWidth >= 1120 && window.innerHeight >= 540;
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
        orientationRef.current = "horizontal";
        setOrientation("horizontal");
        if (entranceRef.current) {
          gsap.set(entranceRef.current, { clearProps: "transform", opacity: 1 });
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
        x: 0,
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

  // Sink into bottom & disappear -> appear on right (and reverse on scroll up)
  const transitionToOrientation = useCallback(
    (nextOrientation) => {
      if (orientationRef.current === nextOrientation) return;
      const el = entranceRef.current;

      if (!el || prefersReducedMotion) {
        orientationRef.current = nextOrientation;
        setOrientation(nextOrientation);
        if (el) gsap.set(el, { clearProps: "transform", opacity: 1 });
        return;
      }

      entranceTweenRef.current?.kill();

      if (nextOrientation === "vertical") {
        const tl = gsap.timeline();
        tl.to(el, {
          y: 110,
          opacity: 0,
          scale: 0.96,
          duration: 0.28,
          ease: "power2.in",
          onComplete: () => {
            orientationRef.current = "vertical";
            setOrientation("vertical");
          },
        }).fromTo(
          el,
          { x: 90, y: 0, rotate: 0, scale: 0.95, opacity: 0 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.42,
            ease: "back.out(1.35)",
            clearProps: "transform",
          }
        );
        entranceTweenRef.current = tl;
      } else {
        const tl = gsap.timeline();
        tl.to(el, {
          x: 90,
          opacity: 0,
          scale: 0.96,
          duration: 0.25,
          ease: "power2.in",
          onComplete: () => {
            orientationRef.current = "horizontal";
            setOrientation("horizontal");
          },
        }).fromTo(
          el,
          { x: 0, y: 100, rotate: 0, scale: 0.95, opacity: 0 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.4,
            ease: "back.out(1.4)",
            clearProps: "transform",
          }
        );
        entranceTweenRef.current = tl;
      }
    },
    [prefersReducedMotion]
  );

  // GSAP ScrollTrigger: Lifecycle & Active-Section Tracking
  useEffect(() => {
    const aboutEl = document.getElementById("about");
    if (!aboutEl) return undefined;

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

      // 2. Sink into bottom and re-appear vertically on right at ~30% into About Me
      const dockTrigger = ScrollTrigger.create({
        trigger: aboutEl,
        start: "30% top",
        end: "max",
        onEnter: () => {
          if (canDockRef.current) {
            transitionToOrientation("vertical");
          }
        },
        onLeaveBack: () => {
          if (revealTrigger.isActive) {
            transitionToOrientation("horizontal");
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

      // Sync initial deep-scroll / page refresh state immediately
      if (dockTrigger.isActive && canDockRef.current) {
        isVisibleRef.current = true;
        orientationRef.current = "vertical";
        setIsVisible(true);
        setOrientation("vertical");
        if (entranceRef.current) {
          gsap.set(entranceRef.current, { clearProps: "transform", opacity: 1 });
        }
      } else if (revealTrigger.isActive) {
        isVisibleRef.current = true;
        orientationRef.current = "horizontal";
        setIsVisible(true);
        setOrientation("horizontal");
        if (entranceRef.current) {
          gsap.set(entranceRef.current, { clearProps: "transform", opacity: 1 });
        }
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
  }, [playPlayfulEntrance, playHideExit, transitionToOrientation]);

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
  );
}
