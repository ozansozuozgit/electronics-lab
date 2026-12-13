import { test } from "node:test";
import assert from "node:assert/strict";
import { board, connected, placements } from "../src/bench.ts";
import { record } from "../src/learning.ts";
import { seed } from "../src/seed.ts";
test("A strip crosses a closed contact or jumper, never a gap or resistor", () => {
  assert.deepEqual(connected(board(23, false).paths, "B15"), [
    "A15",
    "B15",
    "C15",
    "D15",
    "E15",
  ]);
  assert.equal(connected(board(23, true).paths, "C15").length, 10);
  assert.ok(connected(board(9, true).paths, "C20").includes("E15"));
  assert.ok(!connected([], "E10").includes("F10"));
});
test("each setup introduces exactly the first test's parts, then jumpers", () => {
  for (const n of [5, 8, 9, 12, 14, 23]) {
    const { paths, contacts } = board(n, false);
    assert.deepEqual(
      placements(n)
        .slice(1, -1)
        .map((a) => a.pins),
      [...paths.map(([c, a, b]) => [c + a, c + b]), contacts],
    );
  }
});
test("little change prompts a check of the switched path and preserves evidence", () => {
  const s = structuredClone(seed);
  record(s, 23, "0.47", "kΩ");
  record(s, 23, "471", "Ω");
  assert.match(s.progress[22].feedback, /B15 and C15/);
  record(s, 23, "225", "Ω");
  assert.ok(s.progress[22].verified);
  assert.equal(s.readings[1].value, "471");
});
import { equivalent } from "../src/bench.ts";
test("a new build can move the first resistor to column D without moving its electrical nodes", () => {
  for (const n of [8, 9, 12, 14, 23]) {
    for (const second of [true, false]) {
      const changed = board(n, second, "D");
      assert.equal(equivalent(changed), equivalent(board(n, second)));
      assert.equal(changed.paths[0][0], "D");
      assert.equal(placements(n, "D")[1].pins[0], "D10");
      assert.equal(board(n, second).paths[0][0], "A");
    }
  }
});
