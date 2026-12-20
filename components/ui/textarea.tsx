import { cn } from "@/lib/utils";
import type { TextareaHTMLAttributes } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
};

/**
 * Textarea with label, error, and hint support.
 */
export function Textarea({ label, error, hint, id, className, ...props }: TextareaProps) {
  const textareaId = id || `textarea-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div className="space-y-1.5">
      <label htmlFor={textareaId} className="block text-sm font-medium text-text">
        {label}
        {props.required && (
          <span className="text-error ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        id={textareaId}
        className={cn(
          "block w-full min-h-24 rounded-lg border px-4 py-3",
          "text-base text-text bg-surface placeholder:text-text-muted",
          "transition-colors duration-150 resize-y",
          "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary",
          error
            ? "border-error focus:ring-error/30 focus:border-error"
            : "border-border hover:border-border-strong",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-surface-muted",
          className
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined}
        {...props}
      />
      {error && (
        <p id={`${textareaId}-error`} className="text-sm text-error" role="alert">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${textareaId}-hint`} className="text-sm text-text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
