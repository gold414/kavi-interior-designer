"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { QuantaState } from "@/lib/ai/greetings";
import { cn } from "@/lib/utils";

export interface QuantaAnimationStatus {
  active: boolean;
  reason: "active" | "offscreen" | "tab_hidden" | "chat_closed" | "reduced_motion" | "manual_pause";
}

export interface QuantaCharacterProps {
  /** Current behavioural state of Quanta */
  state: QuantaState;
  /** Size preset matching avatar and showcase layouts */
  size?: "sm" | "md" | "lg" | "xl";
  /** Optional audio amplitude (0.0 to 1.0) during speaking state */
  audioAmplitude?: number;
  /** Indicates text tokens are actively streaming during speaking state */
  isStreamingText?: boolean;
  /** False when container UI (e.g. chat drawer) is closed */
  isActive?: boolean;
  /** Testing override to pause animation */
  forcePaused?: boolean;
  /** Testing override to preview static reduced-motion poses */
  forceReducedMotion?: boolean;
  /** Optional status listener for internal inspection tools */
  onStatusChange?: (status: QuantaAnimationStatus) => void;
  className?: string;
}

const SIZE_MAP = {
  sm: "w-10 h-10",
  md: "w-12 h-12",
  lg: "w-20 h-20",
  xl: "w-36 h-36 sm:w-44 sm:h-44",
};

function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

function getVisibilitySnapshot() {
  return typeof document === "undefined" ? true : document.visibilityState === "visible";
}

function subscribeReducedMotion(cb: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Quanta — Stylised geometric parrot companion (obviously non-human AI assistant).
 * Zero external animation libraries (< 8 KB total asset footprint).
 * All motion uses GPU-composited CSS transform/opacity and pauses automatically
 * when off-screen, tab-hidden, closed, or under prefers-reduced-motion.
 */
export function QuantaCharacter({
  state,
  size = "md",
  audioAmplitude,
  isStreamingText = false,
  isActive = true,
  forcePaused = false,
  forceReducedMotion = false,
  onStatusChange,
  className,
}: QuantaCharacterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInViewport, setIsInViewport] = useState(true);

  const isTabVisible = useSyncExternalStore(subscribeVisibility, getVisibilitySnapshot, () => true);

  const systemReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInViewport(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const effectiveReducedMotion = systemReducedMotion || forceReducedMotion;

  let status: QuantaAnimationStatus;
  if (effectiveReducedMotion) {
    status = { active: false, reason: "reduced_motion" };
  } else if (forcePaused) {
    status = { active: false, reason: "manual_pause" };
  } else if (!isActive) {
    status = { active: false, reason: "chat_closed" };
  } else if (!isTabVisible) {
    status = { active: false, reason: "tab_hidden" };
  } else if (!isInViewport) {
    status = { active: false, reason: "offscreen" };
  } else {
    status = { active: true, reason: "active" };
  }

  useEffect(() => {
    onStatusChange?.(status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status.active, status.reason]);

  // Clamp optional audio amplitude into smooth lower-beak angle (0 to 20 deg)
  const hasAmplitude =
    state === "speaking" &&
    status.active &&
    typeof audioAmplitude === "number" &&
    audioAmplitude > 0;
  const clampedAmp = hasAmplitude ? Math.min(1, Math.max(0, audioAmplitude!)) : 0;
  const beakAngle = hasAmplitude ? Math.round(clampedAmp * 20) : undefined;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-quanta-state={state}
      data-quanta-animate={status.active ? "true" : "false"}
      data-quanta-streaming={
        state === "speaking" && status.active && !hasAmplitude && isStreamingText ? "true" : "false"
      }
      className={cn(
        "quanta-root relative inline-flex items-center justify-center select-none shrink-0",
        SIZE_MAP[size],
        className
      )}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        {/* Layer 1: Concentric Listening Mic Ring (transform & opacity only) */}
        <g id="quanta-mic-ring-layer">
          <circle
            cx="60"
            cy="52"
            r="36"
            stroke="#B8860B"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            style={{ transformOrigin: "60px 52px" }}
            className="quanta-mic-ring quanta-mic-ring-static opacity-0 transition-opacity duration-200"
          />
        </g>

        {/* Layer 2: Root Body Rig (handles bob / hop / breath) */}
        <g
          id="quanta-body-rig"
          style={{ transformOrigin: "60px 92px" }}
          className="quanta-body-rig transition-transform duration-200"
        >
          {/* Layer 2a: Tail Feathers (Teak & Brass Geometric Silhouette) */}
          <g id="quanta-tail" style={{ transformOrigin: "60px 92px" }}>
            <path d="M51 94 L45 113 L56 105 Z" fill="#5C3D2E" />
            <path d="M59 95 L60 116 L67 104 Z" fill="#3D6B4F" />
            <path d="M64 94 L72 111 L69 97 Z" fill="#B8860B" />
          </g>

          {/* Layer 2b: Perch Accent Bar */}
          <path
            d="M42 98 Q60 101 78 98"
            stroke="#5C3D2E"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.45"
          />

          {/* Layer 2c: Sculpted Geometric Torso */}
          <g id="quanta-torso">
            {/* Primary Sage Craft Plumage */}
            <path
              d="M36 62 C36 48 84 48 84 62 C84 82 72 97 60 97 C48 97 36 82 36 62 Z"
              fill="#3D6B4F"
            />
            {/* Warm Teak Collar / Breast Shield */}
            <path
              d="M44 59 C44 53 76 53 76 59 C76 74 68 88 60 88 C52 88 44 74 44 59 Z"
              fill="#5C3D2E"
            />
            {/* Minimal Architectural Brass Plastron */}
            <path
              d="M52 63 C52 60 68 60 68 63 C68 74 64 83 60 83 C56 83 52 74 52 63 Z"
              fill="#FDFAF6"
              opacity="0.92"
            />
            <path d="M57 68 L60 76 L63 68 Z" fill="#B8860B" />
          </g>

          {/* Layer 2d: Articulated Wing Group (Error Shrug Lift + Left/Right Independent Motion) */}
          <g
            id="quanta-wings-group"
            style={{ transformOrigin: "60px 66px" }}
            className="quanta-wings-group transition-transform duration-200"
          >
            {/* Left Wing */}
            <g
              id="quanta-wing-left"
              style={{ transformOrigin: "38px 60px" }}
              className="quanta-wing-left transition-transform duration-200"
            >
              <path d="M38 56 C27 60 25 77 37 86 C41 80 42 66 38 56 Z" fill="#2F543D" />
              <path
                d="M35 64 C30 68 30 76 36 81"
                stroke="#B8860B"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </g>

            {/* Right Wing (Greeting, Explaining, Goodbye Gesture Wing) */}
            <g
              id="quanta-wing-right"
              style={{ transformOrigin: "82px 60px" }}
              className="quanta-wing-right transition-transform duration-200"
            >
              <path d="M82 56 C93 60 95 77 83 86 C79 80 78 66 82 56 Z" fill="#2F543D" />
              <path
                d="M85 64 C90 68 90 76 84 81"
                stroke="#B8860B"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* Layer 3: Head Rig (Neck Pivot for Listening Tilt, Greeting & Thinking Poise) */}
          <g
            id="quanta-head-rig"
            style={{ transformOrigin: "60px 52px" }}
            className="quanta-head-rig transition-transform duration-200"
          >
            {/* Geometric Crown Crest (Brass + Teak) */}
            <g id="quanta-crest">
              <path d="M55 23 C53 15 60 11 63 18 L58 24 Z" fill="#B8860B" />
              <path d="M60 22 C62 15 68 15 67 22 L62 24 Z" fill="#5C3D2E" />
            </g>

            {/* Head Silhouette */}
            <g id="quanta-head">
              <circle cx="60" cy="40" r="19" fill="#3D6B4F" />
              {/* Warm Ivory Architectural Facial Mask */}
              <path
                d="M44 39 C44 31 54 28 60 32 C66 28 76 31 76 39 C76 47 68 53 60 53 C52 53 44 47 44 39 Z"
                fill="#FDFAF6"
              />
            </g>

            {/* Eyes + Eyelid Blink Rig (scaleY transform only) */}
            <g
              id="quanta-eyelids"
              style={{ transformOrigin: "60px 38px" }}
              className="quanta-eyelids"
            >
              {/* Left Eye */}
              <g id="quanta-eye-left">
                <circle cx="51" cy="38" r="2.8" fill="#1C1917" />
                <circle cx="51.9" cy="37.1" r="0.9" fill="#FDFAF6" />
              </g>
              {/* Right Eye */}
              <g id="quanta-eye-right">
                <circle cx="69" cy="38" r="2.8" fill="#1C1917" />
                <circle cx="69.9" cy="37.1" r="0.9" fill="#FDFAF6" />
              </g>
            </g>

            {/* Articulated Beak Rig */}
            <g id="quanta-beak">
              {/* Lower Articulated Beak */}
              <g
                id="quanta-beak-lower"
                style={{
                  transformOrigin: "60px 48px",
                  ...(beakAngle !== undefined
                    ? { transform: `rotate(${beakAngle}deg)`, transition: "transform 60ms linear" }
                    : {}),
                }}
                className="quanta-beak-lower"
              >
                <path d="M56 48 Q60 56 64 48 Z" fill="#8C6208" />
              </g>
              {/* Upper Curved Brass Beak */}
              <g id="quanta-beak-upper">
                <path
                  d="M54 43 C54 39 66 39 66 43 C66 48 61 52 60 53 C59 52 54 48 54 43 Z"
                  fill="#B8860B"
                />
                {/* Subtle Ridge Highlight */}
                <path
                  d="M57 42.5 Q60 40.5 63 42.5"
                  stroke="#FDE68A"
                  strokeWidth="1"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
