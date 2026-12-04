// Vehicle routes along the avenue (pure maths, no rendering).
import { ROUNDABOUT } from "../../data/places";

// ---------- ground loop (2006, 2026): right lane toward the tower, around the roundabout, back on the other lane ----------
const LANE_X = 3.4;
const FAR_END = 92; // behind the avenue entrance (out of view)
const R = 5.6; // radius around the roundabout
const entryZ = ROUNDABOUT.z + Math.sqrt(R * R - LANE_X * LANE_X);
const a1 = Math.atan2(entryZ - ROUNDABOUT.z, LANE_X); // where the right lane meets the circle (avenue side)
// From a1, go round the tower side of the island to the left lane at angle -π - a1 (same point as π - a1).
const ARC = { start: a1, sweep: -Math.PI - 2 * a1 };

const SEG = [
  { len: FAR_END - entryZ }, // 0: right lane, z from FAR_END down to entryZ (x = +LANE_X)
  { len: Math.abs(ARC.sweep) * R }, // 1: around the roundabout
  { len: FAR_END - entryZ }, // 2: left lane back up (x = -LANE_X)
  { len: Math.PI * LANE_X }, // 3: U-turn behind the entrance
];
export const LOOP_LENGTH = SEG.reduce((a, s) => a + s.len, 0);

/** Point on the ground loop at distance s (wraps). */
export function loopPoint(s) {
  let d = ((s % LOOP_LENGTH) + LOOP_LENGTH) % LOOP_LENGTH;
  if (d < SEG[0].len) return { x: LANE_X, z: FAR_END - d };
  d -= SEG[0].len;
  if (d < SEG[1].len) {
    const a = ARC.start + (d / SEG[1].len) * ARC.sweep;
    return { x: ROUNDABOUT.x + Math.cos(a) * R, z: ROUNDABOUT.z + Math.sin(a) * R };
  }
  d -= SEG[1].len;
  if (d < SEG[2].len) return { x: -LANE_X, z: entryZ + d };
  d -= SEG[2].len;
  const a = Math.PI - (d / SEG[3].len) * Math.PI; // from -LANE_X round to +LANE_X, beyond FAR_END
  return { x: Math.cos(a) * LANE_X, z: FAR_END + Math.sin(a) * LANE_X };
}

// ---------- flying lanes (2046): straight along the avenue, climbing over the tower ----------
export const FLY_LANES = [
  { x: 3.4, y: 4.6, dir: -1, speed: 12 },
  { x: -3.4, y: 4.6, dir: 1, speed: 11 },
  { x: 1.6, y: 12, dir: 1, speed: 16 },
  { x: -1.6, y: 12.5, dir: -1, speed: 15 },
];
const FLY_MIN = -80;
const FLY_MAX = 100;
export const FLY_SPAN = FLY_MAX - FLY_MIN;
const liftAt = (z) => Math.max(0, -18 - z) * 1.4; // climb to clear the 30 m tower

/** Point on a flying lane at distance s. */
export function flyPoint(lane, s) {
  const d = ((s % FLY_SPAN) + FLY_SPAN) % FLY_SPAN;
  const z = lane.dir < 0 ? FLY_MAX - d : FLY_MIN + d;
  return { x: lane.x, y: lane.y + liftAt(z), z };
}
