import type { Metadata } from "next";
import { QuantaShowcase } from "@/components/design/quanta-showcase";

export const metadata: Metadata = {
  title: "Quanta (formerly Kili) Character Rig — Internal Reference | Kavi Interior Designer",
  description:
    "Internal route alias for the Quanta AI character state rig, reduced-motion static poses, and illustrator handoff specification.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignKiliAliasPage() {
  return <QuantaShowcase aliasRouteNotice />;
}
