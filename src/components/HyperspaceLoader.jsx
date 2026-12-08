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
  // Keep a small central clearance so stars don't pop directly on the center pixel
  const angle = Math.random() * Math.PI * 2;
  const radius = (0.04 + Math.random() * 0.96) * spread;
  star.x = Math.cos(angle) * radius;
  star.y = Math.sin(angle) * radius;
  star.z = zStart;
  star.pz = zStart;
  star.size = 0.65 + Math.random() * 1.15;
  star.alpha = 0.45 + Math.random() * 0.55;
  star.coolTint = Math.random() < 0.22;
}

export default function HyperspaceLoader({ onRevealStart, onComplete }) {
  const overlayRef = useRef(null);
  const canvasRef = useRef(null);
  const hudRef = useRef(null);

  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);
  onRevealStartRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const overlayEl = overlayRef.current;
    const canvas = canvasRef.current;
    const hudEl = hudRef.current;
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
        coolTint: false,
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

      // Fade out initialization HUD cleanly during early acceleration (450–850ms)
      if (hudEl) {
        if (elapsedMs <= PHASE1_END_MS) {
          hudEl.style.opacity = "1";
        } else if (elapsedMs < 850) {
          const fadeT = (elapsedMs - PHASE1_END_MS) / 400;
          hudEl.style.opacity = String(Math.max(0, 1 - fadeT * fadeT));
        } else {
          hudEl.style.opacity = "0";
        }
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

      // Clear frame to near-black space
      ctx.fillStyle = "#050507";
      ctx.fillRect(0, 0, width, height);

      // Restrained central glow during peak hyperspace
      if (glowIntensity > 0.005) {
        const glowRadius = Math.min(width, height) * 0.42;
        const grad = ctx.createRadialGradient(
          halfW,
          halfH,
          0,
          halfW,
          halfH,
          glowRadius
        );
        grad.addColorStop(
          0,
          `rgba(226, 232, 240, ${glowIntensity.toFixed(3)})`
        );
        grad.addColorStop(
          0.45,
          `rgba(166, 254, 255, ${(glowIntensity * 0.35).toFixed(3)})`
        );
        grad.addColorStop(1, "rgba(5, 5, 7, 0)");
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
          ctx.strokeStyle = s.coolTint
            ? `rgba(186, 230, 253, ${opacity.toFixed(2)})`
            : `rgba(244, 244, 245, ${opacity.toFixed(2)})`;
          ctx.stroke();
        } else {
          const r = Math.max(0.6, s.size * (0.45 + depthRatio * 0.8));
          ctx.fillStyle = s.coolTint
            ? `rgba(186, 230, 253, ${opacity.toFixed(2)})`
            : `rgba(244, 244, 245, ${opacity.toFixed(2)})`;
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
      <div ref={hudRef} className={styles.hud} aria-hidden="true">
        <span className={styles.monogram}>JK</span>
        <span className={styles.statusText}>INITIALIZING</span>
      </div>
    </div>
  );
}
