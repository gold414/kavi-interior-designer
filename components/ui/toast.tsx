"use client";

import { cn } from "@/lib/utils";
import { useState, createContext, useContext, useCallback } from "react";

export type ToastType = "success" | "error" | "warning" | "info";

export type ToastMessage = {
  id: string;
  type?: ToastType;
  title: string;
  description?: string;
  duration?: number;
};

type ToastContextType = {
  showToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

const typeStyles: Record<ToastType, { bg: string; text: string; icon: string }> = {
  success: {
    bg: "bg-success-bg border-success/30",
    text: "text-success",
    icon: "M5 13l4 4L19 7",
  },
  error: {
    bg: "bg-error-bg border-error/30",
    text: "text-error",
    icon: "M6 18L18 6M6 6l12 12",
  },
  warning: {
    bg: "bg-warning-bg border-warning/30",
    text: "text-warning",
    icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",
  },
  info: {
    bg: "bg-surface border-border",
    text: "text-primary",
    icon: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
};

/**
 * Toast notification component.
 * Displays accessible snackbars with <= 200ms transitions and min 48px touch dismiss target.
 */
export function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}) {
  const { type = "info", title, description } = toast;
  const config = typeStyles[type];

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        "flex w-full max-w-sm items-start gap-3 rounded-xl border p-4 shadow-lg",
        "transition-all duration-200",
        config.bg
      )}
    >
      <span className={cn("mt-0.5 shrink-0", config.text)} aria-hidden="true">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={config.icon} />
        </svg>
      </span>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-text">{title}</h4>
        {description && (
          <p className="mt-0.5 text-xs text-text-muted leading-relaxed">{description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="flex h-12 w-12 -mr-2 -mt-2 shrink-0 items-center justify-center rounded-lg text-text-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        aria-label="Dismiss notification"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const newToast: ToastMessage = { ...toast, id };
      setToasts((prev) => [...prev, newToast]);

      const duration = toast.duration ?? 4000;
      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      {/* Toast viewport */}
      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none p-4 max-w-sm w-full"
        aria-label="Notifications"
      >
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} onDismiss={dismissToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
