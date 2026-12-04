// The one Claude client of the server (Chrono Casino croupier, Sport Lab advisor).
// Enabled when credentials are configured; every caller has a rule-based fallback, so the museum never depends on it.
import Anthropic from "@anthropic-ai/sdk";

export const MODEL = process.env.COACH_MODEL || "claude-opus-5-5";
export const aiEnabled = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.COACH_AI === "on");
export const client = aiEnabled ? new Anthropic({ timeout: 20_000, maxRetries: 1 }) : null;

/** One-line reason for a failed call, for the server log. */
export function describeError(err) {
  if (err instanceof Anthropic.RateLimitError) return "rate limited";
  if (err instanceof Anthropic.AuthenticationError) return "invalid credentials";
  if (err instanceof Anthropic.APIError) return `API error ${err.status}`;
  return err.message;
}
