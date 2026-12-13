import { owner } from "./builds.ts";
import { agrees, reading } from "./units.ts";
import { course } from "./course.ts";
import { type State, type Entry, complete, fresh } from "./state.ts";
export const sanity =
  "Read the unit beside the number. 1 kΩ means 1,000 Ω. A true 1 Ω suggests a bypass or both probes on the same node. Normal 1% tolerance cannot explain it.";
// The units one reading accepts: its own list, else the lesson's.
export const units = (n: number, i = 0) =>
  course[n - 1].readings[i]?.[4] ??
  course[n - 1].units ??
  ([3, 16].includes(n) ? ["mV", "V", "OL"] : ["Ω", "kΩ", "MΩ", "OL"]);
export const first = (s: State, n: number) =>
  s.readings.find(
    (e) =>
      e.lesson === n &&
      (e.run ?? 0) === s.progress[n - 1].run &&
      e.label === course[n - 1].readings[0][0],
  );
export const amount = (r?: Entry) =>
  !r ? NaN : r.value === "OL" ? Infinity : reading(r.value, r.unit);
export const fmt = (v: number) => String(+v.toFixed(3));
export function fits(rule: string, value: number, prior: number) {
  switch (rule) {
    case "low":
      return value <= 2;
    case "open":
      return value === Infinity;
    case "rail":
      return value <= 2 || value === Infinity;
    case "junction":
      return value >= 0.45 && value <= 0.85;
    case "positive":
      return Number.isFinite(value) && value > 0;
    case "rise":
      return Number.isFinite(value) && value > prior;
    case "stable":
      return prior > 0 && Math.abs(prior - value) <= prior * 0.05;
    case "partial":
      return value > 0 && value < prior;
    case "span":
      return Number.isFinite(value) && value >= 1.5 * prior;
    case "notshort":
      return value > 50;
    default: {
      const range = rule.match(/^([\d.]+)\.\.([\d.]+)$/);
      if (range) return value >= Number(range[1]) && value <= Number(range[2]);
    }
      return agrees(value, Number(rule));
  }
}
export function model(n: number, x: number, variant: boolean) {
  const t = x / 100;
  switch (n) {
    case 19:
      return {
        value: +(3 * (variant ? Math.exp(-x) : 1 - Math.exp(-x))).toFixed(2),
        unit: "V",
        detail: variant ? "Starts at 3 V" : "Starts at 0 V",
        label: "Elapsed time",
        suffix: "s",
        max: 5,
        step: 0.1,
        modes: ["Charge", "Discharge"],
      };
    case 20:
      return {
        value: Math.min(1023, Math.floor((x * 1024) / 3.3)),
        unit: "code",
        detail: "10 bits · 3.3 V reference",
        label: "Input",
        suffix: "V",
        max: 3.3,
        step: 0.05,
      };
    case 21:
      return {
        value: +(t * 10).toFixed(2),
        unit: "ms",
        detail: fmt(3.3 * t) + " V average · 100 Hz",
        label: "Duty",
        suffix: "%",
        max: 100,
        step: 5,
      };
    default:
      throw Error("Unknown model");
  }
}
export function resetRun(s: State, n: number, keepBuild = true) {
  const linked = owner(s, n)?.build;
  const p = s.progress[n - 1];
  if (p.reflection.trim())
    s.notes.unshift({
      lesson: n,
      text: p.reflection,
      buildId: linked?.id,
      run: p.run,
      date: new Date().toLocaleDateString(),
      open: false,
    });
  if (keepBuild) linked?.runs.push(p.run + 1);
  s.progress[n - 1] = {
    ...fresh(),
    run: p.run + 1,
    difficulty: p.difficulty,
    hits: p.hits,
    attempts: p.attempts,
    due: p.due,
    passed: p.passed,
    verified: p.verified,
  };
}
export function pause(s: State, n: number, reason: string) {
  const p = s.progress[n - 1];
  p.paused = reason;
  if (reason)
    s.notes.unshift({
      buildId: owner(s, n)?.build.id,
      run: p.run,
      text: "Paused • " + reason + " • " + course[n - 1].kit,
      lesson: n,
      date: new Date().toLocaleDateString(),
      open: true,
    });
  else
    s.notes
      .filter((r) => r.lesson === n && r.text.startsWith("Paused • "))
      .forEach((r) => (r.open = false));
}
export function littleChange(a?: Entry, b?: Entry) {
  return (
    a?.lesson === 23 &&
    a.ok &&
    b?.label === course[22].readings[1][0] &&
    !b.ok &&
    Math.abs(amount(a) - amount(b)) <= 0.05 * amount(a)
  );
}
// Rules that judge the second reading against the first.
const relative = ["partial", "rise", "stable", "span"];
export function record(s: State, n: number, raw: string, unit: string) {
  const c = course[n - 1],
    p = s.progress[n - 1];
  if (p.paused) throw Error("Resume the lesson first.");
  if (n === 3 && p.step === 2) p.index = 0;
  const [label, , target, rule] = c.readings[p.index];
  const prior = p.index ? first(s, n) : undefined;
  if (p.index && !prior)
    throw Error("Record the first reading before the second.");
  let value: number;
  if (c.virtual && !c.capture) {
    const m = model(n, p.setting, p.variant);
    raw = String(m.value);
    unit = m.unit;
    value = m.value;
  } else {
    if (!units(n, p.index).includes(unit))
      throw Error("Choose the unit the meter shows.");
    value = reading(raw, unit);
  }
  // A reading judged against a kept miss can't be checked either way.
  const unjudged = !!prior && !prior.ok && relative.includes(rule);
  const ok =
    c.virtual && !c.capture
    ? value === Number(rule) && (n !== 17 || p.index === 1 || p.setting === 10)
    : !unjudged && fits(rule, value, amount(prior));
  const date = new Date().toLocaleDateString();
  s.readings.unshift({
    label,
    lesson: n,
    unit: unit === "OL" ? "" : unit,
    value: unit === "OL" ? "OL" : raw.trim(),
    target,
    prediction: p.prediction,
    date,
    ok,
    run: p.run,
    virtual: !!(c.virtual || c.capture || c.source === "wokwi"),
  });
  p.draft = "";
  p.unit = "";
  p.feedback = "";
  const last = p.index === c.readings.length - 1;
  const pair = ok && (!p.index || !!prior?.ok);
  if (!ok || !pair) p.verified = false;
  if (!last && (ok || n === 3 || n === 16 || n === 13)) {
    p.index++;
    p.step = 3;
  } else if (last && (ok || n === 3 || n === 16 || n === 13)) {
    // An in-range last reading finishes the run, verified only if every
    // reading was in range (a kept miss leaves it unverified).
    p.step = 4;
    p.verified = pair;
  } else {
    p.step = 3;
    p.feedback = c.virtual
      ? "That setting missed the target. Check the controls and capture again."
      : littleChange(prior, s.readings[0])
        ? "The second path may still be open. Check that B15 and C15 share a strip, then verify the button pair."
        : unjudged
          ? "This reading is judged against your first one, which was off, so it can't be checked. Keep it and go on, or use Do it again at the end for a fresh run."
          : diagnosis(n, value, rule, p.index);
  }
  return ok;
}
export function diagnosis(n: number, x: number, rule: string, i = 0) {
  if (n === 2) {
    if (x === Infinity)
      return "No path detected (OL). Check the joint at B.";
    if (x < 2)
      return x < 1
        ? "Check units first. If the display says kΩ, choose kΩ. Otherwise check for a wire bypass."
        : sanity;
    if (agrees(x, 470))
      return "You may be spanning just one resistor. Are the probes on A and C?";
    if (agrees(x, 235))
      return "That looks like the parallel result. Check whether the resistors share both ends.";
    if (x === 1000)
      return "1 kΩ is 1,000 Ω. Read the digits after the decimal point and repeat.";
  }
  if (rule === "low" && x > 2 && x < 10)
    return "Compare with the shorted lead baseline. The 2 Ω window is a troubleshooting prompt, not a universal limit.";
  return numberHint(n, x, rule, i) ?? course[n - 1].fix;
}

const families = [
  ["Ω", "kΩ", "MΩ"],
  ["A", "mA"],
  ["V", "mV"],
];

// Reads the number itself before falling back to the lesson's general fix.
export function numberHint(n: number, x: number, rule: string, i = 0) {
  const range = rule.match(/^([\d.]+)\.\.([\d.]+)$/);
  if (!range || !Number.isFinite(x)) return undefined;
  const lo = Number(range[1]),
    hi = Number(range[2]);
  const offered = units(n, i);
  const family = families.find((f) => f.includes(offered[0])) ?? [];
  const base = family[0] ?? "";
  // A 1000x slip only makes sense when the range has a real floor; with a
  // floor of 0, almost any overshoot would land inside it.
  const inside = (y: number) => y >= lo && y <= hi;
  if (lo > 0 && x > 0 && (inside(x * 1000) || inside(x / 1000))) {
    const pick =
      offered.filter((u) => family.includes(u)).length > 1
        ? "Pick the unit that matches the display and save again."
        : "Check the decimal point and type the number as the display shows it.";
    return `Your number is 1000 times ${inside(x * 1000) ? "too small" : "too big"} for this step. That is almost always a unit or decimal slip, not a wiring fault. Look at the small letter beside the number on the display (k means thousand, m means thousandth: 0.015 A is 15 mA, 0.942 kΩ is 942 Ω). ${pick}`;
  }
  if (lo === 0)
    return `Your reading is above the expected maximum of ${hi} ${base}. ${course[n - 1].fix}`;
  const mid = (lo + hi) / 2;
  const off = Math.round((Math.abs(x - mid) / mid) * 100);
  return `Your reading is about ${off}% ${x > mid ? "higher" : "lower"} than expected. ${course[n - 1].fix}`;
}

// Checks that must pass before anything gets power can't be skipped: the
// short checks, and lesson 88's unpowered checks before USB goes in.
export const canKeep = (n: number, i: number) =>
  course[n - 1].readings[i]?.[3] !== "notshort" && n !== 88;

// Keeps an out-of-range reading and moves on. The run is marked unverified,
// and "Do it again" can still redo it.
export function keepReading(s: State, n: number) {
  const c = course[n - 1],
    p = s.progress[n - 1];
  if (!canKeep(n, p.index)) throw Error("This check must pass before anything is powered.");
  p.feedback = "";
  p.verified = false;
  if (p.index < c.readings.length - 1) {
    p.index++;
    p.step = 3;
  } else p.step = 4;
}
export function comparison(s: State, n: number) {
  const p = s.progress[n - 1],
    a = first(s, n),
    b = s.readings.find((e) => e.lesson === n && (e.run ?? 0) === p.run);
  if (!a || !b) return "";
  const x = amount(a),
    y = amount(b);
  if (!a.ok || !b.ok) {
    if (n === 3 && x === Infinity && y === Infinity)
      return "Both directions are open. Recheck contact and diode mode. This does not yet identify a failed part.";
    if (n === 3 && x === Infinity && y < 1)
      return "Conduction appeared only in reverse. Recheck the band and the lead colors.";
    if (n === 3 && x < 0.1 && y < 0.1)
      return "Both readings are close to zero. Check for clips touching before suspecting a short.";
    return course[n - 1].fix;
  }
  if (n === 6)
    return y === Infinity
      ? "No continuous path end to end. Test the two halves separately."
      : "The two ends conduct. This does not map the adjacent rail.";
  if (n === 11)
    return (
      "The bottom section is " +
      fmt((y / x) * 100) +
      "% of the track. An unloaded 3 V example would give " +
      fmt((3 * y) / x) +
      " V."
    );
  if (n === 12)
    return (
      "With a nominal top part of 470 Ω and a hypothetical 3 V input, the midpoint would change from " +
      fmt((3 * x) / (470 + x)) +
      " V to " +
      fmt((3 * y) / (470 + y)) +
      " V."
    );
  if (n === 22 || n === 23)
    return (
      "Halfway between your two readings is " +
      fmt((x + y) / 2) +
      " Ω. This is a candidate threshold."
    );
  if (n === 2)
    return (
      fmt(Math.abs(x - 940)) +
      " Ω from nominal. The original cause is still unknown."
    );
  if (n === 1)
    return (
      "Swapping the probes changed the indicated resistance by " +
      fmt(Math.abs(x - y)) +
      " Ω."
    );
  return course[n - 1].example;
}
export function reviewDays(difficulty: string) {
  return difficulty === "Too hard" ? 1 : difficulty === "Too easy" ? 7 : 3;
}
export function answer(s: State, n: number, selected: string) {
  const p = s.progress[n - 1],
    q = course[n - 1].quiz[p.hits % 2];
  const correct = selected === q[1];
  p.hits = correct ? (p.hits % 2) + 1 : 0;
  p.passed = p.hits === 2;
  p.attempts++;
  p.due = new Date(
    Date.now() + (p.passed ? reviewDays(p.difficulty) : 1) * 86400000,
  ).toISOString();
  s.notes.unshift({
    lesson: n,
    date: new Date().toLocaleDateString(),
    text: q[0] + " Your answer — " + selected + ". " + q[4],
    open: false,
  });
  return correct;
}
export const missing = (s: State, n: number) =>
  course[n - 1].pre.filter((id) => !complete(s, id));
export const stages = [
  [
    "Electrical fundamentals",
    "Meter ranges, breadboard continuity and split rails • dividers and loading • bench supply safety • powered LED branches",
    "A two-level indicator",
  ],
  [
    "Controlling electricity",
    "Potentiometers • capacitor timing • BJT and MOSFET switching • inductive loads • protection and regulation",
    "A delayed night light",
  ],
  [
    "Signals & information",
    "Analog and digital levels • frequency, PWM and scope use • logic and memory • conversion, filters, amplifiers and comparators",
    "A threshold detector",
  ],
  [
    "Intelligent hardware",
    "Early option after verified power and logic levels • Uno and ESP32 • sensors, displays and controls • UART, I²C, SPI, IR, Wi-Fi and Bluetooth • firmware review • motor, pump and servo drivers",
    "A soil monitor",
  ],
  [
    "Independent invention",
    "Block diagrams • current budgets • battery protection theory • integration and fault isolation • independent design",
    "An original device",
  ],
  [
    "Product engineering",
    "Soldered prototypes • KiCad schematic and PCB checks • sourcing and BOM • enclosure design • manufacturing and reliability tests",
    "A tested prototype",
  ],
];
