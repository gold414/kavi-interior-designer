"use client";

import { cn } from "@/lib/utils";
import type { InputHTMLAttributes } from "react";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
};

/**
 * Checkbox with accessible label. 48px touch target via padding.
 */
export function Checkbox({ label, id, className, ...props }: CheckboxProps) {
  const checkboxId = id || `checkbox-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <label
      htmlFor={checkboxId}
      className={cn(
        "inline-flex items-center gap-3 py-2 cursor-pointer select-none",
        "min-h-12",
        props.disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <input
        type="checkbox"
        id={checkboxId}
        className={cn(
          "h-5 w-5 shrink-0 rounded border-border text-primary",
          "focus:ring-2 focus:ring-primary/30 focus:ring-offset-2",
          "cursor-pointer"
        )}
        {...props}
      />
      <span className="text-base text-text">{label}</span>
    </label>
  );
}
