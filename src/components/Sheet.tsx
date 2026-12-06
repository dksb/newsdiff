import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

export function Sheet({
  title,
  open,
  onClose,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <button type="button" className="sheet-scrim" aria-label="Close" onClick={onClose} />
      <div className="sheet-panel">
        <header className="sheet-head">
          <h2 id="sheet-title">{title}</h2>
          <button type="button" className="sheet-close" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export const MISSION =
  "Every news source has a perspective. See how the same story is told across the spectrum, so you can think for yourself, not through someone else's lens.";

export const RATE_COPY = [
  "Lean is a sample score from 0 (left) to 100 (right). It is not AI ranked.",
  "Each outlet has a prior — ThePrint near 0, Swarajya near 100 — plus a small offset from the headline wording.",
  "Pills: Far Left 0–22, Lean Left 23–47, Center 48–54, Lean Right 55–78, Right 79–100.",
  "Sports and weddings sit on the same spectrum as politics, because the outlet prior still applies.",
];
