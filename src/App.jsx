import { useCallback, useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles/globals.css";

import { SmoothScrollProvider } from "./context/SmoothScrollContext";
import CustomCursor from "./components/CustomCursor";
import AwwwardsBadge from "./components/AwwwardsBadge";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import Stack from "./components/Stack";
import Experience from "./components/Experience";
import Certifications from "./components/Certifications";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import HyperspaceLoader from "./components/HyperspaceLoader";
import MorphingPillNav from "./components/MorphingPillNav";
import LiveDemoModal from "./components/LiveDemoModal";
import ResumeModal from "./components/ResumeModal";

gsap.registerPlugin(ScrollTrigger);

const INTRO_SESSION_KEY = "portfolio_hyperspace_intro_v2";

function shouldShowIntroOnMount() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) !== "1";
  } catch {
    return true;
  }
}

export default function App() {
  const [showIntro] = useState(shouldShowIntroOnMount);
  const [isLoading, setIsLoading] = useState(showIntro);
  const [isRevealActive, setIsRevealActive] = useState(!showIntro);
  const introCompletedRef = useRef(!showIntro);

  const resolvedTheme = "dark";

  // Modal States
  const [liveDemoProject, setLiveDemoProject] = useState(null);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  const mainRef = useRef(null);
  const footerWrapRef = useRef(null);

  // Sync dark theme to <html>, color-scheme, and meta[name="theme-color"]
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", "dark");
    root.style.colorScheme = "dark";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", "#080808");
    }
  }, []);

  // Set inert on obscured page content while full-screen loading overlay is active
  useEffect(() => {
    if (mainRef.current) mainRef.current.inert = isLoading;
    if (footerWrapRef.current) footerWrapRef.current.inert = isLoading;
  }, [isLoading]);

  // Refresh ScrollTrigger once after essential fonts finish loading
  useEffect(() => {
    let active = true;
    document.fonts?.ready?.then(() => {
      if (active) {
        ScrollTrigger.refresh();
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRevealStart = useCallback(() => {
    setIsRevealActive(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    if (introCompletedRef.current) return;
    introCompletedRef.current = true;
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Storage unavailable
    }
    document.body.style.overflow = "";
    setIsRevealActive(true);
    setIsLoading(false);
  }, []);

  // Independent parent-level 3s watchdog fail-safe
  useEffect(() => {
    if (!isLoading) return undefined;
    const watchdog = setTimeout(() => {
      handleIntroComplete();
    }, 3000);
    return () => clearTimeout(watchdog);
  }, [isLoading, handleIntroComplete]);

  return (
    <SmoothScrollProvider isLoading={isLoading}>
      <Helmet>
        <title>Jatin Kumar — Full-Stack Developer</title>
        <meta
          name="description"
          content="Full-Stack Developer portfolio of Jatin Kumar. Building performant, modern web apps and systems with React, Next.js, and TypeScript."
        />
      </Helmet>

      {/* First-visit Canvas 2D hyperspace intro */}
      {isLoading && (
        <HyperspaceLoader
          onRevealStart={handleRevealStart}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Ambient background grid mesh */}
      <div className="bg-grid-overlay" aria-hidden="true" />

      {/* Interactive custom cursor */}
      {/* <CustomCursor /> */}

      {/* Awwwards fixed vertical honors badge on right edge */}
      <AwwwardsBadge />

      {/* Scroll-Responsive Morphing Pill Navigation */}
      <MorphingPillNav theme={resolvedTheme} />

      <main ref={mainRef}>
        {/* Full-Screen continuous Hero canvas with integrated brand and controls */}
        <Hero
          onOpenProject={(project) => setLiveDemoProject(project)}
          onOpenResume={() => setIsResumeOpen(true)}
          revealActive={isRevealActive}
        />
        <About />
        <Projects onOpenLiveDemo={(project) => setLiveDemoProject(project)} />
        <Stack />
        <Experience />
        <Certifications />
        <Contact />
      </main>

      <div ref={footerWrapRef}>
        <Footer />
      </div>

      {/* Live Demo Device-Frame Modal */}
      <LiveDemoModal
        isOpen={!!liveDemoProject}
        project={liveDemoProject}
        onClose={() => setLiveDemoProject(null)}
      />

      {/* Resume Modal */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
      />
    </SmoothScrollProvider>
  );
}
