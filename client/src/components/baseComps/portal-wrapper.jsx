/**
 * PortalWrapper.jsx
 *
 * A generic createPortal holder.
 * Pass ANY component / JSX as children and it renders outside the current DOM tree.
 *
 * Usage:
 *   <PortalWrapper isOpen={isOpen} onClose={() => setOpen(false)}>
 *     <MyModal />
 *   </PortalWrapper>
 *
 *   — or with a custom portal root —
 *
 *   <PortalWrapper isOpen={isOpen} mountId="my-portal-root">
 *     <Tooltip />
 *   </PortalWrapper>
 *
 * Props:
 *   isOpen         (boolean, required)  — controls visibility
 *   onClose        (function)           — called on backdrop click or Escape key
 *   children       (ReactNode)          — what to render inside the portal
 *   mountId        (string)             — id of the target DOM node (default: "portal-root", falls back to document.body)
 *   backdropClass  (string)             — extra classes for the backdrop overlay
 *   withBackdrop   (boolean)            — show a blurred backdrop (default: true)
 *   lockScroll     (boolean)            — lock body scroll while open (default: true)
 *   closeOnEsc     (boolean)            — close on Escape key (default: true)
 *   closeOnBackdrop(boolean)            — close when clicking the backdrop (default: true)
 *   zIndex         (number)             — z-index for the portal layer (default: 9999)
 */

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export function PortalWrapper({
  isOpen,
  onClose,
  children,
  mountId = "portal-root",
  backdropClass = "",
  withBackdrop = true,
  lockScroll = true,
  closeOnEsc = true,
  closeOnBackdrop = true,
  zIndex = 9999,
}) {
  const previousOverflowRef = useRef("");

  // ── Escape key + scroll lock ────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (closeOnEsc && e.key === "Escape") {
        onClose?.();
      }
    };

    if (lockScroll) {
      previousOverflowRef.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);

      if (lockScroll) {
        document.body.style.overflow = previousOverflowRef.current;
      }
    };
  }, [isOpen, closeOnEsc, lockScroll, onClose]);

  // ── Bail out early after hooks ───────────────────────────────────────────────
  if (!isOpen) return null;

  // ── Resolve mount node ───────────────────────────────────────────────────────
  const mountNode =
    (mountId && document.getElementById(mountId)) || document.body;

  // ── Backdrop click handler ───────────────────────────────────────────────────
  const handleBackdropClick = () => {
    if (closeOnBackdrop) onClose?.();
  };

  // ── Portal content ───────────────────────────────────────────────────────────
  return createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex }}>
      {/* Backdrop */}
      {withBackdrop && (
        <div
          aria-hidden="true"
          onClick={handleBackdropClick}
          className={`absolute inset-0 bg-black/50 backdrop-blur-sm ${backdropClass}`}
        />
      )}

      {/* Content layer — children are responsible for their own positioning */}
      <div className="fixed inset-0 flex items-center justify-center p-4 pointer-events-none">
        {/*
          pointer-events-none on the centering wrapper so the backdrop
          behind it stays clickable; children restore pointer events.
        */}
        <div className="pointer-events-auto">
          {children}
        </div>
      </div>
    </div>,
    mountNode
  );
}

export default PortalWrapper;