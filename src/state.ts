import { guides } from "./guide.ts";
import { course, titles } from "./course.ts";
export { titles };
import { z } from "zod";
// The page CSP forbids eval; skip zod's eval probe so it logs no error.
z.config({ jitless: true });
const str = z.string(),
  id = str.min(1);
export const statuses = [
  "Owned",
  "Ordered",
  "Needed",
  "Unidentified",
  "Gone",
] as const;
export const confidence = ["Confirmed", "Probable", "Unconfirmed"] as const;
export const part = z.object({
  id,
  name: id,
  category: id,
  quantity: str,
  model: str,
  ratings: str,
  status: z.enum(statuses),
  confidence: z.enum(confidence),
  location: str,
  photo: z.union([
    z.literal(""),
    str.regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/),
  ]),
  pinout: str,
  link: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
  uses: str,
});
export type Part = z.infer<typeof part>;
export const blank: Part = {
  id: "",
  name: "",
  category: "Components",
  quantity: "",
  model: "",
  ratings: "",
  status: "Owned",
  confidence: "Confirmed",
  location: "",
  photo: "",
  pinout: "",
  link: "",
  uses: "",
};
export const fresh = () => ({
  step: 0,
  prediction: "",
  passed: false,
  due: "",
  attempts: 0,
  verified: false,
  index: 0,
  draft: "",
  unit: "",
  paused: "",
  hits: 0,
  run: 0,
  feedback: "",
  setting: 0,
  variant: false,
  difficulty: "",
  reflection: "",
  setupIndex: 0,
});
const progress = z.object({
  index: z.int().min(0).max(1),
  draft: str,
  unit: str,
  paused: str,
  hits: z.int().min(0).max(2),
  run: z.int().min(0),
  feedback: str,
  setting: z.number(),
  variant: z.boolean(),
  difficulty: str.default(""),
  reflection: str,
  setupIndex: z.int().min(0),
  step: z.int().min(0).max(4),
  prediction: str,
  passed: z.boolean(),
  due: str,
  attempts: z.number(),
  verified: z.boolean(),
});
const entry = z.object({
  lesson: z.int().min(1).max(course.length),
  virtual: z.boolean().optional(),
  run: z.int().optional(),
  label: str,
  value: str,
  unit: str,
  target: str,
  ok: z.boolean(),
  date: str,
  prediction: str,
});
export type Entry = z.infer<typeof entry>;
export const proposal = z.object({
  type: z.enum(["none", "part", "project", "note", "question"]),
  title: str,
  details: str,
});
const build = z.object({
  column: z.enum(["A", "D"]).default("A"),
  id,
  lesson: z.int().min(1).max(course.length),
  title: id,
  date: id,
  changes: str,
  runs: z.array(z.int().min(0)),
  parts: z.array(z.object({ id, name: id, count: z.int().positive() })),
  photo: part.shape.photo,
});
export type Build = z.infer<typeof build>;
export const project = z.object({
  id,
  builds: z.array(build),
  title: id,
  details: str,
  parts: z.array(str),
  checks: z.array(str),
  done: z.array(z.number()),
});
export type Project = z.infer<typeof project>;
// The build log: one entry per build, soldering session, power test or fix.
export const kinds = ["Build", "Solder", "Power test", "Fix", "Note"] as const;
const logEntry = z.object({
  id,
  date: str,
  title: id,
  kind: z.enum(kinds),
  text: str,
  photo: part.shape.photo,
  checks: z.array(str), // the checklist for this entry
  done: z.array(z.int().min(0)), // which of the checks are ticked
  parts: z.array(str),
  lesson: z.int().min(0).max(course.length), // 0: no lesson
});
export type LogEntry = z.infer<typeof logEntry>;
export const VERSION = 10;
// The owner no longer has the AstroAI meter (2026-12-12). It stays in the
// inventory, marked Gone, because the early readings were taken with it.
export const GONE = {
  status: "Gone" as const,
  uses: "Early readings, lessons 1–3. No longer owned since Dec 12, 2026.",
};
// The owner's meter now: name, model, ratings and extras for seed-1.
export const CRENOVA = [
  "Crenova MS8233D multimeter",
  "MS8233D",
  "Auto-ranging, true RMS, 6000 counts, NCV",
  {
    confidence: "Confirmed" as const,
    uses: "Every meter lesson. Black in COM, red in VΩ (it also carries mA). Never 10A. FUNC switches DC/AC and diode/beep.",
  },
] as const;
export const RESOLVED =
  "Resolved 2026-12-12: the Jesverty bench supply arrived. Powered lessons now use it with a low current limit.";
const workspace = z.object({
  version: z.literal(10),
  lesson: z.int().min(1).max(course.length),
  progress: z.array(progress).length(course.length),
  // Modules whose skip check was passed: 1–13 from the first course, 101 and
  // up for the current one.
  skips: z.array(z.int().min(1).max(199)),
  inventory: z.array(part),
  readings: z.array(entry),
  projects: z.array(project),
  log: z.array(logEntry),
  notes: z.array(
    z.object({
      buildId: id.optional(),
      run: z.int().min(0).optional(),
      text: id,
      lesson: z.number(),
      date: str,
      open: z.boolean(),
    }),
  ),
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      text: str,
      proposal: proposal.optional(),
      applied: z.boolean().optional(),
      lesson: z.number(),
    }),
  ),
  preference: str,
});
export type State = z.infer<typeof workspace>;
export type Proposal = z.infer<typeof proposal>;
export type Update = (fn: (s: State) => void) => void;
export function parse(data: unknown) {
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 1
  ) {
    const old = z
      .object({
        lesson: z.int().min(1).max(3),
        progress: z
          .array(
            progress.pick({
              step: true,
              prediction: true,
              passed: true,
              due: true,
              attempts: true,
              verified: true,
            }),
          )
          .length(3),
      })
      .parse(data);
    const migrated = course.map((_, i) => {
      const prev = old.progress[i],
        p = { ...fresh(), ...prev };
      if (prev?.passed) p.hits = 2;
      if (i === 2 && prev.step === 3) p.index = 1;
      if (i === 2 && prev.step === 2) p.step = 3;
      return p;
    });
    data = { ...data, version: 2, progress: migrated };
  }
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 2 &&
    "projects" in data &&
    Array.isArray(data.projects)
  ) {
    data = {
      ...data,
      version: 3,
      projects: data.projects.map((project, i) => ({
        ...project,
        id: "legacy-" + i,
        builds: [],
      })),
    };
  }
  // Version 4 adds lessons 24 onward and module skip checks. The lesson tabs
  // became one scrolling page. Old progress, readings and photos stay as is.
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 3 &&
    "progress" in data &&
    Array.isArray(data.progress)
  ) {
    const { tab: _tab, ...rest } = data as Record<string, unknown>;
    const old = data.progress as unknown[];
    data = {
      ...rest,
      version: 4,
      skips: [],
      progress: [
        ...old,
        ...Array.from({ length: course.length - old.length }, fresh),
      ],
    };
  }
  // Version 5 adds the build log. Each project and each build with a photo or
  // notes is copied into it; the projects themselves stay as they were. The
  // bench supply arrived on 2026-12-12, which closes the powered-work note.
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 4
  ) {
    const d = data as {
      projects?: Project[];
      inventory?: Part[];
      notes?: { text: string }[];
    };
    const log: LogEntry[] = (d.projects ?? []).flatMap((p) => [
      {
        id: "log-" + p.id,
        date: "Imported",
        title: p.title,
        kind: "Build" as const,
        text: p.details,
        photo: "" as const,
        checks: p.checks,
        done: p.done.filter((i) => Number.isInteger(i) && i >= 0),
        parts: p.parts,
        lesson: 0,
      },
      ...p.builds
        .filter((b) => b.photo || b.changes.trim())
        .map((b) => ({
          id: "log-" + b.id,
          date: b.date,
          title: p.title + " · " + b.title,
          kind: "Build" as const,
          text: b.changes,
          photo: b.photo,
          checks: [],
          done: [],
          parts: b.parts.map((x) => x.count + " × " + x.name),
          lesson: b.lesson,
        })),
    ]);
    data = {
      ...data,
      version: 5,
      log,
      inventory: (d.inventory ?? []).map((i) =>
        i.name.startsWith("Jesverty") && i.status === "Ordered"
          ? { ...i, status: "Owned" }
          : i,
      ),
      notes: (d.notes ?? []).map((n) =>
        n.text.startsWith("Powered LED experiments postponed") &&
        !n.text.includes(RESOLVED)
          ? { ...n, text: n.text + " " + RESOLVED }
          : n,
      ),
    };
  }
  // Version 6 adds lesson 48, Meet your bench supply. The supply's note now
  // says it arrived (it did, on 2026-12-12).
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 5 &&
    "progress" in data &&
    Array.isArray(data.progress)
  ) {
    const d = data as { progress: unknown[]; inventory?: Part[] };
    data = {
      ...data,
      version: 6,
      progress: [
        ...d.progress,
        ...Array.from(
          { length: Math.max(0, course.length - d.progress.length) },
          fresh,
        ),
      ],
      inventory: (d.inventory ?? []).map((i) =>
        i.id === "seed-2" && i.ratings.includes("expected Dec 12, 2026")
          ? {
              ...i,
              ratings: i.ratings.replace(
                "expected Dec 12, 2026",
                "arrived Dec 12, 2026",
              ),
            }
          : i,
      ),
    };
  }
  // Version 7 adds module 13, Building with AI: lessons 49 to 53.
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 6 &&
    "progress" in data &&
    Array.isArray(data.progress)
  ) {
    const old = data.progress as unknown[];
    data = {
      ...data,
      version: 7,
      progress: [
        ...old,
        ...Array.from(
          { length: Math.max(0, course.length - old.length) },
          fresh,
        ),
      ],
    };
  }
  // Version 8: the AstroAI meter is gone and the Crenova is the MS8233D.
  // Only the two seed entries change, and only fields the owner never edited.
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 7 &&
    "inventory" in data &&
    Array.isArray(data.inventory)
  ) {
    const [name, model, ratings, extra] = CRENOVA;
    data = {
      ...data,
      version: 8,
      inventory: (data.inventory as Part[]).map((i) =>
        i.id === "seed-0" && i.name === "AstroAI multimeter"
          ? { ...i, ...GONE }
          : i.id === "seed-1" && i.name.startsWith("Orange Crenova")
            ? {
                ...i,
                name,
                model: i.model || model,
                ratings: i.ratings || ratings,
                ...extra,
              }
            : i,
      ),
    };
  }
  // Version 9: the current course (lessons 54 and up) replaces the first.
  // Every first-course lesson keeps its progress, readings and notes; the new
  // lessons start fresh, and the workspace moves to the first new lesson.
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 8 &&
    "progress" in data &&
    Array.isArray(data.progress)
  ) {
    const d = data as { progress: unknown[] };
    data = {
      ...data,
      version: 9,
      lesson: 54,
      progress: [
        ...d.progress,
        ...Array.from(
          { length: Math.max(0, course.length - d.progress.length) },
          fresh,
        ),
      ],
    };
  }
  // Version 10 cut the pause control and regrouped setup steps (one supply
  // card after lesson 55). A paused run is unpaused, and a run caught in
  // setup starts its setup again from "output off", keeping its prediction,
  // readings and quiz credit.
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 9 &&
    "progress" in data &&
    Array.isArray(data.progress)
  ) {
    const d = data as { progress: Record<string, unknown>[] };
    data = {
      ...data,
      version: 10,
      progress: d.progress.map((p) =>
        p && typeof p === "object"
          ? {
              ...p,
              paused: "",
              ...(p.step === 2 ? { step: 1, setupIndex: 0 } : {}),
            }
          : p,
      ),
    };
  }
  const result = workspace.parse(data);
  const seen = new Set<string>(),
    assigned = new Set<string>();
  for (const p of result.projects) {
    for (const item of [p, ...p.builds]) {
      if (seen.has(item.id)) throw Error("Repeated project or build ID");
      seen.add(item.id);
    }
    for (const b of p.builds) {
      for (const r of b.runs) {
        const key = b.lesson + "-" + r;
        if (assigned.has(key) || r > result.progress[b.lesson - 1].run)
          throw Error("Invalid build attempt");
        assigned.add(key);
      }
    }
  }
  result.progress.forEach((p, i) => {
    if (p.index >= course[i].readings.length)
      throw Error("Invalid reading index");
  });
  if (
    new Set(result.inventory.map((i) => i.id)).size !== result.inventory.length
  )
    throw Error("Repeated inventory ID");
  return result;
}
// Ignore only the reading position. A different draft, photo, quiz or journal
// entry must keep the stale-write warning, even when the lesson also changed.
export function sameWork(saved: State, remote: State) {
  return (
    JSON.stringify({ ...saved, lesson: remote.lesson }) ===
    JSON.stringify(remote)
  );
}
export const complete = (s: State, n: number) =>
  s.progress[n - 1].verified && s.progress[n - 1].passed;
export function context(s: State) {
  return [
    "Electronics Lab • Ozan • " + s.preference,
    "Goal: the concepts to build his own devices with AI help, plus real hands-on skills (meter, bench supply, breadboard, soldering). Concepts over formulas. Volts, amps, ohms. Low-voltage bench supply and USB only. No mains. Never connect or charge the unknown pouch battery. No unsuitable 5 V barrel input.",
    "Current lesson " + s.lesson + " • " + titles[s.lesson - 1],
    course[s.lesson - 1].aim,
    ...(guides[s.lesson - 1]
      ? [
          guides[s.lesson - 1].now,
          guides[s.lesson - 1].project,
          guides[s.lesson - 1].takeaway,
        ]
      : []),
    "Worked example • " + course[s.lesson - 1].example,
    "Course order • " +
      titles
        .map((t, i) => i + 1 + " " + t)
        .slice(53)
        .join(" / "),
    course[s.lesson - 1].idea,
    course[s.lesson - 1].fix,
    "Current progress " + JSON.stringify(s.progress[s.lesson - 1]),
    ...s.progress.flatMap((p, i) =>
      p.verified || p.attempts || p.paused || p.step
        ? [
            titles[i] +
              " • " +
              (complete(s, i + 1) ? "done" : p.paused || "in progress") +
              (p.difficulty ? " • " + p.difficulty : "") +
              (p.reflection ? " • " + p.reflection.slice(0, 250) : ""),
          ]
        : [],
    ),
    "Readings (newest first, physical unless marked simulated)",
    ...s.readings
      .slice(0, 15)
      .map((r) =>
        [
          (r.virtual ? "[simulated] " : "") + r.label,
          r.value,
          r.unit,
          "expected " + r.target,
          r.ok ? "consistent" : "investigate",
          r.prediction,
        ].join(" "),
      ),
    "Inventory",
    ...s.inventory.map((p) =>
      [p.name, p.model, p.quantity, p.ratings, p.status, p.confidence]
        .filter(Boolean)
        .join(" / "),
    ),
    "Projects",
    ...s.projects.map(
      (p) =>
        p.title +
        " " +
        p.details +
        " " +
        p.done.length +
        "/" +
        p.checks.length +
        " " +
        p.builds
          .map(
            (b) =>
              b.title +
              " · lesson " +
              b.lesson +
              " · " +
              b.changes +
              " · " +
              b.parts.map((t) => t.count + " × " + t.name).join(", "),
          )
          .join(" / "),
    ),
    "Open questions and recent notes",
    ...s.notes
      .filter((x, i) => x.open || i < 6)
      .map((n) => (n.open ? "? " : "") + n.text),
    "Recent discussion",
    ...s.messages.slice(-6).map((m) => m.role + " " + m.text),
  ].join("\n");
}
