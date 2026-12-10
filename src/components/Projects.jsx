import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "../data/data";
import { slugifyProject } from "../lib/terminal/virtualFilesystem";
import ProjectsHeader from "./Projects/ProjectsHeader";
import AmbientBackground from "./Projects/AmbientBackground";
import ProjectScene from "./Projects/ProjectScene";
import ProjectProgress from "./Projects/ProjectProgress";
import styles from "./Projects.module.css";

gsap.registerPlugin(ScrollTrigger);

const AMBIENT_COLORS = {
  watchit: "rgba(245, 158, 11, 0.14)",
  stitch: "rgba(56, 189, 248, 0.13)",
  "to-do-list": "rgba(255, 232, 31, 0.13)",
};

export default function Projects({ onOpenLiveDemo }) {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSectionInView, setIsSectionInView] = useState(false);

  const scenes = useMemo(
    () =>
      projects.map((proj) => {
        const slug = slugifyProject(proj.title);
        return {
          ...proj,
          slug,
          ambientColor: AMBIENT_COLORS[slug] || "rgba(255, 232, 31, 0.12)",
        };
      }),
    []
  );

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        isReduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isDesktop, isReduced } = context.conditions;

        if (isReduced) {
          setIsSectionInView(false);
          return undefined;
        }

        // Show minimal progress dock only while Projects exhibition is in view
        ScrollTrigger.create({
          trigger: sectionEl,
          start: "top 70%",
          end: "bottom 30%",
          onToggle: ({ isActive }) => setIsSectionInView(isActive),
        });

        const sceneEls = gsap.utils.toArray(
          "[data-project-scene]",
          sectionEl
        );

        sceneEls.forEach((sceneEl, idx) => {
          const isReversed = idx % 2 === 1;
          const visualScroll = sceneEl.querySelector("[data-visual-scroll]");
          const visualDepth = sceneEl.querySelector("[data-visual-depth]");
          const infoEl = sceneEl.querySelector("[data-scene-info]");
          const titleEl = sceneEl.querySelector("[data-scene-title]");
          const bodyEls = sceneEl.querySelectorAll("[data-scene-body]");
          const actionsEl = sceneEl.querySelector("[data-scene-actions]");
          const bgTypoEl = sceneEl.querySelector("[data-bg-typo]");

          // Update active project index only on threshold crossing
          ScrollTrigger.create({
            trigger: sceneEl,
            start: "top 58%",
            end: "bottom 42%",
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          });

          if (isDesktop) {
            const restingRotY = isReversed ? 2.8 : -2.8;
            const approachRotY = isReversed ? 6 : -6;

            // Initial states for Approach phase
            if (visualScroll) {
              gsap.set(visualScroll, { scale: 0.78, opacity: 0.25, y: 54 });
            }
            if (visualDepth) {
              gsap.set(visualDepth, {
                transformPerspective: 1200,
                rotateY: approachRotY,
                rotateX: 3.5,
              });
            }
            if (titleEl) gsap.set(titleEl, { yPercent: 108 });
            if (bodyEls.length) gsap.set(bodyEls, { opacity: 0, y: 18 });
            if (actionsEl) gsap.set(actionsEl, { opacity: 0, y: 14 });
            if (infoEl) gsap.set(infoEl, { opacity: 1, y: 0 });

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: sceneEl,
                start: "top 95%",
                end: "bottom 5%",
                scrub: 0.75,
              },
            });

            // Phase A: Approach (0 -> 0.20)
            if (visualScroll) {
              tl.to(
                visualScroll,
                { scale: 0.93, opacity: 0.8, y: 16, duration: 0.2, ease: "none" },
                0
              );
            }
            if (visualDepth) {
              tl.to(
                visualDepth,
                { rotateY: restingRotY * 1.35, rotateX: 1.8, duration: 0.2, ease: "none" },
                0
              );
            }

            // Phase B: Arrival (0.20 -> 0.35)
            if (visualScroll) {
              tl.to(
                visualScroll,
                { scale: 1, opacity: 1, y: 0, duration: 0.15, ease: "power2.out" },
                0.2
              );
            }
            if (visualDepth) {
              tl.to(
                visualDepth,
                { rotateY: restingRotY, rotateX: 1, duration: 0.15, ease: "power2.out" },
                0.2
              );
            }
            if (titleEl) {
              tl.to(
                titleEl,
                { yPercent: 0, duration: 0.14, ease: "power3.out" },
                0.18
              );
            }
            if (bodyEls.length) {
              tl.to(
                bodyEls,
                { opacity: 1, y: 0, duration: 0.12, stagger: 0.02, ease: "power2.out" },
                0.22
              );
            }
            if (actionsEl) {
              tl.to(
                actionsEl,
                { opacity: 1, y: 0, duration: 0.1, ease: "power2.out" },
                0.26
              );
            }

            // Phase C: Exploration (0.35 -> 0.70) — stable reading interval
            if (visualScroll) {
              tl.to(visualScroll, { scale: 1, opacity: 1, y: 0, duration: 0.35 }, 0.35);
            }

            // Phase D: Departure (0.70 -> 1.00)
            if (visualScroll) {
              tl.to(
                visualScroll,
                { scale: 1.12, opacity: 0.16, y: -38, duration: 0.3, ease: "power1.in" },
                0.7
              );
            }
            if (infoEl) {
              tl.to(
                infoEl,
                { opacity: 0.14, y: -24, duration: 0.26, ease: "power1.in" },
                0.74
              );
            }

            // Subtle horizontal parallax on decorative background typography
            if (bgTypoEl) {
              gsap.fromTo(
                bgTypoEl,
                { x: isReversed ? 44 : -44 },
                {
                  x: isReversed ? -44 : 44,
                  ease: "none",
                  scrollTrigger: {
                    trigger: sceneEl,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 1,
                  },
                }
              );
            }
          } else {
            // Mobile & Tablet: natural vertical flow with gentle reveal
            gsap.fromTo(
              sceneEl,
              { opacity: 0.35, y: 24 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: sceneEl,
                  start: "top 88%",
                  once: true,
                },
              }
            );
          }
        });

        return undefined;
      }
    );

    return () => mm.revert();
  }, [scenes.length]);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      id="projects"
      aria-label="Selected Projects Exhibition"
    >
      <AmbientBackground scenes={scenes} activeIndex={activeIndex} />

      <ProjectsHeader projectCount={scenes.length} />

      <div className={styles.exhibitionTrack}>
        {scenes.map((scene, idx) => (
          <ProjectScene
            key={scene.slug}
            scene={scene}
            index={idx}
            onOpenLiveDemo={onOpenLiveDemo}
          />
        ))}
      </div>

      <ProjectProgress
        scenes={scenes}
        activeIndex={activeIndex}
        isVisible={isSectionInView}
      />
    </section>
  );
}
