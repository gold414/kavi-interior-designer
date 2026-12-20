/**
 * In-memory sliding window rate limiter for login attempts.
 * Prevents credential stuffing and brute-force attacks.
 * Max 5 failed attempts per 15 minutes per identifier (email or IP).
 */

interface RateLimitRecord {
  attempts: number;
  firstAttemptAt: number;
  lockedUntil: number | null;
}

const loginAttempts = new Map<string, RateLimitRecord>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes lockout

export interface RateLimitResult {
  allowed: boolean;
  remainingAttempts: number;
  lockoutRemainingSeconds?: number;
}

export function checkLoginRateLimit(identifier: string): RateLimitResult {
  const cleanId = identifier.trim().toLowerCase();
  const now = Date.now();
  const record = loginAttempts.get(cleanId);

  if (!record) {
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  // Check if currently locked out
  if (record.lockedUntil && now < record.lockedUntil) {
    const remainingSeconds = Math.ceil((record.lockedUntil - now) / 1000);
    return {
      allowed: false,
      remainingAttempts: 0,
      lockoutRemainingSeconds: remainingSeconds,
    };
  }

  // Check if window has expired
  if (now - record.firstAttemptAt > WINDOW_MS) {
    loginAttempts.delete(cleanId);
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  // Within window
  if (record.attempts >= MAX_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_MS;
    return {
      allowed: false,
      remainingAttempts: 0,
      lockoutRemainingSeconds: Math.ceil(LOCKOUT_MS / 1000),
    };
  }

  return {
    allowed: true,
    remainingAttempts: MAX_ATTEMPTS - record.attempts,
  };
}

export function recordFailedLogin(identifier: string): RateLimitResult {
  const cleanId = identifier.trim().toLowerCase();
  const now = Date.now();
  let record = loginAttempts.get(cleanId);

  if (!record || now - record.firstAttemptAt > WINDOW_MS) {
    record = {
      attempts: 1,
      firstAttemptAt: now,
      lockedUntil: null,
    };
  } else {
    record.attempts += 1;
    if (record.attempts >= MAX_ATTEMPTS) {
      record.lockedUntil = now + LOCKOUT_MS;
    }
  }

  loginAttempts.set(cleanId, record);

  const remaining = Math.max(0, MAX_ATTEMPTS - record.attempts);
  const isLocked = Boolean(record.lockedUntil && now < record.lockedUntil);

  return {
    allowed: !isLocked,
    remainingAttempts: remaining,
    lockoutRemainingSeconds: isLocked ? Math.ceil(LOCKOUT_MS / 1000) : undefined,
  };
}

export function resetLoginRateLimit(identifier: string): void {
  const cleanId = identifier.trim().toLowerCase();
  loginAttempts.delete(cleanId);
}
