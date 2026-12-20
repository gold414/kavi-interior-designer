import type { Metadata } from "next";
import { QuantaShowcase } from "@/components/design/quanta-showcase";

export const metadata: Metadata = {
  title: "Quanta Character Rig Showcase — Internal Reference | Kavi Interior Designer",
  description:
    "Internal interactive demonstration of all 9 Quanta AI companion animation states, reduced-motion static poses, and illustrator handoff specification.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignQuantaPage() {
  return <QuantaShowcase />;
}
