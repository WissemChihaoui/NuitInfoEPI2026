import { test } from "node:test";
import assert from "node:assert/strict";
import * as server from "../server/fair.js";
import * as browser from "../src/rooms/casino/fair.js";

test("crash point is deterministic and within bounds", () => {
  assert.equal(server.crashFromSeed("seed"), server.crashFromSeed("seed"));
  for (let n = 1; n <= 2000; n++) {
    const c = server.crashFromSeed(`s3cr3t-${n}`);
    assert.ok(c >= 1 && c <= server.MAX_CRASH, `seed ${n}: ${c}`);
    assert.equal(Math.round(c * 100) / 100, c);
  }
});

test("hash chain links every round to the previous one and to the commitment", () => {
  const chain = server.buildChain(50);
  for (let k = 1; k <= 50; k++) assert.equal(server.sha256(chain[k]), chain[k - 1]);
  let h = chain[37];
  for (let i = 0; i < 37; i++) h = server.sha256(h);
  assert.equal(h, chain[0], "hashing round 37's seed 37 times gives the commitment");
});

test("browser verifier matches the server", async () => {
  for (let n = 1; n <= 300; n++) assert.equal(await browser.crashFromSeed(`verify-${n}`), server.crashFromSeed(`verify-${n}`));
  assert.equal(await browser.sha256("abc"), server.sha256("abc"));
});

test("observed odds match P(reach m) = 0.97 / m", () => {
  const N = 200_000;
  const counts = { 1.01: 0, 2: 0, 10: 0 };
  for (let n = 1; n <= N; n++) {
    const c = server.crashFromSeed(`distribution-${n}`);
    for (const m of Object.keys(counts)) if (c >= Number(m)) counts[m]++;
  }
  for (const [m, k] of Object.entries(counts)) {
    const expected = server.probReach(Number(m));
    assert.ok(Math.abs(k / N - expected) < 0.01, `P(>=${m}) observed ${(k / N).toFixed(4)} vs ${expected.toFixed(4)}`);
  }
});

test("every target has the same expected value (-house edge)", () => {
  for (const m of [1.5, 2, 5, 20]) {
    const ev = server.probReach(m) * m - 1;
    assert.ok(Math.abs(ev + server.HOUSE_EDGE) < 1e-9, `target ${m}: EV ${ev}`);
  }
  assert.equal(server.probReachFrom(2, 4), 0.5);
});

test("multiplier curve and its inverse agree", () => {
  for (const m of [1.5, 2, 10, 100]) assert.ok(Math.abs(server.multiplierAt(server.msToReach(m) + 1) - m) < 0.011);
});

// ---- time rocket (museum mapping) ----
import { displayYear, memoryForYear, multiplierFor, yearAt } from "../src/data/timeRocket.js";

test("time rocket: multiplier ↔ year", () => {
  assert.equal(yearAt(1, 2026), 2026);
  assert.equal(Math.round(yearAt(10, 2026)), 2046);
  assert.equal(displayYear(2, 2026), 2032);
  assert.ok(Math.abs(multiplierFor(2046, 2026) - 10) < 1e-9);
  assert.ok(Math.abs(yearAt(multiplierFor(2037, 2006), 2006) - 2037) < 1e-9);
});

test("time rocket: cashing out unlocks the farthest locked memory reachable", () => {
  const none = () => false;
  assert.equal(memoryForYear(2030, 2026, none).year, 2029);
  assert.equal(memoryForYear(2046, 2026, none).year, 2046);
  assert.equal(memoryForYear(2028, 2026, none), null);
  assert.equal(memoryForYear(2046, 2046, none), null, "nothing is ahead of 2046");
  assert.equal(memoryForYear(2046, 2026, (id) => id === "museum").year, 2044, "skips memories already unlocked");
});
