"use client";

import { cn } from "@/lib/utils";
import { useState, useCallback } from "react";

type StepperProps = {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  id?: string;
};

/**
 * Numeric stepper with +/- buttons.
 * Useful for area (sq ft), quantity, etc.
 * All buttons have 48px min touch target.
 */
export function Stepper({
  label,
  min = 0,
  max = 9999,
  step = 1,
  value,
  onChange,
  unit,
  id,
}: StepperProps) {
  const stepperId = id || `stepper-${label.toLowerCase().replace(/\s+/g, "-")}`;
  const [inputValue, setInputValue] = useState(String(value));

  const clamp = useCallback((v: number) => Math.min(max, Math.max(min, v)), [min, max]);

  const decrement = () => {
    const newVal = clamp(value - step);
    onChange(newVal);
    setInputValue(String(newVal));
  };

  const increment = () => {
    const newVal = clamp(value + step);
    onChange(newVal);
    setInputValue(String(newVal));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleBlur = () => {
    const parsed = Number(inputValue);
    if (!isNaN(parsed)) {
      const clamped = clamp(parsed);
      onChange(clamped);
      setInputValue(String(clamped));
    } else {
      setInputValue(String(value));
    }
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={stepperId} className="block text-sm font-medium text-text">
        {label}
      </label>
      <div className="inline-flex items-center rounded-lg border border-border">
        <button
          type="button"
          onClick={decrement}
          disabled={value <= min}
          className={cn(
            "flex items-center justify-center min-h-12 w-12 rounded-l-lg",
            "text-text-muted hover:text-text hover:bg-surface-muted",
            "transition-colors duration-150",
            "disabled:opacity-30 disabled:cursor-not-allowed",
            "cursor-pointer"
          )}
          aria-label={`Decrease ${label}`}
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
        <div className="flex items-center gap-1 px-2">
          <input
            id={stepperId}
            type="text"
            inputMode="numeric"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className="w-16 min-h-12 text-center text-base font-medium text-text bg-transparent border-0 focus:outline-none"
            aria-label={label}
          />
          {unit && <span className="text-sm text-text-muted">{unit}</span>}
        </div>
        <button
          type="button"
          onClick={increment}
          disabled={value >= max}
          className={cn(
            "flex items-center justify-center min-h-12 w-12 rounded-r-lg",
            "text-text-muted hover:text-text hover:bg-surface-muted",
            "transition-colors duration-150",
            "disabled:opacity-30 disabled:cursor-not-allowed",
            "cursor-pointer"
          )}
          aria-label={`Increase ${label}`}
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
