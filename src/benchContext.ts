// The tutor's picture of the learner's bench, sent with each question.
import { course } from "./course.ts";
import { guides } from "./basics/guides.ts";
import { firstTimeSteps, meterSteps, supplySteps } from "./instruments.ts";
import type { State } from "./state.ts";

const phases = ["Guess", "Guess", "Set up and build", "Measure", "Finish"];
// A short, factual picture of the learner's bench for this lesson.
export function benchContext(s: State, n: number) {
  const c = course[n - 1],
    p = s.progress[n - 1],
    g = guides[n];
  if (!g || !c.readings.length) return "";
  const run = s.readings.filter((r) => r.lesson === n && (r.run ?? 0) === p.run);
  // The latest attempt at each reading, oldest reading first.
  const latest = c.readings
    .map(([label]) => run.find((r) => r.label === label))
    .filter((r) => r !== undefined);
  return [
    `Phase: ${phases[p.step] ?? "Guess"}.`,
    latest.length > 0 &&
      `Readings this run: ${latest.map((r) => `${r.label}: ${r.value} ${r.unit} (expected ${r.target}; ${r.ok ? "in range" : "out of range"})`).join("; ")}.`,
    p.feedback && `Hint the app showed: ${p.feedback}`,
    p.prediction.trim() && `Their guess: "${p.prediction.trim().slice(0, 300)}".`,
    p.step === 2 && setupStep(n, p.setupIndex) && `Now on this setup step: ${setupStep(n, p.setupIndex)}`,
    p.step === 3 &&
      `Now on reading ${p.index + 1} of ${c.readings.length} ("${c.readings[p.index][0]}"). Its steps: ${(g.measure[p.index] ?? []).map((x) => x.do).join(" ")}`,
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 4000);
}

// The setup step on screen, in the same order the guided bench lists them.
function setupStep(n: number, i: number) {
  const steps = [
    "Get these out and put them in front of you.",
    ...firstTimeSteps(n).map((x) => x.do),
    ...supplySteps(n).map((x) => x.do),
    ...meterSteps(n).map((x) => x.do),
    ...(guides[n]?.build ?? []).map((x) => x.do),
  ];
  return steps[Math.min(i, steps.length - 1)];
}
