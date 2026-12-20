"use client";

import React, { useState } from "react";
import { Link } from "@/i18n/navigation";
import { QuantaCharacter, QuantaAnimationStatus } from "@/components/ai/quanta-character";
import {
  QUANTA_DRAFT_GREETINGS,
  QUANTA_STATES_META,
  QuantaState,
  getQuantaStateAnnouncement,
} from "@/lib/ai/greetings";
import { cn } from "@/lib/utils";

const ALL_STATES: QuantaState[] = [
  "idle",
  "greeting",
  "listening",
  "thinking",
  "speaking",
  "happy",
  "explaining",
  "error",
  "goodbye",
];

const AVATAR_DISMISSED_KEY = "kavi_quanta_avatar_dismissed";

interface QuantaShowcaseProps {
  aliasRouteNotice?: boolean;
}

export function QuantaShowcase({ aliasRouteNotice = false }: QuantaShowcaseProps) {
  const [activeState, setActiveState] = useState<QuantaState>("idle");
  const [size, setSize] = useState<"sm" | "md" | "lg" | "xl">("xl");
  const [amplitude, setAmplitude] = useState<number>(0);
  const [isStreamingText, setIsStreamingText] = useState<boolean>(true);
  const [forceReducedMotion, setForceReducedMotion] = useState<boolean>(false);
  const [forcePaused, setForcePaused] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(true);
  const [localePreview, setLocalePreview] = useState<"en" | "ta">("ta");
  const [animStatus, setAnimStatus] = useState<QuantaAnimationStatus>({
    active: true,
    reason: "active",
  });
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(AVATAR_DISMISSED_KEY) === "true";
    } catch {
      return false;
    }
  });

  const handleToggleDismissPreference = () => {
    const next = !isDismissed;
    setIsDismissed(next);
    try {
      window.localStorage.setItem(AVATAR_DISMISSED_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  };

  const currentMeta = QUANTA_STATES_META[activeState];
  const liveAnnouncement = getQuantaStateAnnouncement(activeState, localePreview);

  return (
    <div className="w-full min-h-screen bg-[#fdfaf6] text-[#1c1917] py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-10">
      {/* Header */}
      <header className="border-b border-[#e7e0d8] pb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link href="/design" className="text-xs font-medium text-[#5c3d2e] hover:underline">
              &larr; Back to Design System
            </Link>
            <span className="text-xs text-stone-400">&bull;</span>
            <span className="text-[11px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
              Internal Proposal (Awaiting Client Approval)
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setLocalePreview("en")}
              className={cn(
                "px-2.5 py-1 rounded border font-medium transition",
                localePreview === "en"
                  ? "bg-[#5c3d2e] text-white border-[#5c3d2e]"
                  : "bg-white text-stone-700 border-[#e7e0d8]"
              )}
            >
              EN Live Region
            </button>
            <button
              type="button"
              onClick={() => setLocalePreview("ta")}
              className={cn(
                "px-2.5 py-1 rounded border font-medium font-tamil transition",
                localePreview === "ta"
                  ? "bg-[#5c3d2e] text-white border-[#5c3d2e]"
                  : "bg-white text-stone-700 border-[#e7e0d8]"
              )}
            >
              தமிழ் Live Region
            </button>
          </div>
        </div>

        {aliasRouteNotice && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-2.5 rounded-lg text-xs">
            <strong>Route Alias Notice:</strong> You opened <code>/design/kili</code>. Per client
            direction, the assistant character is officially named <strong>Quanta (குவாண்டா)</strong>{" "}
            (stylised geometric parrot design, clearly non-human). This page mirrors{" "}
            <Link href="/design/quanta" className="underline font-semibold">
              /design/quanta
            </Link>
            .
          </div>
        )}

        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#5c3d2e]">
          Quanta (குவாண்டா) — Character Rig &amp; State Lab
        </h1>
        <p className="text-sm text-[#78716c] max-w-3xl">
          Stylised architectural craft-parrot companion in Kavi Interior Designer&apos;s Teak,
          Brass, Sage, and Warm Ivory palette. Strictly non-human so visitors never mistake the AI
          for Kavi&apos;s real human designer. Powered by pure SVG + GPU <code>transform</code>/
          <code>opacity</code> animations (&lt; 8 KB total asset footprint vs 100 KB budget).
        </p>
      </header>

      {/* Interactive Main Stage */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stage Canvas */}
        <div className="lg:col-span-5 bg-white border border-[#e7e0d8] rounded-2xl p-6 shadow-sm flex flex-col items-center justify-between space-y-6">
          <div className="w-full flex items-center justify-between text-xs">
            <span className="font-mono font-bold text-stone-500 uppercase">
              State: <span className="text-[#5c3d2e]">{activeState}</span>
            </span>
            <span
              className={cn(
                "px-2 py-0.5 rounded font-mono text-[11px] font-semibold border",
                animStatus.active
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-amber-50 text-amber-900 border-amber-200"
              )}
            >
              {animStatus.active ? "GPU Anim Active" : `Paused (${animStatus.reason})`}
            </span>
          </div>

          {/* Showcase Backdrop */}
          <div className="w-full min-h-[220px] rounded-xl bg-[#f5f0ea] border border-[#e7e0d8] flex flex-col items-center justify-center p-6 relative">
            <QuantaCharacter
              state={activeState}
              size={size}
              audioAmplitude={activeState === "speaking" ? amplitude : undefined}
              isStreamingText={activeState === "speaking" && isStreamingText}
              isActive={isChatOpen}
              forcePaused={forcePaused}
              forceReducedMotion={forceReducedMotion}
              onStatusChange={setAnimStatus}
            />
            <span className="mt-3 text-[11px] text-[#78716c] font-mono">
              {currentMeta.labelEn} &bull; {currentMeta.labelTa}
            </span>
          </div>

          {/* Screen reader live region preview */}
          <div className="w-full space-y-2 text-xs">
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-stone-700">
                  ARIA Live Region Output (Character SVG is aria-hidden):
                </span>
                <span className="text-[10px] font-mono text-stone-500">
                  aria-live=&quot;polite&quot;
                </span>
              </div>
              <p className="text-stone-900 font-tamil">{liveAnnouncement}</p>
            </div>

            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
              <span className="font-semibold text-stone-700 block">
                {forceReducedMotion ? "Static Reduced-Motion Pose:" : "Active CSS Motion:"}
              </span>
              <p className="text-stone-600">
                {forceReducedMotion ? currentMeta.reducedMotionPose : currentMeta.motionDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* 9-State Switcher */}
          <div className="bg-white border border-[#e7e0d8] rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-[#5c3d2e] uppercase tracking-wider">
              1. Trigger All 9 Character States
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {ALL_STATES.map((st) => {
                const meta = QUANTA_STATES_META[st];
                const isSelected = activeState === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setActiveState(st)}
                    className={cn(
                      "px-3 py-2.5 rounded-lg border text-left transition",
                      isSelected
                        ? "bg-[#5c3d2e] text-white border-[#5c3d2e] shadow-xs"
                        : "bg-[#fdfaf6] text-[#1c1917] border-[#e7e0d8] hover:border-[#5c3d2e]"
                    )}
                  >
                    <div className="text-xs font-bold">{meta.labelEn}</div>
                    <div
                      className={cn(
                        "text-[11px] font-tamil",
                        isSelected ? "text-amber-200" : "text-[#78716c]"
                      )}
                    >
                      {meta.labelTa}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Speaking Amplitude & Streaming Controls */}
          <div className="bg-white border border-[#e7e0d8] rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-[#5c3d2e] uppercase tracking-wider">
              2. Speaking Sync Controls (Audio Amplitude or Text Stream)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="amp-slider" className="font-semibold text-stone-700">
                    Audio Amplitude (Mic / TTS):
                  </label>
                  <span className="font-mono font-bold text-[#5c3d2e]">{amplitude.toFixed(2)}</span>
                </div>
                <input
                  id="amp-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={amplitude}
                  onChange={(e) => {
                    setAmplitude(Number(e.target.value));
                    if (activeState !== "speaking") setActiveState("speaking");
                  }}
                  className="w-full accent-[#5c3d2e]"
                />
                <p className="text-[11px] text-stone-500">
                  Set &gt; 0 to drive lower beak rotation proportionally; 0 uses streaming rhythm.
                </p>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isStreamingText}
                    onChange={(e) => {
                      setIsStreamingText(e.target.checked);
                      if (e.target.checked && activeState !== "speaking") {
                        setActiveState("speaking");
                      }
                    }}
                    className="w-4 h-4 accent-[#5c3d2e]"
                  />
                  <span>Simulate Text Streaming Cadence</span>
                </label>

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs text-stone-600 font-medium">Size:</span>
                  {(["sm", "md", "lg", "xl"] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSize(sz)}
                      className={cn(
                        "px-2.5 py-1 text-xs rounded border font-mono uppercase",
                        size === sz
                          ? "bg-[#5c3d2e] text-white border-[#5c3d2e]"
                          : "bg-stone-50 text-stone-700 border-stone-200"
                      )}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Performance & Accessibility Pause Switches */}
          <div className="bg-white border border-[#e7e0d8] rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-[#5c3d2e] uppercase tracking-wider">
              3. Performance, Pause &amp; Accessibility Verification
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-start gap-2.5 p-3 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={forceReducedMotion}
                  onChange={(e) => setForceReducedMotion(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#5c3d2e]"
                />
                <div>
                  <span className="font-bold text-stone-900 block">
                    Simulate prefers-reduced-motion
                  </span>
                  <span className="text-stone-500">
                    Stops all keyframes; displays static distinct pose for each state.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={forcePaused}
                  onChange={(e) => setForcePaused(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#5c3d2e]"
                />
                <div>
                  <span className="font-bold text-stone-900 block">
                    Simulate Off-Screen / Tab Hidden
                  </span>
                  <span className="text-stone-500">
                    Also auto-triggered via IntersectionObserver &amp; visibilitychange.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!isChatOpen}
                  onChange={(e) => setIsChatOpen(!e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#5c3d2e]"
                />
                <div>
                  <span className="font-bold text-stone-900 block">
                    Simulate Chat Drawer Closed
                  </span>
                  <span className="text-stone-500">
                    Pauses all animations whenever chat sheet is closed.
                  </span>
                </div>
              </label>

              <div className="flex items-center justify-between p-3 rounded-lg border border-stone-200 bg-stone-50">
                <div>
                  <span className="font-bold text-stone-900 block">
                    Permanent Mascot Preference
                  </span>
                  <span className="text-stone-500 font-mono text-[10px]">
                    localStorage: {isDismissed ? "dismissed" : "visible"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleDismissPreference}
                  className="px-2.5 py-1.5 rounded bg-stone-900 text-white font-semibold text-[11px] hover:bg-stone-700"
                >
                  {isDismissed ? "Restore" : "Dismiss"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All 9 States Contact Sheet */}
      <section className="space-y-3">
        <h2 className="text-lg font-serif font-bold text-[#5c3d2e]">
          All 9 States Side-by-Side Matrix
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
          {ALL_STATES.map((st) => {
            const meta = QUANTA_STATES_META[st];
            return (
              <button
                key={st}
                type="button"
                onClick={() => setActiveState(st)}
                className={cn(
                  "p-3 rounded-xl border bg-white flex flex-col items-center text-center transition hover:border-[#5c3d2e]",
                  activeState === st
                    ? "border-[#5c3d2e] ring-2 ring-[#5c3d2e]/20"
                    : "border-[#e7e0d8]"
                )}
              >
                <QuantaCharacter
                  state={st}
                  size="lg"
                  isStreamingText={st === "speaking"}
                  forcePaused={forcePaused}
                  forceReducedMotion={forceReducedMotion}
                  className="w-16 h-16"
                />
                <span className="text-xs font-bold text-stone-900 mt-1">{meta.labelEn}</span>
                <span className="text-[10px] text-stone-500 font-tamil">{meta.labelTa}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Draft Welcome Greetings for Native Tamil Review */}
      <section className="bg-white border border-[#e7e0d8] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-serif font-bold text-[#5c3d2e]">
            Welcome Interaction Copy — Flagged for Native Tamil Review
          </h2>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
            Opened by user only • Never auto-speaks
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(["ta", "tanglish", "en"] as const).map((langKey) => {
            const g = QUANTA_DRAFT_GREETINGS[langKey];
            return (
              <div
                key={langKey}
                className="p-4 rounded-xl bg-[#fdfaf6] border border-[#e7e0d8] space-y-2"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#b8860b] block">
                  {g.label}
                </span>
                <p className="text-sm text-[#1c1917] font-tamil leading-relaxed">
                  &ldquo;{g.text}&rdquo;
                </p>
                <p className="text-[11px] text-[#78716c] italic border-t border-[#e7e0d8] pt-2">
                  AI Disclosure: {g.disclosure}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Illustrator Deliverable & SVG Rig Specification */}
      <section className="bg-white border border-[#e7e0d8] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-serif font-bold text-[#5c3d2e]">
            Illustrator Handoff &amp; SVG Layer Specification
          </h2>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
            Current Footprint: ~7.2 KB SVG+CSS (Budget: &lt; 100 KB)
          </span>
        </div>

        <p className="text-xs text-[#78716c]">
          Our CSS transform rig targets specific SVG group IDs (`viewBox=&quot;0 0 120 120&quot;`).
          When delivering refined vector artwork, supply a clean optimized SVG matching these exact
          layer names and pivot coordinates:
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
                <th className="p-2.5">SVG Layer ID</th>
                <th className="p-2.5">Target Role &amp; Pivot (`transform-origin`)</th>
                <th className="p-2.5">Recommended Palette</th>
                <th className="p-2.5">Animated States</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              <tr>
                <td className="p-2.5 font-mono font-bold text-[#5c3d2e]">#quanta-mic-ring-layer</td>
                <td className="p-2.5">Concentric ring behind head (`60px 52px`)</td>
                <td className="p-2.5">Brass `#B8860B`, stroke 2.5px</td>
                <td className="p-2.5">listening</td>
              </tr>
              <tr>
                <td className="p-2.5 font-mono font-bold text-[#5c3d2e]">#quanta-body-rig</td>
                <td className="p-2.5">Root body group anchored at perch (`60px 92px`)</td>
                <td className="p-2.5">Container group</td>
                <td className="p-2.5">thinking, happy</td>
              </tr>
              <tr>
                <td className="p-2.5 font-mono font-bold text-[#5c3d2e]">
                  #quanta-torso &amp; #quanta-tail
                </td>
                <td className="p-2.5">Lower body, teak breast shield &amp; tail feathers</td>
                <td className="p-2.5">Sage `#3D6B4F`, Teak `#5C3D2E`, Ivory `#FDFAF6`</td>
                <td className="p-2.5">Inherits body rig</td>
              </tr>
              <tr>
                <td className="p-2.5 font-mono font-bold text-[#5c3d2e]">
                  #quanta-wing-left / #quanta-wing-right
                </td>
                <td className="p-2.5">Shoulder pivots (`38px 60px` / `82px 60px`)</td>
                <td className="p-2.5">Deep Sage `#2F543D` + Brass `#B8860B` trim</td>
                <td className="p-2.5">greeting, explaining, goodbye, error</td>
              </tr>
              <tr>
                <td className="p-2.5 font-mono font-bold text-[#5c3d2e]">
                  #quanta-head-rig &amp; #quanta-crest
                </td>
                <td className="p-2.5">Head &amp; crown crest anchored at neck (`60px 52px`)</td>
                <td className="p-2.5">Sage `#3D6B4F`, Ivory mask `#FDFAF6`</td>
                <td className="p-2.5">listening, greeting, thinking, error</td>
              </tr>
              <tr>
                <td className="p-2.5 font-mono font-bold text-[#5c3d2e]">#quanta-eyelids</td>
                <td className="p-2.5">Eyes &amp; highlights scaled at `60px 38px` (`scaleY`)</td>
                <td className="p-2.5">Charcoal `#1C1917` + Ivory dot `#FDFAF6`</td>
                <td className="p-2.5">idle (slow blink)</td>
              </tr>
              <tr>
                <td className="p-2.5 font-mono font-bold text-[#5c3d2e]">
                  #quanta-beak-lower / #quanta-beak-upper
                </td>
                <td className="p-2.5">Lower jaw hinged at `60px 48px` (`rotate`)</td>
                <td className="p-2.5">Brass `#B8860B` &amp; `#8C6208`</td>
                <td className="p-2.5">speaking (amplitude/stream sync)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
