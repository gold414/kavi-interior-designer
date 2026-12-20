export type UserRole = "owner" | "manager" | "team";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
}

export interface SessionData {
  user: SessionUser;
  expiresAt: number; // Unix timestamp in ms
}

export type AdminResource =
  "leads" | "projects" | "quotations" | "price_rules" | "users" | "settings";
export type AdminAction = "view" | "create" | "update" | "delete";
