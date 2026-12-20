"use client";

import { usePathname } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { useTranslations, useLocale } from "next-intl";
import { siteConfig } from "@/lib/site-config";
import { trackCallClick, trackWhatsAppClick, trackEstimateClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * STICKY MOBILE CONTACT BAR (Critical for Conversion)
 * Fixed at the bottom of mobile screens (< 640px) with 3 actions:
 * 1. Call (tel: link)
 * 2. WhatsApp (wa.me link with prefilled enquiry message)
 * 3. Free Estimate (Link to /estimate)
 *
 * Automatically hides on /estimate and /contact pages to prevent form obstruction.
 */
export function StickyContactBar() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("stickyBar");

  // Hide on form / inquiry pages to prevent layout collisions with inputs and buttons
  const isFormPage = pathname === "/estimate" || pathname === "/contact";
  if (isFormPage) {
    return null;
  }

  const isTa = locale === "ta";
  const whatsappMsg = isTa
    ? siteConfig.contact.whatsappMessages.ta
    : siteConfig.contact.whatsappMessages.en;
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(whatsappMsg)}`;

  return (
    <aside
      aria-label={t("ariaLabel")}
      className={cn(
        "fixed bottom-0 inset-x-0 z-40 sm:hidden",
        "bg-surface/95 backdrop-blur-md border-t border-border shadow-lg",
        "px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      )}
    >
      <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
        {/* 1. Phone Call Button */}
        <a
          href={`tel:${siteConfig.contact.phoneTel}`}
          onClick={() => trackCallClick("sticky_mobile_bar")}
          className={cn(
            "flex min-h-12 flex-col items-center justify-center rounded-lg border border-border bg-surface px-2 py-1",
            "text-text transition-colors duration-150 active:bg-surface-muted",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-call/40"
          )}
        >
          <svg
            className="h-5 w-5 text-call shrink-0"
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
          <span className="text-[11px] font-semibold tracking-tight mt-0.5">{t("call")}</span>
        </a>

        {/* 2. WhatsApp Button */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWhatsAppClick("sticky_mobile_bar")}
          className={cn(
            "flex min-h-12 flex-col items-center justify-center rounded-lg bg-whatsapp/20 border border-whatsapp/40 px-2 py-1",
            "text-text transition-colors duration-150 active:bg-whatsapp/30",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-whatsapp/40"
          )}
        >
          <svg
            className="h-5 w-5 text-whatsapp-hover shrink-0"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.694.074-1.109-.06-.254-.082-.582-.194-1.002-.378-1.782-.78-2.936-2.593-3.025-2.712-.089-.12-1.428-1.897-1.428-3.619 0-1.722.906-2.57 1.228-2.923.322-.353.7-.442.934-.442.234 0 .468.002.673.012.218.01.509-.083.796.608.298.718 1.015 2.477 1.104 2.657.089.179.148.39.03.626-.118.235-.177.382-.353.589-.176.206-.371.46-.53.617-.176.174-.359.364-.155.714.204.35 1.054 1.737 2.378 2.915 1.705 1.516 3.14 1.986 3.584 2.206.444.22.705.184.966-.117.261-.301 1.12-1.306 1.422-1.753.302-.447.604-.373.994-.229.39.144 2.473 1.164 2.897 1.376.424.212.708.318.812.493.104.175.104 1.012-.27 2.115z" />
          </svg>
          <span className="text-[11px] font-semibold tracking-tight mt-0.5">{t("whatsapp")}</span>
        </a>

        {/* 3. Free Estimate Button */}
        <Link
          href="/estimate"
          onClick={() => trackEstimateClick("sticky_mobile_bar")}
          className={cn(
            "flex min-h-12 flex-col items-center justify-center rounded-lg bg-primary px-2 py-1",
            "text-white shadow-xs transition-colors duration-150 active:bg-primary-hover",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          )}
        >
          <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
          <span className="text-[11px] font-semibold tracking-tight mt-0.5">{t("estimate")}</span>
        </Link>
      </div>
    </aside>
  );
}
