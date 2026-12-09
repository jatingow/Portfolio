import { useEffect, useRef } from "react";

const LABELS = {
  view: "VIEW",
  open: "OPEN",
  copy: "COPY",
  copied: "COPIED",
};

function resolveCursorState(target) {
  if (!target || !(target instanceof Element)) {
    return "default";
  }

  // 1. Native cursor over text, inputs, code, and draggable elements
  if (
    target.closest(
      "[data-cursor='text'], [data-cursor-state='native'], [data-cursor='disable'], [data-cursor='drag'], [data-cursor-state='drag'], [data-cursor-state='grab'], [draggable='true'], input, textarea, select, [contenteditable='true'], pre, code"
    )
  ) {
    return "native";
  }

  // 2. Explicit data-cursor attributes
  const explicit = target.closest("[data-cursor]");
  if (explicit) {
    const val = explicit.getAttribute("data-cursor");
    if (val === "view" || val === "open" || val === "copy" || val === "copied") {
      return val;
    }
    if (val === "button" || val === "nav") {
      return "interactive";
    }
  }

  // 3. Legacy data-cursor-view / data-cursor-state attributes
  if (target.closest("[data-cursor-view]")) {
    return "view";
  }

  const legacy = target.closest("[data-cursor-state], [data-cursor-mode]");
  if (legacy) {
    const raw =
      legacy.getAttribute("data-cursor-state") ||
      legacy.getAttribute("data-cursor-mode");
    if (raw === "external") return "open";
    if (raw === "copy" || raw === "copied") return raw;
    if (raw === "link" || raw === "inspect" || raw === "up") {
      return "interactive";
    }
  }

  // 4. General interactive elements & external links
  const interactive = target.closest(
    "a, button, [role='button'], [role='tab'], [data-hover='true']"
  );
  if (interactive) {
    const isExternal =
      interactive.tagName === "A" &&
      (interactive.getAttribute("target") === "_blank" ||
        (interactive.getAttribute("href") || "").startsWith("mailto:"));
    return isExternal ? "open" : "interactive";
  }

  return "default";
}

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const labelRef = useRef(null);
  const rippleRef = useRef(null);

  useEffect(() => {
    const cursorEl = cursorRef.current;
    const labelEl = labelRef.current;
    const rippleEl = rippleRef.current;
    if (!cursorEl || !labelEl) return undefined;

    const fineQuery = window.matchMedia("(pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let isEnabled = fineQuery.matches && !motionQuery.matches;
    let isTouchSuppressed = false;
    let isVisible = false;
    let isBodyActive = false;
    let isPressed = false;

    let lastX = -100;
    let lastY = -100;
    let lastState = "";
    let lastLabel = "";
    let lastTransform = "";
    let lastHoveredEl = null;
    let copyCheckTimer = null;

    const syncBodyActive = () => {
      const shouldBeActive =
        isEnabled && !isTouchSuppressed && isVisible && lastState !== "native";
      if (shouldBeActive === isBodyActive) return;
      isBodyActive = shouldBeActive;
      document.body.classList.toggle("custom-cursor-active", shouldBeActive);
    };

    const setBodyActive = (active) => {
      if (!active) {
        isBodyActive = false;
        document.body.classList.remove("custom-cursor-active");
        delete document.body.dataset.cursorState;
        delete document.body.dataset.cursorPressed;
      } else {
        syncBodyActive();
      }
    };

    const setCursorState = (nextState) => {
      if (nextState !== lastState) {
        lastState = nextState;
        document.body.dataset.cursorState = nextState;

        const nextLabel = LABELS[nextState] || "";
        if (nextLabel !== lastLabel) {
          lastLabel = nextLabel;
          labelEl.textContent = nextLabel;
        }
      }
      syncBodyActive();
    };

    const setVisible = (visible) => {
      if (visible !== isVisible) {
        isVisible = visible;
        cursorEl.style.opacity = visible ? "1" : "0";
      }
      syncBodyActive();
    };

    const setPressed = (pressed) => {
      if (pressed === isPressed) return;
      isPressed = pressed;
      document.body.dataset.cursorPressed = pressed ? "true" : "false";
    };

    const updatePosition = (x, y) => {
      lastX = x;
      lastY = y;
      const next = `translate3d(${x}px, ${y}px, 0)`;
      if (next !== lastTransform) {
        lastTransform = next;
        cursorEl.style.transform = next;
      }
    };

    const triggerRipple = () => {
      if (!rippleEl || !isEnabled || isTouchSuppressed) return;
      rippleEl.classList.remove("is-rippling");
      // Restart short CSS ripple animation cleanly
      void rippleEl.offsetWidth;
      rippleEl.classList.add("is-rippling");
    };

    const hideCursor = () => {
      if (copyCheckTimer) {
        clearTimeout(copyCheckTimer);
        copyCheckTimer = null;
      }
      setVisible(false);
      setPressed(false);
      lastHoveredEl = null;
      setCursorState("default");
    };

    const evaluateTarget = (el) => {
      lastHoveredEl = el instanceof Element ? el : null;
      setCursorState(resolveCursorState(lastHoveredEl));
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === "touch") {
        if (!isTouchSuppressed) {
          isTouchSuppressed = true;
          hideCursor();
          setBodyActive(false);
        }
        return;
      }

      if (isTouchSuppressed) {
        isTouchSuppressed = false;
      }
      if (!isEnabled) return;

      // Always update coordinates before evaluating state and making cursor visible
      updatePosition(e.clientX, e.clientY);

      const targetEl =
        e.target instanceof Element
          ? e.target
          : document.elementFromPoint(e.clientX, e.clientY);

      if (
        (targetEl && targetEl !== lastHoveredEl) ||
        (lastHoveredEl && !lastHoveredEl.isConnected)
      ) {
        evaluateTarget(targetEl);
      }

      setVisible(true);
    };

    const handlePointerOver = (e) => {
      if (e.pointerType === "touch" || !isEnabled || isTouchSuppressed) return;
      evaluateTarget(e.target);
    };

    const handlePointerEnter = (e) => {
      if (e.pointerType === "touch" || !isEnabled || isTouchSuppressed) return;
      updatePosition(e.clientX, e.clientY);
      evaluateTarget(e.target);
      setVisible(true);
    };

    const handlePointerLeave = () => {
      hideCursor();
    };

    const handlePointerDown = (e) => {
      if (e.pointerType === "touch" || !isEnabled || isTouchSuppressed) return;
      setPressed(true);
      triggerRipple();
    };

    const handlePointerUp = (e) => {
      if (e.pointerType === "touch") return;
      setPressed(false);
      if (!isEnabled || isTouchSuppressed || !isVisible) return;

      const el = document.elementFromPoint(lastX, lastY);
      evaluateTarget(el || lastHoveredEl);

      // Re-check copyable element shortly after click to reflect verified COPIED state
      if (lastState === "copy") {
        if (copyCheckTimer) clearTimeout(copyCheckTimer);
        copyCheckTimer = setTimeout(() => {
          copyCheckTimer = null;
          if (lastHoveredEl?.isConnected) {
            evaluateTarget(lastHoveredEl);
          }
        }, 65);
      }
    };

    const handlePointerCancel = () => {
      setPressed(false);
    };

    const handleCopy = () => {
      if (!isEnabled || isTouchSuppressed || !isVisible) return;
      if (lastState === "copy") {
        setCursorState("copied");
      }
    };

    const handleScroll = () => {
      if (!isEnabled || isTouchSuppressed || !isVisible) return;
      if (lastX < 0 || lastY < 0) return;
      const el = document.elementFromPoint(lastX, lastY);
      if (el) evaluateTarget(el);
    };

    const handleBlur = () => {
      hideCursor();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) hideCursor();
    };

    const syncCapability = () => {
      isEnabled = fineQuery.matches && !motionQuery.matches;
      if (!isEnabled) {
        hideCursor();
        setBodyActive(false);
      } else if (!isTouchSuppressed) {
        setCursorState("default");
      }
    };

    try {
      syncCapability();
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      document.documentElement.addEventListener(
        "pointerenter",
        handlePointerEnter,
        { passive: true }
      );
      document.documentElement.addEventListener(
        "pointerleave",
        handlePointerLeave,
        { passive: true }
      );
      window.addEventListener("pointerdown", handlePointerDown, {
        passive: true,
      });
      window.addEventListener("pointerup", handlePointerUp, { passive: true });
      window.addEventListener("pointercancel", handlePointerCancel, {
        passive: true,
      });
      window.addEventListener("blur", handleBlur);
      window.addEventListener("scroll", handleScroll, { passive: true });
      document.addEventListener("pointerover", handlePointerOver, {
        passive: true,
      });
      document.addEventListener("copy", handleCopy);
      document.addEventListener("visibilitychange", handleVisibilityChange);
      fineQuery.addEventListener("change", syncCapability);
      motionQuery.addEventListener("change", syncCapability);
    } catch {
      setBodyActive(false);
      return undefined;
    }

    return () => {
      if (copyCheckTimer) clearTimeout(copyCheckTimer);
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "pointerenter",
        handlePointerEnter
      );
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave
      );
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      fineQuery.removeEventListener("change", syncCapability);
      motionQuery.removeEventListener("change", syncCapability);
      setBodyActive(false);
      cursorEl.style.transform = "";
      cursorEl.style.opacity = "0";
    };
  }, []);

  return (
    <div ref={cursorRef} className="custom-cursor" aria-hidden="true">
      <div ref={rippleRef} className="custom-cursor-ripple" />
      <svg
        className="custom-cursor-arrow"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M1 1 L1 18.5 L5.8 14.1 L9.6 21.5 L12.2 20.1 L8.4 12.8 L15.2 12.8 Z"
          className="custom-cursor-arrow-shape"
        />
      </svg>
      <span ref={labelRef} className="custom-cursor-tag" />
    </div>
  );
}
