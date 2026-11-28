/**
 * Redaction Service
 * Enforces in-code data protection so secrets, passwords, OTPs,
 * and sensitive tokens never reach the LLM or log outputs.
 */

// Regex patterns for sensitive credentials
const PATTERNS = [
  // Passwords like Summer@2026, Passw0rd!, P@ssword123
  { name: 'PASSWORD_COMPLEX', regex: /(?:password\s*(?:was|is|:|=)?\s*)([A-Za-z0-9@#$%^&*!_+=-]{6,30})/gi, replacement: 'password was [REDACTED_PASSWORD]' },
  // Standalone complex passwords mentioned in messages (e.g. Summer@2026)
  { name: 'SPECIFIC_PASSWORD', regex: /\b(?=[A-Za-z0-9@#$%^&*!_+=-]{8,30})(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[@#$%^&*!_+=-])[A-Za-z0-9@#$%^&*!_+=-]+\b/g, replacement: '[REDACTED_SECRET]' },
  // OTPs (4-8 digits near OTP/code/verification)
  { name: 'OTP_CODE', regex: /\b(?:otp|code|pin|verification)\s*(?:is|:|=)?\s*(\d{4,8})\b/gi, replacement: 'code is [REDACTED_OTP]' },
  // Employee ID credentials / tokens (e.g. E1234 when paired with secret)
  { name: 'AUTH_BEARER', regex: /bearer\s+[A-Za-z0-9._~+/-]+=*/gi, replacement: 'bearer [REDACTED_TOKEN]' },
  // API keys
  { name: 'API_KEY', regex: /(?:api[_-]?key|secret|token)\s*[:=]\s*['"]?([a-zA-Z0-9_\-]{16,})['"]?/gi, replacement: 'key: [REDACTED_API_KEY]' }
];

export function redactSecrets(text) {
  if (!text || typeof text !== 'string') return { sanitized: text, wasRedacted: false, redactedCount: 0 };

  let sanitized = text;
  let redactedCount = 0;

  for (const { regex, replacement } of PATTERNS) {
    if (regex.test(sanitized)) {
      sanitized = sanitized.replace(regex, replacement);
      redactedCount++;
    }
  }

  return {
    sanitized,
    wasRedacted: redactedCount > 0,
    redactedCount
  };
}
