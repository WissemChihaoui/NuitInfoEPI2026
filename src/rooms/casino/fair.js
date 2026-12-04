// Browser copy of server/fair.js — lets anyone verify rounds without trusting the server.
export const HOUSE_EDGE = 0.03;
export const MAX_CRASH = 1000;
export const GROWTH = 0.06;
export const SALT = "crash-lab-ndi-2026";

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

export async function sha256(text) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

export async function crashFromSeed(seed) {
  const key = await crypto.subtle.importKey("raw", enc.encode(seed), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const h = hex(await crypto.subtle.sign("HMAC", key, enc.encode(SALT)));
  const r = parseInt(h.slice(0, 13), 16) / 2 ** 52;
  const raw = (1 - HOUSE_EDGE) / (1 - r);
  return Math.min(MAX_CRASH, Math.max(1, Math.floor(raw * 100) / 100));
}

export const multiplierAt = (ms) => Math.max(1, Math.floor(Math.exp((GROWTH * ms) / 1000) * 100) / 100);
export const probReach = (m) => (m <= 1 ? 1 : Math.min(1, (1 - HOUSE_EDGE) / m));
export const probReachFrom = (current, target) => (target <= current ? 1 : current / target);
