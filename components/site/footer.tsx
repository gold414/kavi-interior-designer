import { Link } from "@/i18n/navigation";
import { useTranslations, useLocale } from "next-intl";
import { siteConfig } from "@/lib/site-config";
import { Logo } from "@/components/ui/logo";
import { Badge } from "@/components/ui/badge";

/**
 * Global Site Footer.
 * Covers:
 * - 7 verified services
 * - Service area coverage (Tamil Nadu & neighbouring states)
 * - Direct contacts with clickable tel/whatsapp links
 * - Flagged address placeholder
 * - Privacy Policy & Copyright
 */
export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();
  const isTa = locale === "ta";

  return (
    <footer className="border-t border-border bg-surface text-text">
      {/* Upper Main Footer Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Credibility */}
          <div className="space-y-4">
            <Logo variant="full" className="text-2xl" />
            <p className="text-sm leading-relaxed text-text-muted">
              {isTa ? siteConfig.taglineTa : siteConfig.tagline}.
            </p>
            <div className="pt-1">
              <Badge variant="accent">{t("experience")}</Badge>
            </div>
            <p className="text-xs text-text-muted leading-relaxed pt-2">{t("disclaimer")}</p>
          </div>

          {/* Column 2: 7 Confirmed Services */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-text uppercase tracking-wider text-xs">
              {t("servicesTitle")}
            </h3>
            <ul className="space-y-2 text-sm">
              {siteConfig.services.map((service) => (
                <li key={service.id}>
                  <Link
                    href={service.href}
                    className="text-text-muted hover:text-primary transition-colors duration-150"
                  >
                    {isTa ? service.nameTa : service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Service Coverage Area */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-text uppercase tracking-wider text-xs">
              {t("coverageTitle")}
            </h3>
            <p className="text-sm text-text-muted leading-relaxed">{t("coverageDesc")}</p>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {siteConfig.coverage.keyDistricts.slice(0, 8).map((city) => (
                <span
                  key={city}
                  className="rounded-md bg-surface-muted px-2 py-1 text-xs text-text-muted"
                >
                  {city}
                </span>
              ))}
              <span className="rounded-md bg-surface-muted px-2 py-1 text-xs text-text-muted">
                + more
              </span>
            </div>
          </div>

          {/* Column 4: Contact Information & Office */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-text uppercase tracking-wider text-xs">
              {t("contactTitle")}
            </h3>
            <div className="space-y-2.5 text-sm">
              <div>
                <span className="block text-xs text-text-muted">Phone / தொலைபேசி:</span>
                <a
                  href={`tel:${siteConfig.contact.phoneTel}`}
                  className="font-medium text-text hover:text-primary transition-colors duration-150 inline-block min-h-6"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </div>
              <div>
                <span className="block text-xs text-text-muted">WhatsApp:</span>
                <a
                  href={`https://wa.me/${siteConfig.contact.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-whatsapp-hover hover:underline transition-colors duration-150 inline-block min-h-6"
                >
                  {siteConfig.contact.whatsappDisplay}
                </a>
              </div>
              <div>
                <span className="block text-xs text-text-muted">Email / மின்னஞ்சல்:</span>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="font-medium text-text hover:text-primary transition-colors duration-150 inline-block min-h-6"
                >
                  {siteConfig.contact.email}
                </a>
              </div>
              <div className="pt-1">
                <span className="block text-xs text-text-muted">{t("officeTitle")}:</span>
                <p className="text-xs text-text-muted/80 italic">
                  {siteConfig.contact.address.line1}, {siteConfig.contact.address.city},{" "}
                  {siteConfig.contact.address.state}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sub-Footer Bar */}
      <div className="border-t border-border/80 bg-surface-muted/50 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-text-muted sm:flex-row sm:px-6 lg:px-8">
          <p>
            &copy; {new Date().getFullYear()} {isTa ? siteConfig.nameTa : siteConfig.name}.{" "}
            {t("rights")}
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="hover:text-primary transition-colors duration-150 underline underline-offset-4"
            >
              {t("privacy")}
            </Link>
            <Link href="/design" className="hover:text-primary transition-colors duration-150">
              Design System
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
