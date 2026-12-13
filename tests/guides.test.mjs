// Step-by-step bench guides: every hands-on lesson has one, one list of
// steps per reading, real breadboard holes, and the generated supply and
// meter setup where the lesson uses them.
import test from "node:test";
import assert from "node:assert/strict";
import { course } from "../src/course.ts";
import { basics } from "../src/basics/index.ts";
import { guides } from "../src/basics/guides.ts";
import { validPin } from "../src/steps.ts";
import { firstTimeSteps, meterSteps, supplySteps } from "../src/instruments.ts";

const pinsOf = (p) =>
  p.kind === "jumper" || p.kind === "resistor" ? [p.from, p.to]
  : p.kind === "led" ? [p.long, p.short]
  : p.kind === "diode" ? [p.plain, p.band]
  : p.kind === "cap" ? [p.plus, p.minus]
  : p.kind === "pot" ? [p.a, p.wiper, p.b]
  : p.kind === "clip" || p.kind === "probe" ? [p.pin]
  : p.kind === "remove" ? p.pins
  : [];

for (const { id: n } of basics) {
  const c = course[n - 1];
  if (!c.readings?.length || c.capture) continue;
  test(`lesson ${n} has a step-by-step guide`, () => {
    const g = guides[n];
    assert.ok(g, "guide missing");
    assert.ok(g.big && g.idea && g.parts.length, "big, idea and parts");
    assert.equal(g.measure.length, c.readings.length, "one step list per reading");
    for (const s of [...g.build, ...g.measure.flat(), ...g.finish]) {
      assert.ok(s.do?.trim(), "every step says what to do");
      for (const p of s.add ?? []) for (const pin of pinsOf(p)) assert.ok(validPin(pin), `hole ${pin}`);
      if (s.add?.some((p) => p.kind === "button"))
        for (const p of s.add) if (p.kind === "button") assert.ok(p.rowA >= 1 && p.rowB <= 30);
    }
    for (const m of g.measure) assert.ok(m.length, "each reading has steps");
  });
}

test("the supply routine names knobs, directions and posts", () => {
  const steps = supplySteps(59).map((s) => s.do + " " + (s.why ?? "") + " " + (s.see ?? "")).join(" ");
  for (const w of ["POWER", "OUT", "OCP", "V-COARSE", "V-FINE", "A-COARSE", "A-FINE", "Clockwise", "blinking", "3 seconds", "red", "black", "GND"])
    assert.match(steps, new RegExp(w), w);
  assert.ok(firstTimeSteps(55).length > 0, "first-time steps on lesson 55");
  assert.equal(firstTimeSteps(59).length, 0, "first-time steps only once");
  // The display shows the settings digit by digit: 5.00 V and 0.020 A.
  assert.match(steps, /read 5\b/);
  assert.match(steps, /read 00\b/);
  assert.match(steps, /starts with 0\.0\b/);
  assert.match(steps, /read 20\b/);
});

test("the meter routine keeps the red probe out of 10A", () => {
  for (const { id: n } of basics) {
    const text = meterSteps(n).map((s) => s.do + " " + (s.why ?? "")).join(" ");
    if (!text) continue;
    assert.match(text, /COM/);
    assert.ok(!/into (the )?10A/i.test(text), `lesson ${n} sends a probe into 10A`);
  }
});
