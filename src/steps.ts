// Teen-level, one-action-per-step guides for the hands-on part of each
// lesson. The supply and meter setup steps are generated (instruments.ts);
// a lesson's guide holds only what is specific to it.
//
// Breadboard holes, as printed on a real full-size board: rows 1–30 run down
// the board; columns a–e are the left half and f–j the right half, split by
// the middle gap. The five holes a–e of one row are joined, as are f–j.
// Each side has two power rails running the whole length: "L+" (red line) and
// "L-" (blue line) on the left, "R+" and "R-" on the right. A rail hole is
// named by the row it sits beside, e.g. "L+3" or "L-12".
export type Pin = string;

export type BoardPart =
  // A jumper wire between two holes.
  | { kind: "jumper"; from: Pin; to: Pin; color?: "red" | "black" | "yellow" | "green" | "blue" | "white" }
  | { kind: "resistor"; from: Pin; to: Pin; ohms: number }
  | { kind: "led"; long: Pin; short: Pin; color?: "red" | "green" | "yellow" | "blue" | "white" }
  // Rectifier diode: the band (stripe) end is the cathode.
  | { kind: "diode"; plain: Pin; band: Pin }
  // Electrolytic capacitor: the long leg is +; the stripe marks −.
  | { kind: "cap"; plus: Pin; minus: Pin; label: string }
  // Potentiometer: three legs in three different rows, wiper in the middle.
  | { kind: "pot"; a: Pin; wiper: Pin; b: Pin; label: string }
  // Push button: four legs straddling the middle gap; pressing joins the two rows.
  | { kind: "button"; rowA: number; rowB: number }
  // A supply crocodile clip, clipped onto the bare top end of a short jumper
  // wire standing in this hole.
  | { kind: "clip"; lead: "red" | "black"; pin: Pin }
  // A meter probe tip touching this hole's metal (or the leg in it).
  | { kind: "probe"; lead: "red" | "black"; pin: Pin }
  // Any other part, drawn as a labelled body with a leg in each hole:
  // a transistor, a photoresistor, a sensor module. Pins in leg order.
  | { kind: "part"; label: string; pins: Pin[]; legs?: string[] }
  // Take a part out again (by matching its pins), e.g. to swap a resistor.
  | { kind: "remove"; pins: Pin[] };

export type GuideStep = {
  // One action, plain words, imperative, ≤ 25 words. Names exact holes.
  do: string;
  // Optional: why, in one short sentence a teenager gets.
  why?: string;
  // Optional: what you should see or hear after doing it.
  see?: string;
  // Breadboard parts this step adds (drawn ringed on top of earlier steps).
  add?: BoardPart[];
};

export type Guide = {
  // The lesson's idea in one plain sentence, ≤ 20 words.
  big: string;
  // The Understand text rewritten for a smart teenager: short sentences,
  // everyday words, every term explained the first time, ≤ 120 words.
  idea: string;
  // The parts to get out before starting, one per line, plain names.
  parts: string[];
  // Build steps, after the generated supply and meter setup.
  build: GuideStep[];
  // For each of the lesson's readings, in order: the steps to take it, the
  // last one saying exactly which number to read where.
  measure: GuideStep[][];
  // Steps to finish and put things away safely.
  finish: GuideStep[];
};

const row = (p: Pin) => Number(p.replace(/^[a-j]|^[LR][+-]/, ""));
export const validPin = (p: Pin) =>
  /^([a-j]|[LR][+-])([1-9]|[12]\d|30)$/.test(p) && row(p) >= 1 && row(p) <= 30;
export const pinRow = row;
