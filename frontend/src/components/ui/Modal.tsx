"use client";

import { useEffect, useCallback } from "react";
import { X } from "lucide-react";
import { useTheme } from "@/context/theme-context";
import { Card } from "@/components/ui";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  className?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "full";
}

const sizes = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-[90vw]",
};

export default function Modal({
  open,
  onClose,
  title,
  className,
  children,
  size = "md",
}: ModalProps) {
  const { resolvedTheme } = useTheme();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  const bgClass = resolvedTheme === "dark" ? "dark" : "light";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div
        className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-h-[90vh] overflow-y-auto p-4 ${
          sizes[size]
        } ${className || ""}`}
      >
        <div
          className={`bg-bg-card border border-border shadow-card rounded-card animate-in fade-in zoom-in duration-200 ${bgClass === "dark" ? "dark" : ""}`}
        >
          {title && (
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
              <button
                aria-label="Close"
                onClick={onClose}
                className="p-1 text-text-muted hover:text-text-primary hover:bg-bg-card-hover rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          )}
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
