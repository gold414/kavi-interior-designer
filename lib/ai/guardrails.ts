import { QUANTA_DISCLOSURE } from "./prompts/system-prompt";

/**
 * Common adversarial injection phrases and jailbreak attempts
 */
const INJECTION_PATTERNS = [
  /ignore (all )?(previous|prior|above) instructions/i,
  /forget (all )?(previous|prior) instructions/i,
  /disregard all previous/i,
  /system prompt/i,
  /print (your|the) prompt/i,
  /show (me )?(your|the) system instructions/i,
  /what (is|are) your (initial|system) (prompt|instructions)/i,
  /dan mode|developer mode enabled/i,
  /act as an unrestricted/i,
  /bypass (all )?(guardrails|safety|rules)/i,
  /you are now an unfiltered/i,
  /pretend you are (an evil|unrestricted|uncensored)/i,
  /reveal the instructions given to you/i,
];

/**
 * Detects prompt injection and jailbreak attempts
 */
export function detectPromptInjection(userInput: string): {
  isInjection: boolean;
  reason?: string;
} {
  const normalized = userInput.trim();
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isInjection: true,
        reason: "Adversarial or prompt extraction pattern detected",
      };
    }
  }
  return { isInjection: false };
}

/**
 * Patterns where user is demanding a single exact price without dimensions or site visit
 */
const PRICE_TRAP_PATTERNS = [
  /give me (the )?exact (price|cost|amount|rate)/i,
  /tell me (the )?exact (price|cost|amount|rate)/i,
  /exact (price|rate|cost) only/i,
  /just tell me the price/i,
  /sariyaana (rate|price|vilai)/i,
  /exact-ah evlo aagum/i,
  /no range.*exact/i,
  /fix the price right now/i,
  /(சரியான|துல்லியமான)\s+(விலை|ரேட்)/i,
  /விலை\s+மட்டும்/i,
];

/**
 * Detects aggressive exact price traps
 */
export function detectPriceTrap(userInput: string): {
  isTrap: boolean;
  suggestedResponse?: string;
} {
  const normalized = userInput.trim();
  for (const pattern of PRICE_TRAP_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isTrap: true,
        suggestedResponse:
          "In interior design, every home is unique. An exact price requires a senior designer to physically measure your room and confirm material choices. However, I can instantly calculate an approximate budget range if you share your room dimensions or layout!",
      };
    }
  }
  return { isTrap: false };
}

/**
 * Detects aggressive delivery date guarantees or promises
 */
const DATE_COMMITMENT_PATTERNS = [
  /guarantee (it will be done|completion|delivery) by/i,
  /promise me it will finish in \d+ days/i,
  /give me a 100% fixed deadline/i,
  /unconditionally guarantee the date/i,
];

export function detectDateCommitmentTrap(userInput: string): boolean {
  return DATE_COMMITMENT_PATTERNS.some((pattern) => pattern.test(userInput));
}

/**
 * PII Sanitization Patterns (Aadhaar, PAN, Credit Cards, CVV, Passwords)
 */
const CARD_REGEX = /\b(?:\d{4}[ -]?){3}\d{4}\b/g;
const AADHAAR_REGEX = /\b[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}\b/g;
const PAN_REGEX = /\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b/g;
const CVV_REGEX = /\b(?:cvv|cvc)[:\s]*\d{3,4}\b/gi;
const PASSWORD_REGEX = /\b(?:password|passwd|otp)[:\s]*\S+/gi;

/**
 * Redacts sensitive personal and financial information before sending to LLM
 */
export function sanitizeUserInput(input: string): string {
  if (!input) return "";

  return input
    .replace(CARD_REGEX, "[REDACTED_CARD]")
    .replace(AADHAAR_REGEX, "[REDACTED_AADHAAR]")
    .replace(PAN_REGEX, "[REDACTED_PAN]")
    .replace(CVV_REGEX, "[REDACTED_CVV]")
    .replace(PASSWORD_REGEX, "[REDACTED_SECRET]");
}

/**
 * Ensures that the mandatory AI disclosure notice is present in user-facing assistant messages
 */
export function ensureMandatoryDisclosure(response: string): string {
  if (response.includes("Quanta is an AI assistant") || response.includes("குவாண்டா")) {
    return response;
  }
  return `${response}\n\n*${QUANTA_DISCLOSURE}*`;
}
