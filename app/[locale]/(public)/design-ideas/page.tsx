import type { Metadata } from "next";
import { RoomIdeasClient } from "@/components/photo-ideas/room-ideas-client";

interface DesignIdeasPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: DesignIdeasPageProps): Promise<Metadata> {
  const { locale } = await params;
  const isTa = locale === "ta";
  return {
    title: isTa
      ? "அறை புகைப்பட வடிவமைப்பு யோசனைகள் — கவி இன்டீரியர் டிசைனர்"
      : "Room Photo Design Ideas — Kavi Interior Designer",
    description: isTa
      ? "உங்கள் அறையின் புகைப்படத்தைப் பதிவேற்றி வண்ணத் திட்டங்கள் மற்றும் மரவேலை யோசனைகளைப் பெறுங்கள்."
      : "Upload a photo of your room to get preliminary interior style directions, colour palettes, lighting ideas, and connect with Kavi's senior designer.",
  };
}

export default async function DesignIdeasPage({ params }: DesignIdeasPageProps) {
  const { locale } = await params;
  return <RoomIdeasClient locale={locale === "ta" ? "ta" : "en"} />;
}
