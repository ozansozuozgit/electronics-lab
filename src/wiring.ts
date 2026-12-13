// Breadboard wiring steps with pictures for bench-supply lessons. These are
// pictures only: the live bench keeps its own circuits (sim/presets.ts).
// Pins: "a3".."e15" are main holes (row letter, column number; the five
// holes of one column are joined), "+3" and "-3" are the power rails.
export type WirePart =
  | { kind: "leads" } // supply red lead to +1, black lead to -1
  | { kind: "jumper"; from: string; to: string; label?: string }
  | { kind: "resistor"; from: string; to: string; ohms: number }
  | { kind: "led"; long: string; short: string }
  | { kind: "diode"; plain: string; band: string };
export type WireStep = { text: string; add: WirePart[] };

const leads: WireStep = {
  text: "Red supply lead into the + rail (red line), black lead into the − rail (blue line). Push the pins in at the left end, column 1.",
  add: [{ kind: "leads" }],
};
const toPlus = (col: number): WireStep => ({
  text: `Jumper from the + rail to hole a${col}. Every hole in column ${col} is now at the supply voltage.`,
  add: [{ kind: "jumper", from: "+" + col, to: "a" + col }],
});
const toMinus = (col: number, label?: string): WireStep => ({
  text: `${label ? "The " + label + ": jumper" : "Jumper"} from hole a${col} to the − rail. That is the way back to the supply.`,
  add: [{ kind: "jumper", from: "a" + col, to: "-" + col, label }],
});
const resistor = (ohms: number, row: string, a: number, b: number): WireStep => ({
  text: `${name(ohms)} resistor from ${row}${a} to ${row}${b}. Either way round is fine.`,
  add: [{ kind: "resistor", from: row + a, to: row + b, ohms }],
});
const led = (row: string, long: number, short: number): WireStep => ({
  text: `LED: long leg in ${row}${long}, short leg in ${row}${short}. The long leg goes toward +. Backwards, it stays dark.`,
  add: [{ kind: "led", long: row + long, short: row + short }],
});
export const name = (ohms: number) =>
  ohms >= 1000 ? ohms / 1000 + " kΩ" : ohms + " Ω";
const on: WireStep = { text: "Turn the output on.", add: [] };

// Resistor then LED from the + rail, back to the − rail.
const ledLoop = (ohms: number, ground?: string): WireStep[] => [
  leads,
  toPlus(3),
  resistor(ohms, "c", 3, 8),
  led("d", 8, 10),
  toMinus(10, ground),
  on,
];

export const wiring: Record<number, WireStep[]> = {
  17: [leads, toPlus(3), resistor(330, "c", 3, 9), toMinus(9), on],
  18: ledLoop(330),
  24: ledLoop(330, "ground jumper"),
  26: [
    leads,
    {
      text: "LED straight into the rails: long leg in the + rail at column 6, short leg in the − rail at column 6. No resistor: the 10 mA limit is all that protects it.",
      add: [{ kind: "led", long: "+6", short: "-6" }],
    },
    { text: "Turn the output on and watch the CC light.", add: [] },
  ],
  27: [
    leads,
    {
      text: "330 Ω resistor from the + rail at column 4 to the − rail at column 8. It sits right across the supply.",
      add: [{ kind: "resistor", from: "+4", to: "-8", ohms: 330 }],
    },
    on,
  ],
  29: [
    leads,
    toPlus(3),
    resistor(1000, "c", 3, 8),
    resistor(2000, "d", 8, 13),
    toMinus(13),
    on,
  ],
  37: [
    leads,
    toPlus(3),
    {
      text: "Rectifier diode: plain end in c3, band end in c6. The band marks the end current leaves by.",
      add: [{ kind: "diode", plain: "c3", band: "c6" }],
    },
    resistor(330, "d", 6, 11),
    led("e", 11, 13),
    toMinus(13),
    on,
  ],
  46: [leads, toPlus(3), resistor(100, "c", 3, 9), on],
  47: ledLoop(330),
};

// Every pin a lesson's wiring uses, for tests and drawing.
export function pins(p: WirePart): string[] {
  switch (p.kind) {
    case "leads":
      return ["+1", "-1"];
    case "jumper":
    case "resistor":
      return [p.from, p.to];
    case "led":
      return [p.long, p.short];
    case "diode":
      return [p.plain, p.band];
  }
}
export const validPin = (pin: string) => /^([a-e]|[+-])([1-9]|1[0-5])$/.test(pin);
