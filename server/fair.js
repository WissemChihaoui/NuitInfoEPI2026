// Provably fair crash points with a hash chain + odds maths.
// The same algorithm lives in public/js/fair.js so players can verify rounds in the browser.
//
// Hash chain: s_N is random, s_(k-1) = SHA-256(s_k). The server publishes s_0 (the commitment) before any round.
// Round k uses s_k and reveals it after the crash; anyone can check SHA-256(s_k) === s_(k-1) (the previous round's seed),
// and hash forward until reaching the commitment. Future seeds cannot be derived from revealed ones.
import crypto from "node:crypto";

export const HOUSE_EDGE = 0.03; // 3 %: P(instant crash at 1.00x) and the expected loss of every strategy
export const MAX_CRASH = 1000;
export const GROWTH = 0.06; // multiplier(t) = e^(GROWTH * seconds)  → 2x ≈ 11.6 s, 10x ≈ 38 s
export const SALT = "crash-lab-ndi-2026"; // public salt mixed into every round

export const sha256 = (text) => crypto.createHash("sha256").update(text).digest("hex");

/** crash = floor(100 * (1 - edge) / (1 - r)) / 100, r uniform in [0,1) from HMAC-SHA256(seed, SALT). P(crash >= m) ≈ 0.97 / m. */
export function crashFromSeed(seed) {
  const h = crypto.createHmac("sha256", seed).update(SALT).digest("hex");
  const r = parseInt(h.slice(0, 13), 16) / 2 ** 52;
  const raw = (1 - HOUSE_EDGE) / (1 - r);
  return Math.min(MAX_CRASH, Math.max(1, Math.floor(raw * 100) / 100));
}

/** Returns seeds[0..n]: seeds[0] is the public commitment, seeds[k] is used by round k. */
export function buildChain(n) {
  const seeds = new Array(n + 1);
  seeds[n] = crypto.randomBytes(32).toString("hex");
  for (let k = n; k > 0; k--) seeds[k - 1] = sha256(seeds[k]);
  return seeds;
}

export const multiplierAt = (ms) => Math.max(1, Math.floor(Math.exp((GROWTH * ms) / 1000) * 100) / 100);
export const msToReach = (m) => (Math.log(m) / GROWTH) * 1000;

/** Probability that a round reaches multiplier m (before it starts). */
export const probReach = (m) => (m <= 1 ? 1 : Math.min(1, (1 - HOUSE_EDGE) / m));
/** Probability of reaching `target` given the rocket already survived up to `current`. */
export const probReachFrom = (current, target) => (target <= current ? 1 : current / target);
