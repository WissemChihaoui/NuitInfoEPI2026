// Shared round loop: BETTING (countdown) → FLYING → CRASHED → BETTING …
// Every player sees the same rounds. Each player has two bet slots; a bet placed outside the betting phase
// is queued for the next round. All money logic (debit, cash-out, payout) is decided here, server-side.
import { buildChain, crashFromSeed, msToReach, multiplierAt, MAX_CRASH } from "./fair.js";
import { START_BALANCE, findSession, recordResult } from "./sessions.js";

export class GameError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const SLOTS = 2;
const RIBBON_SIZE = 40;

export function createEngine({ bettingMs = 7000, crashedMs = 3500, tickMs = 50, chainLength = 10_000, timeScale = 1, emit = () => {} } = {}) {
  // timeScale > 1 only speeds up flights in tests.
  const multAt = (elapsed) => multiplierAt(elapsed * timeScale);
  let chain = buildChain(chainLength);
  let chainIdx = 0;
  let commitment = chain[0];
  const ribbon = []; // last rounds: { id, crash, seed }
  const queued = new Map(); // `${sid}:${slot}` → bet, for the next round
  let round = null;
  let roundCounter = 0;
  let timer = null;
  let ticker = null;
  let running = false;

  const key = (sid, slot) => `${sid}:${slot}`;

  // ---------- views ----------
  function stateView() {
    return {
      round: round.id,
      phase: round.phase,
      phaseEndsAt: round.phaseEndsAt,
      flightStart: round.flightStart,
      crash: round.phase === "crashed" ? round.crash : null,
      seed: round.phase === "crashed" ? round.seed : null,
      serverNow: Date.now(),
    };
  }

  function betsView() {
    return [...round.bets.values()]
      .map((b) => ({ nickname: b.nickname, amount: b.amount, status: b.status, cashedAt: b.cashedAt, payout: b.payout }))
      .sort((a, b) => b.amount - a.amount);
  }

  function slotView(b, where) {
    if (!b) return { status: "none" };
    return { status: where === "queued" ? "queued" : b.status, amount: b.amount, auto: b.auto, cashedAt: b.cashedAt, payout: b.payout };
  }

  function meView(s) {
    const slots = [];
    for (let i = 0; i < SLOTS; i++) {
      const q = queued.get(key(s.id, i));
      const b = round?.bets.get(key(s.id, i));
      slots.push(q ? slotView(q, "queued") : slotView(b, "round"));
    }
    return { nickname: s.nickname, balance: s.balance, refills: s.refills, slots };
  }

  let betsTimer = null;
  function emitBets() {
    if (betsTimer) return;
    betsTimer = setTimeout(() => {
      betsTimer = null;
      emit({ type: "bets", data: { round: round.id, bets: betsView() } });
    }, 120);
  }
  const emitMe = (s) => emit({ type: "me", to: s.id, data: meView(s) });
  const emitState = () => emit({ type: "state", data: stateView() });

  // ---------- loop ----------
  function startBetting() {
    // Players from the previous round get a fresh view (their slots are free again).
    const touched = new Set(round ? [...round.bets.values()].map((b) => b.sid) : []);
    roundCounter += 1;
    round = { id: roundCounter, phase: "betting", phaseEndsAt: Date.now() + bettingMs, flightStart: null, crash: null, seed: null, bets: new Map() };
    for (const [k, b] of queued) {
      b.status = "placed";
      round.bets.set(k, b);
      touched.add(b.sid);
    }
    queued.clear();
    emitState();
    emitBets();
    for (const sid of touched) {
      const s = findSession(sid);
      if (s) emitMe(s);
    }
    timer = setTimeout(startFlight, bettingMs);
  }

  function nextSeed() {
    if (chainIdx >= chain.length - 1) {
      chain = buildChain(chainLength);
      chainIdx = 0;
      commitment = chain[0];
      emit({ type: "commitment", data: { commitment } });
    }
    chainIdx += 1;
    return chain[chainIdx];
  }

  function startFlight() {
    round.seed = nextSeed();
    round.crash = crashFromSeed(round.seed);
    round.phase = "flying";
    round.flightStart = Date.now();
    round.phaseEndsAt = null;
    round.crashAt = round.flightStart + msToReach(round.crash) / timeScale;
    emitState();
    ticker = setInterval(tick, tickMs);
    tick();
  }

  /** Settles auto cash-outs reached by `now` (an auto target <= crash point always wins), then ends the flight if crashed. */
  function tick(now = Date.now()) {
    if (round.phase !== "flying") return;
    const crashed = now >= round.crashAt;
    const m = crashed ? round.crash : multAt(now - round.flightStart);
    for (const b of round.bets.values()) if (b.status === "placed" && b.auto && b.auto <= m) settleCash(b, b.auto);
    if (crashed) endFlight();
  }

  function settleCash(b, m) {
    b.status = "cashed";
    b.cashedAt = m;
    b.payout = Math.floor(b.amount * m);
    const s = findSession(b.sid);
    if (s) {
      s.balance += b.payout;
      emitMe(s);
    }
    emitBets();
  }

  function endFlight() {
    clearInterval(ticker);
    round.phase = "crashed";
    round.phaseEndsAt = Date.now() + crashedMs;
    const touched = new Set();
    for (const b of round.bets.values()) {
      if (b.status === "placed") b.status = "lost";
      const s = findSession(b.sid);
      if (!s) continue;
      touched.add(s);
      recordResult(s, {
        round: round.id,
        slot: b.slot,
        bet: b.amount,
        autoCashout: b.auto,
        cashoutAt: b.cashedAt,
        crash: round.crash,
        payout: b.payout,
        profit: b.payout - b.amount,
        balanceAfter: s.balance,
        at: Date.now(),
      });
    }
    ribbon.push({ id: round.id, crash: round.crash, seed: round.seed });
    if (ribbon.length > RIBBON_SIZE) ribbon.shift();
    emitState();
    emitBets();
    for (const s of touched) emitMe(s);
    timer = setTimeout(startBetting, crashedMs);
  }

  // ---------- player actions ----------
  function checkSlot(slot) {
    slot = Number(slot);
    if (!Number.isInteger(slot) || slot < 0 || slot >= SLOTS) throw new GameError(400, "bad_slot", "Unknown bet slot.");
    return slot;
  }

  function placeBet(s, { slot, amount, auto }) {
    slot = checkSlot(slot);
    amount = Number(amount);
    if (!Number.isInteger(amount) || amount < 1) throw new GameError(400, "bad_bet", "Bet must be a whole number ≥ 1.");
    if (amount > s.balance) throw new GameError(400, "insufficient", "Not enough tokens.");
    let a = auto == null || auto === "" || auto === false ? null : Math.floor(Number(auto) * 100) / 100;
    if (a != null && (!Number.isFinite(a) || a < 1.01 || a > MAX_CRASH))
      throw new GameError(400, "bad_target", `Auto cash-out must be between 1.01 and ${MAX_CRASH}.`);
    const k = key(s.id, slot);
    if (queued.has(k)) throw new GameError(409, "already_queued", "This slot already has a bet for the next round.");
    const inRound = round.bets.get(k);
    const toCurrent = round.phase === "betting";
    if (toCurrent && inRound) throw new GameError(409, "already_placed", "This slot already has a bet.");

    const bet = { sid: s.id, slot, nickname: s.nickname, amount, auto: a, status: toCurrent ? "placed" : "queued", cashedAt: null, payout: 0 };
    s.balance -= amount;
    if (toCurrent) {
      round.bets.set(k, bet);
      emitBets();
    } else queued.set(k, bet);
    emitMe(s);
    return meView(s);
  }

  function cancelBet(s, { slot }) {
    slot = checkSlot(slot);
    const k = key(s.id, slot);
    let bet = queued.get(k);
    if (bet) queued.delete(k);
    else if (round.phase === "betting" && (bet = round.bets.get(k))) {
      round.bets.delete(k);
      emitBets();
    } else throw new GameError(409, "cannot_cancel", "Nothing to cancel (bets lock at take-off).");
    s.balance += bet.amount;
    emitMe(s);
    return meView(s);
  }

  function cashOut(s, { slot }) {
    slot = checkSlot(slot);
    const b = round.bets.get(key(s.id, slot));
    if (!b || round.phase !== "flying" || b.status !== "placed") throw new GameError(409, "cannot_cashout", "No running bet to cash out.");
    const now = Date.now();
    tick(now); // settles auto targets already reached, or the crash
    if (b.status !== "placed") {
      if (b.status === "cashed") return meView(s);
      throw new GameError(409, "too_late", "Too late, the rocket crashed.");
    }
    settleCash(b, multAt(now - round.flightStart));
    return meView(s);
  }

  function refill(s) {
    const busy = [...round.bets.values(), ...queued.values()].some((b) => b.sid === s.id && (b.status === "placed" || b.status === "queued"));
    if (busy) throw new GameError(409, "bet_running", "Wait until your bets are settled.");
    if (s.balance >= 10) throw new GameError(400, "not_broke", "Refill is only available below 10 tokens.");
    s.balance = START_BALANCE;
    s.refills += 1;
    emitMe(s);
    return meView(s);
  }

  const hasActiveBet = (sid) => [...(round?.bets.values() ?? []), ...queued.values()].some((b) => b.sid === sid);

  return {
    start() {
      if (running) return;
      running = true;
      startBetting();
    },
    stop() {
      running = false;
      clearTimeout(timer);
      clearInterval(ticker);
      clearTimeout(betsTimer);
    },
    snapshot: (s) => ({ state: stateView(), bets: betsView(), ribbon: ribbon.slice(), commitment, me: s ? meView(s) : null }),
    meView,
    placeBet,
    cancelBet,
    cashOut,
    refill,
    hasActiveBet,
    get round() {
      return round;
    },
  };
}
