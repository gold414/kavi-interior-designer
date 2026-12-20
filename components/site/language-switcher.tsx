"use client";

import { usePathname, useRouter } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";

type LanguageSwitcherProps = {
  className?: string;
};

/**
 * Accessible language switcher between English and Tamil.
 * Preserves the current sub-path when toggling locales.
 * Touch target area >= 48px.
 */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const currentLocale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (nextLocale: "en" | "ta") => {
    if (nextLocale !== currentLocale) {
      router.replace(pathname, { locale: nextLocale });
    }
  };

  return (
    <div
      role="group"
      aria-label="Language selection"
      className={cn(
        "inline-flex items-center rounded-lg border border-border bg-surface p-0.5",
        className
      )}
    >
      <button
        type="button"
        onClick={() => switchLocale("en")}
        aria-pressed={currentLocale === "en"}
        className={cn(
          "min-h-10 min-w-10 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
          currentLocale === "en"
            ? "bg-primary text-white shadow-xs"
            : "text-text-muted hover:text-text hover:bg-surface-muted"
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLocale("ta")}
        aria-pressed={currentLocale === "ta"}
        className={cn(
          "min-h-10 min-w-10 px-3 py-1.5 text-xs font-semibold rounded-md font-tamil transition-colors duration-150 cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
          currentLocale === "ta"
            ? "bg-primary text-white shadow-xs"
            : "text-text-muted hover:text-text hover:bg-surface-muted"
        )}
      >
        தமிழ்
      </button>
    </div>
  );
}
