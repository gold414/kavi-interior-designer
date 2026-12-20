import { SEED_PROJECTS } from "@/lib/seed-projects";
import type { ProjectWithDetails, ProjectFilterOptions } from "@/db/schema/projects";

/**
 * Hard Rule:
 * Unpublished projects or projects without explicit client consent MUST NEVER be returned publicly.
 */
function isPubliclyAccessible(project: ProjectWithDetails): boolean {
  return project.isPublished === true && project.hasClientPermission === true;
}

/**
 * Retrieves all publicly approved projects with optional URL-driven filters and pagination.
 */
export function getPublicProjects(options?: ProjectFilterOptions): {
  projects: ProjectWithDetails[];
  total: number;
  hasMore: boolean;
  page: number;
  totalPages: number;
} {
  const page = Math.max(1, options?.page || 1);
  const limit = Math.max(1, options?.limit || 6);

  // 1. Strictly filter by publication & permission first
  let filtered = SEED_PROJECTS.filter(isPubliclyAccessible);

  // 2. Filter by service if specified
  if (options?.service && options.service !== "all") {
    filtered = filtered.filter((p) => p.serviceIds.includes(options.service as string));
  }

  // 3. Filter by property type if specified
  if (options?.propertyType && options.propertyType !== "all") {
    filtered = filtered.filter((p) => p.propertyType === options.propertyType);
  }

  // 4. Filter by city if specified
  if (options?.city && options.city !== "all") {
    const targetCity = options.city.toLowerCase().trim();
    filtered = filtered.filter((p) => p.city.toLowerCase() === targetCity);
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const offset = (page - 1) * limit;
  const paginatedProjects = filtered.slice(offset, offset + limit);
  const hasMore = offset + paginatedProjects.length < total;

  return {
    projects: paginatedProjects,
    total,
    hasMore,
    page,
    totalPages,
  };
}

/**
 * Retrieves a single public project by its slug.
 * Returns null if not found, unpublished, or missing client permission.
 */
export function getPublicProjectBySlug(slug: string): ProjectWithDetails | null {
  const project = SEED_PROJECTS.find((p) => p.slug === slug && isPubliclyAccessible(p));
  return project || null;
}

/**
 * Returns related public projects matching the current project's service or city.
 */
export function getRelatedProjects(
  currentSlug: string,
  serviceIds: string[],
  city: string,
  limit = 3
): ProjectWithDetails[] {
  const publicProjects = SEED_PROJECTS.filter(
    (p) => isPubliclyAccessible(p) && p.slug !== currentSlug
  );

  // Prioritize matching services, then matching city
  const sorted = [...publicProjects].sort((a, b) => {
    const aServiceMatch = a.serviceIds.some((s) => serviceIds.includes(s)) ? 1 : 0;
    const bServiceMatch = b.serviceIds.some((s) => serviceIds.includes(s)) ? 1 : 0;
    if (aServiceMatch !== bServiceMatch) {
      return bServiceMatch - aServiceMatch;
    }
    const aCityMatch = a.city.toLowerCase() === city.toLowerCase() ? 1 : 0;
    const bCityMatch = b.city.toLowerCase() === city.toLowerCase() ? 1 : 0;
    return bCityMatch - aCityMatch;
  });

  return sorted.slice(0, limit);
}

/**
 * Retrieves all public slugs for generateStaticParams.
 */
export function getAllPublicProjectSlugs(): string[] {
  return SEED_PROJECTS.filter(isPubliclyAccessible).map((p) => p.slug);
}

export {
  getAdminProjectsList,
  getAdminProjectById as getAdminProjectDetailsById,
} from "./admin-projects";

/**
 * Admin helper: returns all projects for the admin dashboard.
 */
export function getAllAdminProjects(): ProjectWithDetails[] {
  return [...SEED_PROJECTS];
}

/**
 * Admin helper: retrieves a single project by ID regardless of publication status.
 */
export function getAdminProjectById(id: string): ProjectWithDetails | null {
  return SEED_PROJECTS.find((p) => p.id === id) || null;
}
