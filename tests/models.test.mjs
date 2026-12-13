import test from "node:test";
import assert from "node:assert/strict";
import { reading, agrees, conversion } from "../src/units.ts";
import { lessonCircuit, fromBoard, playground } from "../src/sim/presets.ts";
import { freshLive, advance, meter } from "../src/sim/live.ts";
import { board, equivalent, withFault } from "../src/bench.ts";
import { benchValue } from "../src/bench.ts";

test("units and physical repeat", () => {
  assert.equal(reading("0.94", "kΩ"), 940);
  assert.equal(reading("650", "mV"), 0.65);
  assert.equal(reading("", "OL"), Infinity);
  assert.throws(() => reading("", "Ω"));
  assert.equal(agrees(1, 940), false);
  assert.equal(agrees(1000, 940), false);
  assert.ok(agrees(946, 940));
});
test("show both units before saving", () => {
  assert.equal(conversion("0.940", "kΩ"), "0.940 kΩ = 940 Ω");
  assert.equal(conversion("650", "mV"), "650 mV = 0.65 V");
  assert.equal(conversion("1", "Ω"), "1 Ω = 0.001 kΩ");
});

const read = (c) => {
  const s = freshLive(c),
    sol = advance(c, s, 1 / 60).sol;
  return meter(c, s, sol, c.probes.red, c.probes.black, c.mode);
};

test("every lesson opens a bench circuit that solves", () => {
  for (let n = 1; n <= 23; n++) {
    const layout = [5, 8, 9, 12, 14, 23].includes(n) ? board(n, false) : null;
    const c = layout
      ? fromBoard(layout.paths, layout.contacts)
      : lessonCircuit(n);
    assert.ok(c, "lesson " + n);
    const sol = advance(c, freshLive(c), 1 / 60).sol;
    for (const v of Object.values(sol.v))
      assert.ok(Number.isFinite(v), "lesson " + n);
  }
  for (const p of playground) assert.ok(p.build().parts.length > 1, p.title);
});

test("breadboard lessons: the bench meter agrees with the strip model", () => {
  for (const n of [8, 9, 12, 14, 23])
    for (const second of [false, true]) {
      const layout = board(n, second);
      const want = equivalent(layout);
      const got = read(fromBoard(layout.paths, layout.contacts)).value;
      if (want === Infinity) assert.equal(got, Infinity, n + " " + second);
      else
        assert.ok(
          Math.abs(got - want) < 0.1 + want * 0.001,
          `${n} ${second}: ${got} vs ${want}`,
        );
    }
  const faulty = board(23, true);
  assert.ok(
    Math.abs(
      read(fromBoard(withFault(faulty.paths), faulty.contacts)).value - 470,
    ) < 0.5,
    "the practice fault reads 470 Ω pressed",
  );
});

test("meter-check lessons read the values the lessons expect", () => {
  const near = (n, second, want, tol) => {
    const v = read(lessonCircuit(n, { guided: true, second })).value;
    assert.ok(Math.abs(v - want) <= tol, `lesson ${n}: ${v} vs ${want}`);
  };
  near(1, false, 330, 0.5);
  near(2, false, 940, 0.5);
  near(7, false, 430, 0.5);
  near(7, true, 470, 0.5);
  near(10, false, 10000, 5);
  near(11, true, 4000, 5);
  near(15, false, 2000, 10);
  near(15, true, 20000, 100);
  near(16, false, 0.64, 0.01);
  near(16, true, 0.66, 0.01);
  near(4, true, 0, 0.1);
  assert.equal(read(lessonCircuit(4, { guided: true })).text, "OL");
  assert.equal(read(lessonCircuit(13, { guided: true })).text, "OL");
  assert.equal(
    read(lessonCircuit(6, { guided: true, second: true })).text,
    "OL",
  );
  assert.equal(benchValue(6, true), "OL on a split rail");
  const fwd = read(lessonCircuit(3, { guided: true })).value;
  assert.ok(fwd > 0.45 && fwd < 0.85);
  assert.equal(
    read(lessonCircuit(3, { guided: true, second: true })).text,
    "OL",
  );
});

test("lessons 17 and 18 on the bench supply give the lesson's answers", () => {
  // 17: 5 V into 330 Ω. Limit 50 mA holds 5 V (CV); limit 5 mA holds 1.65 V (CC).
  const cv = read(lessonCircuit(17, { guided: true })).value;
  assert.ok(Math.abs(cv - 5) < 0.05, "CV reads 5 V, got " + cv);
  const cc = read(lessonCircuit(17, { guided: true, second: true })).value;
  assert.ok(Math.abs(cc - 0.005 * 330) < 0.05, "CC reads 1.65 V, got " + cc);
  // 18: LED at 5 V. 330 Ω lands in the lesson's window; 470 Ω gives less.
  const flow = (second) => {
    const c = lessonCircuit(18, { second });
    return advance(c, freshLive(c), 1 / 60).sol.i.r1;
  };
  const a = flow(false),
    b = flow(true);
  assert.ok(a > 0.004 && a < 0.014, "330 Ω flow " + a);
  assert.ok(b > 0 && b < a, "470 Ω flow " + b);
});
