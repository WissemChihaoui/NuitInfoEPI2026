// The Chrono Casino's "time rocket": the crash multiplier is read as a year.
// Shared by the browser and the server (plain ESM, no dependencies besides the exhibits).
//   year = era + 20 · log10(multiplier)   → from 2026: 2× ≈ 2032, 5× ≈ 2040, 10× = 2046
import { EXHIBITS } from "./exhibits.js";

export const YEARS_PER_TENFOLD = 20;

/** Year reached by the rocket at multiplier m, launched from `era`. */
export const yearAt = (m, era) => era + YEARS_PER_TENFOLD * Math.log10(Math.max(1, m));

/** Multiplier needed to reach `year` from `era`. */
export const multiplierFor = (year, era) => Math.pow(10, (year - era) / YEARS_PER_TENFOLD);

/** Whole year shown on screen for multiplier m. */
export const displayYear = (m, era) => Math.floor(yearAt(m, era) + 1e-9);

/** Year targets offered for auto cash-out, from an era (always ahead of it, at most +40 years). */
export const yearTargets = (era) => [2, 4, 6, 8, 10, 14, 20, 26, 32, 40].map((d) => era + d);

/**
 * Memory unlocked by cashing out at year Y: the most distant memory of the future (fiction exhibit)
 * that is still ahead of the era and not later than Y, among those still locked. null if none.
 */
export function memoryForYear(year, era, isUnlocked) {
  const candidates = EXHIBITS.filter((e) => e.future && e.year > era && e.year <= year && !isUnlocked(e.id));
  return candidates.sort((a, b) => b.year - a.year)[0] ?? null;
}
