"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { captureAttributionOnLoad, track } from "@/lib/analytics";

/**
 * Lightweight zero-dependency field analytics & Core Web Vitals reporter.
 * - Captures first-touch UTM & external referrer into sessionStorage
 * - Tracks anonymized page_view events on navigation
 * - Observes real field LCP, CLS, FCP, and TTFB via standard PerformanceObserver
 */
export function TelemetryTracker() {
  const pathname = usePathname();
  const vitalsReportedRef = useRef<Set<string>>(new Set());

  // Track page views + capture UTM attribution on mount/navigation
  useEffect(() => {
    captureAttributionOnLoad();
    track("page_view", { path: pathname });
  }, [pathname]);

  // Core Web Vitals Field Monitoring (zero external libraries)
  useEffect(() => {
    if (typeof window === "undefined" || typeof PerformanceObserver === "undefined") return;

    const sendMetric = (
      name: string,
      value: number,
      rating: "good" | "needs-improvement" | "poor"
    ) => {
      if (vitalsReportedRef.current.has(name)) return;
      vitalsReportedRef.current.add(name);
      track("web_vital", {
        metric: name,
        value: Math.round(name === "CLS" ? value * 1000 : value) / (name === "CLS" ? 1000 : 1),
        rating,
      });
    };

    // TTFB from Navigation Timing
    try {
      const navEntry = performance.getEntriesByType("navigation")[0] as
        PerformanceNavigationTiming | undefined;
      if (navEntry && navEntry.responseStart > 0) {
        const ttfb = navEntry.responseStart;
        sendMetric(
          "TTFB",
          ttfb,
          ttfb <= 800 ? "good" : ttfb <= 1800 ? "needs-improvement" : "poor"
        );
      }
    } catch {
      // Ignore unsupported environments
    }

    const observers: PerformanceObserver[] = [];

    // LCP Observer
    let latestLcp = 0;
    try {
      const lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) latestLcp = last.startTime;
      });
      lcpObs.observe({ type: "largest-contentful-paint", buffered: true });
      observers.push(lcpObs);
    } catch {
      // Ignore
    }

    // FCP Observer
    try {
      const fcpObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === "first-contentful-paint") {
            const val = entry.startTime;
            sendMetric(
              "FCP",
              val,
              val <= 1800 ? "good" : val <= 3000 ? "needs-improvement" : "poor"
            );
          }
        }
      });
      fcpObs.observe({ type: "paint", buffered: true });
      observers.push(fcpObs);
    } catch {
      // Ignore
    }

    // CLS Observer
    let clsScore = 0;
    try {
      const clsObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const layoutShift = entry as PerformanceEntry & {
            hadRecentInput?: boolean;
            value?: number;
          };
          if (!layoutShift.hadRecentInput && typeof layoutShift.value === "number") {
            clsScore += layoutShift.value;
          }
        }
      });
      clsObs.observe({ type: "layout-shift", buffered: true });
      observers.push(clsObs);
    } catch {
      // Ignore
    }

    const flushOnHide = () => {
      if (document.visibilityState === "hidden") {
        if (latestLcp > 0) {
          sendMetric(
            "LCP",
            latestLcp,
            latestLcp <= 2500 ? "good" : latestLcp <= 4000 ? "needs-improvement" : "poor"
          );
        }
        sendMetric(
          "CLS",
          clsScore,
          clsScore <= 0.1 ? "good" : clsScore <= 0.25 ? "needs-improvement" : "poor"
        );
      }
    };

    document.addEventListener("visibilitychange", flushOnHide);

    return () => {
      document.removeEventListener("visibilitychange", flushOnHide);
      observers.forEach((o) => o.disconnect());
    };
  }, []);

  return null;
}
