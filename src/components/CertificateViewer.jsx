import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useSmoothScroll } from "../context/SmoothScrollContext";
import styles from "./Certifications.module.css";

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 3.5;

export default function CertificateViewer({
  isOpen,
  credentials,
  activeIndex,
  onClose,
  onNext,
  onPrev,
  returnFocusRef,
}) {
  const prefersReducedMotion = useReducedMotion();
  const { lenis } = useSmoothScroll();
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const stageRef = useRef(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const panStartRef = useRef(null);
  const pinchDistRef = useRef(null);

  const credential = credentials[activeIndex];
  const assetSrc = credential?.highResAsset || credential?.thumbnail || null;
  const isPdf =
    typeof assetSrc === "string" && assetSrc.toLowerCase().endsWith(".pdf");

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // Reset zoom/pan when switching certificates
  useEffect(() => {
    resetView();
  }, [activeIndex, isOpen, resetView]);

  // Lenis + body scroll lock & focus restoration
  useEffect(() => {
    if (!isOpen) return;

    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus close button on open
    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => { });
      }
      returnFocusRef?.current?.focus();
    };
  }, [isOpen, lenis, returnFocusRef]);

  // Keyboard shortcuts (Escape, ArrowLeft, ArrowRight) + Focus Trap
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onPrev();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        onNext();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, onNext, onPrev]);

  // Mouse-wheel / trackpad zoom
  const handleWheel = (e) => {
    if (isPdf) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.18 : -0.18;
    setZoom((prev) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(prev + delta).toFixed(2))));
  };

  // Drag to pan when zoomed
  const handlePointerDown = (e) => {
    if (zoom <= 1 || isPdf) return;
    panStartRef.current = {
      x: e.clientX - pan.x,
      y: e.clientY - pan.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!panStartRef.current) return;
    setPan({
      x: e.clientX - panStartRef.current.x,
      y: e.clientY - panStartRef.current.y,
    });
  };

  const handlePointerUp = () => {
    panStartRef.current = null;
  };

  // Touch pinch-to-zoom
  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDistRef.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const nextDist = Math.hypot(dx, dy);
      const scaleDelta = (nextDist - pinchDistRef.current) * 0.006;
      pinchDistRef.current = nextDist;
      setZoom((prev) =>
        Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(prev + scaleDelta).toFixed(2)))
      );
    }
  };

  const handleTouchEnd = () => {
    pinchDistRef.current = null;
  };

  const toggleFullscreen = async () => {
    if (!dialogRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await dialogRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen API unsupported or denied
    }
  };

  if (!isOpen || !credential) return null;

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${credential.title} certificate viewer`}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={styles.viewerOverlay}
    >
      {/* Minimal Top Bar */}
      <div className={styles.viewerTopBar}>
        <div className={styles.viewerMeta}>
          <img
            src={credential.issuerLogo}
            alt=""
            width={18}
            height={18}
            className={styles.viewerIssuerLogo}
          />
          <span
            className={styles.viewerIssuer}
            style={{ color: credential.accentColor }}
          >
            {credential.issuer}
          </span>
          <span className={styles.viewerSlash} aria-hidden="true">
            /
          </span>
          <span className={styles.viewerTitle}>{credential.title}</span>
        </div>

        <div className={styles.viewerTopActions}>
          {credential.downloadUrl && (
            <a
              href={credential.downloadUrl}
              download
              className={styles.viewerActionBtn}
              data-cursor-color={credential.cursorColor}
            >
              Download
            </a>
          )}

          {credential.verificationUrl && (
            <a
              href={credential.verificationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.viewerActionBtn}
              style={{ color: credential.accentColor }}
              data-cursor-color={credential.cursorColor}
            >
              Verify Credential ↗
            </a>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            className={styles.viewerActionBtn}
            aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
          >
            {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className={styles.viewerCloseBtn}
            aria-label="Close certificate viewer"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Document Stage */}
      <div
        ref={stageRef}
        className={styles.viewerStage}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ cursor: zoom > 1 && !isPdf ? "grab" : "default" }}
      >
        {assetSrc ? (
          isPdf ? (
            <iframe
              src={encodeURI(assetSrc)}
              title={`${credential.title} PDF`}
              className={styles.viewerPdf}
            />
          ) : (
            <img
              src={assetSrc}
              alt={`${credential.title} issued by ${credential.issuer}`}
              draggable={false}
              className={styles.viewerImage}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              }}
            />
          )
        ) : (
          <div className={styles.viewerPlaceholder}>
            <img
              src={credential.issuerLogo}
              alt=""
              width={28}
              height={28}
              className={styles.viewerPlaceholderLogo}
            />
            <p
              className={styles.viewerPlaceholderIssuer}
              style={{ color: credential.accentColor }}
            >
              {credential.issuer} · Issued {credential.issueDate}
            </p>
            <h4 className={styles.viewerPlaceholderTitle}>
              {credential.title}
            </h4>
            <p className={styles.viewerPlaceholderDesc}>
              {credential.description}
            </p>
            <p className={styles.viewerPlaceholderNote}>
              High-resolution certificate asset has not been attached yet. Add{" "}
              <code>highResAsset</code> (image or PDF path) in{" "}
              <code>src/data/credentialsData.js</code> to enable full zoom and
              inspection.
            </p>
          </div>
        )}
      </div>

      {/* Minimal Bottom Controls */}
      <div className={styles.viewerBottomBar}>
        <div className={styles.viewerNavGroup}>
          <button
            type="button"
            onClick={onPrev}
            className={styles.viewerCtrlBtn}
            aria-label="Previous certificate"
          >
            ← Prev
          </button>
          <span className={styles.viewerCount}>
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(credentials.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={onNext}
            className={styles.viewerCtrlBtn}
            aria-label="Next certificate"
          >
            Next →
          </button>
        </div>

        {!isPdf && (
          <div className={styles.viewerZoomGroup}>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(MIN_ZOOM, +(z - 0.25).toFixed(2)))
              }
              className={styles.viewerCtrlBtn}
              aria-label="Zoom out"
            >
              −
            </button>
            <span className={styles.viewerZoomReadout}>
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(MAX_ZOOM, +(z + 0.25).toFixed(2)))
              }
              className={styles.viewerCtrlBtn}
              aria-label="Zoom in"
            >
              +
            </button>
            <button
              type="button"
              onClick={resetView}
              className={styles.viewerCtrlBtn}
              aria-label="Fit to screen and reset zoom"
            >
              Fit
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
