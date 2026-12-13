import test from "node:test";
import assert from "node:assert/strict";
import { guides, functions } from "../src/guide.ts";
import { course } from "../src/course.ts";
test("each lesson has an independent explanation and a two-way model prediction", () => {
  // Guides cover the first 23 lessons; later lessons teach through their card.
  assert.equal(guides.length, 23);
  assert.equal(new Set(guides.map((g) => g.question)).size, guides.length);
  for (const [i, g] of guides.entries()) {
    assert.ok(functions.includes(g.stage));
    assert.ok(g.reasoning.includes("\n\n"));
    for (const part of [
      g.question,
      g.now,
      g.project,
      g.heading,
      g.takeaway,
      g.elsewhere,
    ])
      assert.ok(part.trim());
    const [prompt, a, b, index, why] = g.tryIt;
    assert.ok(prompt.endsWith("?") && a !== b && [0, 1].includes(index) && why);
    assert.notEqual(prompt, course[i].predict);
    for (const match of JSON.stringify(g).matchAll(/Lesson (\d+)/g))
      assert.ok(+match[1] <= course.length);
  }
});
import { sameWork, parse } from "../src/state.ts";
import { seed } from "../src/seed.ts";
test("only a remote navigation change can be retried without losing work", () => {
  const saved = parse(seed);
  const other = parse({ ...saved, lesson: 3 });
  assert.ok(sameWork(saved, other));
  for (const edit of [
    (s) => s.notes.pop(),
    (s) => (s.progress[1].draft = "47"),
    (s) => s.readings.pop(),
    (s) => (s.inventory[0].quantity = "4 more"),
    (s) => s.progress[1].attempts++,
  ]) {
    const next = structuredClone(other);
    edit(next);
    assert.equal(sameWork(saved, next), false);
  }
});
