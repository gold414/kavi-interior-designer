/**
 * Simple className merge utility.
 * Filters out falsy values and joins with space.
 * No external dependency needed for this.
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
