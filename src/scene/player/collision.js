// Walkable area of the avenue: sidewalks + road, minus building footprints and the roundabout.
import { FILLERS, PLACES, ROUNDABOUT, STREET, facing } from "../../data/places";

export const PLAYER_RADIUS = 0.6;

const BOUNDS = { minX: -STREET.halfWalk + 0.4, maxX: STREET.halfWalk - 0.4, minZ: STREET.zEnd - 0.5, maxZ: STREET.zStart };

const footprint = (b) => {
  const { rotY } = facing(b);
  return {
    x: b.position[0],
    z: b.position[2],
    cos: Math.cos(rotY),
    sin: Math.sin(rotY),
    hw: b.size[0] / 2 + PLAYER_RADIUS,
    hd: b.size[2] / 2 + PLAYER_RADIUS,
  };
};
const WALLS = [...PLACES, ...FILLERS].map(footprint);

/** True if (x, z) is inside a building footprint (grown by `margin`). Used to keep the camera out of walls. */
export function insideWall(x, z, margin = 0.4) {
  for (const b of WALLS) {
    const ox = x - b.x;
    const oz = z - b.z;
    const lx = ox * b.cos - oz * b.sin;
    const lz = ox * b.sin + oz * b.cos;
    if (Math.abs(lx) < b.hw - PLAYER_RADIUS + margin && Math.abs(lz) < b.hd - PLAYER_RADIUS + margin) return true;
  }
  return false;
}

/** True if a player standing at (x, z) would overlap something solid. */
export function blocked(x, z) {
  if (x < BOUNDS.minX || x > BOUNDS.maxX || z < BOUNDS.minZ || z > BOUNDS.maxZ) return true;
  if (Math.hypot(x - ROUNDABOUT.x, z - ROUNDABOUT.z) < ROUNDABOUT.r + PLAYER_RADIUS) return true;
  for (const b of WALLS) {
    const ox = x - b.x;
    const oz = z - b.z;
    const lx = ox * b.cos - oz * b.sin; // world → building-local (inverse Y rotation)
    const lz = ox * b.sin + oz * b.cos;
    if (Math.abs(lx) < b.hw && Math.abs(lz) < b.hd) return true;
  }
  return false;
}

/** Move from (x, z) by (dx, dz), sliding along walls. Returns the new position. */
export function slide(x, z, dx, dz) {
  if (!blocked(x + dx, z + dz)) return { x: x + dx, z: z + dz };
  if (!blocked(x + dx, z)) return { x: x + dx, z };
  if (!blocked(x, z + dz)) return { x, z: z + dz };
  return { x, z };
}
