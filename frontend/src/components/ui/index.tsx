"use client";

import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost" | "danger" | "premium";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const variants = {
  primary: "bg-brand text-white hover:bg-brand-dark hover:shadow-glow transition-all active:scale-95",
  outline:
    "border border-border text-text-primary hover:bg-bg-card-hover transition-colors",
  ghost:
    "text-text-secondary hover:bg-bg-card-hover hover:text-text-primary transition-colors",
  danger:
    "bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors",
  premium:
    "bg-gradient-to-br from-brand to-premium text-white hover:shadow-glow transition-all active:scale-95",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-2.5 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`rounded-full font-medium transition-all ${variants[variant]} ${sizes[size]} ${className || ""}`}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export const IconButton = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "ghost", size = "md", children, ...props }, ref) => {
    const iconSizes = {
      sm: "p-1.5",
      md: "p-2",
      lg: "p-2.5",
    };
    return (
      <button
        ref={ref}
        className={`rounded-full transition-all ${variants[variant]} ${sizes[size]} ${iconSizes[size]} ${className || ""}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className, hover = true }: CardProps) {
  return (
    <div
      className={`rounded-card border border-border bg-bg-card shadow-card transition-all duration-300 ${hover ? "hover:shadow-card-hover" : ""} ${className || ""}`}
    >
      {children}
    </div>
  );
}

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "info" | "premium";
  className?: string;
}

const badgeVariants = {
  default: "bg-bg-card-hover text-text-primary border border-border",
  success: "bg-green-50 text-green-700 border border-green-100",
  warning: "bg-amber-50 text-amber-700 border border-amber-100",
  info: "bg-blue-50 text-blue-700 border border-blue-100",
  premium: "bg-gradient-to-br from-brand to-premium text-white",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${badgeVariants[variant]} ${className || ""}`}
    >
      {children}
    </span>
  );
}

interface ChipProps {
  children: React.ReactNode;
  onRemove?: () => void;
  className?: string;
}

export function Chip({ children, onRemove, className }: ChipProps) {
  return (
    <span className={`inline-flex items-center rounded-full bg-bg-card-hover text-text-secondary border border-border px-3 py-1 text-sm transition-colors hover:bg-brand hover:text-white ${className || ""}`}>
      {children}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-2 p-1 text-text-muted hover:text-white rounded-full"
        >
          ×
        </button>
      )}
    </span>
  );
}

interface ProgressBarProps {
  value: number; // 0-100
  className?: string;
  color?: "brand" | "premium" | "success";
}

const progressColors = {
  brand: "bg-brand",
  premium: "bg-gradient-to-r from-brand to-premium",
  success: "bg-green-500",
};

export function ProgressBar({ value, className, color = "brand" }: ProgressBarProps) {
  return (
    <div className={`w-full bg-bg-card-hover rounded-full h-2 overflow-hidden ${className || ""}`}>
      <div
        className={`h-full ${progressColors[color]} transition-all duration-700 ease-out`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

export function Toggle({ checked, onChange, className }: ToggleProps) {
  return (
    <button
      onChange={() => {}}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex w-11 h-6 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 ${
        checked
          ? "border-brand bg-brand"
          : "border-border bg-bg-card-hover"
      } ${className || ""}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}
