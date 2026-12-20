import { hashPassword } from "./password";
import type { SessionUser } from "./types";

export interface SystemUser extends SessionUser {
  passwordHash: string;
  active: boolean;
}

/**
 * Seed & fallback users available out-of-the-box for testing and dev environments.
 * Passwords can be overridden by environment variables.
 */
export const SYSTEM_USERS: SystemUser[] = [
  {
    id: "usr-owner-001",
    name: "Kavi (Proprietor)",
    email: "owner@kavi-interiors.com",
    role: "owner",
    phone: "+91 94432 00000",
    passwordHash: hashPassword(process.env.ADMIN_PASSWORD || "KaviInteriors@2026"),
    active: true,
  },
  {
    id: "usr-manager-002",
    name: "Sundar Raj (Site Manager)",
    email: "manager@kavi-interiors.com",
    role: "manager",
    phone: "+91 94432 00001",
    passwordHash: hashPassword(process.env.MANAGER_PASSWORD || "Manager@2026"),
    active: true,
  },
  {
    id: "usr-team-003",
    name: "Murugan (Lead Carpenter)",
    email: "team@kavi-interiors.com",
    role: "team",
    phone: "+91 94432 00002",
    passwordHash: hashPassword(process.env.TEAM_PASSWORD || "TeamWorker@2026"),
    active: true,
  },
];

export function findSystemUserByEmail(email: string): SystemUser | null {
  const cleanEmail = email.trim().toLowerCase();
  const user = SYSTEM_USERS.find((u) => u.email.toLowerCase() === cleanEmail && u.active);
  return user || null;
}
