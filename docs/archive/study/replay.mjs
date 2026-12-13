// Fictional journeys, with authored decisions and inputs, through production learning logic.
// No web server, browser, personal database, clock measurements or model inference.
import assert from "node:assert/strict";
import fs from "node:fs";
import { course } from "../src/course.ts";
import { seed } from "../src/seed.ts";
import { complete, parse, fresh } from "../src/state.ts";
import { answer, record, pause, comparison, missing } from "../src/learning.ts";
const profiles = JSON.parse(
  fs.readFileSync(new URL("profiles.json", import.meta.url)),
);
const fixtures = [
  [329, 330],
  [942],
  [642, "OL"],
  ["OL", 0.3],
  [0.5, "OL"],
  [0.4, "OL"],
  [433, 469],
  [429, 225],
  [942, 470],
  [9890, 9900],
  [9890, 4220],
  [470, 225],
  ["OL", 0.3],
  ["OL", 469],
  [1600, 8400],
  [634, 652],
  [10, 4],
  [330, 470],
  [1, 1],
  [1.65, 3.3],
  [25, 75],
  [2000, 6000],
  [471, 225],
];
// Each error is the response selected at the first concept check.
// An equivalent bench fixture is offered after a preview only when suitable.
const choices = [
  { miss: [2, 6, 15, 21], stop: [3, 9, 16, 23] },
  { miss: [7, 19, 20], units: true },
  {
    miss: [2, 5, 8, 12, 23],
    bad: { 2: 470, 5: 0, 8: 430, 9: 0, 12: 695, 23: 470 },
  },
  { skip: [1, 2, 3, 7, 10, 11, 15, 16, 22, 23], miss: [2, 9, 12, 19, 22, 23] },
  { bad: { 1: 345, 3: 419, 4: 4, 7: 445, 10: 8500, 16: 880 }, miss: [20] },
  { interrupt: true, bad: { 3: 0, 13: 0, 14: 0 } },
  { jump: true, miss: [11, 12, 17, 22, 23] },
  { absent: [3, 10, 11, 13, 14, 15, 16, 22, 23], miss: [3, 10, 15, 16] },
  { miss: [1, 2, 3, 4, 6, 11, 15, 18, 19, 20, 23], interrupt: true },
  {
    bad: {
      2: "OL",
      3: "OL",
      5: 0,
      6: 32,
      8: 430,
      9: 940,
      12: 470,
      13: "OL",
      14: 0,
      15: 1450,
      16: "OL",
      17: 3,
      18: 430,
      19: 3,
      20: 2,
      21: 10,
      22: 2120,
      23: 0,
    },
  },
];
const rows = [];
for (const [i, [profile]] of profiles.entries()) {
  let s = structuredClone(seed);
  const role = { miss: [], ...choices[i] };
  const ids = course.map((_, j) => j + 1);
  if (role.jump) ids.unshift(ids.pop());
  for (const n of ids) {
    const c = course[n - 1],
      events = [];
    s.lesson = n;
    const gap = missing(s, n);
    if (gap.length) events.push("Review " + gap.join("/"));
    // A review of L1 uses a blank copy, never the owner's completion.
    s.progress[n - 1] = fresh();
    const p = () => s.progress[n - 1];
    const check = () => {
      const q = c.quiz[0];
      const miss = role.miss.includes(n);
      answer(s, n, q[miss ? 2 : 1]);
      if (miss) {
        events.push("Missed Q1, saw explanation");
        assert.equal(p().hits, 0);
      } else answer(s, n, c.quiz[1][1]);
    };
    if (role.absent?.includes(n)) {
      pause(s, n, "Part uncertain");
      events.push("Pause for identification");
      check();
    } else if (role.skip?.includes(n) || (role.jump && gap.length)) {
      check();
      events.push("Quiz preview only");
      assert.equal(p().verified, false);
    } else {
      p().step = 3;
      p().prediction = role.miss.includes(n)
        ? c.quiz[0][2]
        : "Tentative estimate";
      for (const [j, raw] of fixtures[n - 1].entries()) {
        const bad = role.bad?.[n];
        let val =
          bad !== undefined && j === (n === 2 || n === 7 || n === 16 ? 0 : 1)
            ? bad
            : raw;
        let unit = val === "OL" ? "OL" : [3, 16].includes(n) ? "mV" : "Ω";
        if (c.virtual) {
          p().setting = val;
          p().variant = n === 17 || (n === 19 && j === 1);
        } else if (role.units && typeof val === "number") {
          if (n === 2) {
            assert.ok(!record(s, n, "0.942", "Ω"));
            events.push("0.942 Ω rejected, corrected to kΩ");
          }
          val = val / 1000;
          unit = unit === "mV" ? "V" : "kΩ";
        }
        if (role.interrupt) {
          p().draft = String(val);
          p().unit = unit;
          s = parse(JSON.parse(JSON.stringify(s)));
          assert.equal(p().draft, String(val));
          assert.equal(p().index, j);
          if (!j) events.push("Draft restored");
        }
        if (!record(s, n, String(val), unit)) {
          events.push(
            "Unexpected " +
              (c.virtual
                ? "control " + val
                : val === "OL"
                  ? "OL"
                  : val + " " + unit),
          );
          if (p().index === j) break;
        }
        if (role.stop?.includes(n) && !j && p().step === 3) {
          events.push("Stopped between readings");
          break;
        }
      }
      if (p().step === 4) assert.ok(comparison(s, n));
      if (!role.stop?.includes(n)) check();
    }
    const status = p().paused
      ? "Paused"
      : p().step === 0
        ? "Preview"
        : p().feedback || (p().step === 4 && !p().verified)
          ? "Investigate"
          : !p().verified
            ? "Resume"
            : !p().passed
              ? "Review"
              : "Complete";
    assert.equal(complete(s, n), status === "Complete");
    if (status === "Complete")
      assert.equal(
        s.readings.filter((e) => e.lesson === n && e.run === 0 && e.ok).length,
        c.readings.length,
      );
    rows.push({ profile, n, status, events });
  }
}
assert.equal(new Set(rows.map((r) => r.profile + r.n)).size, 230);
const statuses = [
  "Complete",
  "Resume",
  "Preview",
  "Paused",
  "Investigate",
  "Review",
];
console.log(
  "# Reproducible lesson scenarios\n\nThese are scripted software checks with invented responses. Counts follow the scenario choices and cannot measure difficulty, time, learning or success rates. Each profile reviews Lesson 1 in a scratch copy. A review prerequisite is advisory. A preview does not grant credit.\n",
);
console.log(
  "|Profile|" +
    statuses.join("|") +
    "|\n|---|" +
    "---|".repeat(statuses.length),
);
for (const [profile] of profiles)
  console.log(
    "|" +
      profile +
      "|" +
      statuses
        .map(
          (status) =>
            rows.filter((r) => r.profile === profile && r.status === status)
              .length,
        )
        .join("|") +
      "|",
  );
for (const [profile, description] of profiles) {
  console.log(
    "\n## " +
      profile +
      "\n\n" +
      description +
      "\n\n|Lesson|Outcome|Scripted event|\n|---|---|---|",
  );
  for (const row of rows.filter((r) => r.profile === profile))
    console.log(
      "|" +
        row.n +
        " · " +
        course[row.n - 1].title +
        "|" +
        row.status +
        "|" +
        (row.events.join(". ") || "Baseline fixture") +
        "|",
    );
}
