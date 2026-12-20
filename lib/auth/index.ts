import { getSession, setSessionCookie, clearSessionCookie } from "./session";
import { verifyPassword } from "./password";
import { findSystemUserByEmail } from "./users";
import { checkLoginRateLimit, recordFailedLogin, resetLoginRateLimit } from "./rate-limit";
import type { SessionUser, SessionData } from "./types";

export * from "./types";
export * from "./password";
export * from "./session";
export * from "./rate-limit";
export * from "./permissions";

/**
 * Auth.js compatible auth() helper.
 * Retrieves current active session on server components or actions.
 */
export async function auth(): Promise<SessionData | null> {
  return getSession();
}

export interface SignInResult {
  success: boolean;
  error?: string;
  user?: SessionUser;
  lockoutRemainingSeconds?: number;
}

/**
 * Authenticates user credentials with rate limiting and sets the session cookie.
 */
export async function signIn(email: string, password: string): Promise<SignInResult> {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Check Rate Limit
  const rateLimit = checkLoginRateLimit(cleanEmail);
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: `Too many failed login attempts. Please wait ${rateLimit.lockoutRemainingSeconds} seconds before trying again.`,
      lockoutRemainingSeconds: rateLimit.lockoutRemainingSeconds,
    };
  }

  // 2. Lookup user in system/database
  const user = findSystemUserByEmail(cleanEmail);
  if (!user) {
    recordFailedLogin(cleanEmail);
    return {
      success: false,
      error: "Invalid email address or password.",
    };
  }

  // 3. Verify password hash using timing-safe comparison
  const isValid = verifyPassword(password, user.passwordHash);
  if (!isValid) {
    const failedResult = recordFailedLogin(cleanEmail);
    const warning =
      failedResult.remainingAttempts > 0
        ? ` (${failedResult.remainingAttempts} attempt(s) remaining)`
        : "";
    return {
      success: false,
      error: `Invalid email address or password.${warning}`,
      lockoutRemainingSeconds: failedResult.lockoutRemainingSeconds,
    };
  }

  // 4. Success — reset rate limiter and set secure session cookie
  resetLoginRateLimit(cleanEmail);

  const sessionUser: SessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
  };

  await setSessionCookie(sessionUser);

  return {
    success: true,
    user: sessionUser,
  };
}

/**
 * Signs out the current user and clears session cookies.
 */
export async function signOut(): Promise<void> {
  await clearSessionCookie();
}
