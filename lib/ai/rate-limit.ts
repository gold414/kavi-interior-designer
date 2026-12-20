/**
 * In-memory sliding window rate limiter and token tracking for AI assistant
 */

interface RateLimitEntry {
  timestamps: number[];
}

interface SessionUsage {
  totalTokens: number;
  messageCount: number;
  lastActive: number;
}

interface DailyStats {
  date: string;
  totalRequests: number;
  totalTokens: number;
  estimatedCostUsd: number;
  leadsGenerated: number;
}

// Global in-memory state
const ipLimitStore = new Map<string, RateLimitEntry>();
const sessionUsageStore = new Map<string, SessionUsage>();

let dailyStats: DailyStats = {
  date: new Date().toISOString().slice(0, 10),
  totalRequests: 0,
  totalTokens: 0,
  estimatedCostUsd: 0,
  leadsGenerated: 0,
};

let manualKillSwitch = false;

// Limits
export const RATE_LIMIT_CONFIG = {
  MAX_REQUESTS_PER_WINDOW: 20,
  WINDOW_MS: 5 * 60 * 1000, // 5 minutes
  MAX_TOKENS_PER_SESSION: 5000,
  MAX_DAILY_TOKENS: 200000, // Safe ceiling
  COST_PER_1K_TOKENS_USD: 0.003, // Blend of input/output for Claude 3.5 Sonnet / Haiku
};

/**
 * Checks if the request from an IP or identifier exceeds the sliding window
 */
export function checkRateLimit(identifier: string): {
  allowed: boolean;
  remaining: number;
  resetMs: number;
} {
  const now = Date.now();
  const entry = ipLimitStore.get(identifier) || { timestamps: [] };

  // Filter timestamps within window
  const windowStart = now - RATE_LIMIT_CONFIG.WINDOW_MS;
  const recent = entry.timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_CONFIG.MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0];
    const resetMs = Math.max(0, oldest + RATE_LIMIT_CONFIG.WINDOW_MS - now);
    return {
      allowed: false,
      remaining: 0,
      resetMs,
    };
  }

  recent.push(now);
  ipLimitStore.set(identifier, { timestamps: recent });

  return {
    allowed: true,
    remaining: RATE_LIMIT_CONFIG.MAX_REQUESTS_PER_WINDOW - recent.length,
    resetMs: RATE_LIMIT_CONFIG.WINDOW_MS,
  };
}

/**
 * Checks if a specific session has exceeded the maximum token budget
 */
export function checkSessionBudget(sessionId: string): {
  allowed: boolean;
  tokensUsed: number;
} {
  const session = sessionUsageStore.get(sessionId);
  if (!session) return { allowed: true, tokensUsed: 0 };

  if (session.totalTokens >= RATE_LIMIT_CONFIG.MAX_TOKENS_PER_SESSION) {
    return { allowed: false, tokensUsed: session.totalTokens };
  }

  return { allowed: true, tokensUsed: session.totalTokens };
}

/**
 * Checks if the system-wide kill switch or daily token ceiling is hit
 */
export function isKillSwitchActive(): {
  active: boolean;
  reason?: string;
} {
  if (process.env.AI_KILL_SWITCH === "true" || manualKillSwitch) {
    return {
      active: true,
      reason: "AI assistant is temporarily in direct consultation mode.",
    };
  }

  // Refresh daily stats if date changed
  const today = new Date().toISOString().slice(0, 10);
  if (dailyStats.date !== today) {
    dailyStats = {
      date: today,
      totalRequests: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      leadsGenerated: 0,
    };
  }

  if (dailyStats.totalTokens >= RATE_LIMIT_CONFIG.MAX_DAILY_TOKENS) {
    return {
      active: true,
      reason: "Daily consultation quota reached. Please call our team directly.",
    };
  }

  return { active: false };
}

/**
 * Records token usage from an invocation
 */
export function recordTokenUsage(sessionId: string, tokens: number): void {
  const now = Date.now();
  const session = sessionUsageStore.get(sessionId) || {
    totalTokens: 0,
    messageCount: 0,
    lastActive: now,
  };

  session.totalTokens += tokens;
  session.messageCount += 1;
  session.lastActive = now;
  sessionUsageStore.set(sessionId, session);

  // Daily totals
  dailyStats.totalRequests += 1;
  dailyStats.totalTokens += tokens;
  dailyStats.estimatedCostUsd += (tokens / 1000) * RATE_LIMIT_CONFIG.COST_PER_1K_TOKENS_USD;
}

/**
 * Records a lead generated from the AI assistant
 */
export function recordAiLeadGenerated(): void {
  dailyStats.leadsGenerated += 1;
}

/**
 * Sets manual kill switch state
 */
export function setManualKillSwitch(active: boolean): void {
  manualKillSwitch = active;
}

/**
 * Returns read-only AI usage statistics for admin dashboard
 */
export function getAiUsageStats(): DailyStats & {
  activeSessions: number;
  killSwitchActive: boolean;
} {
  return {
    ...dailyStats,
    activeSessions: sessionUsageStore.size,
    killSwitchActive: manualKillSwitch || process.env.AI_KILL_SWITCH === "true",
  };
}
