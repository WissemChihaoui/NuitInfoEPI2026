import { test } from "node:test";
import assert from "node:assert/strict";
import { GameError, createEngine } from "../server/engine.js";
import { START_BALANCE, getSession } from "../server/sessions.js";
import { crashFromSeed, sha256 } from "../server/fair.js";
import { analyse } from "../server/coach.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Engine with short phases; collects emitted events. */
function setup(opts = {}) {
  const events = [];
  const engine = createEngine({ bettingMs: 80, crashedMs: 40, tickMs: 5, chainLength: 100, timeScale: 200, emit: (e) => events.push(e), ...opts });
  engine.start();
  return { engine, events };
}

const until = async (cond, ms = 20_000) => {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error("timeout");
    await wait(5);
  }
};

test("bets are debited, validated and lock at take-off", async () => {
  const { engine } = setup();
  const s = getSession();
  assert.throws(() => engine.placeBet(s, { slot: 0, amount: 0 }), GameError);
  assert.throws(() => engine.placeBet(s, { slot: 0, amount: 5000 }), GameError);
  assert.throws(() => engine.placeBet(s, { slot: 2, amount: 10 }), GameError);
  assert.throws(() => engine.placeBet(s, { slot: 0, amount: 10, auto: 1 }), GameError);
  engine.placeBet(s, { slot: 0, amount: 10 });
  engine.placeBet(s, { slot: 1, amount: 20 });
  assert.equal(s.balance, START_BALANCE - 30);
  assert.throws(() => engine.placeBet(s, { slot: 0, amount: 10 }), /already/);
  engine.cancelBet(s, { slot: 1 });
  assert.equal(s.balance, START_BALANCE - 10);
  await until(() => engine.round.phase === "flying");
  assert.throws(() => engine.cancelBet(s, { slot: 0 }), GameError);
  engine.stop();
});

test("auto cash-out pays exactly at the target, otherwise the bet is lost", async () => {
  const { engine } = setup();
  for (let i = 0; i < 4; i++) {
    const s = getSession();
    await until(() => engine.round.phase === "betting");
    const id = engine.round.id;
    engine.placeBet(s, { slot: 0, amount: 100, auto: 1.05 });
    await until(() => engine.round.id === id && engine.round.phase === "crashed");
    const [h] = s.history;
    if (engine.round.crash >= 1.05) {
      assert.equal(h.cashoutAt, 1.05);
      assert.equal(h.payout, 105);
    } else {
      assert.equal(h.cashoutAt, null);
      assert.equal(h.payout, 0);
    }
    assert.equal(s.balance, START_BALANCE - 100 + h.payout);
    await until(() => engine.round.id !== id);
  }
  engine.stop();
});

test("manual cash-out never pays at or above the crash point", async () => {
  const { engine } = setup();
  const s = getSession();
  await until(() => engine.round.phase === "betting");
  engine.placeBet(s, { slot: 0, amount: 10 });
  await until(() => engine.round.phase !== "betting");
  try {
    const me = engine.cashOut(s, { slot: 0 });
    assert.equal(me.slots[0].status, "cashed");
    assert.ok(me.slots[0].cashedAt < engine.round.crash);
  } catch (e) {
    assert.ok(e instanceof GameError); // instant crash: nothing to cash out
  }
  engine.stop();
});

test("bets placed during a flight are queued for the next round", async () => {
  const { engine } = setup({ bettingMs: 30 });
  const s = getSession();
  await until(() => engine.round.phase !== "betting");
  const id = engine.round.id;
  const me = engine.placeBet(s, { slot: 1, amount: 5 });
  assert.equal(me.slots[1].status, "queued");
  await until(() => engine.round.id === id + 1);
  assert.equal(engine.meView(s).slots[1].status, "placed");
  engine.stop();
});

test("revealed seeds form a verifiable chain", async () => {
  const { engine, events } = setup({ bettingMs: 10, crashedMs: 10 });
  await until(() => events.filter((e) => e.type === "state" && e.data.phase === "crashed").length >= 3);
  engine.stop();
  const crashed = events.filter((e) => e.type === "state" && e.data.phase === "crashed").map((e) => e.data);
  const { commitment } = engine.snapshot(null);
  assert.equal(sha256(crashed[0].seed), commitment);
  for (let i = 1; i < crashed.length; i++) assert.equal(sha256(crashed[i].seed), crashed[i - 1].seed);
  for (const c of crashed) assert.equal(crashFromSeed(c.seed), c.crash);
});

test("refill only when nearly broke and idle", () => {
  const { engine } = setup();
  const s = getSession();
  assert.throws(() => engine.refill(s), GameError);
  s.balance = 3;
  assert.equal(engine.refill(s).balance, START_BALANCE);
  engine.stop();
});

test("coach profile detects chasing losses", () => {
  const h = (bet, profit) => ({ bet, profit, payout: profit > 0 ? bet + profit : 0, cashoutAt: profit > 0 ? 2 : null, autoCashout: 2, crash: 1.5, balanceAfter: 500 });
  assert.equal(analyse([h(10, -10), h(20, -20), h(40, -40)]).profile, "chaser");
  assert.equal(analyse([h(10, 10), h(10, 10)]).profile, "balanced");
});

// ---- museum rewards ----
import { earn } from "../server/sessions.js";

test("exploring the museum earns tokens once per activity", () => {
  const s = getSession();
  const start = s.balance;
  assert.equal(earn(s, "room", "archives").amount, 40);
  assert.equal(earn(s, "room", "archives").amount, 0, "same room twice");
  assert.equal(earn(s, "tour", "space").amount, 120);
  assert.equal(earn(s, "room", "not-a-room").amount, 0);
  assert.equal(earn(s, "jackpot", "x").amount, 0);
  assert.equal(s.balance, start + 160);
});
