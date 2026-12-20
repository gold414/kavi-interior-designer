import { constructMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { PHOTO_RETENTION_HOURS } from "@/lib/photo-ideas/schema";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isTa = locale === "ta";

  return constructMetadata({
    title: isTa ? "தனியுரிமைக் கொள்கை (DPDP 2023)" : "Privacy Policy & Data Protection",
    description: isTa
      ? "கவி இன்டீரியர் டிசைனர் தனியுரிமைக் கொள்கை, புகைப்பட பாதுகாப்பு மற்றும் இந்திய DPDP 2023 உரிமைகள்."
      : "Privacy Policy, room-photo retention, AI disclosure, and India DPDP Act 2023 rights for Kavi Interior Designer.",
    locale: locale as "en" | "ta",
    path: "/privacy",
  });
}

/**
 * Privacy Policy Page Template aligned with actual system behaviour and India's DPDP Act 2023.
 * Flagged prominently for client legal review prior to public marketing launch.
 */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isTa = locale === "ta";

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Legal Review Notice Banner */}
      <div className="mb-8 rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 space-y-1">
        <p>
          <strong>[LEGAL REVIEW REQUIRED — INDIA DPDP ACT 2023]</strong> This privacy notice has
          been drafted to match every actual technical workflow on this platform (enquiry forms,
          Quanta AI chat &amp; room-photo uploads, 48-hour retention, zero-cookie analytics). Please
          have your lawyer review and insert your verified Grievance Officer name and business
          address before public launch.
        </p>
      </div>

      <header className="border-b border-border pb-6 mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary font-serif">
          {isTa ? "தனியுரிமைக் கொள்கை & தரவு பாதுகாப்பு" : "Privacy Policy & Data Protection"}
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          {isTa ? "கடைசியாக புதுப்பிக்கப்பட்டது" : "Last updated"}: November 2026 &bull;{" "}
          {siteConfig.name}
        </p>
      </header>

      <div className="space-y-7 text-sm text-text leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-text font-serif">1. Personal Data We Collect</h2>
          <p>
            When you use <strong>{siteConfig.name}</strong> through our website forms, Cost
            Estimator, Quanta AI Assistant, phone calls, or WhatsApp, we collect only the minimum
            personal details required to provide interior design consultations:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-text-muted">
            <li>Name and phone / WhatsApp number to coordinate designer site visits.</li>
            <li>City, district, property type, and approximate space sizes you enter.</li>
            <li>
              Optional room photographs uploaded in <code>/design-ideas</code> (with explicit
              pre-upload consent; EXIF/GPS location tags are stripped automatically).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-text font-serif">
            2. AI Assistant &amp; Room Photo Processing
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-text-muted">
            <li>
              <strong>Clear AI Disclosure:</strong> Quanta is a non-human AI assistant designed to
              answer common questions and capture preliminary requirements. Every enquiry is
              reviewed personally by Kavi&apos;s human team.
            </li>
            <li>
              <strong>EXIF GPS Scrubbing:</strong> Room photographs are resized in your browser and
              stripped of camera GPS/device metadata both on your phone and on our server before
              storage.
            </li>
            <li>
              <strong>{PHOTO_RETENTION_HOURS}-Hour Auto-Deletion:</strong> Unattached room photos
              uploaded for design ideas are automatically deleted after{" "}
              <strong>{PHOTO_RETENTION_HOURS} hours</strong> unless you attach them via{" "}
              <em>&ldquo;Share with Kavi&apos;s team&rdquo;</em>. You can also click{" "}
              <em>&ldquo;Delete Photo&rdquo;</em> anytime for immediate removal.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-text font-serif">
            3. Privacy-Conscious Analytics (Zero Third-Party Cookies)
          </h2>
          <p className="text-text-muted">
            We do not place third-party advertising trackers or cross-site cookies. We record
            anonymous page-view device categories, Core Web Vitals speed readings, and UTM referral
            attribution purely to measure site reliability on mobile 4G networks and see which tools
            help customers book visits.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-text font-serif">
            4. Your Rights Under India&apos;s DPDP Act, 2023
          </h2>
          <p>
            As a Data Principal in India under the Digital Personal Data Protection Act, 2023, you
            have the right to:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-text-muted">
            <li>Request confirmation and a summary of personal data held for your enquiry.</li>
            <li>Request correction or completion of inaccurate contact or project details.</li>
            <li>
              Withdraw consent and request erasure of your enquiry record or uploaded room photos at
              any time (unless retention is required for active contracts or statutory tax records).
            </li>
            <li>Escalate unresolved concerns to our Grievance Officer listed below.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-text font-serif">
            5. Contact &amp; Grievance Officer
          </h2>
          <div className="rounded-lg border border-border bg-surface-muted p-4 space-y-1 text-xs">
            <p className="font-semibold text-text">Data Fiduciary: {siteConfig.name}</p>
            <p>
              Grievance Officer: <strong>[GRIEVANCE OFFICER NAME — PLACEHOLDER]</strong>
            </p>
            <p>Phone: {siteConfig.contact.phoneDisplay}</p>
            <p>Email: {siteConfig.contact.email}</p>
            <p>Address: {siteConfig.contact.address.line1}, Tamil Nadu, India</p>
          </div>
        </section>
      </div>
    </article>
  );
}
