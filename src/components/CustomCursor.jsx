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
  const labelRef = useRef(null);
  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const rafId = useRef(null);
  const activeColorElRef = useRef(null);
  const activeModeElRef = useRef(null);

  useEffect(() => {
    // Only enable on desktop pointer fine (mouse devices)
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;

    // Apply custom cursor active flag to body
    document.body.classList.add("custom-cursor-active");

    const applyCursorColor = (color) => {
      if (color) {
        dotRef.current?.style.setProperty("--cursor-color", color);
        ringRef.current?.style.setProperty("--cursor-color", color);
      } else {
        dotRef.current?.style.removeProperty("--cursor-color");
        ringRef.current?.style.removeProperty("--cursor-color");
      }
    };

    const clearCursorModes = () => {
      document.body.classList.remove(
        "cursor-inspect",
        "cursor-grab",
        "cursor-grabbing"
      );
    };

    const handleMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };

      if (dotRef.current) {
        dotRef.current.style.opacity = "1";
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = "1";
      }

      // Guard against unmounted/removed elements leaving a stale contextual colour or mode
      if (activeColorElRef.current && !activeColorElRef.current.isConnected) {
        activeColorElRef.current = null;
        applyCursorColor(null);
      }
      if (activeModeElRef.current && !activeModeElRef.current.isConnected) {
        activeModeElRef.current = null;
        clearCursorModes();
      }
    };

    const handleMouseEnter = () => {
      if (dotRef.current) dotRef.current.style.opacity = "1";
      if (ringRef.current) ringRef.current.style.opacity = "1";
    };

    const handleMouseLeave = () => {
      if (dotRef.current) dotRef.current.style.opacity = "0";
      if (ringRef.current) ringRef.current.style.opacity = "0";
      activeColorElRef.current = null;
      activeModeElRef.current = null;
      applyCursorColor(null);
      clearCursorModes();
    };

    const handleMouseDown = () => {
      document.body.classList.add("cursor-clicking");
      if (document.body.classList.contains("cursor-grab")) {
        document.body.classList.add("cursor-grabbing");
      }
    };

    const handleMouseUp = () => {
      document.body.classList.remove("cursor-clicking");
      document.body.classList.remove("cursor-grabbing");
    };

    const handleMouseOver = (e) => {
      const colorTarget = e.target.closest("[data-cursor-color]");
      if (colorTarget) {
        activeColorElRef.current = colorTarget;
        const resolved = resolveCursorColor(
          colorTarget.getAttribute("data-cursor-color"),
          colorTarget
        );
        applyCursorColor(resolved);
      } else if (activeColorElRef.current) {
        activeColorElRef.current = null;
        applyCursorColor(null);
      }

      const modeTarget = e.target.closest("[data-cursor-mode]");
      clearCursorModes();
      if (modeTarget) {
        activeModeElRef.current = modeTarget;
        const mode = modeTarget.getAttribute("data-cursor-mode");
        if (mode === "inspect") document.body.classList.add("cursor-inspect");
        if (mode === "grab") document.body.classList.add("cursor-grab");
      } else {
        activeModeElRef.current = null;
      }

      const viewTarget = e.target.closest("[data-cursor-view]");
      if (viewTarget) {
        document.body.classList.add("cursor-view");
        document.body.classList.remove("cursor-hover");
        return;
      } else {
        document.body.classList.remove("cursor-view");
      }

      const target = e.target.closest(
        "a, button, [role='button'], [role='tab'], input, textarea, select, [data-hover='true']"
      );
      if (target) {
        document.body.classList.add("cursor-hover");
      } else {
        document.body.classList.remove("cursor-hover");
      }
    };

    // Smooth spring/lerp trailing loop for outer ring
    const render = () => {
      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.18;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      rafId.current = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    rafId.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseover", handleMouseOver);
      applyCursorColor(null);
      clearCursorModes();
      document.body.classList.remove("cursor-hover");
      document.body.classList.remove("cursor-view");
      document.body.classList.remove("cursor-clicking");
      document.body.classList.remove("custom-cursor-active");
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true">
        <span ref={labelRef} className="custom-cursor-label">
          VIEW
        </span>
        <svg
          className="custom-cursor-inspect-icon"
          width="16"
          height="16"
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
      </div>
    </>
  );
}
