// Circuits for the twelve modules: the "Try and break it" benches and the
// circuits hidden faults are put into. Stage is 640 × 400; the meter sits in
// the bottom-right corner, so parts stay left of x 470 near the bottom.
import { board, withFault } from "../bench.ts";
import { fromBoard, lessonCircuit, ledLoop, playground } from "./presets.ts";
import type { Circuit, Mode, Part, Point } from "./types.ts";

type P = [id: string, x: number, y: number, label?: string];
type Q = Omit<Part, "a" | "b"> & { a: string; b: string };

export function make(
  points: P[],
  parts: Q[],
  o: {
    ground?: string;
    red?: string | null;
    black?: string | null;
    mode?: Mode;
    width?: number;
  } = {},
): Circuit {
  return {
    ...(o.width ? { width: o.width } : {}),
    points: points.map(([id, x, y, label]): Point => ({ id, x, y, label })),
    parts,
    ground: o.ground ?? "gnd",
    probes: { red: o.red ?? null, black: o.black ?? o.ground ?? "gnd" },
    mode: o.mode ?? "V",
  };
}

const wire = (id: string, a: string, b: string, label?: string): Q => ({
  id,
  kind: "wire",
  a,
  b,
  label,
});

// A battery or supply on the left, parts along the top, one part down the
// right, and a ground wire back along the bottom.
function ring(
  source: Partial<Part>,
  top: Partial<Part>[],
  side: Partial<Part>,
  labels: { out?: string; low?: string } = {},
): Circuit {
  const xs = top.map((_, i) => 80 + ((440 - 80) * (i + 1)) / top.length);
  const points: P[] = [
    ["plus", 80, 80, source.kind === "supply" ? "Supply +" : "Battery +"],
    ...xs.slice(0, -1).map((x, i): P => ["t" + (i + 1), x, 80]),
    ["out", 440, 80, labels.out],
    ["low", 440, 300, labels.low],
    ["gnd", 80, 300, "Ground"],
  ];
  const chain = [
    "plus",
    ...xs.slice(0, -1).map((_, i) => "t" + (i + 1)),
    "out",
  ];
  return make(
    points,
    [
      { id: "src", kind: "battery", ...source, a: "plus", b: "gnd" } as Q,
      ...top.map((p, i) => ({ ...p, a: chain[i], b: chain[i + 1] }) as Q),
      { ...side, a: "out", b: "low" } as Q,
      wire("ground", "low", "gnd", "Ground wire"),
    ],
    { red: "out" },
  );
}

const ofPlay = (title: string) => playground.find((p) => p.title === title)!;

// Module 1: push, flow and loops.
export const seriesParallel = () =>
  ring(
    { volts: 6, internal: 0.1, label: "Battery" },
    [
      { id: "r1", kind: "resistor", ohms: 220, label: "R1" },
      { id: "r2", kind: "resistor", ohms: 220, label: "R2" },
    ],
    { id: "led", kind: "led", color: "green" },
    { out: "LED +" },
  );

export const twoPaths = () =>
  make(
    [
      ["plus", 80, 80, "Battery +"],
      ["a", 250, 80],
      ["b", 250, 300],
      ["c", 420, 80],
      ["d", 420, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 6,
        internal: 0.1,
      },
      wire("w1", "plus", "a"),
      {
        id: "r1",
        kind: "resistor",
        a: "a",
        b: "b",
        ohms: 430,
        label: "Path 1",
      },
      wire("w2", "a", "c"),
      {
        id: "r2",
        kind: "resistor",
        a: "c",
        b: "d",
        ohms: 470,
        label: "Path 2",
      },
      wire("w3", "d", "b"),
      wire("ground", "b", "gnd", "Ground wire"),
    ],
    { red: "a" },
  );

export const bypassChain = () =>
  make(
    [
      ["plus", 80, 80, "Battery +"],
      ["m", 260, 80, "Middle"],
      ["out", 440, 80, "LED +"],
      ["low", 440, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 6,
        internal: 0.1,
      },
      { id: "r1", kind: "resistor", a: "plus", b: "m", ohms: 220, label: "R1" },
      { id: "r2", kind: "resistor", a: "m", b: "out", ohms: 220, label: "R2" },
      {
        id: "by",
        kind: "wire",
        a: "m",
        b: "out",
        label: "Stray jumper",
        removed: true,
        via: [
          [260, 150],
          [440, 150],
        ],
      },
      { id: "led", kind: "led", a: "out", b: "low", color: "yellow" },
      wire("ground", "low", "gnd", "Ground wire"),
    ],
    { red: "m" },
  );

// Module 2: ground.
export const groundReturn = () =>
  ring(
    { volts: 5, internal: 0.05, label: "Battery" },
    [
      { id: "sw", kind: "switch", closed: true, label: "Switch" },
      { id: "r1", kind: "resistor", ohms: 330, label: "R1" },
    ],
    { id: "led", kind: "led" },
    { out: "LED +", low: "LED −" },
  );

export const twoSupplies = (joined = false) =>
  make(
    [
      ["pa", 80, 80, "Supply A +"],
      ["ta", 250, 80],
      ["top", 430, 80, "LED +"],
      ["low", 430, 300, "LED −"],
      ["ga", 80, 300, "A ground"],
      ["pb", 260, 190, "Supply B +"],
      ["gb", 260, 300, "B ground"],
    ],
    [
      {
        id: "a",
        kind: "battery",
        a: "pa",
        b: "ga",
        volts: 5,
        internal: 0.05,
        label: "Supply A",
      },
      {
        id: "sw",
        kind: "switch",
        a: "pa",
        b: "ta",
        closed: true,
        label: "Board A pin",
      },
      { id: "r1", kind: "resistor", a: "ta", b: "top", ohms: 330, label: "R1" },
      { id: "led", kind: "led", a: "top", b: "low" },
      wire("ret", "low", "gb", "Return to B ground"),
      {
        id: "b",
        kind: "battery",
        a: "pb",
        b: "gb",
        volts: 3,
        internal: 0.05,
        label: "Supply B",
      },
      { ...wire("share", "ga", "gb", "Shared ground"), removed: !joined },
    ],
    { ground: "gb", red: "top", black: "low" },
  );

// Module 3: heat.
export const ledSupply = (limit = 1, ohms = 330) =>
  ring(
    { kind: "supply", volts: 5, limit, label: "Bench supply" },
    [{ id: "r1", kind: "resistor", ohms, label: "R1" }],
    { id: "led", kind: "led" },
    { out: "LED +" },
  );

// The bench supply on its own: two leads, a short switch and a test resistor.
export const supplyLeads = () =>
  make(
    [
      ["plus", 80, 80, "Supply +"],
      ["red", 280, 80, "Red lead"],
      ["r", 510, 80],
      ["sb", 280, 300],
      ["rb", 510, 300],
      ["gnd", 80, 300, "Supply −"],
    ],
    [
      {
        id: "src",
        kind: "supply",
        a: "plus",
        b: "gnd",
        volts: 5,
        limit: 0.05,
        label: "Bench supply",
      },
      wire("redlead", "plus", "red", "Red lead"),
      {
        id: "short",
        kind: "switch",
        a: "red",
        b: "sb",
        closed: false,
        label: "Leads touching",
      },
      wire("w1", "red", "r"),
      {
        id: "r1",
        kind: "resistor",
        a: "r",
        b: "rb",
        ohms: 220,
        watts: 1,
        label: "R1",
      },
      wire("w2", "rb", "sb"),
      wire("black", "sb", "gnd", "Black lead"),
    ],
    { ground: "gnd", red: "red" },
  );

// Module 4: parts take what they need.
export const budget = () =>
  make(
    [
      ["plus", 80, 70, "Supply +"],
      ["a", 210, 70],
      ["b", 320, 70],
      ["c", 430, 70],
      ["a1", 210, 170, "Board +"],
      ["b1", 320, 170, "Motor +"],
      ["c1", 430, 170],
      ["c2", 430, 245, "LED +"],
      ["a2", 210, 320],
      ["b2", 320, 320],
      ["c3", 430, 320],
      ["gnd", 80, 320, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "supply",
        a: "plus",
        b: "gnd",
        volts: 5,
        limit: 0.5,
        label: "Bench supply",
      },
      wire("w1", "plus", "a"),
      wire("w2", "a", "b"),
      wire("w3", "b", "c"),
      {
        id: "s1",
        kind: "switch",
        a: "a",
        b: "a1",
        closed: true,
        label: "Board switch",
      },
      {
        id: "board",
        kind: "resistor",
        a: "a1",
        b: "a2",
        ohms: 25,
        watts: 5,
        needs: 4.5,
        label: "Board",
      },
      {
        id: "s2",
        kind: "switch",
        a: "b",
        b: "b1",
        closed: false,
        label: "Motor switch",
      },
      { id: "motor", kind: "motor", a: "b1", b: "b2" },
      {
        id: "s3",
        kind: "switch",
        a: "c",
        b: "c1",
        closed: true,
        label: "LED switch",
      },
      { id: "r3", kind: "resistor", a: "c1", b: "c2", ohms: 220, label: "R3" },
      { id: "led", kind: "led", a: "c2", b: "c3" },
      wire("g3", "c3", "b2"),
      wire("g2", "b2", "a2"),
      wire("ground", "a2", "gnd", "Ground wire"),
    ],
    { red: "a1" },
  );

// Module 5 and 11: a 5 V output into a 3.3 V input. The input's clamp diode
// sends extra push into the board's 3.3 V rail, and burns if pushed hard.
export const echoPin = (divider = true) =>
  make(
    [
      ["e", 80, 80, "Echo 5 V"],
      ["m", 280, 80, "ESP32 pin"],
      ["rail", 450, 80, "3.3 V rail"],
      ["ml", 280, 300],
      ["rl", 450, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "echo",
        kind: "battery",
        a: "e",
        b: "gnd",
        volts: 5,
        internal: 0.05,
        label: "Sensor echo",
      },
      divider
        ? {
            id: "rt",
            kind: "resistor",
            a: "e",
            b: "m",
            ohms: 1000,
            label: "Top",
          }
        : wire("rt", "e", "m", "Echo wire"),
      divider
        ? {
            id: "rb",
            kind: "resistor",
            a: "m",
            b: "ml",
            ohms: 1000,
            label: "Bottom",
          }
        : {
            id: "rb",
            kind: "resistor",
            a: "m",
            b: "ml",
            ohms: 1000,
            label: "Bottom",
            removed: true,
          },
      {
        id: "clamp",
        kind: "diode",
        a: "m",
        b: "rail",
        amps: 0.005,
        label: "Pin clamp diode",
      },
      {
        id: "reg",
        kind: "battery",
        a: "rail",
        b: "rl",
        volts: 3.3,
        internal: 0.2,
        label: "ESP32 3.3 V",
      },
      wire("g1", "rl", "ml"),
      wire("ground", "ml", "gnd", "Ground wire"),
    ],
    { red: "m" },
  );

export const divider53 = () => echoPin(true);

// A knob across 5 V: the slider picks off a share of the push.
export const knobDivider = () =>
  make(
    [
      ["plus", 80, 80, "Battery +"],
      ["top", 300, 80, "Knob top"],
      ["mid", 440, 190, "Slider"],
      ["bot", 300, 300, "Knob bottom"],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 5,
        internal: 0.05,
        label: "Battery",
      },
      wire("w1", "plus", "top"),
      {
        id: "k",
        kind: "pot",
        a: "top",
        b: "bot",
        w: "mid",
        ohms: 10000,
        position: 0.5,
        label: "10 kΩ knob",
      },
      wire("ground", "bot", "gnd", "Ground wire"),
    ],
    { red: "mid" },
  );

// An equal split from 5 V, with a load that can hang on its middle.
export const loadedDivider = () =>
  make(
    [
      ["plus", 80, 80, "Battery +"],
      ["top", 260, 80],
      ["mid", 260, 190, "Middle"],
      ["l1", 420, 190],
      ["bot", 260, 300],
      ["l2", 420, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 5,
        internal: 0.05,
        label: "Battery",
      },
      wire("w1", "plus", "top"),
      {
        id: "rt",
        kind: "resistor",
        a: "top",
        b: "mid",
        ohms: 470,
        label: "Top",
      },
      {
        id: "rb",
        kind: "resistor",
        a: "mid",
        b: "bot",
        ohms: 470,
        label: "Bottom",
      },
      {
        id: "sw",
        kind: "switch",
        a: "mid",
        b: "l1",
        closed: false,
        label: "Load switch",
      },
      {
        id: "load",
        kind: "resistor",
        a: "l1",
        b: "l2",
        ohms: 470,
        label: "Load",
      },
      wire("g1", "l2", "bot"),
      wire("ground", "bot", "gnd", "Ground wire"),
    ],
    { red: "mid" },
  );

// Module 6: switches you control electrically.
export const valve = (vth = 1.6) =>
  make(
    [
      ["plus", 80, 70, "Battery +"],
      ["d", 380, 70, "Drain"],
      ["s", 380, 310, "Source"],
      ["pin", 160, 160, "Pin 3.3 V"],
      ["g", 270, 160, "Gate"],
      ["gp", 160, 310],
      ["gd", 270, 310],
      ["gnd", 80, 310, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 6,
        internal: 0.05,
        label: "Battery",
      },
      {
        id: "lamp",
        kind: "resistor",
        a: "plus",
        b: "d",
        ohms: 2,
        watts: 20,
        label: "Lamp",
      },
      { id: "q", kind: "mosfet", a: "d", b: "s", w: "g", vth, watts: 1 },
      {
        id: "pinv",
        kind: "battery",
        a: "pin",
        b: "gp",
        volts: 3.3,
        internal: 0.1,
        label: "Board pin",
      },
      {
        id: "sw",
        kind: "switch",
        a: "pin",
        b: "g",
        closed: false,
        label: "Pin on",
      },
      {
        id: "pd",
        kind: "resistor",
        a: "g",
        b: "gd",
        ohms: 10000,
        label: "Pull-down",
      },
      wire("g1", "s", "gd"),
      wire("g2", "gd", "gp"),
      wire("ground", "gp", "gnd", "Ground wire"),
    ],
    { red: "d" },
  );

export const relay = () =>
  make(
    [
      ["bp", 60, 90, "Board 5 V"],
      ["c1", 230, 90, "Coil +"],
      ["c2", 230, 300],
      ["bg", 60, 300, "Ground"],
      ["lp", 370, 90, "Lamp supply +"],
      ["k2", 560, 90, "Lamp +"],
      ["ll", 560, 300],
      ["lg", 370, 300],
    ],
    [
      {
        id: "b5",
        kind: "battery",
        a: "bp",
        b: "bg",
        volts: 5,
        internal: 0.05,
        label: "Board 5 V",
      },
      {
        id: "sw",
        kind: "switch",
        a: "bp",
        b: "c1",
        closed: false,
        label: "Board pin",
      },
      { id: "coil", kind: "coil", a: "c1", b: "c2" },
      wire("g1", "c2", "bg"),
      {
        id: "b12",
        kind: "battery",
        a: "lp",
        b: "lg",
        volts: 12,
        internal: 0.05,
        label: "Lamp supply",
      },
      {
        id: "k",
        kind: "switch",
        a: "lp",
        b: "k2",
        by: "coil",
        label: "Relay contact",
      },
      {
        id: "lamp",
        kind: "resistor",
        a: "k2",
        b: "ll",
        ohms: 30,
        watts: 10,
        label: "Lamp",
      },
      wire("g2", "ll", "lg"),
      wire("ground", "lg", "c2", "Ground wire"),
    ],
    { ground: "bg", red: "c1", width: 720 },
  );

// Module 7: motors.
export const motorPulse = () =>
  ring(
    { volts: 6, internal: 0.2, label: "4 × AA" },
    [
      { id: "fuse", kind: "fuse", amps: 2, label: "2 A fuse" },
      {
        id: "sw",
        kind: "switch",
        pulse: { hz: 50, duty: 0.5 },
        label: "Fast switch",
      },
    ],
    { id: "motor", kind: "motor" },
    { out: "Motor +" },
  );

export const motorStall = () => ofPlay("Motor and switch").build();

export const motorDriver = () =>
  make(
    [
      ["plus", 50, 50, "Battery +"],
      ["mt", 360, 50, "Motor +"],
      ["d", 520, 50, "Motor −"],
      ["dd", 620, 50],
      ["s", 620, 345],
      ["pin", 250, 190, "Pin 3.3 V"],
      ["g", 410, 190, "Gate"],
      ["gp", 250, 345],
      ["gd", 410, 345],
      ["gnd", 50, 345, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 6,
        internal: 0.2,
        label: "4 × AA",
      },
      wire("w1", "plus", "mt", "Supply wire"),
      { id: "motor", kind: "motor", a: "mt", b: "d" },
      {
        id: "fly",
        kind: "diode",
        a: "d",
        b: "mt",
        label: "Flyback diode",
        via: [
          [520, 110],
          [360, 110],
        ],
      },
      wire("wd", "d", "dd"),
      { id: "q", kind: "mosfet", a: "dd", b: "s", w: "g", vth: 1.6, watts: 1 },
      {
        id: "pinv",
        kind: "battery",
        a: "pin",
        b: "gp",
        volts: 3.3,
        internal: 0.1,
        label: "GPIO pin",
      },
      {
        id: "sw",
        kind: "switch",
        a: "pin",
        b: "g",
        closed: false,
        label: "Pin on",
      },
      {
        id: "pd",
        kind: "resistor",
        a: "g",
        b: "gd",
        ohms: 10000,
        label: "Pull-down",
      },
      wire("g1", "s", "gd"),
      wire("g2", "gd", "gp"),
      wire("ground", "gp", "gnd", "Ground wire"),
    ],
    { red: "d", width: 800 },
  );

// Module 8: power for robots.
export const benchUsb = () =>
  make(
    [
      ["plus", 80, 80, "Supply +"],
      ["a", 300, 80, "Board +"],
      ["out", 440, 80],
      ["low", 440, 300, "LED −"],
      ["b", 300, 300],
      ["gnd", 80, 300, "Ground"],
      ["l", 440, 190, "LED +"],
    ],
    [
      {
        id: "src",
        kind: "supply",
        a: "plus",
        b: "gnd",
        volts: 5,
        limit: 0.5,
        label: "Bench supply",
      },
      wire("w1", "plus", "a"),
      {
        id: "board",
        kind: "resistor",
        a: "a",
        b: "b",
        ohms: 25,
        watts: 5,
        needs: 4.5,
        label: "Board",
      },
      wire("w2", "a", "out"),
      { id: "r1", kind: "resistor", a: "out", b: "l", ohms: 220, label: "R1" },
      { id: "led", kind: "led", a: "l", b: "low" },
      wire("w3", "low", "b"),
      wire("ground", "b", "gnd", "Ground wire"),
    ],
    { red: "a" },
  );

export const dropper = () =>
  make(
    [
      ["plus", 80, 80, "12 V +"],
      ["a", 300, 80, "Board +"],
      ["b", 300, 300],
      ["c", 430, 80],
      ["c2", 430, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 12,
        internal: 0.05,
        label: "12 V pack",
      },
      {
        id: "drop",
        kind: "resistor",
        a: "plus",
        b: "a",
        ohms: 47,
        watts: 0.25,
        label: "Dropper",
      },
      {
        id: "board",
        kind: "resistor",
        a: "a",
        b: "b",
        ohms: 47,
        watts: 5,
        needs: 4.5,
        label: "Board",
      },
      {
        id: "sw",
        kind: "switch",
        a: "a",
        b: "c",
        closed: false,
        label: "Servo switch",
      },
      {
        id: "servo",
        kind: "resistor",
        a: "c",
        b: "c2",
        ohms: 22,
        watts: 5,
        label: "Servo load",
      },
      wire("g1", "c2", "b"),
      wire("ground", "b", "gnd", "Ground wire"),
    ],
    { red: "a" },
  );

export const fuseReverse = () =>
  ring(
    { volts: 5, internal: 0.05, label: "Battery" },
    [
      { id: "fuse", kind: "fuse", amps: 0.5, label: "0.5 A fuse" },
      { id: "prot", kind: "diode", label: "Protection diode" },
      { id: "r1", kind: "resistor", ohms: 220, label: "R1" },
    ],
    { id: "led", kind: "led" },
    { out: "LED +" },
  );

export const lipo = () =>
  ring(
    { volts: 7.4, internal: 0.03, label: "2S LiPo" },
    [
      { id: "fuse", kind: "fuse", amps: 5, label: "5 A fuse" },
      { id: "sw", kind: "switch", closed: false, label: "Power switch" },
    ],
    { id: "motor", kind: "motor", amps: 2 },
    { out: "Motor +" },
  );

// Module 9 and 10: connections and joints are tiny resistors until they fail.
export const connectors = () =>
  ring(
    { volts: 12, internal: 0.05, label: "12 V pack" },
    [
      { id: "crimp", kind: "resistor", ohms: 0.02, watts: 0.5, label: "Crimp" },
      { id: "lamp", kind: "resistor", ohms: 4, watts: 50, label: "Lamp" },
    ],
    {
      id: "pin",
      kind: "resistor",
      ohms: 0.03,
      watts: 0.5,
      label: "Connector pin",
    },
    { out: "Pin top" },
  );

export const joints = () =>
  ring(
    { volts: 5, internal: 0.05, label: "Battery" },
    [
      { id: "j1", kind: "resistor", ohms: 0.02, watts: 1, label: "Joint 1" },
      { id: "r1", kind: "resistor", ohms: 220, label: "R1" },
      { id: "led", kind: "led" },
    ],
    { id: "j2", kind: "resistor", ohms: 0.02, watts: 1, label: "Joint 2" },
    { out: "Joint 2 top" },
  );

// Module 11: a module's VCC, GND and signal. Inside every module a protection
// diode sits across its supply pins: reverse the pins and it conducts hard.
export const moduleRail = () =>
  make(
    [
      ["plus", 80, 80, "USB 5 V"],
      ["vcc", 230, 80, "Module VCC"],
      ["gnd2", 230, 300, "Module GND"],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 5,
        internal: 0.1,
        label: "USB 5 V",
      },
      wire("w1", "plus", "vcc", "VCC wire"),
      {
        id: "mod",
        kind: "resistor",
        a: "vcc",
        b: "gnd2",
        ohms: 330,
        watts: 0.5,
        needs: 4.5,
        label: "Sensor module",
      },
      {
        id: "esd",
        kind: "diode",
        a: "gnd2",
        b: "vcc",
        amps: 0.2,
        label: "Module's inside diode",
        via: [
          [440, 300],
          [440, 80],
        ],
      },
      wire("ground", "gnd2", "gnd", "GND wire"),
    ],
    { red: "vcc" },
  );

// Module 12: fault-finding.
export const loadSag = () =>
  make(
    [
      ["plus", 80, 80, "Supply +"],
      ["a", 250, 80, "Far end +"],
      ["b", 250, 300],
      ["c", 420, 80],
      ["c1", 420, 190, "Motor +"],
      ["c2", 420, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "supply",
        a: "plus",
        b: "gnd",
        volts: 5,
        limit: 3,
        label: "Bench supply",
      },
      {
        id: "wireR",
        kind: "resistor",
        a: "plus",
        b: "a",
        ohms: 1,
        watts: 10,
        label: "Long thin wire",
      },
      {
        id: "board",
        kind: "resistor",
        a: "a",
        b: "b",
        ohms: 50,
        watts: 5,
        needs: 4.5,
        label: "Board",
      },
      wire("w2", "a", "c"),
      {
        id: "sw",
        kind: "switch",
        a: "c",
        b: "c1",
        closed: false,
        label: "Motor switch",
      },
      { id: "motor", kind: "motor", a: "c1", b: "c2" },
      wire("g1", "c2", "b"),
      wire("ground", "b", "gnd", "Ground wire"),
    ],
    { red: "a" },
  );

export const powerPath = () =>
  ring(
    { kind: "supply", volts: 5, limit: 0.2, label: "Bench supply" },
    [
      { id: "fuse", kind: "fuse", amps: 0.5, label: "Fuse" },
      { id: "sw", kind: "switch", closed: true, label: "Switch" },
      { id: "r1", kind: "resistor", ohms: 220, label: "R1" },
    ],
    { id: "led", kind: "led" },
    { out: "LED +" },
  );

// Older lessons that already had a bench.
export const lessonPlay = (n: number): Circuit => {
  const mapped = [5, 8, 9, 12, 14, 23];
  if (mapped.includes(n)) {
    const b = board(n, false);
    return fromBoard(b.paths, b.contacts);
  }
  return lessonCircuit(n, {}) ?? ledLoop();
};
export const boardFault = (n: number) => {
  const b = board(n, false);
  return fromBoard(withFault(b.paths), b.contacts);
};
export const play = {
  ledLoop: () => ofPlay("LED loop").build(),
  capacitor: () => ofPlay("Capacitor filling up").build(),
  fuseShort: () => ofPlay("Fuse and a short").build(),
  lightDivider: () => ofPlay("Light sensor divider").build(),
  supplyLed: () => ofPlay("Bench supply and LED").build(),
};

// Module 13: building with AI.
// A board pin driving an LED. The "program" is a switch: closed means the
// program set the pin on. The pin itself is 3.3 V behind about 25 Ω.
export const pinLed = () =>
  make(
    [
      ["p", 80, 80, "Inside the board"],
      ["g", 240, 80, "GPIO 23"],
      ["t", 390, 80, "Row 12"],
      ["out", 540, 80, "LED +"],
      ["low", 540, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "pin",
        kind: "battery",
        a: "p",
        b: "gnd",
        volts: 3.3,
        internal: 25,
        label: "Pin driver 3.3 V",
      },
      {
        id: "prog",
        kind: "switch",
        a: "p",
        b: "g",
        closed: false,
        label: "Program: pin on",
      },
      wire("jumper", "g", "t", "Jumper"),
      { id: "r1", kind: "resistor", a: "t", b: "out", ohms: 330, label: "R1" },
      { id: "led", kind: "led", a: "out", b: "low" },
      wire("ground", "low", "gnd", "Ground wire"),
    ],
    { ground: "gnd", red: "g" },
  );

// GPIO 0 is a start-up pin: the board's pull-up holds it high, the BOOT
// button pulls it low. Hang your own part on it and it may sit in between.
export const bootPin = () =>
  make(
    [
      ["rail", 80, 80, "3.3 V"],
      ["io0", 280, 80, "GPIO 0"],
      ["a", 420, 80],
      ["out", 560, 80, "LED +"],
      ["low", 560, 300],
      ["bl", 280, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "reg",
        kind: "battery",
        a: "rail",
        b: "gnd",
        volts: 3.3,
        internal: 0.2,
        label: "Board 3.3 V",
      },
      {
        id: "pull",
        kind: "resistor",
        a: "rail",
        b: "io0",
        ohms: 10000,
        label: "Pull-up",
      },
      {
        id: "boot",
        kind: "switch",
        a: "io0",
        b: "bl",
        closed: false,
        label: "BOOT button",
      },
      {
        id: "yours",
        kind: "switch",
        a: "io0",
        b: "a",
        closed: false,
        label: "Your LED wire",
      },
      { id: "r1", kind: "resistor", a: "a", b: "out", ohms: 1000, label: "R1" },
      { id: "led", kind: "led", a: "out", b: "low" },
      wire("ground", "low", "bl", "Ground wire"),
      wire("g2", "bl", "gnd"),
    ],
    { ground: "gnd", red: "io0" },
  );
