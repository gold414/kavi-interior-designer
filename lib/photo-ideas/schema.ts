import { z } from "zod";

export const PRELIMINARY_DESIGN_LABEL =
  "Preliminary suggestion, not a professional design" as const;

export const PRELIMINARY_DESIGN_LABEL_TA =
  "ஆரம்பகட்ட யோசனை மட்டுமே — இது இறுதி வடிவமைப்பு அல்ல" as const;

export const PHOTO_RETENTION_HOURS = 48;

export const PHOTO_CONSENT_COPY = {
  en: `Your photo is used only to give design ideas and to help our designer. Photos not attached to an enquiry are automatically deleted after ${PHOTO_RETENTION_HOURS} hours. You can delete your photo anytime.`,
  ta: `உங்கள் புகைப்படம் வடிவமைப்பு யோசனைகளை வழங்கவும் எங்கள் வடிவமைப்பாளருக்கு உதவவும் மட்டுமே பயன்படுத்தப்படும். விசாரணையுடன் இணைக்கப்படாத புகைப்படங்கள் ${PHOTO_RETENTION_HOURS} மணி நேரத்திற்குப் பிறகு தானாகவே நீக்கப்படும். எப்போது வேண்டுமானாலும் நீக்கலாம்.`,
};

export const PHOTO_SAFETY_NOTICE =
  "Preliminary visual observation only. Never rely on photo estimates as exact dimensions or structural approval — Kavi's senior designer will inspect your site and take physical measurements before preparing any quotation.";

export const PHOTO_SAFETY_NOTICE_TA =
  "இது புகைப்படத்தின் அடிப்படையிலான ஆரம்பகட்ட பார்வை மட்டுமே. துல்லியமான அளவுகள் மற்றும் கட்டுமானப் பாதுகாப்பை நேரில் அளவீடு செய்த பின்பே எங்கள் சீனியர் டிசைனர் உறுதி செய்வார்.";

export const ColorSwatchSchema = z.object({
  name: z.string().min(1),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const StyleDirectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  titleTa: z.string().min(1),
  description: z.string().min(1),
  label: z.literal(PRELIMINARY_DESIGN_LABEL),
  colourPalette: z.array(ColorSwatchSchema).min(3).max(5),
  materials: z.array(z.string().min(1)).min(2).max(6),
  lightingIdeas: z.array(z.string().min(1)).min(2).max(5),
  suitableServices: z.array(z.string().min(1)).min(1),
});

export const RoomAnalysisResultSchema = z.object({
  isRoomPhoto: z.boolean(),
  qualityIssueReason: z.string().optional(),
  politeRetakeRequest: z.string().optional(),
  roomType: z.enum([
    "living_room",
    "kitchen",
    "bedroom",
    "office",
    "shop_showroom",
    "dining",
    "other",
    "not_a_room",
  ]),
  roomTypeLabel: z.string().min(1),
  observations: z.object({
    approximateLayout: z.string().min(1),
    lightingCondition: z.string().min(1),
    wallAndCeilingCondition: z.string().min(1),
    opportunities: z.array(z.string()),
  }),
  friendlyReply: z.string().min(1),
  followUpQuestions: z.array(z.string()).max(3),
  styleDirections: z.array(StyleDirectionSchema).max(3),
  safetyNotice: z.string().min(1),
});

export type StyleDirection = z.infer<typeof StyleDirectionSchema>;
export type RoomAnalysisResult = z.infer<typeof RoomAnalysisResultSchema>;

export const PhotoEnquirySchema = z.object({
  uploadId: z.string().min(1),
  token: z.string().min(8),
  customerName: z.string().min(2, "Please enter your name"),
  phone: z
    .string()
    .transform((v) => v.replace(/[\s\-()]/g, ""))
    .refine((v) => /^(\+91)?[6-9]\d{9}$/.test(v), {
      message: "Please enter a valid 10-digit Indian mobile number",
    }),
  city: z.string().min(2, "Please enter your city or district"),
  chosenStyleId: z.string().optional(),
  chosenStyleTitle: z.string().optional(),
  dimensions: z.string().max(120).optional(),
  budgetPreference: z.string().max(120).optional(),
  notes: z.string().max(600).optional(),
  locale: z.enum(["en", "ta"]).default("en"),
});

export type PhotoEnquiryInput = z.infer<typeof PhotoEnquirySchema>;
