"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import type { ProjectImage } from "@/db/schema/projects";
import { cn } from "@/lib/utils";

type ProjectGalleryLightboxProps = {
  images: ProjectImage[];
  locale: string;
  projectTitle: string;
};

export function ProjectGalleryLightbox({
  images,
  locale,
  projectTitle,
}: ProjectGalleryLightboxProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // Before/After comparison mode (if before/after images exist)
  const beforeImage = images.find((img) => img.isBeforeAfter && img.beforeOrAfterType === "before");
  const afterImage = images.find((img) => img.isBeforeAfter && img.beforeOrAfterType === "after");
  const hasBeforeAfter = Boolean(beforeImage && afterImage);
  const [beforeAfterMode, setBeforeAfterMode] = useState<"after" | "before">("after");

  const isTa = locale === "ta";
  const activeImage = images[selectedIndex] || images[0];

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isLightboxOpen) return;
      if (e.key === "Escape") {
        setIsLightboxOpen(false);
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, handleNext, handlePrev]);

  // Mobile Touch Swipe Handling
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    // Minimum swipe threshold 50px
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        handleNext(); // Swiped left -> next
      } else {
        handlePrev(); // Swiped right -> prev
      }
    }
    setTouchStartX(null);
  };

  return (
    <div className="space-y-4">
      {/* Optional Before/After Toggle Pill */}
      {hasBeforeAfter && (
        <div className="flex items-center justify-between p-3 rounded-xl border border-brass/30 bg-surface-muted/50">
          <span className="text-xs font-semibold text-text">
            {isTa ? "பணிகளுக்கு முன் / பின் ஒப்பீடு:" : "Before / After Transformation:"}
          </span>
          <div className="inline-flex rounded-lg border border-border bg-surface p-1">
            <button
              type="button"
              onClick={() => {
                setBeforeAfterMode("before");
                const bIdx = images.findIndex((img) => img.id === beforeImage?.id);
                if (bIdx !== -1) setSelectedIndex(bIdx);
              }}
              className={cn(
                "min-h-9 px-3 py-1 text-xs font-semibold rounded-md transition-colors",
                beforeAfterMode === "before"
                  ? "bg-primary text-white shadow-xs"
                  : "text-text-muted hover:text-text"
              )}
            >
              {isTa ? "முன் (Before)" : "Before Site Visit"}
            </button>
            <button
              type="button"
              onClick={() => {
                setBeforeAfterMode("after");
                const aIdx = images.findIndex((img) => img.id === afterImage?.id);
                if (aIdx !== -1) setSelectedIndex(aIdx);
              }}
              className={cn(
                "min-h-9 px-3 py-1 text-xs font-semibold rounded-md transition-colors",
                beforeAfterMode === "after"
                  ? "bg-accent text-primary shadow-xs"
                  : "text-text-muted hover:text-text"
              )}
            >
              {isTa ? "பின் (After)" : "After Handover"}
            </button>
          </div>
        </div>
      )}

      {/* Main Image Stage */}
      <div
        className="relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden border border-border bg-stone-900 shadow-card select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {activeImage.url ? (
          <Image
            src={activeImage.url}
            alt={activeImage.altText}
            fill
            sizes="(max-width: 1024px) 100vw, 70vw"
            className="object-cover"
            priority
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-text-muted">
            <svg
              className="h-16 w-16 mb-3 opacity-30 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
              />
            </svg>
            <Badge variant="outline" className="bg-surface/90 text-xs mb-2">
              Sample project (placeholder)
            </Badge>
            <p className="text-sm font-semibold text-text max-w-md">{activeImage.altText}</p>
            <p className="text-xs text-text-muted mt-1">
              {isTa ? activeImage.captionTa : activeImage.caption}
            </p>
          </div>
        )}

        {/* Placeholder Badge overlay */}
        <div className="absolute bottom-3 right-3 z-10">
          <span className="bg-black/65 text-white border border-white/20 text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
            Sample project (placeholder)
          </span>
        </div>

        {/* Counter Badge */}
        <div className="absolute top-4 left-4 z-10">
          <span className="inline-flex items-center rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            {selectedIndex + 1} / {images.length}
          </span>
        </div>

        {/* Expand / Lightbox Button */}
        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs hover:bg-black/80 transition-colors"
          aria-label="Expand image fullscreen"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
            />
          </svg>
        </button>

        {/* Previous Button */}
        <button
          type="button"
          onClick={handlePrev}
          className="absolute left-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs hover:bg-black/70 transition-colors focus-visible:outline-none"
          aria-label="Previous image"
        >
          ‹
        </button>

        {/* Next Button */}
        <button
          type="button"
          onClick={handleNext}
          className="absolute right-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs hover:bg-black/70 transition-colors focus-visible:outline-none"
          aria-label="Next image"
        >
          ›
        </button>
      </div>

      {/* Caption strip */}
      <div className="p-3 rounded-xl border border-border bg-surface text-center">
        <p className="text-xs sm:text-sm font-medium text-text">
          {isTa ? activeImage.captionTa : activeImage.caption}
        </p>
      </div>

      {/* Thumbnail Navigation Strip */}
      {images.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {images.map((img, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={cn(
                  "relative h-16 w-24 shrink-0 rounded-lg overflow-hidden border-2 transition-all duration-150 cursor-pointer",
                  isSelected
                    ? "border-primary shadow-xs ring-2 ring-primary/20 scale-102"
                    : "border-border opacity-70 hover:opacity-100"
                )}
                aria-label={`Thumbnail ${idx + 1}`}
              >
                {img.url ? (
                  <div className="relative w-full h-full">
                    <Image
                      src={img.url}
                      alt={img.altText}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                    {img.beforeOrAfterType && (
                      <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[8px] uppercase font-bold px-1 rounded z-10">
                        {img.beforeOrAfterType}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-surface-muted flex flex-col items-center justify-center p-1 text-[9px] text-center text-text-muted">
                    <span className="font-semibold line-clamp-1">{idx + 1}</span>
                    {img.beforeOrAfterType && (
                      <span className="text-[8px] uppercase text-accent font-bold">
                        {img.beforeOrAfterType}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/95 p-4 sm:p-8 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Image Lightbox"
        >
          {/* Header Bar */}
          <div className="w-full flex items-center justify-between text-white pb-4 border-b border-white/10">
            <div className="space-y-0.5">
              <p className="text-sm font-bold font-serif">{projectTitle}</p>
              <p className="text-xs text-white/70">
                {selectedIndex + 1} / {images.length} •{" "}
                {isTa ? activeImage.captionTa : activeImage.caption}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              aria-label="Close fullscreen view"
            >
              ✕
            </button>
          </div>

          {/* Central Image View */}
          <div
            className="relative flex-1 w-full max-w-5xl my-4 flex items-center justify-center"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {activeImage.url ? (
              <div className="relative max-h-[75vh] max-w-full flex flex-col items-center justify-center">
                <Image
                  src={activeImage.url}
                  alt={activeImage.altText}
                  width={1200}
                  height={800}
                  className="max-h-[72vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
                  priority
                />
                <div className="mt-2 text-center text-white/80 text-xs">
                  <span className="bg-black/60 px-3 py-1 rounded-full border border-white/20 text-[11px]">
                    Sample project (placeholder) &bull; {activeImage.altText}
                  </span>
                </div>
              </div>
            ) : (
              <div className="relative w-full aspect-[16/10] max-h-[75vh] rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center justify-center p-8 text-center text-white">
                <svg
                  className="h-16 w-16 mb-3 opacity-40"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <Badge variant="outline" className="text-xs bg-black/40 text-white mb-2">
                  Sample project (placeholder)
                </Badge>
                <p className="text-sm font-semibold max-w-lg">{activeImage.altText}</p>
                <p className="text-xs text-white/70 mt-1">
                  {isTa ? activeImage.captionTa : activeImage.caption}
                </p>
              </div>
            )}

            {/* Previous Arrow */}
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 transition-colors"
              aria-label="Previous"
            >
              ‹
            </button>

            {/* Next Arrow */}
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 transition-colors"
              aria-label="Next"
            >
              ›
            </button>
          </div>

          {/* Footer Controls */}
          <div className="w-full flex items-center justify-center gap-2 pt-2">
            <span className="text-xs text-white/60">
              {isTa
                ? "விசைப்பலகை அம்பு குறிகளை (← / →) அல்லது தொடுதிரையை ஸ்வைப் செய்யவும்"
                : "Use keyboard arrows (← / →) or swipe on mobile"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
