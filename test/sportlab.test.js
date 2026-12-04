import test from "node:test";
import assert from "node:assert/strict";
import { bikeSizeFor, heightRanges, keyFacts, layoutFor, maxLoad, priceInfo, productById, sockSizeFor } from "../src/data/sportlab.js";
import { parseAdviceRequest, ruleAdvice } from "../server/sportlab.js";

const bike = productById.gravel;
const socks = productById.chaussettes;

test("bike size guide reads the product's own ranges", () => {
  assert.deepEqual(heightRanges(bike)[0], { size: "XS", min: 154, max: 165 });
  assert.equal(heightRanges(bike).length, 5);
  assert.deepEqual(bikeSizeFor(bike, 176), { status: "ok", size: "M" });
  // between two sizes: take the smaller one (Decathlon's rule)
  assert.deepEqual(bikeSizeFor(bike, 165), { status: "between", size: "XS", other: "S" });
  assert.deepEqual(bikeSizeFor(bike, 166), { status: "between", size: "XS", other: "S" });
  assert.equal(bikeSizeFor(bike, 140).status, "short");
  assert.equal(bikeSizeFor(bike, 210).status, "tall");
});

test("sock pack follows the shoe size", () => {
  assert.deepEqual(sockSizeFor(socks, 37), { status: "ok", size: "35/38" });
  assert.deepEqual(sockSizeFor(socks, 44), { status: "ok", size: "43/46" });
  assert.equal(sockSizeFor(socks, 30).status, "none");
});

test("prices, limits and key facts come from the data", () => {
  const p = priceInfo(socks);
  assert.equal(p.quantity, 3);
  assert.equal(p.perUnit, 1);
  assert.equal(p.discount, 40);
  assert.equal(maxLoad(bike), 110);
  assert.ok(keyFacts(bike).includes("charge max. 110 kg"));
});

test("the page changes shape with product, level and era", () => {
  const ids = (l) => l.map((b) => b.id);
  assert.equal(ids(layoutFor(socks, "beginner", 2026))[0], "size");
  assert.ok(!ids(layoutFor(socks, "beginner", 2026)).includes("specs"));
  assert.equal(ids(layoutFor(bike, "expert", 2026))[0], "specs");
  assert.ok(layoutFor(bike, "expert", 2026).find((b) => b.id === "specs").open);
  assert.ok(!layoutFor(bike, "beginner", 2026).find((b) => b.id === "specs").open);
  assert.equal(ids(layoutFor(bike, "beginner", 2046))[0], "secondLife");
});

test("advice requests are validated", () => {
  assert.equal(parseAdviceRequest({ product: "gravel", level: "expert", goal: "tennis" }), null);
  assert.equal(parseAdviceRequest({ product: "nope", level: "expert", goal: "commute" }), null);
  const r = parseAdviceRequest({ product: "gravel", level: "expert", goal: "commute", question: "x".repeat(500), lang: "de" });
  assert.equal(r.question.length, 200);
  assert.equal(r.lang, "fr");
});

test("rules advice uses the goal and the data", () => {
  const a = ruleAdvice(bike, { level: "regular", goal: "bikepacking", question: "", lang: "fr" });
  assert.equal(a.points.length, 3);
  assert.match(a.points[0], /chargement/);
  assert.match(a.points[2], /Sacoches/);
  assert.match(a.watchOut, /110 kg/);
  assert.equal(a.answer, "");
  const b = ruleAdvice(socks, { level: "beginner", goal: "daily", question: "machine ?", lang: "en" });
  assert.match(b.points[0], /irritations|coton/i);
  assert.ok(b.answer.length > 0);
});
