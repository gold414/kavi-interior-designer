import { redirect } from "next/navigation";
import { getSession } from "./session";
import type { UserRole, AdminResource, AdminAction, SessionUser } from "./types";

/**
 * Server-side Role-Based Access Control (RBAC) Matrix.
 * Enforced on EVERY action and route handler on the server.
 */
export function canAccess(role: UserRole, resource: AdminResource, action: AdminAction): boolean {
  if (role === "owner") {
    return true; // Owner has unrestricted access
  }

  if (role === "manager") {
    // Manager cannot alter price rules or manage other users
    if (
      resource === "price_rules" &&
      (action === "create" || action === "update" || action === "delete")
    ) {
      return false;
    }
    if (resource === "users") {
      return false;
    }
    if (resource === "settings" && action !== "view") {
      return false;
    }
    return true; // Can view/create/update leads, projects, quotations
  }

  if (role === "team") {
    // Team can ONLY view assigned projects and post progress updates
    if (resource === "projects" && (action === "view" || action === "update")) {
      return true;
    }
    return false; // Forbidden from leads, quotations, price rules, users, and settings
  }

  return false;
}

/**
 * Strictly asserts that the current request has an active session
 * and that the user's role satisfies the required roles.
 * Throws an Error or redirects to /admin/login.
 */
export async function requireAuth(allowedRoles?: UserRole[]): Promise<SessionUser> {
  const session = await getSession();

  if (!session || !session.user) {
    redirect("/admin/login");
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    throw new Error(
      `Forbidden: Your role (${session.user.role}) does not have permission to access this resource. Required: ${allowedRoles.join(", ")}.`
    );
  }

  return session.user;
}

export function isOwner(role: UserRole): boolean {
  return role === "owner";
}

export function isManagerOrAbove(role: UserRole): boolean {
  return role === "owner" || role === "manager";
}

/**
 * Server guard: asserts authenticated user object and validates role permissions.
 * Throws explicit Unauthorized or Forbidden errors.
 */
export function assertRolePermission(
  user: SessionUser | null | undefined,
  resource: AdminResource,
  action: AdminAction
): SessionUser {
  if (!user) {
    throw new Error("Unauthorized: Please sign in.");
  }

  if (!canAccess(user.role, resource, action)) {
    throw new Error(
      `Forbidden: Your role (${user.role}) does not have permission to perform this action on ${resource}.`
    );
  }

  return user;
}
