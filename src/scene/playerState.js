// Shared, mutable player state (read by the minimap without React re-renders). No three.js import here.
import { SPAWN } from "../data/places";

export const player = { x: SPAWN.x, z: SPAWN.z, heading: SPAWN.heading, moving: false };
