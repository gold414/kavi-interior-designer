import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
  /** Card style variant */
  variant?: "default" | "outlined";
  /** Make the card clickable with hover effect */
  interactive?: boolean;
};

/**
 * Base card container with shadow and rounded corners.
 */
export function Card({ children, className, variant = "default", interactive = false }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl overflow-hidden",
        variant === "default" && "bg-surface shadow-card",
        variant === "outlined" && "bg-surface border border-border",
        interactive && "transition-shadow duration-150 hover:shadow-md cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
}

type ServiceCardProps = {
  title: string;
  description: string;
  icon?: ReactNode;
  className?: string;
};

/**
 * Service card — displays a single service offering.
 * Used on the services section of the homepage and services page.
 */
export function ServiceCard({ title, description, icon, className }: ServiceCardProps) {
  return (
    <Card variant="outlined" interactive className={cn("p-6 space-y-3", className)}>
      {icon && (
        <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-text">{title}</h3>
      <p className="text-sm text-text-muted leading-relaxed">{description}</p>
    </Card>
  );
}

type ProjectCardProps = {
  title: string;
  category: string;
  /** Image alt text — REQUIRED for accessibility */
  imageAlt: string;
  /** Placeholder flag */
  isPlaceholder?: boolean;
  className?: string;
};

/**
 * Project card — displays a completed project in the gallery.
 * Shows a placeholder image area until real project photos are provided.
 *
 * @see PLACEHOLDERS.md — Project images are confirmed placeholders.
 */
export function ProjectCard({
  title,
  category,
  imageAlt,
  isPlaceholder = true,
  className,
}: ProjectCardProps) {
  return (
    <Card interactive className={cn("group", className)}>
      {/* Image area */}
      <div className="relative aspect-[4/3] bg-surface-muted overflow-hidden">
        {isPlaceholder ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-text-muted">
            <svg
              className="h-10 w-10 mb-2 opacity-40"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
              />
            </svg>
            <span className="text-xs">Sample project (placeholder)</span>
          </div>
        ) : (
          /* When real photos are added, replace with OptimizedImage */
          <div className="absolute inset-0 bg-surface-muted" role="img" aria-label={imageAlt} />
        )}
      </div>
      {/* Content */}
      <div className="p-4 space-y-1">
        <p className="text-xs font-medium text-accent uppercase tracking-wider">{category}</p>
        <h3 className="text-base font-semibold text-text group-hover:text-primary transition-colors duration-150">
          {title}
        </h3>
      </div>
    </Card>
  );
}
