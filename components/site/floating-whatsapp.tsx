"use client";

import { useLocale } from "next-intl";
import { siteConfig } from "@/lib/site-config";
import { trackWhatsAppClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * Desktop Floating WhatsApp Action Button.
 * Appears in the bottom-right corner of desktop viewports (>= 640px).
 * Quiet, elegant trigger with tooltip on hover.
 */
export function FloatingWhatsApp() {
  const locale = useLocale();
  const isTa = locale === "ta";

  const message = isTa
    ? siteConfig.contact.whatsappMessages.ta
    : siteConfig.contact.whatsappMessages.en;
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <aside
      aria-label="WhatsApp direct chat"
      className="hidden sm:flex fixed bottom-6 right-6 z-40 items-center gap-2"
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWhatsAppClick("desktop_floating_button")}
        className={cn(
          "group flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg",
          "hover:bg-whatsapp-hover hover:scale-105 active:scale-95 transition-all duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-whatsapp"
        )}
        aria-label="Chat with Kavi Interior Designer on WhatsApp"
      >
        <svg className="h-7 w-7 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.694.074-1.109-.06-.254-.082-.582-.194-1.002-.378-1.782-.78-2.936-2.593-3.025-2.712-.089-.12-1.428-1.897-1.428-3.619 0-1.722.906-2.57 1.228-2.923.322-.353.7-.442.934-.442.234 0 .468.002.673.012.218.01.509-.083.796.608.298.718 1.015 2.477 1.104 2.657.089.179.148.39.03.626-.118.235-.177.382-.353.589-.176.206-.371.46-.53.617-.176.174-.359.364-.155.714.204.35 1.054 1.737 2.378 2.915 1.705 1.516 3.14 1.986 3.584 2.206.444.22.705.184.966-.117.261-.301 1.12-1.306 1.422-1.753.302-.447.604-.373.994-.229.39.144 2.473 1.164 2.897 1.376.424.212.708.318.812.493.104.175.104 1.012-.27 2.115z" />
        </svg>
      </a>
    </aside>
  );
}
