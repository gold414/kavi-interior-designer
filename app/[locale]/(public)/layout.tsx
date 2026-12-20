import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { StickyContactBar } from "@/components/site/sticky-contact-bar";
import { FloatingWhatsApp } from "@/components/site/floating-whatsapp";
import { StructuredData } from "@/components/site/structured-data";
import { ChatWrapper } from "@/components/ai/chat-wrapper";
import { TelemetryTracker } from "@/components/site/telemetry-tracker";

type PublicLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function PublicLayout({ children, params }: PublicLayoutProps) {
  const { locale } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      {/* Schema.org Structured Data */}
      <StructuredData locale={locale as "en" | "ta"} />

      {/* Global Header */}
      <Header />

      {/* Field Core Web Vitals, Page Views & First-Touch Attribution */}
      <TelemetryTracker />

      {/* Main Content Area: pb-20 on mobile ensures sticky bottom bar never overlaps page content */}
      <main className="flex-1 pb-20 sm:pb-0">{children}</main>

      {/* Sticky Mobile Contact Bar (< 640px) */}
      <StickyContactBar />

      {/* Desktop Floating WhatsApp Button (>= 640px) */}
      <FloatingWhatsApp />

      {/* Quanta AI Assistant Floating Trigger & Drawer */}
      <ChatWrapper locale={locale === "ta" ? "ta" : "en"} />

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
