"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

const ChatWidgetDynamic = dynamic(() => import("./chat-widget").then((mod) => mod.ChatWidget), {
  ssr: false,
});

interface ChatWrapperProps {
  locale?: "en" | "ta";
}

export function ChatWrapper({ locale = "en" }: ChatWrapperProps) {
  return (
    <>
      <ChatWidgetDynamic locale={locale} />
      <noscript>
        <div className="fixed bottom-20 right-4 z-40 bg-[#5c3d2e] text-white p-3.5 rounded-xl shadow-xl border border-[#b8860b]/40 text-xs max-w-xs space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-amber-200">
            <span>💬</span>
            <span>Need Interior Help?</span>
          </div>
          <p className="text-[11px] text-stone-200 leading-snug">
            Kavi Interior Designer brings 30 years of Tamil Nadu woodworking craftsmanship. Contact
            our team directly:
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <a
              href={`tel:${siteConfig.contact.phoneTel}`}
              className="px-2.5 py-1.5 bg-[#2563eb] text-white rounded font-bold text-[11px] hover:bg-[#1d4ed8] transition"
            >
              📞 Call Kavi
            </a>
            <a
              href={`https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
                "Vanakkam, I would like to enquire about interior design services."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 bg-[#25d366] text-white rounded font-bold text-[11px] hover:bg-[#1da851] transition"
            >
              💬 WhatsApp
            </a>
            <Link
              href="/estimate"
              className="px-2.5 py-1.5 bg-[#b8860b] text-white rounded font-bold text-[11px] hover:bg-[#996f08] transition"
            >
              📐 Estimate
            </Link>
          </div>
        </div>
      </noscript>
    </>
  );
}
