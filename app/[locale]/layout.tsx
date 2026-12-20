import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import "@/lib/env";
import localFont from "next/font/local";
import { ToastProvider } from "@/components/ui/toast";
import "../globals.css";

/**
 * Self-hosted Noto Sans Tamil for body text in Tamil.
 * font-display: swap prevents invisible text during load.
 */
const notoSansTamil = localFont({
  src: [
    {
      path: "../../public/fonts/NotoSansTamil-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/NotoSansTamil-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-tamil",
  display: "swap",
  preload: true,
});

/**
 * Self-hosted Inter for Latin body text and UI.
 */
const inter = localFont({
  src: [
    {
      path: "../../public/fonts/Inter-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Inter-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/Inter-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/Inter-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sans",
  display: "swap",
  preload: true,
});

/**
 * Self-hosted Noto Serif for elegant Latin headings.
 */
const notoSerif = localFont({
  src: [
    {
      path: "../../public/fonts/NotoSerif-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/NotoSerif-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-serif",
  display: "swap",
  preload: false,
});

/**
 * Self-hosted Noto Serif Tamil for elegant Tamil headings.
 */
const notoSerifTamil = localFont({
  src: [
    {
      path: "../../public/fonts/NotoSerifTamil-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/NotoSerifTamil-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-tamil-serif",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Kavi Interior Designer — 30 Years of Interior Design Excellence",
  description:
    "Expert interior design services across Tamil Nadu: residential, commercial, modular kitchens, wardrobes, false ceilings, TV units, and painting.",
};

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  // Validate locale
  if (!routing.locales.includes(locale as "en" | "ta")) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir="ltr"
      className={`${inter.variable} ${notoSansTamil.variable} ${notoSerif.variable} ${notoSerifTamil.variable} h-full`}
    >
      <body className="min-h-full flex flex-col font-sans antialiased bg-bg text-text">
        <NextIntlClientProvider messages={messages}>
          <ToastProvider>{children}</ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
