"use client";

import { useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "./language-switcher";
import { MobileNav } from "./mobile-nav";
import { siteConfig } from "@/lib/site-config";
import { trackEstimateClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * Global Site Header.
 * - Sticky at top with subtle border and backdrop blur
 * - Brand logo wordmark
 * - Primary desktop navigation with active indicator
 * - Language switcher (EN / தமிழ்)
 * - Prominent "Get Free Estimate" CTA button
 * - Hamburger trigger for mobile drawer
 */
export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-surface/95 backdrop-blur-md transition-shadow duration-150">
        <div className="mx-auto flex h-16 sm:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-lg p-1"
          >
            <Logo variant="full" className="text-xl sm:text-2xl" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1 xl:gap-2">
            {siteConfig.navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "min-h-10 px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                    isActive
                      ? "text-primary font-semibold bg-primary/5"
                      : "text-text hover:text-primary hover:bg-surface-muted"
                  )}
                >
                  {t(item.labelKey.replace("nav.", ""))}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-4">
            <LanguageSwitcher />
            <Link href="/estimate" onClick={() => trackEstimateClick("header_cta")}>
              <Button variant="primary" size="sm" className="shadow-xs font-semibold">
                {t("getEstimate")}
              </Button>
            </Link>
          </div>

          {/* Mobile Right Controls: Language toggle + Hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-lg text-text",
                "hover:bg-surface-muted transition-colors duration-150 cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              )}
              aria-expanded={mobileMenuOpen}
              aria-label={t("menu")}
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
}
