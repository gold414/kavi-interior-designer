"use client";

import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "whatsapp" | "call";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Optional icon displayed before the label */
  icon?: ReactNode;
  /** Full-width button */
  fullWidth?: boolean;
  /** Loading state — disables and shows spinner */
  loading?: boolean;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover focus-visible:ring-primary/40",
  secondary:
    "bg-surface text-primary border border-border hover:border-border-strong hover:bg-surface-muted focus-visible:ring-primary/30",
  ghost:
    "bg-transparent text-text-muted hover:text-text hover:bg-surface-muted focus-visible:ring-primary/30",
  whatsapp:
    "bg-whatsapp text-text hover:bg-whatsapp-hover focus-visible:ring-whatsapp/40 font-semibold",
  call: "bg-call text-white hover:bg-call-hover focus-visible:ring-call/40",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-10 px-3 py-2 text-sm gap-1.5",
  md: "min-h-12 px-5 py-3 text-base gap-2",
  lg: "min-h-14 px-6 py-3.5 text-lg gap-2.5",
};

/**
 * Button component with variants for primary actions, secondary, ghost,
 * WhatsApp contact and phone call.
 *
 * All sizes have minimum 48px touch target (min-h-12 = 48px for md).
 * sm uses min-h-10 (40px) but is for desktop use in toolbars.
 */
export function Button({
  variant = "primary",
  size = "md",
  icon,
  fullWidth = false,
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-semibold",
        "transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        "select-none cursor-pointer",
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && "w-full",
        className
      )}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <span
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      {children}
    </button>
  );
}
