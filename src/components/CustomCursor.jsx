import { useEffect, useRef } from "react";

function resolveCursorColor(rawValue, targetEl) {
  if (!rawValue) return null;
  const trimmed = rawValue.trim();
  const varMatch = trimmed.match(/^var\(\s*(--[^,\s)]+)/);
  if (varMatch && targetEl) {
    const resolved = getComputedStyle(targetEl)
      .getPropertyValue(varMatch[1])
      .trim();
    return resolved || trimmed;
  }
  return trimmed;
}

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const rafId = useRef(null);
  const activeColorElRef = useRef(null);
  const activeStateElRef = useRef(null);
  const lastHoveredElRef = useRef(null);
  const isPointerDownRef = useRef(false);

  useEffect(() => {
    // Only enable on desktop pointer-fine devices
    const fineQuery = window.matchMedia("(pointer: fine)");
    if (!fineQuery.matches) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    document.body.classList.add("custom-cursor-active");
    document.body.dataset.cursorState = "default";

    const applyCursorColor = (color) => {
      if (color) {
        dotRef.current?.style.setProperty("--cursor-color", color);
        ringRef.current?.style.setProperty("--cursor-color", color);
      } else {
        dotRef.current?.style.removeProperty("--cursor-color");
        ringRef.current?.style.removeProperty("--cursor-color");
      }
    };

    const applyCursorSize = (sizeVal) => {
      if (sizeVal) {
        const px = /^\d+$/.test(sizeVal.trim()) ? `${sizeVal.trim()}px` : sizeVal.trim();
        ringRef.current?.style.setProperty("--cursor-size", px);
      } else {
        ringRef.current?.style.removeProperty("--cursor-size");
      }
    };

    const setCursorState = (state) => {
      document.body.dataset.cursorState = state || "default";
    };

    const evaluateElement = (rawTarget) => {
      if (!rawTarget || !(rawTarget instanceof Element)) {
        activeColorElRef.current = null;
        activeStateElRef.current = null;
        applyCursorColor(null);
        applyCursorSize(null);
        setCursorState("default");
        return;
      }

      lastHoveredElRef.current = rawTarget;

      // 1. Contextual colour (independent of state)
      const colorTarget = rawTarget.closest("[data-cursor-color]");
      if (colorTarget) {
        activeColorElRef.current = colorTarget;
        const resolved = resolveCursorColor(
          colorTarget.getAttribute("data-cursor-color"),
          colorTarget
        );
        applyCursorColor(resolved);
      } else {
        activeColorElRef.current = null;
        applyCursorColor(null);
      }

      // 2. Optional custom ring size
      const sizeTarget = rawTarget.closest("[data-cursor-size]");
      applyCursorSize(sizeTarget?.getAttribute("data-cursor-size") || null);

      // 3. Native text selection / input fallback
      const nativeTarget = rawTarget.closest(
        "[data-cursor-state='native'], input, textarea, select, [contenteditable='true'], pre, code"
      );
      if (nativeTarget) {
        activeStateElRef.current = nativeTarget;
        setCursorState("native");
        return;
      }

      // 4. Legacy showcase VIEW badge
      const viewTarget = rawTarget.closest("[data-cursor-view]");
      if (viewTarget) {
        activeStateElRef.current = viewTarget;
        setCursorState("view");
        return;
      }

      // 5. Declarative data-cursor-state (or legacy data-cursor-mode)
      const stateTarget = rawTarget.closest(
        "[data-cursor-state], [data-cursor-mode]"
      );
      if (stateTarget) {
        activeStateElRef.current = stateTarget;
        const explicit =
          stateTarget.getAttribute("data-cursor-state") ||
          stateTarget.getAttribute("data-cursor-mode");
        const normalized = explicit === "grab" ? "drag" : explicit;

        if (normalized === "drag" && isPointerDownRef.current) {
          setCursorState("grabbing");
        } else {
          setCursorState(normalized || "link");
        }

        // Apply success green automatically for copied state when no explicit override
        if (normalized === "copied" && !colorTarget) {
          applyCursorColor("#10B981");
        }
        return;
      }

      // 6. Automatic interactive element & external-link detection
      const interactive = rawTarget.closest(
        "a, button, [role='button'], [role='tab'], [data-hover='true']"
      );
      if (interactive) {
        activeStateElRef.current = interactive;
        const isExternal =
          interactive.tagName === "A" &&
          (interactive.getAttribute("target") === "_blank" ||
            (interactive.getAttribute("href") || "").startsWith("mailto:"));
        setCursorState(isExternal ? "external" : "link");
        return;
      }

      activeStateElRef.current = null;
      setCursorState("default");
    };

    const hideCursor = () => {
      if (dotRef.current) dotRef.current.style.opacity = "0";
      if (ringRef.current) ringRef.current.style.opacity = "0";
      isPointerDownRef.current = false;
      document.body.dataset.cursorPressed = "false";
      activeColorElRef.current = null;
      activeStateElRef.current = null;
      lastHoveredElRef.current = null;
      applyCursorColor(null);
      applyCursorSize(null);
      setCursorState("default");
    };

    const handleMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };

      if (dotRef.current) {
        dotRef.current.style.opacity = "1";
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = "1";
        if (prefersReducedMotion) {
          ringPos.current = { x: e.clientX, y: e.clientY };
          ringRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
        }
      }

      // Guard against removed/unmounted elements leaving stale state
      if (
        (activeColorElRef.current && !activeColorElRef.current.isConnected) ||
        (activeStateElRef.current && !activeStateElRef.current.isConnected)
      ) {
        evaluateElement(e.target);
      }
    };

    const handleMouseOver = (e) => {
      evaluateElement(e.target);
    };

    const handlePointerDown = () => {
      isPointerDownRef.current = true;
      document.body.dataset.cursorPressed = "true";
      if (document.body.dataset.cursorState === "drag") {
        setCursorState("grabbing");
      }
    };

    const handlePointerUp = () => {
      isPointerDownRef.current = false;
      document.body.dataset.cursorPressed = "false";
      requestAnimationFrame(() => {
        if (lastHoveredElRef.current?.isConnected) {
          evaluateElement(lastHoveredElRef.current);
        }
      });
    };

    const handleScroll = () => {
      const { x, y } = mousePos.current;
      if (x < 0 || y < 0) return;
      const el = document.elementFromPoint(x, y);
      if (el) evaluateElement(el);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) hideCursor();
    };

    const handleMotionChange = (e) => {
      prefersReducedMotion = e.matches;
      if (!prefersReducedMotion && !rafId.current) {
        rafId.current = requestAnimationFrame(render);
      }
    };

    const render = () => {
      if (prefersReducedMotion) {
        rafId.current = null;
        return;
      }

      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.24;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.24;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      rafId.current = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseenter", () => {
      if (dotRef.current) dotRef.current.style.opacity = "1";
      if (ringRef.current) ringRef.current.style.opacity = "1";
    });
    window.addEventListener("mouseleave", hideCursor);
    window.addEventListener("blur", hideCursor);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);

    if (!prefersReducedMotion) {
      rafId.current = requestAnimationFrame(render);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", hideCursor);
      window.removeEventListener("blur", hideCursor);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      applyCursorColor(null);
      applyCursorSize(null);
      delete document.body.dataset.cursorState;
      delete document.body.dataset.cursorPressed;
      document.body.classList.remove("custom-cursor-active");
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true">
        <div className="custom-cursor-ring-visual" />
        <span className="custom-cursor-label">VIEW</span>

        {/* External Link Arrow (↗) */}
        <svg
          className="cursor-icon cursor-icon-external"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="7" y1="17" x2="17" y2="7" />
          <polyline points="7 7 17 7 17 17" />
        </svg>

        {/* Inspect Magnifying Glass */}
        <svg
          className="cursor-icon cursor-icon-inspect"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>

        {/* Drag Bidirectional Horizontal Arrow */}
        <svg
          className="cursor-icon cursor-icon-drag"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="7 8 3 12 7 16" />
          <polyline points="17 8 21 12 17 16" />
          <line x1="3" y1="12" x2="21" y2="12" />
        </svg>

        {/* Copy Icon */}
        <svg
          className="cursor-icon cursor-icon-copy"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>

        {/* Copied Checkmark */}
        <svg
          className="cursor-icon cursor-icon-copied"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>

        {/* Back to Top Arrow (↑) */}
        <svg
          className="cursor-icon cursor-icon-up"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="19" x2="12" y2="5" />
          <polyline points="5 12 12 5 19 12" />
        </svg>
      </div>
    </>
  );
}
