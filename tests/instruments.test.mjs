import test from "node:test";
import assert from "node:assert/strict";
import { course } from "../src/course.ts";
import {
  instrumentSteps,
  linePic,
  meterMode,
  meterText,
  dial,
} from "../src/instruments.ts";

const words = (t) => t.split(/\s+/).filter(Boolean).length;

test("every bench-supply lesson names its voltage and current limit", () => {
  course.forEach((c, i) => {
    const usb = /USB/.test(c.kit) && !/bench supply/i.test(c.kit);
    if (c.powered && !usb)
      assert.ok(c.supply, "lesson " + (i + 1) + " needs supply: [V, A]");
    if (c.supply) {
      const [v, a] = c.supply;
      assert.ok(v > 0 && v <= 12 && a > 0 && a <= 1, "lesson " + (i + 1));
    }
  });
});

test("the meter mode fits each lesson", () => {
  assert.equal(meterMode(1), "ohm");
  assert.equal(meterMode(3), "diode");
  assert.equal(meterMode(16), "diode");
  assert.equal(meterMode(17), "dcv");
  assert.equal(meterMode(18), null); // read off the supply's display
  assert.equal(meterMode(27), null);
  assert.equal(meterMode(26), "dcv"); // its second reading uses the meter
  assert.equal(meterMode(48), "dcv");
  assert.equal(meterMode(52), "dcv");
  assert.equal(meterMode(19), null); // live bench only
});

test("supply lessons get meter, power, voltage, limit and lead steps", () => {
  const steps = instrumentSteps(24);
  assert.deepEqual(
    steps.map((s) => s.title),
    [
      "Meter on DC volts",
      "Supply on, output off",
      "Set the voltage to 5.00 V",
      "Set the current limit to 0.050 A",
      "Plug in the leads",
    ],
  );
  assert.match(steps[3].text, /0\.050\. That is 50 mA/);
  assert.equal(steps[2].pic.focus, "v");
  assert.equal(steps[2].pic.out, false);
  assert.match(instrumentSteps(26)[3].title, /0\.010 A/);
  // USB lessons and unpowered lessons get only the meter step.
  assert.equal(instrumentSteps(49).length, 1);
  assert.equal(instrumentSteps(1).length, 1);
  assert.equal(instrumentSteps(19).length, 0);
});

test("every step stays within 60 words", () => {
  for (const [, text] of Object.values(meterText))
    assert.ok(words(text) <= 60, text);
  for (let n = 1; n <= course.length; n++)
    for (const s of instrumentSteps(n))
      assert.ok(words(s.text) <= 60, n + ": " + s.title);
});

test("supply actions in a lesson's own lines get a picture", () => {
  assert.equal(linePic(24, "Turn the output on.").focus, "out");
  const cc = linePic(26, "Read the supply's current display while CC is lit.");
  assert.equal(cc.focus, "adisplay");
  assert.equal(cc.cc, true);
  assert.equal(linePic(24, "Black on supply −, red on the LED long leg."), undefined);
  assert.equal(linePic(49, "Turn the output on."), undefined);
});

test("the dial matches the MS8233D photo, clockwise from OFF", () => {
  assert.deepEqual(dial.indexOf("⎓V"), 1);
  assert.deepEqual(dial.indexOf("Ω"), 3);
  assert.deepEqual(dial.indexOf("mA"), 7);
  assert.match(meterText.dcv[1], /first stop after OFF/);
  assert.match(meterText.ohm[1], /third stop/);
  assert.match(meterText.ma[1], /seventh stop/);
});

test("breadboard wiring steps are valid, short, and end with output on", async () => {
  const { wiring, pins, validPin } = await import("../src/wiring.ts");
  const { linePic } = await import("../src/instruments.ts");
  for (const [k, steps] of Object.entries(wiring)) {
    const n = Number(k);
    assert.ok(course[n - 1].supply, n + " is a bench-supply lesson");
    assert.equal(steps[0].add[0].kind, "leads", n + " starts with the leads");
    const last = steps.at(-1);
    assert.equal(last.add.length, 0, n);
    assert.equal(linePic(n, last.text).focus, "out", n + " ends with OUT");
    const used = new Set();
    for (const s of steps) {
      assert.ok(words(s.text) <= 60, n + ": " + s.text);
      for (const part of s.add)
        for (const pin of pins(part)) {
          assert.ok(validPin(pin), n + " pin " + pin);
          // Rails are shared; a main hole holds one leg.
          if (!/^[+-]/.test(pin)) {
            assert.ok(!used.has(pin), n + " reuses " + pin);
            used.add(pin);
          }
        }
    }
  }
  // Lesson 24's ground jumper is the part its second reading pulls out.
  assert.ok(wiring[24].some((s) => s.add.some((p) => p.label === "ground jumper")));
});
