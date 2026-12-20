import { z } from "zod";

/**
 * Validated services list matching confirmed business capabilities.
 */
export const ENQUIRY_SERVICES = [
  "residential",
  "commercial",
  "modular-kitchen",
  "wardrobes",
  "false-ceiling",
  "tv-unit",
  "painting",
  "complete-interior",
] as const;

export type EnquiryService = (typeof ENQUIRY_SERVICES)[number];

/**
 * Phone number regex for Indian mobile numbers:
 * Supports formats:
 * - 9876543210 (10 digits starting with 6-9)
 * - +919876543210 or +91 9876543210
 * - 09876543210
 */
const INDIAN_PHONE_REGEX = /^(?:(?:\+|0{0,2})91[\s-]?)?[6-9]\d{9}$/;

export const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters." })
    .max(100, { message: "Name must be under 100 characters." }),
  phone: z.string().trim().regex(INDIAN_PHONE_REGEX, {
    message: "Please enter a valid 10-digit Indian mobile number (e.g., 9876543210).",
  }),
  service: z.enum(ENQUIRY_SERVICES, {
    message: "Please select a valid service.",
  }),
  city: z
    .string()
    .trim()
    .min(2, { message: "City/Town must be at least 2 characters." })
    .max(80, { message: "City/Town must be under 80 characters." }),
  message: z
    .string()
    .trim()
    .max(500, { message: "Message cannot exceed 500 characters." })
    .optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
