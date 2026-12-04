// Shared museum "memory" state: which memories of the future are unlocked (Arcade / Chrono Casino → Archives)
// and the HUD's memory integrity (fades over time, repaired by clearing Arcade levels).
import { useSyncExternalStore } from "react";
import { EXHIBITS } from "../data/exhibits";

const KEY = "museum.memories";
const DEFAULT_UNLOCKED = []; // every memory starts locked: the Arcade and the Chrono Casino set them free
const FUTURE_IDS = EXHIBITS.filter((e) => e.future).map((e) => e.id);

let state = {
  unlocked: new Set(JSON.parse(localStorage.getItem(KEY) || "null") ?? DEFAULT_UNLOCKED),
  integrity: 100,
};
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const set = (patch) => {
  state = { ...state, ...patch };
  emit();
};

export const memoryStore = {
  subscribe: (l) => (listeners.add(l), () => listeners.delete(l)),
  get: () => state,
  lockedIds: () => FUTURE_IDS.filter((id) => !state.unlocked.has(id)),
  unlock(id) {
    if (state.unlocked.has(id)) return false;
    const unlocked = new Set(state.unlocked).add(id);
    localStorage.setItem(KEY, JSON.stringify([...unlocked]));
    set({ unlocked });
    return true;
  },
  decay(amount) {
    set({ integrity: Math.max(61, state.integrity - amount) });
  },
  repair(amount) {
    set({ integrity: Math.min(100, state.integrity + amount) });
  },
  reset() {
    localStorage.removeItem(KEY);
    set({ unlocked: new Set(DEFAULT_UNLOCKED) });
  },
};

export const useMemory = () => useSyncExternalStore(memoryStore.subscribe, memoryStore.get);
export const FUTURE_COUNT = FUTURE_IDS.length;
