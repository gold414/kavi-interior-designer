"use client";

import { useActionState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { submitEnquiryAction, type EnquiryActionResult } from "@/app/actions/enquiry";
import { getStoredAttribution, track } from "@/lib/analytics";
import { siteConfig } from "@/lib/site-config";

type HomeEnquiryFormProps = {
  locale?: string;
  defaultService?: string;
  className?: string;
};

const initialState: EnquiryActionResult = {
  success: false,
};

export function HomeEnquiryForm({
  locale = "en",
  defaultService,
  className,
}: HomeEnquiryFormProps) {
  const t = useTranslations("home.ctaForm");
  const [state, formAction, isPending] = useActionState(submitEnquiryAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const attribution = typeof window !== "undefined" ? getStoredAttribution() : {};

  useEffect(() => {
    if (state.success) {
      track("enquiry_submitted", { locale, source: "website_form" });
    }
  }, [state.success, locale]);

  const serviceOptions = [
    { value: "residential", label: "Residential Interiors (குடியிருப்பு)" },
    { value: "commercial", label: "Commercial Interiors (வணிகம்)" },
    { value: "modular-kitchen", label: "Modular Kitchen (மாடுலர் கிச்சன்)" },
    { value: "wardrobes", label: "Wardrobes & Lofts (வார்ட்ரோப் & லாஃப்ட்)" },
    { value: "false-ceiling", label: "False Ceiling & Lighting (சீலிங்)" },
    { value: "tv-unit", label: "TV Unit & Showcase (டிவி ஷோகேஸ்)" },
    { value: "painting", label: "Painting Services (பெயிண்டிங்)" },
    { value: "complete-interior", label: "Complete Interior Design (முழு இன்டீரியர்)" },
  ];

  const whatsappMessage =
    locale === "ta"
      ? "வணக்கம் கவி இன்டீரியர் டிசைனர், எனது இடத்திற்கான இன்டீரியர் பணி குறித்து பேச விரும்புகிறேன்."
      : "Hi Kavi Interior Designer, I would like to consult with you regarding interior design for my space.";

  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  if (state.success) {
    return (
      <div className="rounded-2xl border border-brass/30 bg-surface p-6 sm:p-8 text-center shadow-card">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent mb-4">
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-bold font-serif text-primary sm:text-2xl">
          {t("successTitle")}
        </h3>
        <p className="mt-2 text-sm text-text-muted leading-relaxed max-w-md mx-auto">
          {t("successMessage")}
        </p>

        <div className="mt-6 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("click_whatsapp", { source: "enquiry_success_screen" })}
            className="w-full sm:w-auto"
          >
            <Button variant="secondary" size="md" fullWidth>
              <svg
                className="h-5 w-5 text-[#25D366] shrink-0"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
              </svg>
              {t("whatsappBtn")}
            </Button>
          </a>
          <button
            type="button"
            onClick={() => {
              formRef.current?.reset();
              window.location.reload();
            }}
            className="text-xs text-text-muted hover:text-text underline py-2 px-3"
          >
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <form
        ref={formRef}
        action={formAction}
        className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-card space-y-4"
        noValidate
      >
        <input type="hidden" name="utmSource" value={attribution.utmSource || ""} />
        <input type="hidden" name="utmMedium" value={attribution.utmMedium || ""} />
        <input type="hidden" name="utmCampaign" value={attribution.utmCampaign || ""} />
        <input type="hidden" name="referrer" value={attribution.referrer || ""} />
        <input type="hidden" name="landingPage" value={attribution.landingPage || ""} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Full Name */}
          <Input
            label={t("nameLabel")}
            name="name"
            required
            placeholder={t("namePlaceholder")}
            error={state.fieldErrors?.name}
            autoComplete="name"
          />

          {/* Phone */}
          <Input
            label={t("phoneLabel")}
            name="phone"
            type="tel"
            required
            placeholder={t("phonePlaceholder")}
            hint="10-digit mobile number"
            error={state.fieldErrors?.phone}
            autoComplete="tel"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Service Dropdown */}
          <Select
            label={t("serviceLabel")}
            name="service"
            required
            defaultValue={defaultService || ""}
            placeholder={t("servicePlaceholder")}
            options={serviceOptions}
            error={state.fieldErrors?.service}
          />

          {/* City */}
          <Input
            label={t("cityLabel")}
            name="city"
            required
            placeholder={t("cityPlaceholder")}
            error={state.fieldErrors?.city}
            autoComplete="address-level2"
          />
        </div>

        {/* Message */}
        <Textarea
          label={t("messageLabel")}
          name="message"
          rows={3}
          placeholder={t("messagePlaceholder")}
          error={state.fieldErrors?.message}
        />

        {/* General Form Error */}
        {state.message && !state.success && (
          <div className="rounded-lg bg-error/10 p-3 text-sm text-error font-medium" role="alert">
            {state.message}
          </div>
        )}

        {/* Submit Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isPending}
            disabled={isPending}
            className="shadow-sm"
          >
            {isPending ? t("submittingBtn") : t("submitBtn")}
          </Button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("click_whatsapp", { source: "home_form_direct" })}
            className="w-full sm:w-auto shrink-0"
          >
            <Button
              type="button"
              variant="secondary"
              size="lg"
              fullWidth
              className="border-emerald-600/30 text-emerald-800 hover:bg-emerald-50"
            >
              <svg
                className="h-5 w-5 text-[#25D366] shrink-0"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
              </svg>
              {t("whatsappBtn")}
            </Button>
          </a>
        </div>

        <p className="text-[11px] text-text-muted/80 leading-normal pt-1">
          {t("privacyReassurance")}
        </p>
      </form>
    </div>
  );
}
