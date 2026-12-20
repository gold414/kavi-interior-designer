import { z } from "zod";

/**
 * Server-side environment variables.
 * Validated at startup — the app will fail loudly in production if required values are missing.
 *
 * Required for minimal production operation:
 * - DATABASE_URL
 * - AUTH_SECRET
 */
const serverSchema = z.object({
  // Database (PostgreSQL)
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // Auth (Auth.js)
  AUTH_SECRET: z.string().min(1, "AUTH_SECRET is required. Generate with: npx auth secret"),
  AUTH_URL: z.string().url("AUTH_URL must be a valid URL").optional(),

  // Storage (S3-compatible)
  STORAGE_ENDPOINT: z.string().optional(),
  STORAGE_REGION: z.string().optional(),
  STORAGE_BUCKET: z.string().optional(),
  STORAGE_ACCESS_KEY_ID: z.string().optional(),
  STORAGE_SECRET_ACCESS_KEY: z.string().optional(),
  STORAGE_PUBLIC_URL: z.string().optional(),

  // Email notifications
  EMAIL_HOST: z.string().optional(),
  EMAIL_PORT: z.coerce.number().optional(),
  EMAIL_USER: z.string().optional(),
  EMAIL_PASSWORD: z.string().optional(),
  EMAIL_FROM: z.string().optional(),

  // WhatsApp Business API
  WHATSAPP_API_URL: z.string().optional(),
  WHATSAPP_API_TOKEN: z.string().optional(),
  WHATSAPP_BUSINESS_PHONE: z.string().optional(),

  // AI / LLM (FAQ assistant and room suggestions)
  LLM_PROVIDER: z.string().optional(),
  LLM_API_KEY: z.string().optional(),
  LLM_MODEL: z.string().optional(),

  // Speech-to-Text / Text-to-Speech (optional — for Tamil/English voice bake-off & queries)
  STT_API_KEY: z.string().optional(),
  TTS_API_KEY: z.string().optional(),
  SARVAM_API_KEY: z.string().optional(),
  AZURE_SPEECH_KEY: z.string().optional(),
  AZURE_SPEECH_REGION: z.string().optional(),
  GOOGLE_CLOUD_API_KEY: z.string().optional(),
  GOOGLE_CLOUD_PROJECT_ID: z.string().optional(),

  // AI Room Photo Analysis & Optional Concept Pilot (strictly OFF by default)
  ANTHROPIC_API_KEY: z.string().optional(),
  ENABLE_PHOTO_CONCEPT_PILOT: z.string().optional(),
  CRON_SECRET: z.string().optional(),
});

/**
 * Client-side environment variables (NEXT_PUBLIC_*).
 * Exposed to the browser bundle. Never put server secrets here.
 */
const clientSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  NEXT_PUBLIC_BUSINESS_PHONE: z.string().optional(),
  NEXT_PUBLIC_WHATSAPP_NUMBER: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverSchema>;
export type ClientEnv = z.infer<typeof clientSchema>;

/**
 * Validate environment variables.
 * In production or build, failing validation will throw and prevent boot.
 */
export function validateEnv() {
  const isDev = process.env.NODE_ENV === "development";
  const isTest = process.env.NODE_ENV === "test";

  if (typeof window === "undefined") {
    const result = serverSchema.safeParse(process.env);
    if (!result.success) {
      const formattedErrors = result.error.issues
        .map((issue) => `  - [${issue.path.join(".")}]: ${issue.message}`)
        .join("\n");

      const message = `\n===================================================\n❌ ENVIRONMENT VALIDATION FAILED:\n${formattedErrors}\n\nPlease check your .env.local or environment settings.\nRefer to .env.example for required variables.\n===================================================\n`;

      // Fail loudly in production
      if (!isDev && !isTest && process.env.SKIP_ENV_VALIDATION !== "true") {
        console.error(message);
        throw new Error("Missing or invalid required environment variables. See logs above.");
      } else if (process.env.SKIP_ENV_VALIDATION !== "true") {
        console.warn(
          `[dev warning] Missing recommended environment variables:\n${formattedErrors}`
        );
      }
    }
  }

  const clientResult = clientSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_BUSINESS_PHONE: process.env.NEXT_PUBLIC_BUSINESS_PHONE,
    NEXT_PUBLIC_WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
  });

  if (!clientResult.success && process.env.SKIP_ENV_VALIDATION !== "true") {
    console.warn(
      `[dev warning] Client env validation notice:\n` +
        clientResult.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n")
    );
  }
}

// Auto-validate on server import
if (typeof window === "undefined") {
  validateEnv();
}

/**
 * Type-safe server environment variable getter
 */
export function getServerEnv<K extends keyof ServerEnv>(key: K): ServerEnv[K] | undefined {
  return process.env[key] as ServerEnv[K] | undefined;
}

/**
 * Type-safe client environment variable getter
 */
export function getClientEnv<K extends keyof ClientEnv>(key: K): ClientEnv[K] | undefined {
  return process.env[key] as ClientEnv[K] | undefined;
}
