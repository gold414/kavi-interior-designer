"use client";

import React, { useState, useRef, useEffect, useId } from "react";
import dynamic from "next/dynamic";
import { Link } from "@/i18n/navigation";
import {
  SparklesIcon,
  CloseIcon,
  SendIcon,
  PhoneIcon,
  RefreshIcon,
  AlertCircleIcon,
} from "@/components/icons/ai-icons";
import { siteConfig } from "@/lib/site-config";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { ChatMessage } from "@/lib/ai/types";
import {
  QuantaState,
  getQuantaWelcomeMessage,
  getQuantaStateAnnouncement,
} from "@/lib/ai/greetings";

const QuantaCharacterDynamic = dynamic(
  () => import("./quanta-character").then((mod) => mod.QuantaCharacter),
  { ssr: false }
);

const AVATAR_DISMISSED_KEY = "kavi_quanta_avatar_dismissed";

interface ChatWidgetProps {
  initialOpen?: boolean;
  locale?: "en" | "ta";
}

const STARTER_CHIPS = [
  {
    labelEn: "Modular Kitchen Estimate",
    labelTa: "சமையலறை மதிப்பீடு",
    promptEn: "What is the approximate budget for a modular kitchen?",
    promptTa: "மாடுலர் கிச்சன் உத்தேச பட்ஜெட் என்ன?",
  },
  {
    labelEn: "Wardrobe with Loft",
    labelTa: "வார்ட்ரோப் & லாஃப்ட்",
    promptEn: "Cost estimate for a 3-door wardrobe with loft?",
    promptTa: "3 கதவு வார்ட்ரோப் மற்றும் லாஃப்ட் விலை எவ்வளவு?",
  },
  {
    labelEn: "Tamil Nadu Projects",
    labelTa: "தமிழ்நாடு திட்டங்கள்",
    promptEn: "Show me your recent completed projects in Tamil Nadu.",
    promptTa: "தமிழ்நாட்டில் நீங்கள் முடித்த சமீபத்திய திட்டங்களை காட்டுங்கள்.",
  },
  {
    labelEn: "How site visit works?",
    labelTa: "நேரில் அளவீடு எப்படி?",
    promptEn: "How does the physical site measurement and quotation process work?",
    promptTa: "நேரில் அளவீடு மற்றும் மதிப்பீடு செயல்முறை எப்படி நடக்கும்?",
  },
];

export function ChatWidget({ initialOpen = false, locale = "en" }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [quantaState, setQuantaState] = useState<QuantaState>(initialOpen ? "greeting" : "idle");
  const [isStreamingText, setIsStreamingText] = useState(false);
  const [isAvatarDismissed, setIsAvatarDismissed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(AVATAR_DISMISSED_KEY) === "true";
    } catch {
      return false;
    }
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      role: "assistant",
      content: getQuantaWelcomeMessage(locale),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sessionId] = useState(() => `session_${Math.random().toString(36).substring(2, 9)}`);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const stateTimerRef = useRef<NodeJS.Timeout | null>(null);
  const headingId = useId();

  const clearStateTimer = () => {
    if (stateTimerRef.current) {
      clearTimeout(stateTimerRef.current);
      stateTimerRef.current = null;
    }
  };

  const transitionWithReset = (next: QuantaState, resetMs: number | null) => {
    clearStateTimer();
    setQuantaState(next);
    if (resetMs !== null) {
      stateTimerRef.current = setTimeout(() => {
        setQuantaState("idle");
      }, resetMs);
    }
  };

  useEffect(() => {
    return () => clearStateTimer();
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Focus input on open & restore focus to launcher on Escape/close
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 150);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          clearStateTimer();
          setIsOpen(false);
          setQuantaState("idle");
          setTimeout(() => launcherRef.current?.focus(), 50);
        }
      };
      window.addEventListener("keydown", onKey);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("keydown", onKey);
      };
    }
  }, [isOpen]);

  const handleOpenChat = () => {
    setIsOpen(true);
    transitionWithReset("greeting", 2200);
    track("chat_opened", { locale });
  };

  const handleCloseChat = () => {
    clearStateTimer();
    setIsOpen(false);
    setQuantaState("idle");
    setTimeout(() => launcherRef.current?.focus(), 50);
  };

  const handleToggleAvatarDismissed = () => {
    const next = !isAvatarDismissed;
    setIsAvatarDismissed(next);
    try {
      window.localStorage.setItem(AVATAR_DISMISSED_KEY, String(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    setErrorMsg(null);
    setInput("");

    const lower = text.toLowerCase();
    const isFarewell = /\b(bye|goodbye|thanks|thank you|nandri|நன்றி)\b/i.test(lower);

    const newMessages: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setIsLoading(true);
    setIsStreamingText(false);
    transitionWithReset("thinking", null);
    track("chat_message", { locale, messageCount: newMessages.length });

    let fullAssistantReply = "";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          sessionId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}: Failed to reach Quanta.`);
      }

      if (!response.body) {
        throw new Error("No response stream available.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      // Add placeholder assistant message and switch Quanta to speaking state
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
      setQuantaState("speaking");
      setIsStreamingText(true);

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data: ")) continue;
          const dataStr = trimmed.slice(6);
          if (dataStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(dataStr);
            if (parsed.text) {
              const chunk = parsed.text;
              fullAssistantReply += chunk;
              setMessages((prev) => {
                const lastIndex = prev.length - 1;
                const last = prev[lastIndex];
                if (last && last.role === "assistant") {
                  return [...prev.slice(0, lastIndex), { ...last, content: last.content + chunk }];
                }
                return prev;
              });
            }
          } catch {
            // Ignore partial SSE tokens
          }
        }
      }

      setIsStreamingText(false);
      if (/registered directly with kavi|will call you directly/i.test(fullAssistantReply)) {
        track("chat_enquiry_created", { locale });
      }
      if (isFarewell) {
        transitionWithReset("goodbye", 2500);
      } else if (/estimate|measurement|process|range|ரூபாய்|₹|அளவீடு/i.test(fullAssistantReply)) {
        transitionWithReset("explaining", 2500);
      } else {
        transitionWithReset("happy", 1800);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong. Please call us directly.";
      setErrorMsg(message);
      setIsStreamingText(false);
      transitionWithReset("error", 3200);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const liveAnnouncement = getQuantaStateAnnouncement(quantaState, locale);

  return (
    <>
      {/* Floating Launcher Pill */}
      {!isOpen && (
        <aside
          aria-label="Quanta AI Interior Assistant"
          className="fixed bottom-24 right-4 sm:right-6 z-40"
        >
          <button
            ref={launcherRef}
            type="button"
            onClick={handleOpenChat}
            className={cn(
              "group relative flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-slate-900 text-amber-400 shadow-xl border border-amber-500/30",
              "hover:bg-slate-800 hover:scale-105 active:scale-95 transition-all duration-200",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
            )}
            aria-label="Chat with Quanta AI interior assistant"
          >
            {!isAvatarDismissed ? (
              <div className="w-9 h-9 rounded-full bg-[#fdfaf6] flex items-center justify-center border border-amber-400/50 overflow-hidden shrink-0">
                <QuantaCharacterDynamic
                  state="idle"
                  size="sm"
                  isActive={!isOpen}
                  className="w-9 h-9"
                />
              </div>
            ) : (
              <SparklesIcon className="w-5 h-5 text-amber-400" />
            )}

            <div className="flex flex-col text-left">
              <span className="text-xs font-semibold text-white tracking-wide">
                {locale === "ta" ? "குவாண்டாவிடம் கேளுங்கள்" : "Chat with Quanta"}
              </span>
              <span className="text-[10px] text-amber-300/90 font-medium">
                {locale === "ta" ? "AI உதவியாளர் • 30 வருட அனுபவம்" : "AI Assistant • 30 Yrs Exp"}
              </span>
            </div>
          </button>
        </aside>
      )}

      {/* Chat Drawer / Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
          className={cn(
            "fixed z-50 flex flex-col bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800",
            // Mobile: Bottom Sheet
            "bottom-0 left-0 right-0 h-[85vh] rounded-t-2xl sm:rounded-2xl",
            // Desktop: Floating Window
            "sm:bottom-6 sm:right-6 sm:left-auto sm:w-[420px] sm:h-[620px]"
          )}
        >
          {/* Screen-reader live state announcements (character SVG is strictly aria-hidden) */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {liveAnnouncement}
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950 text-white rounded-t-2xl border-b border-slate-800">
            <div className="flex items-center gap-3">
              {!isAvatarDismissed ? (
                <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-[#fdfaf6] border border-amber-500/40 shadow-md overflow-hidden shrink-0">
                  <QuantaCharacterDynamic
                    state={quantaState}
                    size="md"
                    isStreamingText={isStreamingText}
                    isActive={isOpen}
                    className="w-11 h-11"
                  />
                  <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-950" />
                </div>
              ) : (
                <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 text-slate-950 font-bold shadow-md shrink-0">
                  <SparklesIcon className="w-5 h-5 text-slate-950" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-950" />
                </div>
              )}

              <div>
                <h2
                  id={headingId}
                  className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5"
                >
                  {locale === "ta" ? "குவாண்டா (Quanta)" : "Quanta"}{" "}
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-normal">
                    AI
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400">
                  Kavi Interior Designer • Tamil &amp; English
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Permanent character dismissal toggle */}
              <button
                type="button"
                onClick={handleToggleAvatarDismissed}
                aria-pressed={isAvatarDismissed}
                title={
                  isAvatarDismissed ? "Show Quanta character" : "Hide Quanta character permanently"
                }
                className="text-[10px] px-2 py-1 rounded text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700/70 transition-colors"
              >
                {isAvatarDismissed ? "Show Mascot" : "Hide Mascot"}
              </button>

              {/* Escape to phone */}
              <a
                href={`tel:${siteConfig.contact.phoneTel}`}
                title="Call Senior Designer"
                aria-label="Call Senior Designer directly"
                className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                <PhoneIcon className="w-4 h-4 text-emerald-400" />
              </a>

              {/* Close */}
              <button
                type="button"
                onClick={handleCloseChat}
                aria-label="Close Quanta chat"
                className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Notice Banner */}
          <div className="bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 text-[11px] text-amber-800 dark:text-amber-200 border-b border-amber-200/50 dark:border-amber-900/50 flex items-center justify-between">
            <span>
              {locale === "ta"
                ? "தமிழ்நாடு முழுவதும் இலவச தள அளவீடு"
                : "Free site measurements across Tamil Nadu"}
            </span>
            <a
              href={`https://wa.me/${siteConfig.contact.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline hover:text-amber-900"
            >
              WhatsApp Us
            </a>
          </div>

          {/* Message History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
            {messages.map((m, index) => {
              const isAssistant = m.role === "assistant";
              return (
                <div
                  key={index}
                  className={cn(
                    "flex flex-col max-w-[85%]",
                    isAssistant ? "mr-auto items-start" : "ml-auto items-end"
                  )}
                >
                  <div
                    className={cn(
                      "px-3.5 py-2.5 rounded-2xl whitespace-pre-wrap break-words",
                      isAssistant
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tl-sm border border-slate-200/60 dark:border-slate-700/60"
                        : "bg-amber-600 text-white rounded-tr-sm shadow-sm"
                    )}
                  >
                    {m.content}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1">
                    {isAssistant ? "Quanta" : locale === "ta" ? "நீங்கள்" : "You"}
                  </span>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2 text-slate-400 text-xs px-2 py-1">
                <RefreshIcon className="w-3.5 h-3.5 animate-spin text-amber-500" />
                <span>{locale === "ta" ? "குவாண்டா சிந்திக்கிறது..." : "Quanta is thinking..."}</span>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-center gap-2 p-2.5 text-xs text-rose-700 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300 rounded-lg border border-rose-200 dark:border-rose-900">
                <AlertCircleIcon className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Starter Chips (Only shown if short history) */}
          {messages.length <= 2 && (
            <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 flex gap-1.5 overflow-x-auto no-scrollbar">
              <Link
                href="/design-ideas"
                onClick={handleCloseChat}
                className="shrink-0 text-xs px-2.5 py-1.5 rounded-full bg-amber-100 text-[#5c3d2e] font-semibold hover:bg-amber-200 transition-colors border border-amber-300"
              >
                📷 {locale === "ta" ? "அறை புகைப்படம் பதிவேற்ற" : "Upload Room Photo"}
              </Link>
              {STARTER_CHIPS.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(locale === "ta" ? chip.promptTa : chip.promptEn)}
                  className="shrink-0 text-xs px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-amber-100 dark:hover:bg-amber-950/50 hover:text-amber-800 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  {locale === "ta" ? chip.labelTa : chip.labelEn}
                </button>
              ))}
            </div>
          )}

          {/* Input Box */}
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
            <div className="relative flex items-center gap-1.5">
              <Link
                href="/design-ideas"
                onClick={handleCloseChat}
                title={
                  locale === "ta"
                    ? "அறை புகைப்பட வடிவமைப்பு யோசனைகள்"
                    : "Upload room photo for design ideas"
                }
                aria-label={
                  locale === "ta"
                    ? "அறை புகைப்பட வடிவமைப்பு யோசனைகள்"
                    : "Upload room photo for design ideas"
                }
                className="shrink-0 p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-amber-50 hover:border-amber-400 transition-colors"
              >
                📷
              </Link>
              <div className="relative flex-1 flex items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    locale === "ta"
                      ? "சமையலறை, வார்ட்ரோப், பட்ஜெட் பற்றி கேளுங்கள்..."
                      : "Ask about kitchen, wardrobes, budget..."
                  }
                  disabled={isLoading}
                  className={cn(
                    "w-full pr-12 pl-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm",
                    "focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500",
                    "disabled:opacity-50"
                  )}
                />
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={isLoading || !input.trim()}
                  aria-label="Send message"
                  className={cn(
                    "absolute right-1.5 p-2 rounded-lg bg-amber-500 text-slate-950 font-semibold shadow",
                    "hover:bg-amber-400 active:scale-95 transition-all disabled:opacity-40 disabled:hover:bg-amber-500"
                  )}
                >
                  <SendIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-[10px] text-center text-slate-400 mt-2">
              Quanta is an AI assistant. Kavi&apos;s team personally reviews all enquiries.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
