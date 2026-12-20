import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** Show the full name or just "Kavi" */
  variant?: "full" | "short";
};

/**
 * Placeholder logo wordmark.
 * Replace with the real logo file when available.
 *
 * @see PLACEHOLDERS.md — Logo is a confirmed placeholder.
 */
export function Logo({ className, variant = "full" }: LogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1 font-bold tracking-tight text-primary select-none",
        className
      )}
      aria-label="Kavi Interior Designer"
    >
      <span className="text-accent">Kavi</span>
      {variant === "full" && <span className="font-semibold text-text">Interior Designer</span>}
    </span>
  );
}
