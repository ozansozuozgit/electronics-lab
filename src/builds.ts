import type { State, Project, Build } from "./state.ts";
import { course } from "./course.ts";
export const ideas = [
  [
    "Plant monitor",
    "Track dry and wet soil over time.",
    "moisture",
    "ESP32 development",
    "Soil probe → analog input → calibrated moisture estimate → dry alert",
  ],
  [
    "Distance meter",
    "Compare distance readings with a ruler.",
    "HC-SR04",
    "Uno-style",
    "Echo pulse → verified logic interface → timer → distance",
  ],
  [
    "Infrared remote",
    "Identify a repeated button press.",
    "Infrared",
    "Uno-style",
    "IR receiver → pulse decoder → action",
  ],
  [
    "Automatic lighting",
    "Turn on a light in darkness.",
    "Photoresistors",
    "LEDs",
    "Light sensor → threshold → current-limited LED",
  ],
  [
    "Environmental monitor",
    "Track room temperature trends.",
    "Thermistor",
    "ESP32 development",
    "Temperature sensor → divider → calibrated reading",
  ],
];
export function plan(title: string, details: string): Project {
  const idea = ideas.find((i) => i[0] === title);
  return {
    title,
    id: crypto.randomUUID(),
    builds: [],
    details: details + (idea ? "\n" + idea[4] : ""),
    parts: idea ? idea.slice(2, 4) : [],
    checks:
      title === "Plant monitor"
        ? [
            "Record two distinct reference readings in Lesson 22",
            "Confirm that pressing the button changes the result in Lesson 23",
            "Identify the real sensor and verify its specifications before any powered work",
          ]
        : [
            "Define a measurable success condition",
            "Verify exact parts, pinouts and voltage limits",
            "Review the circuit and current budget before assembly",
            "Compare prototype readings with a reference",
          ],
    done: [] as number[],
  };
}
const kits: number[][] = [
  [22],
  [24, 24],
  [29],
  [],
  [11, 13, 13],
  [11, 13, 13],
  [23, 24],
  [11, 23, 24, 13, 13],
  [11, 24, 24, 13, 13, 13],
  [30],
  [30],
  [11, 24, 24, 23, 13, 13],
  [32],
  [11, 24, 32, 13, 13, 13, 13],
  [41],
  [25],
  [],
  [],
  [],
  [],
  [],
  [30],
  [11, 24, 23, 32, 13, 13, 13, 13],
];
export function newBuild(
  s: State,
  n: number,
  changes = "",
  source?: Build,
): Build {
  const kit = kits[n - 1];
  const parts =
    source?.lesson === n
      ? structuredClone(source.parts)
      : [...new Set(kit)].flatMap((num) => {
          const part = s.inventory.find((p) => p.id === "seed-" + num);
          return part
            ? [
                {
                  id: part.id,
                  name: part.name,
                  count: kit.filter((x) => x === num).length,
                },
              ]
            : [];
        });
  return {
    id: crypto.randomUUID(),
    lesson: n,
    column: source?.lesson === n ? source.column : "A",
    title: n === 23 ? "Two parallel paths" : course[n - 1].title,
    changes,
    parts,
    date: new Date().toLocaleDateString(),
    runs: [],
    photo: "",
  };
}
export function owner(s: State, n: number, run = s.progress[n - 1].run) {
  for (const project of s.projects)
    for (const build of project.builds)
      if (build.lesson === n && build.runs.includes(run))
        return { project, build };
}
export function attach(s: State, b: Build) {
  const run = s.progress[b.lesson - 1].run;
  if (owner(s, b.lesson))
    throw Error("This attempt already belongs to a build.");
  b.runs.push(run);
}
export function readings(s: State, b: Build, run = b.runs.at(-1)) {
  return run === undefined
    ? []
    : s.readings.filter((r) => r.lesson === b.lesson && r.run === run);
}
export function results(s: State, b: Build, run = b.runs.at(-1)) {
  const rows = readings(s, b, run);
  return course[b.lesson - 1].readings.map(([label]) =>
    rows.find((r) => r.label === label),
  );
}
export function status(s: State, b: Build, run = b.runs.at(-1)) {
  const rows = results(s, b, run);
  if (
    rows.some((r) => r && !r.ok) ||
    s.notes.some((q) => q.buildId === b.id && q.open)
  )
    return "Needs review";
  if (rows.every((r) => r?.ok)) return "Tested";
  return b.runs.length ? "In progress" : "Planned";
}
export const numberOf = (project: Project, b: Build) =>
  String(project.builds.findIndex((x) => x.id === b.id) + 1).padStart(2, "0");
