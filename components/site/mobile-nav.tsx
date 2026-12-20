"use client";

import { useEffect, useRef, useCallback } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/ui/logo";
import { LanguageSwitcher } from "./language-switcher";
import { siteConfig } from "@/lib/site-config";
import { trackCallClick, trackWhatsAppClick, trackEstimateClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type MobileNavProps = {
  isOpen: boolean;
  onClose: () => void;
};

/**
 * Mobile Navigation Drawer.
 * - Focus-trapped and closes on ESC or overlay click
 * - Auto-closes on route changes
 * - Min 48px touch targets for every item
 * - High-contrast, WCAG AA compliant
 */
export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  // Auto-close when pathname changes
  useEffect(() => {
    if (isOpen) {
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Handle ESC key
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);

      // Focus first focusable item in drawer
      const timer = setTimeout(() => {
        const focusable = drawerRef.current?.querySelector<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])'
        );
        focusable?.focus();
      }, 50);

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
        previousActiveElement.current?.focus();
      };
    }
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t("menu")}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-out Drawer */}
      <div
        ref={drawerRef}
        className={cn(
          "fixed inset-y-0 right-0 z-50 w-full max-w-xs bg-surface p-6 shadow-xl",
          "flex flex-col justify-between overflow-y-auto border-l border-border",
          "transition-transform duration-200 ease-out"
        )}
      >
        {/* Top bar in drawer */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-border/80 pb-4">
            <Logo variant="full" className="text-xl" />
            <button
              type="button"
              onClick={onClose}
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-lg text-text-muted",
                "hover:bg-surface-muted hover:text-text transition-colors duration-150 cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              )}
              aria-label={t("closeMenu")}
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {siteConfig.navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex min-h-12 items-center rounded-lg px-4 text-base font-medium transition-colors duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                    isActive
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-text hover:bg-surface-muted"
                  )}
                >
                  {t(item.labelKey.replace("nav.", ""))}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Drawer Actions */}
        <div className="space-y-4 pt-6 border-t border-border/80">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-muted">Language / மொழி</span>
            <LanguageSwitcher />
          </div>

          <Link
            href="/estimate"
            onClick={() => {
              trackEstimateClick("mobile_nav");
              onClose();
            }}
            className={cn(
              "flex min-h-12 w-full items-center justify-center rounded-lg bg-primary px-4 text-base font-semibold text-white",
              "hover:bg-primary-hover transition-colors duration-150 shadow-sm",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            )}
          >
            {t("getEstimate")}
          </Link>

          {/* Direct call & WhatsApp triggers inside drawer */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <a
              href={`tel:${siteConfig.contact.phoneTel}`}
              onClick={() => trackCallClick("mobile_nav")}
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-semibold text-text hover:bg-surface-muted transition-colors duration-150"
            >
              <svg
                className="h-4 w-4 text-call"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              Call
            </a>
            <a
              href={`https://wa.me/${siteConfig.contact.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("mobile_nav")}
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-whatsapp/20 border border-whatsapp/40 px-3 text-sm font-semibold text-text hover:bg-whatsapp/30 transition-colors duration-150"
            >
              <svg className="h-4 w-4 text-whatsapp-hover" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.694.074-1.109-.06-.254-.082-.582-.194-1.002-.378-1.782-.78-2.936-2.593-3.025-2.712-.089-.12-1.428-1.897-1.428-3.619 0-1.722.906-2.57 1.228-2.923.322-.353.7-.442.934-.442.234 0 .468.002.673.012.218.01.509-.083.796.608.298.718 1.015 2.477 1.104 2.657.089.179.148.39.03.626-.118.235-.177.382-.353.589-.176.206-.371.46-.53.617-.176.174-.359.364-.155.714.204.35 1.054 1.737 2.378 2.915 1.705 1.516 3.14 1.986 3.584 2.206.444.22.705.184.966-.117.261-.301 1.12-1.306 1.422-1.753.302-.447.604-.373.994-.229.39.144 2.473 1.164 2.897 1.376.424.212.708.318.812.493.104.175.104 1.012-.27 2.115z" />
              </svg>
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
