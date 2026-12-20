"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioCard } from "@/components/ui/radio-card";
import { Stepper } from "@/components/ui/stepper";
import { ServiceCard, ProjectCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import { Accordion } from "@/components/ui/accordion";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Logo } from "@/components/ui/logo";
import { Link } from "@/i18n/navigation";

export default function DesignSystemPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRadio, setSelectedRadio] = useState("residential");
  const [checkboxVal, setCheckboxVal] = useState(true);
  const [stepperVal, setStepperVal] = useState(1200);
  const { showToast } = useToast();

  const colorPalette = [
    { role: "Background", hex: "#FDFAF6", token: "bg-bg", textDark: true, contrast: "15.8:1" },
    { role: "Surface", hex: "#FFFFFF", token: "bg-surface", textDark: true, contrast: "16.7:1" },
    {
      role: "Surface Muted",
      hex: "#F5F0EA",
      token: "bg-surface-muted",
      textDark: true,
      contrast: "14.0:1",
    },
    {
      role: "Text (Charcoal)",
      hex: "#1C1917",
      token: "bg-text",
      textDark: false,
      contrast: "15.8:1",
    },
    {
      role: "Text Muted",
      hex: "#78716C",
      token: "bg-text-muted",
      textDark: false,
      contrast: "4.6:1",
    },
    {
      role: "Primary (Teak)",
      hex: "#5C3D2E",
      token: "bg-primary",
      textDark: false,
      contrast: "8.4:1",
    },
    {
      role: "Accent (Brass)",
      hex: "#B8860B",
      token: "bg-accent",
      textDark: true,
      contrast: "3.8:1 (Large)",
    },
    { role: "Border", hex: "#E7E0D8", token: "bg-border", textDark: true, contrast: "Subtle" },
    { role: "Success", hex: "#166534", token: "bg-success", textDark: false, contrast: "7.1:1" },
    { role: "Warning", hex: "#92400E", token: "bg-warning", textDark: false, contrast: "5.9:1" },
    { role: "Error", hex: "#991B1B", token: "bg-error", textDark: false, contrast: "6.1:1" },
    { role: "WhatsApp", hex: "#25D366", token: "bg-whatsapp", textDark: true, contrast: "5.6:1" },
    { role: "Phone Call", hex: "#2563EB", token: "bg-call", textDark: false, contrast: "4.6:1" },
  ];

  return (
    <div className="w-full min-h-screen bg-bg text-text py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-16">
      {/* Header */}
      <header className="border-b border-border pb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Logo variant="full" className="text-2xl" />
          <div className="flex gap-2">
            <Link
              href="/design"
              locale="en"
              className="text-xs px-3 py-1.5 rounded-md border border-border hover:bg-surface-muted"
            >
              EN
            </Link>
            <Link
              href="/design"
              locale="ta"
              className="text-xs px-3 py-1.5 rounded-md border border-border hover:bg-surface-muted font-tamil"
            >
              தமிழ்
            </Link>
          </div>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Design System &amp; Component Library
        </h1>
        <p className="text-sm text-text-muted">
          Internal reference page (`noindex`). 360px viewport mobile-ready, WCAG AA compliant, 48px
          touch targets, &le;200ms animation.
        </p>
        <div className="pt-2 flex flex-wrap gap-2">
          <Link
            href="/design/quanta"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md bg-primary text-white hover:opacity-90 transition"
          >
            Quanta AI Character Rig (9 States) &rarr;
          </Link>
          <Link
            href="/design/kili"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border border-border text-text hover:bg-surface-muted transition"
          >
            /design/kili Alias
          </Link>
        </div>
      </header>

      {/* 1. Colour Palette */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">1. Colour Palette &amp; Contrast</h2>
          <p className="text-xs text-text-muted">
            Warm, earthy teak brown paired with muted brass and soft charcoal.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {colorPalette.map((c) => (
            <div
              key={c.role}
              className="rounded-xl border border-border p-3 flex flex-col justify-between h-28 shadow-sm"
              style={{ backgroundColor: c.hex }}
            >
              <div className="flex justify-between items-start">
                <span
                  className={`text-xs font-bold ${c.textDark ? "text-stone-900" : "text-white"}`}
                >
                  {c.role}
                </span>
                <span
                  className={`text-[10px] font-mono px-1 rounded ${c.textDark ? "bg-black/10 text-stone-900" : "bg-white/20 text-white"}`}
                >
                  {c.hex}
                </span>
              </div>
              <div className={`text-[10px] ${c.textDark ? "text-stone-800" : "text-stone-100"}`}>
                Contrast: {c.contrast}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Typography Scale */}
      <section className="space-y-6">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">2. Typography (Latin &amp; Tamil)</h2>
          <p className="text-xs text-text-muted">
            Noto Serif &amp; Inter paired with Noto Serif Tamil &amp; Noto Sans Tamil.
          </p>
        </div>
        <div className="space-y-4 rounded-xl border border-border p-5 bg-surface">
          <div>
            <span className="text-xs uppercase tracking-wider text-accent font-semibold">
              Heading 1 (Serif)
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-primary">
              30 Years of Craftsmanship
            </h1>
            <p className="text-2xl sm:text-3xl font-bold text-primary font-tamil-serif mt-1">
              30 ஆண்டுகால இன்டீரியர் கைவினைத்திறன்
            </p>
          </div>
          <div className="border-t border-border/60 pt-3">
            <span className="text-xs uppercase tracking-wider text-accent font-semibold">
              Heading 2
            </span>
            <h2 className="text-2xl font-bold text-text">Modular Kitchens &amp; Wardrobes</h2>
            <p className="text-xl font-bold text-text font-tamil-serif mt-0.5">
              மாடுலர் சமையலறை &amp; வார்ட்ரோப்கள்
            </p>
          </div>
          <div className="border-t border-border/60 pt-3">
            <span className="text-xs uppercase tracking-wider text-accent font-semibold">
              Heading 3
            </span>
            <h3 className="text-xl font-semibold text-text">Residential &amp; Commercial Spaces</h3>
            <p className="text-lg font-semibold text-text font-tamil-serif mt-0.5">
              குடியிருப்பு மற்றும் வணிக இடங்கள்
            </p>
          </div>
          <div className="border-t border-border/60 pt-3">
            <span className="text-xs uppercase tracking-wider text-accent font-semibold">
              Body Text (Inter / Noto Sans Tamil)
            </span>
            <p className="text-base text-text leading-relaxed">
              Serving homes, offices, and commercial showrooms everywhere in Tamil Nadu. Accurate
              quotations based on site measurements.
            </p>
            <p className="text-base text-text font-tamil mt-1">
              தமிழ்நாடு முழுவதும் வீடுகள், அலுவலகங்கள் மற்றும் வணிக ஷோரூம்களுக்கு சேவை. தள அளவீடுகளின்
              அடிப்படையில் துல்லியமான மதிப்பீடு.
            </p>
          </div>
          <div className="border-t border-border/60 pt-3">
            <span className="text-xs uppercase tracking-wider text-accent font-semibold">
              Caption / Disclaimer
            </span>
            <p className="text-xs text-text-muted">
              Approximate estimate. Final price depends on site measurement, materials and designer
              approval.
            </p>
            <p className="text-xs text-text-muted font-tamil mt-0.5">
              தோராயமான மதிப்பீடு. இறுதி விலை தள அளவீடு, பொருட்கள் மற்றும் டிசைனர் அனுமதியைப் பொறுத்தது.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Logo Component */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">3. Brand Logo (Wordmark Placeholder)</h2>
          <p className="text-xs text-text-muted">
            Easily swappable component for real client logo asset.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-8 rounded-xl border border-border p-6 bg-surface">
          <div>
            <p className="text-xs text-text-muted mb-2">Full Variant</p>
            <Logo variant="full" className="text-2xl" />
          </div>
          <div>
            <p className="text-xs text-text-muted mb-2">Short Variant</p>
            <Logo variant="short" className="text-2xl" />
          </div>
        </div>
      </section>

      {/* 4. Buttons */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">4. Buttons (min 48px touch targets)</h2>
          <p className="text-xs text-text-muted">
            All primary actions, secondary outlines, WhatsApp click-to-chat, and call triggers.
          </p>
        </div>
        <div className="space-y-4 rounded-xl border border-border p-6 bg-surface">
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primary Action</Button>
            <Button variant="secondary">Secondary Action</Button>
            <Button variant="ghost">Ghost Button</Button>
            <Button
              variant="whatsapp"
              icon={
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.694.074-1.109-.06-.254-.082-.582-.194-1.002-.378-1.782-.78-2.936-2.593-3.025-2.712-.089-.12-1.428-1.897-1.428-3.619 0-1.722.906-2.57 1.228-2.923.322-.353.7-.442.934-.442.234 0 .468.002.673.012.218.01.509-.083.796.608.298.718 1.015 2.477 1.104 2.657.089.179.148.39.03.626-.118.235-.177.382-.353.589-.176.206-.371.46-.53.617-.176.174-.359.364-.155.714.204.35 1.054 1.737 2.378 2.915 1.705 1.516 3.14 1.986 3.584 2.206.444.22.705.184.966-.117.261-.301 1.12-1.306 1.422-1.753.302-.447.604-.373.994-.229.39.144 2.473 1.164 2.897 1.376.424.212.708.318.812.493.104.175.104 1.012-.27 2.115z" />
                </svg>
              }
            >
              WhatsApp Us
            </Button>
            <Button
              variant="call"
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              }
            >
              Call Designer
            </Button>
          </div>
          <div className="flex flex-wrap gap-3 pt-2 border-t border-border/60">
            <Button variant="primary" loading>
              Loading Button
            </Button>
            <Button variant="primary" disabled>
              Disabled State
            </Button>
            <Button variant="secondary" size="sm">
              Small (sm)
            </Button>
            <Button variant="primary" size="lg">
              Large (lg)
            </Button>
          </div>
        </div>
      </section>

      {/* 5. Form Inputs */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">5. Form Inputs &amp; Controls</h2>
          <p className="text-xs text-text-muted">
            Semantic, keyboard-accessible with visible validation states.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 rounded-xl border border-border p-6 bg-surface">
          <Input
            label="Full Name"
            placeholder="e.g. R. Sundaram"
            required
            hint="Enter your real contact name"
          />
          <Input
            label="Phone Number"
            placeholder="+91 98765 43210"
            error="Please enter a valid 10-digit mobile number"
            required
          />
          <Select
            label="Service Required"
            placeholder="Choose an interior service"
            options={[
              { value: "residential", label: "Residential Interiors" },
              { value: "commercial", label: "Commercial Showroom / Office" },
              { value: "kitchen", label: "Modular Kitchen" },
              { value: "wardrobes", label: "Wardrobes & Lofts" },
              { value: "false-ceiling", label: "False Ceilings & Lighting" },
              { value: "tv-unit", label: "TV Units & Showcases" },
              { value: "painting", label: "Interior & Exterior Painting" },
            ]}
          />
          <Stepper
            label="Approximate Floor Area"
            value={stepperVal}
            onChange={setStepperVal}
            min={100}
            max={10000}
            step={50}
            unit="sq.ft"
          />
          <div className="sm:col-span-2">
            <Textarea
              label="Project Details / Specific Requirements"
              placeholder="Describe your room, measurements, or ideas..."
              hint="Our designer reviews your details before the site visit."
            />
          </div>
          <div className="sm:col-span-2 flex flex-col gap-2">
            <Checkbox
              label="I understand this is an approximate estimate, not a final quote"
              checked={checkboxVal}
              onChange={(e) => setCheckboxVal(e.target.checked)}
            />
            <Checkbox label="Disabled option example" disabled />
          </div>
        </div>
      </section>

      {/* 6. Radio Cards */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">6. Radio Cards (Selection Tile)</h2>
          <p className="text-xs text-text-muted">
            Used for selecting room type or property category in the estimate tool.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <RadioCard
            name="spaceType"
            label="Individual House / Villa"
            description="Complete interior solutions"
            checked={selectedRadio === "villa"}
            onChange={() => setSelectedRadio("villa")}
          />
          <RadioCard
            name="spaceType"
            label="Apartment / Flat"
            description="Space-efficient modular setup"
            checked={selectedRadio === "apartment"}
            onChange={() => setSelectedRadio("apartment")}
          />
          <RadioCard
            name="spaceType"
            label="Office / Showroom"
            description="Commercial interior design"
            checked={selectedRadio === "commercial"}
            onChange={() => setSelectedRadio("commercial")}
          />
        </div>
      </section>

      {/* 7. Cards & Gallery Tiles */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">7. Cards &amp; Project Showcase</h2>
          <p className="text-xs text-text-muted">
            Interactive cards and placeholder project images for unconfirmed photo records.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ServiceCard
            title="Modular Kitchens"
            description="Custom modular designs with waterproof plywood, soft-close hardware, and heat-resistant finishes built for Indian cooking."
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            }
          />
          <ProjectCard
            title="Modern 3BHK Living & TV Showcase"
            category="Residential • Coimbatore"
            imageAlt="Placeholder for 3BHK TV showcase project"
            isPlaceholder={true}
          />
        </div>
      </section>

      {/* 8. Badges, Tabs & Accordion */}
      <section className="space-y-6">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">8. Badges, Tabs &amp; Accordion</h2>
        </div>
        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          <Badge variant="default">Default</Badge>
          <Badge variant="primary">30 Years Experience</Badge>
          <Badge variant="accent">Crafted in Tamil Nadu</Badge>
          <Badge variant="success">Confirmed Enquiry</Badge>
          <Badge variant="warning">Estimate Pending</Badge>
          <Badge variant="error">Site Measurement Required</Badge>
        </div>

        {/* Tabs */}
        <div className="rounded-xl border border-border p-5 bg-surface">
          <Tabs
            tabs={[
              {
                id: "process",
                label: "Our Process",
                content: (
                  <p className="text-sm text-text-muted leading-relaxed">
                    1. Site visit &amp; measurement &rarr; 2. Itemized quotation (material + labour)
                    &rarr; 3. Approval &rarr; 4. Progress updates via WhatsApp.
                  </p>
                ),
              },
              {
                id: "materials",
                label: "Material Standards",
                content: (
                  <p className="text-sm text-text-muted leading-relaxed">
                    High-grade BWR/BWP plywood, branded hardware, premium laminate finishes, and
                    non-toxic paint.
                  </p>
                ),
              },
              {
                id: "coverage",
                label: "Service Areas",
                content: (
                  <p className="text-sm text-text-muted leading-relaxed">
                    Dedicated teams available across all districts of Tamil Nadu and neighbouring
                    states.
                  </p>
                ),
              },
            ]}
          />
        </div>

        {/* Accordion */}
        <Accordion
          items={[
            {
              id: "faq-1",
              title: "How do you calculate interior design cost?",
              content:
                "Our quotation is based on exact site measurements, material grade, and labour costs. Every quote specifies area, quantity, per-sq-ft cost, and overall total.",
            },
            {
              id: "faq-2",
              title: "Do you charge for the initial site visit?",
              content:
                "The designer visits your property to take precise measurements and understand your requirements before preparing the sealed quotation document.",
            },
            {
              id: "faq-3",
              title: "How do we receive project progress updates?",
              content:
                "We provide frequent updates via direct phone calls and WhatsApp photos as each stage of woodwork and finishing is completed.",
            },
          ]}
        />
      </section>

      {/* 9. Responsive Image & Aspect Ratios */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">9. Responsive Image Component</h2>
          <p className="text-xs text-text-muted">
            Zero layout shift container with blur placeholder and aspect ratio boxes.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <span className="text-xs text-text-muted mb-1 block">4:3 Aspect Ratio (Standard)</span>
            <ResponsiveImage alt="Placeholder 4:3" aspectRatio="4/3" isPlaceholder />
          </div>
          <div>
            <span className="text-xs text-text-muted mb-1 block">16:9 Aspect Ratio (Wide)</span>
            <ResponsiveImage alt="Placeholder 16:9" aspectRatio="16/9" isPlaceholder />
          </div>
          <div>
            <span className="text-xs text-text-muted mb-1 block">1:1 Square (Modular units)</span>
            <ResponsiveImage alt="Placeholder 1:1" aspectRatio="1/1" isPlaceholder />
          </div>
        </div>
      </section>

      {/* 10. Interactive Dialogs & Notifications */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <h2 className="text-2xl font-bold text-text">
            10. Modal / Mobile Bottom Sheet &amp; Toast
          </h2>
          <p className="text-xs text-text-muted">
            Ergonomic bottom sheet on mobile screens (&lt;640px) and centered dialog on desktop.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 rounded-xl border border-border p-6 bg-surface">
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            Open Bottom Sheet / Modal
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              showToast({
                type: "success",
                title: "Enquiry Submitted",
                description: "Our designer will contact you via WhatsApp shortly.",
              })
            }
          >
            Show Success Toast
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              showToast({
                type: "error",
                title: "Validation Error",
                description: "Please check your phone number and try again.",
              })
            }
          >
            Show Error Toast
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              showToast({
                type: "warning",
                title: "Notice",
                description: "Site visits outside Chennai require 24h advance scheduling.",
              })
            }
          >
            Show Warning Toast
          </Button>
        </div>

        {/* Modal instance */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Schedule a Site Measurement"
          description="A senior designer will visit your location to take exact measurements."
          footer={
            <>
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setIsModalOpen(false);
                  showToast({
                    type: "success",
                    title: "Measurement Request Saved",
                    description: "We will call you to confirm date and timing.",
                  });
                }}
              >
                Confirm Request
              </Button>
            </>
          }
        >
          <div className="space-y-4 py-2">
            <Input label="Site Address / City" placeholder="e.g. RS Puram, Coimbatore" />
            <Input label="Contact Number" placeholder="+91 98765 43210" />
            <p className="text-xs text-text-muted">
              Note: Final quotations are provided only after on-site measurement and material
              selection.
            </p>
          </div>
        </Modal>
      </section>

      {/* Footer Note */}
      <footer className="border-t border-border pt-6 text-center text-xs text-text-muted">
        <p>
          Kavi Interior Designer Design System • Built with Next.js 16 App Router, Tailwind CSS
          &amp; TypeScript
        </p>
      </footer>
    </div>
  );
}
