import { cn } from "@/lib/utils";
import Image, { type ImageProps, type StaticImageData } from "next/image";

type AspectRatio = "1/1" | "4/3" | "16/9" | "3/2" | "2/3";

type ResponsiveImageProps = Omit<Partial<ImageProps>, "alt" | "src"> & {
  /** Alt text is strictly required for accessibility */
  alt: string;
  /** Image source is optional when displaying a placeholder */
  src?: string | StaticImageData;
  aspectRatio?: AspectRatio;
  /** Label shown if placeholder */
  placeholderLabel?: string;
  isPlaceholder?: boolean;
  containerClassName?: string;
};

const aspectStyles: Record<AspectRatio, string> = {
  "1/1": "aspect-square",
  "4/3": "aspect-[4/3]",
  "16/9": "aspect-[16/9]",
  "3/2": "aspect-[3/2]",
  "2/3": "aspect-[2/3]",
};

/**
 * Mobile-first responsive image container with:
 * - Fixed aspect-ratio box (zero layout shift / CLS)
 * - Warm blurred placeholder state
 * - Default lazy loading and responsive sizing
 * - Verified alt text enforcement
 */
export function ResponsiveImage({
  src,
  alt,
  aspectRatio = "4/3",
  isPlaceholder = false,
  placeholderLabel = "Sample project (placeholder)",
  containerClassName,
  className,
  priority = false,
  ...props
}: ResponsiveImageProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-surface-muted",
        aspectStyles[aspectRatio],
        containerClassName
      )}
    >
      {isPlaceholder || !src ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-text-muted">
          <svg
            className="mb-2 h-10 w-10 opacity-30 text-primary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span className="text-xs font-medium text-text-muted/80">{placeholderLabel}</span>
          <span className="mt-0.5 text-[10px] text-text-muted/60">
            30 Years Experience • Kavi Interiors
          </span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          loading={priority ? undefined : "lazy"}
          priority={priority}
          className={cn(
            "object-cover transition-transform duration-200 group-hover:scale-102",
            className
          )}
          {...props}
        />
      )}
    </div>
  );
}
