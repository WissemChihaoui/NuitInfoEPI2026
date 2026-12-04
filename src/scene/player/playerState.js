// Shared, mutable player state (read every frame by the player, the camera and the minimap — no React re-renders).
import { SPAWN } from "../../data/places";

export const player = { x: SPAWN.x, z: SPAWN.z, heading: SPAWN.heading, moving: false, snap: true };

/** Teleport the explorer (e.g. after a time jump); the follow camera snaps behind them. */
export function placePlayer({ x, z, heading }) {
  Object.assign(player, { x, z, heading, snap: true });
}
