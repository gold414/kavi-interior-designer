import { NextResponse } from "next/server";
import { PhotoEnquirySchema } from "@/lib/photo-ideas/schema";
import { attachUploadToEnquiry, verifyRoomPhotoAccess } from "@/lib/photo-ideas/storage";
import { createPublicLead } from "@/lib/db/leads";

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = PhotoEnquirySchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your enquiry details." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const photo = verifyRoomPhotoAccess(input.uploadId, input.token);
    if (!photo) {
      return NextResponse.json(
        { error: "Room photo not found or has expired. Please re-upload your photo." },
        { status: 404 }
      );
    }

    const analysis = photo.analysis;
    const chosenStyle = analysis?.styleDirections.find((s) => s.id === input.chosenStyleId);
    const styleLabel =
      chosenStyle?.title || input.chosenStyleTitle || "Preliminary Review Requested";

    const services = chosenStyle?.suitableServices?.length
      ? chosenStyle.suitableServices
      : ["residential-interiors"];

    const summaryLines = [
      `Room Type Observed: ${analysis?.roomTypeLabel || "Interior Space"}`,
      analysis?.observations.approximateLayout
        ? `Layout Note: ${analysis.observations.approximateLayout}`
        : null,
      analysis?.observations.lightingCondition
        ? `Lighting: ${analysis.observations.lightingCondition}`
        : null,
      analysis?.observations.wallAndCeilingCondition
        ? `Walls/Ceiling: ${analysis.observations.wallAndCeilingCondition}`
        : null,
      analysis?.observations.opportunities?.length
        ? `Opportunities: ${analysis.observations.opportunities.join("; ")}`
        : null,
      `Chosen Style Direction (Preliminary, not final): ${styleLabel}`,
      input.dimensions ? `Customer-Mentioned Dimensions: ${input.dimensions}` : null,
      input.budgetPreference ? `Customer Budget Preference: ${input.budgetPreference}` : null,
      input.notes ? `Customer Notes: ${input.notes}` : null,
    ].filter(Boolean);

    const aiChatSummary = summaryLines.join("\n");

    const propertyTypeMap: Record<string, "house" | "apartment" | "office" | "shop" | "showroom"> =
      {
        office: "office",
        shop_showroom: "showroom",
      };

    const lead = createPublicLead({
      customerName: input.customerName,
      phone: input.phone,
      city: input.city,
      service: services[0] || "residential-interiors",
      servicesRequested: services,
      propertyType: analysis?.roomType ? propertyTypeMap[analysis.roomType] || "house" : "house",
      approxSize: input.dimensions,
      budgetBand: input.budgetPreference,
      message:
        input.notes ||
        `Shared room photo ideas for ${analysis?.roomTypeLabel || "room"} (${styleLabel})`,
      source: "ai_photo",
      utmSource: typeof raw.utmSource === "string" ? raw.utmSource : undefined,
      utmMedium: typeof raw.utmMedium === "string" ? raw.utmMedium : undefined,
      utmCampaign: typeof raw.utmCampaign === "string" ? raw.utmCampaign : undefined,
      referrer: typeof raw.referrer === "string" ? raw.referrer : undefined,
      landingPage: typeof raw.landingPage === "string" ? raw.landingPage : undefined,
      aiChatSummary,
      chosenStyle: styleLabel,
      uploadedImages: [
        {
          id: photo.id,
          url: `/api/photo-ideas/image/${photo.id}`,
          label: `${analysis?.roomTypeLabel || "Customer Room Photo"} — Style: ${styleLabel} (${photo.width || "?"}x${photo.height || "?"}px, EXIF stripped)`,
          uploadedAt: photo.createdAt,
        },
      ],
    });

    // Attach photo so 48h auto-retention never purges active enquiry imagery
    attachUploadToEnquiry(photo.id, lead.id);

    return NextResponse.json({
      success: true,
      leadId: lead.id,
      message:
        input.locale === "ta"
          ? "உங்கள் அறை புகைப்படம் மற்றும் யோசனைகள் கவி இன்டீரியர் டிசைனர் குழுவிற்கு அனுப்பப்பட்டுவிட்டன. நேரில் அளவீடு செய்ய விரைவில் தொடர்பு கொள்வோம்."
          : "Your room photo, selected preliminary style, and details have been shared with Kavi's design team. A senior designer will call to coordinate a physical site measurement.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit enquiry.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
