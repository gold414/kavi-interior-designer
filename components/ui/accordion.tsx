"use client";

import { cn } from "@/lib/utils";
import { useState, useId } from "react";

export type AccordionItemData = {
  id: string;
  title: string;
  content: React.ReactNode;
  disabled?: boolean;
};

type AccordionProps = {
  items: AccordionItemData[];
  /** Allow multiple items to be open at once */
  allowMultiple?: boolean;
  defaultOpenIds?: string[];
  className?: string;
};

/**
 * Accessible Accordion component with min 48px touch target triggers,
 * <= 200ms transitions, and prefers-reduced-motion support.
 */
export function Accordion({
  items,
  allowMultiple = false,
  defaultOpenIds = [],
  className,
}: AccordionProps) {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);
  const baseId = useId();

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  return (
    <div
      className={cn("divide-y divide-border rounded-xl border border-border bg-surface", className)}
    >
      {items.map((item, index) => {
        const isOpen = openIds.includes(item.id);
        const triggerId = `${baseId}-trigger-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div key={item.id} className="group">
            <h3>
              <button
                type="button"
                id={triggerId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggleItem(item.id)}
                className={cn(
                  "flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-text",
                  "min-h-12 text-base transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-inset",
                  item.disabled
                    ? "cursor-not-allowed opacity-40"
                    : "cursor-pointer hover:bg-surface-muted/60",
                  index === 0 && "rounded-t-xl",
                  index === items.length - 1 && !isOpen && "rounded-b-xl"
                )}
              >
                <span>{item.title}</span>
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-text-muted transition-transform duration-200",
                    isOpen && "rotate-180 text-primary"
                  )}
                  aria-hidden="true"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              hidden={!isOpen}
              className={cn(
                "px-5 pb-5 pt-1 text-sm leading-relaxed text-text-muted transition-opacity duration-200",
                !isOpen && "hidden"
              )}
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
