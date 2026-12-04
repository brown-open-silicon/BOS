"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

type PopupProps = {
  open: boolean;
  onClose: () => void;
  /** small mono line above the title, e.g. a course code */
  kicker?: string;
  title: string;
  /** accent bar color on the card's top edge */
  accent?: string;
  children: React.ReactNode;
};

/** a centered card that springs in over a dimmed page; esc or a click outside closes it */
export default function Popup({ open, onClose, kicker, title, accent = "#C00404", children }: PopupProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 px-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="relative w-full max-w-md border border-ink bg-card shadow-[6px_6px_0_0_rgb(var(--c-ink)/0.9)]"
            style={{ borderTop: `6px solid ${accent}` }}
            initial={{ opacity: 0, scale: 0.85, y: 24, rotateX: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute right-3 top-3 p-1 text-ink/50 transition-colors hover:text-brown-red"
              aria-label="close"
            >
              <X size={20} />
            </button>
            <div className="p-6 pr-10">
              {kicker && <p className="mb-1 font-mono text-xs text-brown-red">{kicker}</p>}
              <h3 className="mb-3 tracking-tight text-3xl font-semibold leading-tight">{title}</h3>
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
