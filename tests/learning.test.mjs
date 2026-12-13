import test from "node:test";
import assert from "node:assert/strict";
import { record } from "../src/learning.ts";
import { seed } from "../src/seed.ts";
import { complete } from "../src/state.ts";
test("series verification requires evidence and a check", () => {
  const s = structuredClone(seed);
  assert.equal(record(s, 2, "1", "Ω"), false);
  assert.equal(record(s, 2, "0.942", "kΩ"), true);
  assert.ok(!complete(s, 2));
  s.progress[1].passed = true;
  assert.ok(complete(s, 2));
  assert.equal(s.readings[2].value, "1");
});
test("diode needs both directions", () => {
  const s = structuredClone(seed);
  s.progress[2].step = 2;
  record(s, 3, "655", "mV");
  assert.ok(!s.progress[2].verified);
  assert.equal(record(s, 3, "0", "V"), false);
  record(s, 3, "", "OL");
  assert.ok(s.progress[2].verified);
});
