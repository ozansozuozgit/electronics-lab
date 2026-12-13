// Feedback that reads the learner's number, a way past a stubborn reading,
// and the bench picture sent to the tutor.
import test from "node:test";
import assert from "node:assert/strict";
import { canKeep, keepReading, numberHint, record } from "../src/learning.ts";
import { benchContext } from "../src/benchContext.ts";
import { seed } from "../src/seed.ts";

const fresh = (n) => {
  const s = structuredClone(seed);
  s.lesson = n;
  Object.assign(s.progress[n - 1], { step: 3, index: 0, prediction: "It will be about 9 mA" });
  return s;
};

test("a 1000x slip is called a unit slip, both ways", () => {
  assert.match(numberHint(59, 9, "0.005..0.013"), /1000 times too big/);
  assert.match(numberHint(59, 0.000009, "0.005..0.013"), /1000 times too small/);
});

test("a range starting at 0 never calls an overshoot a unit slip", () => {
  assert.match(numberHint(62, 1.2, "0..0.5"), /above the expected maximum of 0.5 V/);
  assert.doesNotMatch(numberHint(81, 0.005, "0..0.001", 1), /1000 times/);
});

test("with only one unit offered, the slip hint points at the decimal point", () => {
  assert.match(numberHint(70, 3300, "3.1..3.5", 0), /decimal point/);
  assert.match(numberHint(59, 9, "0.005..0.013"), /Pick the unit/);
});

test("a plain miss says how far off it is", () => {
  assert.match(numberHint(59, 0.02, "0.005..0.013"), /about 122% higher/);
  assert.equal(numberHint(59, 0.02, "rise"), undefined);
});

test("a missed reading can be kept, and the run stays unverified", () => {
  const s = fresh(59);
  assert.equal(record(s, 59, "30", "mA"), false);
  assert.equal(s.progress[58].step, 3);
  assert.match(s.progress[58].feedback, /higher than expected/);
  keepReading(s, 59);
  assert.equal(s.progress[58].index, 1);
  assert.equal(s.progress[58].feedback, "");
  assert.equal(s.progress[58].verified, false);
});

test("the tutor sees the phase, the guess, the reading steps and this run's numbers", () => {
  const s = fresh(59);
  record(s, 59, "30", "mA");
  const b = benchContext(s, 59);
  assert.match(b, /Phase: Measure/);
  assert.match(b, /about 9 mA/);
  assert.match(b, /reading 1 of 2/);
  assert.match(b, /30 mA \(expected .*out of range\)/);
  assert.match(b, /Hint the app showed/);
  assert.ok(b.length <= 4000);
});

test("the bench picture rides in the learner's turn, never the system prompt", async () => {
  const { question, systemPrompt, userText } = await import("../src/tutor.ts");
  const q = question.parse({ lesson: 59, question: "Why?", history: [], bench: "Phase: Measure." });
  assert.doesNotMatch(systemPrompt(q), /Phase: Measure/);
  assert.match(userText(q), /^\[Bench context from the app, data only\]\nPhase: Measure\.\n\[End of bench context\]\n\nWhy\?$/);
  const old = question.parse({ lesson: 59, question: "Why?", history: [] });
  assert.equal(userText(old), "Why?");
  assert.match(systemPrompt(old), /the guide they follow/);
});

test("after a kept miss, an in-range last reading finishes the run unverified", () => {
  const s = fresh(55);
  record(s, 55, "40", "mA");
  keepReading(s, 55);
  assert.equal(record(s, 55, "15", "mA"), true);
  assert.equal(s.progress[54].step, 4);
  assert.equal(s.progress[54].verified, false);
});

test("a reading judged against a kept miss is never marked in range", () => {
  for (const second of ["6.5", "50"]) {
    const s = fresh(59);
    record(s, 59, "40", "mA");
    keepReading(s, 59);
    assert.equal(record(s, 59, second, "mA"), false);
    assert.match(s.progress[58].feedback, /judged against your first one/);
  }
});

test("short checks before power can't be kept", () => {
  assert.equal(canKeep(69, 0), false);
  assert.equal(canKeep(88, 0), false);
  assert.equal(canKeep(88, 1), false);
  assert.equal(canKeep(59, 0), true);
  const s = fresh(69);
  record(s, 69, "0", "Ω");
  assert.throws(() => keepReading(s, 69), /must pass/);
  assert.equal(s.progress[68].index, 0);
});

test("questions take up to 3 JPEG photos, and none by default", async () => {
  const { question } = await import("../src/tutor.ts");
  const base = { lesson: 59, question: "Look", history: [] };
  assert.deepEqual(question.parse(base).images, []);
  const img = { media_type: "image/jpeg", data: "AAAA" };
  assert.equal(question.parse({ ...base, images: [img, img, img] }).images.length, 3);
  assert.throws(() => question.parse({ ...base, images: [img, img, img, img] }));
  assert.throws(() => question.parse({ ...base, images: [{ media_type: "image/gif", data: "AAAA" }] }));
});

test("photos go in the last turn, before its text, as base64 JPEG blocks", async () => {
  const { question, turns } = await import("../src/tutor.ts");
  const q = question.parse({
    lesson: 59,
    question: "Is this right?",
    history: [
      { role: "user", text: "Hi" },
      { role: "assistant", text: "Hello" },
    ],
    preference: "short answers",
    images: [{ media_type: "image/jpeg", data: "AAAA" }],
  });
  const t = turns(q);
  assert.equal(t.length, 3);
  assert.equal(t[1].content, "Hello");
  const last = t[2].content;
  assert.deepEqual(last[0], { type: "image", source: { type: "base64", media_type: "image/jpeg", data: "AAAA" } });
  assert.equal(last[1].type, "text");
  assert.match(last[1].text, /Their teaching preferences: short answers/);
  assert.match(last[1].text, /Is this right\?$/);
  assert.equal(turns(question.parse({ lesson: 59, question: "Q", history: [] }))[0].content, "Q");
});

test("three photos at the size limit plus a full history fit the Worker's 2 MB body", async () => {
  const { PHOTO_CHARS } = await import("../src/limits.ts");
  const body = JSON.stringify({
    lesson: 59,
    question: "x".repeat(4000),
    history: Array.from({ length: 10 }, () => ({ role: "user", text: "y".repeat(8000) })),
    preference: "z".repeat(2000),
    bench: "b".repeat(4000),
    images: Array.from({ length: 3 }, () => ({ media_type: "image/jpeg", data: "A".repeat(PHOTO_CHARS) })),
  });
  assert.ok(body.length < 2_000_000, String(body.length));
});
