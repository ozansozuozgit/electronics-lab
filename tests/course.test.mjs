import test from "node:test";
import assert from "node:assert/strict";
import { course } from "../src/course.ts";
import { board, equivalent } from "../src/bench.ts";
import { parse, complete, fresh, context } from "../src/state.ts";
import {
  record,
  model,
  comparison,
  answer,
  resetRun,
  pause,
} from "../src/learning.ts";
import { seed } from "../src/seed.ts";
import { reading } from "../src/units.ts";
test("version one restore preserves a reverse test in progress, private work and existing credit", () => {
  const old = structuredClone(seed);
  old.version = 1;
  old.progress = old.progress.slice(0, 3);
  old.lesson = 3;
  old.progress[2].step = 3;
  old.readings.unshift({
    label: "Forward",
    lesson: 3,
    value: "617",
    unit: "mV",
    prediction: "low",
    ok: true,
    date: "Earlier",
    target: "0.45–0.85 V",
  });
  old.inventory[0].location = "Test only";
  const s = parse(old);
  assert.equal(s.progress.length, course.length);
  assert.equal(s.version, 10);
  assert.equal(s.progress[2].index, 1);
  assert.ok(complete(s, 1));
  assert.equal(s.inventory[0].location, "Test only");
  record(s, 3, "", "OL");
  assert.ok(s.progress[2].verified);
  assert.throws(() => parse({ ...s, progress: [] }));
});
test("mapped strips produce the displayed resistance for both steps", () => {
  for (const n of [5, 8, 9, 12, 14, 23]) {
    const expected = {
      5: [0, Infinity],
      8: [430, 224.56],
      9: [940, 470],
      12: [470, 224.56],
      14: [Infinity, 470],
      23: [470, 224.56],
    };
    for (const i of [0, 1])
      assert.equal(+equivalent(board(n, !!i)).toFixed(2), expected[n][i]);
  }
});
test("a failure in either direction stays unresolved and can be retried", () => {
  const s = structuredClone(seed);
  record(s, 3, "", "OL");
  record(s, 3, "", "OL");
  assert.match(comparison(s, 3), /Both directions/);
  assert.equal(s.progress[2].verified, false);
  resetRun(s, 3);
  record(s, 3, "0.63", "V");
  record(s, 3, "", "OL");
  assert.ok(s.progress[2].verified);
  assert.equal(s.readings.filter((r) => r.lesson === 3).length, 4);
});
test("meter drafts and missing parts survive export, retry cannot confer quiz credit", () => {
  const s = structuredClone(seed);
  s.progress[1].draft = "0.94";
  s.progress[1].unit = "kΩ";
  pause(s, 2, "Setup");
  const x = parse(JSON.parse(JSON.stringify(s)));
  assert.throws(() => record(x, 2, "940", "Ω"));
  pause(x, 2, "");
  record(x, 2, x.progress[1].draft, x.progress[1].unit);
  answer(x, 2, course[1].quiz[0][1]);
  answer(x, 2, course[1].quiz[1][2]);
  assert.equal(x.progress[1].hits, 0);
  assert.equal(complete(x, 2), false);
});
test("endpoints and units are bounded", () => {
  assert.equal(reading("0.003", "MΩ"), 3000);
  assert.equal(model(19, 0, true).value, 3);
  assert.equal(model(19, 0, false).value, 0);
  assert.equal(model(20, 0, false).value, 0);
  assert.equal(model(20, 3.3, false).value, 1023);
  assert.equal(model(21, 100, false).value, 10);
});
test("every lesson can be completed from real entry types, with independent quiz evidence", () => {
  const values = [
    [330, 331],
    [940],
    [620, "OL"],
    ["OL", 0.4],
    [0.5, "OL"],
    [0.2, "OL"],
    [429, 471],
    [430, 225],
    [941, 470],
    [10200, 10150],
    [9980, 4220],
    [470, 224],
    ["OL", 0.2],
    ["OL", 468],
    [2000, 8000],
    [603, 647],
    [5, 1.65],
    [8, 5],
    [1, 1],
    [1.65, 3.3],
    [25, 75],
    [500, 2500],
    [470, 225],
  ];
  // Lessons 24 onward: a value inside each rule, in that reading's first unit.
  const scale = { mA: 1000, mV: 1000, ms: 1000, "µA": 1e6, kΩ: 0.001, MΩ: 1e-6 };
  const unitOf = (c, j) => c.readings[j][4]?.[0] ?? c.units?.[0] ?? "Ω";
  const pick = (c, j) => {
    const rule = c.readings[j][3],
      unit = unitOf(c, j),
      k = scale[unit] ?? 1;
    if (rule === "open") return "OL";
    if (rule === "low") return +(0.5 * Math.min(1, k)).toFixed(6);
    if (rule === "notshort") return +(1000 * k).toFixed(6);
    if (rule === "positive") return 1;
    if (rule === "rise") return 200;
    if (rule === "partial") return 1;
    const [lo, hi] = rule.split("..").map(Number);
    return +(((lo + hi) / 2) * k).toPrecision(6);
  };
  for (const c of course.slice(values.length))
    values.push(c.readings.map((_, j) => pick(c, j)));
  const s = structuredClone(seed);
  assert.equal(course.length, 90);
  assert.equal(course.length, values.length);
  for (const [i, c] of course.entries()) {
    const n = i + 1;
    s.lesson = n;
    s.progress[i] = fresh();
    const p = s.progress[i];
    p.step = 3;
    assert.ok(c.pre.every((id) => id < n && complete(s, id)));
    assert.equal(c.readings.length, values[i].length);
    for (const [j, val] of values[i].entries()) {
      if (c.virtual) {
        p.setting = val;
        p.variant = n === 19 && !!j;
      }
      assert.ok(
        record(
          s,
          n,
          String(val),
          val === "OL"
            ? "OL"
            : c.units || c.readings[j][4]
              ? unitOf(c, j)
              : [3, 16].includes(n)
                ? "mV"
                : "Ω",
        ),
        n + " step " + j,
      );
      assert.equal(
        s.readings[0].virtual,
        !!(c.virtual || c.capture || c.source === "wokwi"),
      );
    }
    assert.equal(p.step, 4);
    assert.ok(p.verified);
    assert.ok(!complete(s, n));
    assert.ok(comparison(s, n));
    for (const q of c.quiz) {
      assert.equal(new Set(q.slice(1, 4)).size, 3);
      assert.ok(answer(s, n, q[1]));
    }
    assert.ok(complete(s, n));
  }
  // The context lists only the newest readings; bench ones stay labeled.
  const bench = { ...s, readings: s.readings.filter((r) => r.virtual) };
  assert.match(context(parse(bench)), /\[simulated\]/);
});
test("difficulty affects review interval only after evidence", () => {
  const s = structuredClone(seed),
    q = course[1].quiz;
  const p = s.progress[1];
  p.difficulty = "Too hard";
  answer(s, 2, q[0][1]);
  answer(s, 2, q[1][1]);
  assert.equal(Math.round((Date.parse(p.due) - Date.now()) / 86400000), 1);
  assert.equal(complete(s, 2), false);
  p.difficulty = "Too easy";
  answer(s, 2, q[0][1]);
  answer(s, 2, q[1][1]);
  assert.equal(Math.round((Date.parse(p.due) - Date.now()) / 86400000), 7);
});
