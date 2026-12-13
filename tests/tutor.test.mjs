import test from "node:test";
import assert from "node:assert/strict";
import { course } from "../src/course.ts";
import { lessonBrief, question, systemPrompt } from "../src/tutor.ts";

test("every lesson has a tutor brief, and the prompt carries it", () => {
  for (let n = 1; n <= course.length; n++) {
    const brief = lessonBrief(n);
    assert.match(brief, new RegExp(`^Lesson ${n}: `));
    assert.ok(!brief.includes("undefined"), `lesson ${n} brief has a gap`);
  }
  const q = question.parse({ lesson: 54, question: "Why OL?", history: [] });
  assert.ok(systemPrompt(q).includes(lessonBrief(54)));
  assert.ok(!/\b(he|his|him)\b/.test(systemPrompt(q)));
});
