import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Design System — Internal Reference | Kavi Interior Designer",
  description: "Internal design system and UI component catalog for Kavi Interior Designer.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
