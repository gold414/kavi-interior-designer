import crypto from "node:crypto";

/**
 * OWASP-compliant password hashing and verification.
 * Uses Node.js crypto.scryptSync with cryptographically random per-password salt.
 * Also supports timing-safe SHA-256 for backward compatibility with initial seed data.
 */

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;

  try {
    // Salted Scrypt format: salt:hash
    if (storedHash.includes(":")) {
      const [salt, key] = storedHash.split(":");
      const keyBuffer = Buffer.from(key, "hex");
      const derivedKey = crypto.scryptSync(password, salt, 64);
      return crypto.timingSafeEqual(keyBuffer, derivedKey);
    }

    // Fallback: SHA-256 digest format (e.g. from seed owner)
    const sha = crypto.createHash("sha256").update(password).digest("hex");
    const a = Buffer.from(sha);
    const b = Buffer.from(storedHash);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
