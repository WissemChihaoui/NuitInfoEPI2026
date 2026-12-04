// Anonymous visitor sessions (cookie id): fake-token balance, nickname, own bet history,
// and the tokens earned by exploring the museum (each reward only once).
import crypto from "node:crypto";
import { PLACES } from "../src/data/places.js";
import { TOURS } from "../src/data/exhibits.js";

export const START_BALANCE = 300;
const HISTORY_SIZE = 50;
const SESSION_TTL_MS = 6 * 60 * 60 * 1000;

const sessions = new Map();
const ADJ = ["Swift", "Lucky", "Cosmic", "Bold", "Calm", "Nova", "Solar", "Lunar", "Stellar", "Quantum"];
const NOUN = ["Pilot", "Comet", "Orbit", "Falcon", "Nebula", "Rocket", "Meteor", "Pulsar", "Quasar", "Voyager"];
const pick = (a) => a[crypto.randomInt(a.length)];

export function getSession(id) {
  let s = id && sessions.get(id);
  if (!s) {
    s = {
      id: crypto.randomUUID(),
      nickname: `${pick(ADJ)}${pick(NOUN)}${crypto.randomInt(10, 99)}`,
      balance: START_BALANCE,
      refills: 0,
      history: [],
      earned: new Set(),
      touchedAt: Date.now(),
    };
    sessions.set(s.id, s);
  }
  s.touchedAt = Date.now();
  return s;
}

export const findSession = (id) => sessions.get(id);

export function recordResult(s, entry) {
  s.history.push(entry);
  if (s.history.length > HISTORY_SIZE) s.history.shift();
}

export function pruneSessions(isActive) {
  const now = Date.now();
  for (const [id, s] of sessions) if (now - s.touchedAt > SESSION_TTL_MS && !isActive(id)) sessions.delete(id);
}

// Museum activities that earn tokens (fake money, no purchase anywhere). Keys: "<kind>:<id>".
export const REWARDS = {
  room: { amount: 40, ids: new Set(PLACES.map((p) => p.id)) }, // first visit of each room
  tour: { amount: 120, ids: new Set(TOURS.map((t) => t.id)) }, // finishing a guided tour
  arcade: { amount: 80, ids: new Set(["0", "1", "2"]) }, // clearing an Arcade level
};

/** Credit a museum activity once. Returns { amount } (0 if already earned or unknown). */
export function earn(s, kind, id) {
  const rule = REWARDS[kind];
  const key = `${kind}:${id}`;
  if (!rule || !rule.ids.has(String(id)) || s.earned.has(key)) return { amount: 0, balance: s.balance };
  s.earned.add(key);
  s.balance += rule.amount;
  return { amount: rule.amount, balance: s.balance };
}
