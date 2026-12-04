// "Le Croupier" of the Chrono Casino: debriefs each time-rocket round with the real odds, in years,
// and narrates the memory of the future the player just unlocked.
// Uses Claude when credentials are configured; otherwise (or on any failure) falls back to rule-based text,
// so the game never depends on the AI being available.
import { MODEL, client, describeError } from "./ai.js";
import { HOUSE_EDGE, probReach } from "./fair.js";
import { EXHIBITS } from "../src/data/exhibits.js";
import { displayYear } from "../src/data/timeRocket.js";


const pct = (x) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)} %`;

/** Behaviour profile computed from recent rounds — shared by the AI prompt and the fallback. */
export function analyse(history) {
  const recent = history.slice(-10);
  const last = recent.at(-1) ?? null;
  const wins = recent.filter((h) => h.cashoutAt).length;
  const net = recent.reduce((a, h) => a + h.profit, 0);
  const targets = recent.map((h) => h.cashoutAt ?? h.autoCashout).filter(Boolean);
  const avgTarget = targets.length ? targets.reduce((a, b) => a + b, 0) / targets.length : null;

  // Chasing: bet raised right after a loss, at least twice in the recent rounds.
  let chase = 0;
  for (let i = 1; i < recent.length; i++) if (recent[i - 1].profit < 0 && recent[i].bet > recent[i - 1].bet) chase++;
  let lossStreak = 0;
  for (let i = recent.length - 1; i >= 0 && recent[i].profit < 0; i--) lossStreak++;
  const lastBetShare = last ? last.bet / Math.max(1, last.bet + last.balanceAfter - last.payout) : 0;

  let profile = "balanced";
  const enough = recent.length >= 3;
  if (chase >= 2) profile = "chaser";
  else if (!enough) profile = "balanced";
  else if (avgTarget != null && avgTarget >= 5) profile = "moonshot";
  else if (avgTarget != null && avgTarget < 1.6) profile = "cautious";

  return { rounds: recent.length, wins, net, avgTarget, chase, lossStreak, lastBetShare, profile, last };
}

function lastRoundFacts(last, era) {
  if (!last) return null;
  const decided = last.cashoutAt ?? last.autoCashout;
  const y = (m) => (m ? displayYear(m, era) : null);
  return {
    launchedFromYear: era,
    bet: last.bet,
    result: last.cashoutAt ? "cashed_out" : "crashed",
    cashedOutAtYear: y(last.cashoutAt),
    autoCashoutTargetYear: y(last.autoCashout),
    crashYear: y(last.crash),
    multiplier: { cashedOut: last.cashoutAt, crash: last.crash },
    profit: last.profit,
    balanceAfter: last.balanceAfter,
    chanceOfTheirTargetBeforeRound: decided ? Number(probReach(decided).toFixed(3)) : null,
    expectedValueOfAnyStrategy: `-${HOUSE_EDGE * 100}% of the bet`,
  };
}

const SYSTEM = `You are "Le Croupier" of the Chrono Casino, inside a museum of humanity's achievements (2006 → 2046).
The game is a "time rocket" played only with fake tokens (no real money, no purchases): the rocket launches from the visitor's
current year and the crash multiplier is read as a year: year = launch year + 20 × log10(multiplier) (so 10x = +20 years).
Cashing out at a year can unlock a "memory of the future" (a fictional exhibit) in the museum's Archives.
After each round you give a short debrief: at most 3 sentences, at most 70 words, friendly, a bit witty, casino-flavoured.

Your purpose is to make probability intuitive, not to make people play more. Facts you can rely on:
- House edge is ${HOUSE_EDGE * 100}% (return to player ${100 - HOUSE_EDGE * 100}%). Before a round, the chance of reaching multiplier m is about ${1 - HOUSE_EDGE}/m (e.g. +6 years ≈ 2x ≈ 48.5%, +20 years = 10x ≈ 9.7%).
- Every cash-out strategy has the same expected value: -${HOUSE_EDGE * 100}% of the bet. No system beats it.
- Once the rocket has reached x, the chance of reaching y is x/y (past survival does not make a crash "due").
- Each round is independent (provably fair seed), so streaks do not predict the next round.

Talk in years rather than multipliers. If "unlockedMemory" is given, start by evoking it in one vivid sentence (it is fiction, a memory of the future).
Use the numbers you are given. Comment on the player's last decision, mention one pattern if the profile shows it
(chasing losses, raising bets after losses, always aiming very high or very low), and end with one concrete takeaway.
Never promise wins, never suggest a strategy that "beats" the game, never encourage raising bets or playing longer.
If the player is chasing losses or on a long losing streak, gently suggest a pause.
Reply in plain text only (no markdown, no lists), in the language requested.`;

async function aiMessage(facts, lang) {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 2000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Language: ${lang === "en" ? "English" : "French"}\nRound data (JSON):\n${JSON.stringify(facts)}`,
      },
    ],
  });
  if (response.stop_reason === "refusal") return null;
  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join(" ")
    .trim();
  return text || null;
}

const T = {
  fr: {
    none: "Bienvenue au Chrono Casino ! La fusée part de votre année : 20 ans plus loin, c'est 10x… et seulement 9,7 % de chances.",
    memory: (m) => `Souvenir débloqué : ${m.year}, ${m.fr.charAt(0).toLowerCase() + m.fr.slice(1)}`,
    cashed: (l, p, y) => `Sortie de la fusée en ${y(l.cashoutAt)}, joli ! Cet objectif passait environ ${pct(p)} du temps.`,
    crashed: (l, p, y) =>
      l.autoCashout
        ? `Crash en ${y(l.crash)}, avant votre objectif ${y(l.autoCashout)} qui ne passait qu'environ ${pct(p)} du temps.`
        : `Crash en ${y(l.crash)} avant que vous ne sortiez de la fusée.`,
    chaser: "Vous augmentez la mise après les pertes : la prochaine manche ne « doit » rien, faites une pause.",
    streak: (n) => `${n} pertes d'affilée : chaque manche est indépendante, la série ne prédit rien.`,
    moonshot: "Viser très loin gagne rarement : +20 ans (10x) ne passe que ~9,7 % du temps.",
    cautious: "Objectifs prudents : vous gagnez souvent, mais peu à chaque fois.",
    takeaway: `À retenir : toute stratégie perd en moyenne ${HOUSE_EDGE * 100} % de la mise.`,
  },
  en: {
    none: "Welcome to the Chrono Casino! The rocket starts from your year: 20 years ahead is 10x… and only a 9.7% chance.",
    memory: (m) => `Memory unlocked: ${m.year}, ${m.en.charAt(0).toLowerCase() + m.en.slice(1)}`,
    cashed: (l, p, y) => `You left the rocket in ${y(l.cashoutAt)}, nice! That target made it about ${pct(p)} of the time.`,
    crashed: (l, p, y) =>
      l.autoCashout
        ? `Crashed in ${y(l.crash)}, before your ${y(l.autoCashout)} target, which only lands about ${pct(p)} of the time.`
        : `Crashed in ${y(l.crash)} before you got out.`,
    chaser: "You raise the bet after losses: the next round isn't 'due' anything, take a break.",
    streak: (n) => `${n} losses in a row: rounds are independent, a streak predicts nothing.`,
    moonshot: "Aiming very far rarely pays: +20 years (10x) only lands ~9.7% of the time.",
    cautious: "Careful targets: you win often, but small each time.",
    takeaway: `Takeaway: every strategy loses ${HOUSE_EDGE * 100}% of the bet on average.`,
  },
};

function ruleMessage(a, lang, era, memory) {
  const t = T[lang] ?? T.fr;
  const l = a.last;
  if (!l) return t.none;
  const y = (m) => displayYear(m, era);
  const target = l.cashoutAt ?? l.autoCashout;
  const parts = memory ? [t.memory(memory)] : [];
  parts.push(l.cashoutAt ? t.cashed(l, probReach(target), y) : t.crashed(l, probReach(target ?? 2), y));
  if (a.profile === "chaser") parts.push(t.chaser);
  else if (a.lossStreak >= 3) parts.push(t.streak(a.lossStreak));
  else if (a.profile === "moonshot") parts.push(t.moonshot);
  else if (a.profile === "cautious") parts.push(t.cautious);
  parts.push(t.takeaway);
  return parts.join(" ");
}

/**
 * @param era       the visitor's current era (launch year of the rocket)
 * @param memoryId  id of the memory the visitor just unlocked (looked up here, never trusted as text)
 */
export async function coach(session, { lang = "fr", era = 2026, memoryId = null } = {}) {
  const a = analyse(session.history);
  const memory = memoryId ? EXHIBITS.find((e) => e.id === memoryId && e.future) ?? null : null;
  const base = { profile: a.profile, stats: { rounds: a.rounds, wins: a.wins, net: a.net, lossStreak: a.lossStreak } };
  if (client && a.last) {
    const facts = {
      lastRound: lastRoundFacts(a.last, era),
      unlockedMemory: memory ? { year: memory.year, text: lang === "en" ? memory.en : memory.fr } : null,
      recentRounds: session.history.slice(-10).map((h) => ({ bet: h.bet, target: h.autoCashout, cashedAt: h.cashoutAt, crash: h.crash })),
      profile: a.profile,
      stats: base.stats,
      timesRefilledBalance: session.refills,
    };
    try {
      const text = await aiMessage(facts, lang);
      if (text) return { ...base, message: text, source: "ai" };
    } catch (err) {
      console.warn(`[coach] AI unavailable (${describeError(err)}), using rules`);
    }
  }
  return { ...base, message: ruleMessage(a, lang, era, memory), source: "rules" };
}
