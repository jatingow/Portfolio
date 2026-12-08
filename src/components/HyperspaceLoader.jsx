import { useEffect, useRef } from "react";
import styles from "./HyperspaceLoader.module.css";

const TOTAL_DURATION_MS = 2350;
const PHASE1_END_MS = 450;
const PHASE2_END_MS = 1150;
const PHASE3_END_MS = 1300;
const PHASE4_END_MS = 1950;
const HERO_REVEAL_MS = 1650;

const MAX_DPR = 1.5;
const MAX_DELTA_SEC = 0.05;
const FOCAL_LENGTH = 260;
const STAR_DEPTH = 1000;

function resetStar(star, spread, zStart) {
  // Keep a central clearance so the vanishing point remains dark and stars don't pop at center
  const angle = Math.random() * Math.PI * 2;
  const radius = (0.06 + Math.random() * 0.94) * spread;
  star.x = Math.cos(angle) * radius;
  star.y = Math.sin(angle) * radius;
  star.z = zStart;
  star.pz = zStart;
  star.size = 0.65 + Math.random() * 1.15;
  star.alpha = 0.45 + Math.random() * 0.55;
  const roll = Math.random();
  // 0 = crisp star white, 1 = warm-white, 2 = subtle galactic gold
  star.tone = roll < 0.2 ? 2 : roll < 0.5 ? 1 : 0;
}

export default function HyperspaceLoader({ onRevealStart, onComplete }) {
  const overlayRef = useRef(null);
  const canvasRef = useRef(null);

  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);
  onRevealStartRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const overlayEl = overlayRef.current;
    const canvas = canvasRef.current;
    if (!overlayEl || !canvas) return undefined;

    let revealFired = false;
    let completeFired = false;

    const fireReveal = () => {
      if (revealFired) return;
      revealFired = true;
      onRevealStartRef.current?.();
    };

    const fireComplete = () => {
      if (completeFired) return;
      completeFired = true;
      fireReveal();
      document.body.style.overflow = "";
      onCompleteRef.current?.();
    };

    // Respect reduced-motion preference immediately
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      fireComplete();
      return undefined;
    }

    let ctx = null;
    try {
      ctx = canvas.getContext("2d", { alpha: true });
    } catch {
      ctx = null;
    }

    // Fallback if Canvas 2D is unavailable
    if (!ctx) {
      fireComplete();
      return undefined;
    }

    document.body.style.overflow = "hidden";

    let width = window.innerWidth || 1;
    let height = window.innerHeight || 1;
    let halfW = width * 0.5;
    let halfH = height * 0.5;
    let spread = Math.max(width, height) * 0.9;

    const syncCanvasSize = () => {
      width = window.innerWidth || 1;
      height = window.innerHeight || 1;
      halfW = width * 0.5;
      halfH = height * 0.5;
      spread = Math.max(width, height) * 0.9;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();

    // Preallocate star pool (180 desktop, 75 mobile) — zero per-frame allocations
    const starCount = width < 768 ? 75 : 180;
    const stars = new Array(starCount);
    for (let i = 0; i < starCount; i++) {
      const s = {
        x: 0,
        y: 0,
        z: 0,
        pz: 0,
        size: 1,
        alpha: 1,
        tone: 0,
      };
      resetStar(s, spread, 80 + Math.random() * (STAR_DEPTH - 80));
      stars[i] = s;
    }

    let elapsedMs = 0;
    let lastFrameTime = performance.now();
    let rafId = 0;
    let isDisposed = false;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleMotionChange = (e) => {
      if (e.matches) {
        stopLoop();
        fireComplete();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!isDisposed && !completeFired) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    const render = (now) => {
      if (isDisposed || completeFired || document.hidden) {
        rafId = 0;
        return;
      }

      const dtSec = Math.min(
        MAX_DELTA_SEC,
        Math.max(0.001, (now - lastFrameTime) / 1000)
      );
      lastFrameTime = now;
      elapsedMs += dtSec * 1000;

      // Compute velocity, streak length, and central glow across the 5 choreography phases
      let velocity = 140; // units/sec in 3D space
      let streakFactor = 0;
      let glowIntensity = 0;

      if (elapsedMs < PHASE1_END_MS) {
        // Phase 1: Initialization (0–450ms)
        velocity = 135;
        streakFactor = 0;
        glowIntensity = 0;
      } else if (elapsedMs < PHASE2_END_MS) {
        // Phase 2: Acceleration (450–1150ms)
        const t = (elapsedMs - PHASE1_END_MS) / (PHASE2_END_MS - PHASE1_END_MS);
        const easeIn = t * t * t;
        velocity = 135 + easeIn * 2450;
        streakFactor = easeIn;
        glowIntensity = easeIn * 0.16;
      } else if (elapsedMs < PHASE3_END_MS) {
        // Phase 3: Hyperspace peak (1150–1300ms)
        velocity = 2585;
        streakFactor = 1;
        glowIntensity = 0.2;
      } else if (elapsedMs < PHASE4_END_MS) {
        // Phase 4: Deceleration (1300–1950ms)
        const t = (elapsedMs - PHASE3_END_MS) / (PHASE4_END_MS - PHASE3_END_MS);
        const easeOut = 1 - Math.pow(1 - t, 3);
        velocity = 2585 - easeOut * 2480;
        streakFactor = 1 - easeOut;
        glowIntensity = 0.2 * (1 - easeOut);
      } else {
        // Phase 5 tail: gentle coast while hero finishes revealing
        velocity = 105;
        streakFactor = 0;
        glowIntensity = 0;
      }

      // Trigger Hero reveal at 1650ms and crossfade overlay smoothly to 2350ms
      if (elapsedMs >= HERO_REVEAL_MS) {
        fireReveal();
        const fadeProgress = Math.min(
          1,
          (elapsedMs - HERO_REVEAL_MS) / (TOTAL_DURATION_MS - HERO_REVEAL_MS)
        );
        const fadeEase = 1 - Math.pow(1 - fadeProgress, 2.2);
        overlayEl.style.opacity = String(Math.max(0, 1 - fadeEase));
      }

      // Clear frame to space black (#080808)
      ctx.fillStyle = "#080808";
      ctx.fillRect(0, 0, width, height);

      // Restrained outer golden horizon ring during hyperspace while keeping central vanishing point dark
      if (glowIntensity > 0.005) {
        const glowRadius = Math.min(width, height) * 0.52;
        const grad = ctx.createRadialGradient(
          halfW,
          halfH,
          glowRadius * 0.14,
          halfW,
          halfH,
          glowRadius
        );
        grad.addColorStop(0, "rgba(8, 8, 8, 0)");
        grad.addColorStop(
          0.45,
          `rgba(212, 175, 55, ${(glowIntensity * 0.28).toFixed(3)})`
        );
        grad.addColorStop(
          0.72,
          `rgba(255, 232, 31, ${(glowIntensity * 0.12).toFixed(3)})`
        );
        grad.addColorStop(1, "rgba(8, 8, 8, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(
          halfW - glowRadius,
          halfH - glowRadius,
          glowRadius * 2,
          glowRadius * 2
        );
      }

      // Update & draw preallocated 3D star pool
      const zStep = velocity * dtSec;
      ctx.lineCap = "round";

      for (let i = 0; i < starCount; i++) {
        const s = stars[i];
        s.pz = s.z;
        s.z -= zStep;

        if (s.z <= 8) {
          resetStar(s, spread, STAR_DEPTH);
          continue;
        }

        const scale = FOCAL_LENGTH / s.z;
        const sx = halfW + s.x * scale;
        const sy = halfH + s.y * scale;

        if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) {
          resetStar(s, spread, STAR_DEPTH);
          continue;
        }

        const depthRatio = 1 - s.z / STAR_DEPTH;
        const opacity = Math.min(1, s.alpha * (0.25 + depthRatio * 0.85));

        const op = opacity.toFixed(2);
        let colorStr;
        if (s.tone === 2 && streakFactor > 0.08) {
          colorStr = `rgba(255, 232, 31, ${(opacity * (0.45 + streakFactor * 0.45)).toFixed(2)})`;
        } else if (s.tone === 1 || (s.tone === 2 && streakFactor <= 0.08)) {
          colorStr = `rgba(255, 246, 224, ${op})`;
        } else {
          colorStr = `rgba(245, 245, 245, ${op})`;
        }

        if (streakFactor > 0.03) {
          // Interpolate trail length based on streakFactor
          const trailZ = s.z + (s.pz - s.z) * (1 + streakFactor * 5.5);
          const pScale = FOCAL_LENGTH / Math.max(8, trailZ);
          const px = halfW + s.x * pScale;
          const py = halfH + s.y * pScale;

          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.lineWidth = Math.max(0.7, s.size * (0.65 + depthRatio * 0.9));
          ctx.strokeStyle = colorStr;
          ctx.stroke();
        } else {
          const r = Math.max(0.6, s.size * (0.45 + depthRatio * 0.8));
          ctx.fillStyle = colorStr;
          ctx.fillRect(sx - r * 0.5, sy - r * 0.5, r, r);
        }
      }

      if (elapsedMs >= TOTAL_DURATION_MS) {
        stopLoop();
        fireComplete();
        return;
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("resize", syncCanvasSize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);

    rafId = requestAnimationFrame(render);

    return () => {
      isDisposed = true;
      stopLoop();
      window.removeEventListener("resize", syncCanvasSize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
    >
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </div>
  );
}
