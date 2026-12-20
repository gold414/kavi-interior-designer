import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  // Validate that the incoming locale is supported
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as "en" | "ta")) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`@/content/${locale}/messages.json`)).default,
  };
});
