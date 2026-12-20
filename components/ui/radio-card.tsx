"use client";

import { cn } from "@/lib/utils";
import type { InputHTMLAttributes, ReactNode } from "react";

type RadioCardProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  description?: string;
  icon?: ReactNode;
};

/**
 * Radio input styled as a selectable card.
 * Good for choosing room type, service type, etc.
 */
export function RadioCard({
  label,
  description,
  icon,
  id,
  className,
  checked,
  ...props
}: RadioCardProps) {
  const radioId = id || `radio-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <label
      htmlFor={radioId}
      className={cn(
        "relative flex items-start gap-3 rounded-lg border p-4",
        "cursor-pointer select-none transition-colors duration-150",
        "min-h-12",
        checked
          ? "border-primary bg-primary/5 ring-1 ring-primary"
          : "border-border hover:border-border-strong bg-surface",
        props.disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <input type="radio" id={radioId} checked={checked} className="sr-only" {...props} />
      {icon && (
        <span className="shrink-0 text-primary mt-0.5" aria-hidden="true">
          {icon}
        </span>
      )}
      <div className="min-w-0">
        <span className="block text-base font-medium text-text">{label}</span>
        {description && <span className="block text-sm text-text-muted mt-0.5">{description}</span>}
      </div>
      {/* Visual check indicator */}
      {checked && (
        <svg
          className="absolute top-3 right-3 h-5 w-5 text-primary"
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </label>
  );
}
