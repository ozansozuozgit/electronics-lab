// Starting circuits for the bench: one per lesson, plus a few to play with.
// Breadboard lessons are built from the same strips BoardView draws, so the two
// views always describe one circuit.
import type { PartPath } from "../bench.ts";
import type { Circuit, Part, Point } from "./types.ts";

const pt = (id: string, x: number, y: number, label?: string): Point => ({
  id,
  x,
  y,
  label,
});

type Loop = {
  source: Part;
  parts: Part[];
  points: Point[];
  red: string;
  black: string;
};

// A rectangle: source on the left, the first part along the top, the second down
// the right side, a ground wire back along the bottom.
function loop(
  source: Partial<Part>,
  top: Part[],
  side: Part,
  extra: Point[] = [],
): Loop {
  const points = [
    pt("plus", 90, 80, "Source +"),
    ...top
      .slice(1)
      .map((_, i) => pt("t" + (i + 1), 90 + (350 * (i + 1)) / top.length, 80)),
    pt("out", 440, 80),
    pt("low", 440, 300),
    pt("gnd", 90, 300, "Ground"),
    ...extra,
  ];
  const chain = ["plus", ...top.slice(1).map((_, i) => "t" + (i + 1)), "out"];
  const parts: Part[] = top.map((p, i) => ({
    ...p,
    a: chain[i],
    b: chain[i + 1],
  }));
  return {
    source: {
      id: "src",
      kind: "battery",
      ...source,
      a: "plus",
      b: "gnd",
    } as Part,
    parts: [
      ...parts,
      { ...side, a: "out", b: "low" },
      { id: "ground", kind: "wire", a: "low", b: "gnd", label: "Ground wire" },
    ],
    points,
    red: "out",
    black: "gnd",
  };
}
const finish = (l: Loop, mode: Circuit["mode"] = "V"): Circuit => ({
  points: l.points,
  parts: [l.source, ...l.parts],
  ground: "gnd",
  probes: { red: l.red, black: l.black },
  mode,
});

export function ledLoop(
  o: {
    ohms?: number;
    volts?: number;
    vf?: number;
    vfAt?: number;
    internal?: number;
    label?: string;
  } = {},
) {
  const c = finish(
    loop(
      {
        volts: o.volts ?? 3.5,
        internal: o.internal ?? 0.01,
        label: o.label ?? "Battery",
      },
      [
        {
          id: "sw",
          kind: "switch",
          a: "",
          b: "",
          closed: true,
          label: "Switch",
        },
        {
          id: "r1",
          kind: "resistor",
          a: "",
          b: "",
          ohms: o.ohms ?? 330,
          label: "R1",
        },
      ],
      {
        id: "led",
        kind: "led",
        a: "",
        b: "",
        vf: o.vf,
        vfAt: o.vfAt,
        label: "LED",
      },
    ),
  );
  c.points.find((p) => p.id === "out")!.label = "LED +";
  return c;
}

// Two loose ends with one part between them, for meter checks.
function loose(
  part: Partial<Part>,
  labels: [string, string],
  swap: boolean,
  mode: Circuit["mode"],
): Circuit {
  return {
    points: [pt("A", 170, 170, labels[0]), pt("C", 430, 170, labels[1])],
    parts: [{ id: "p1", a: "A", b: "C", ...part } as Part],
    probes: swap ? { red: "C", black: "A" } : { red: "A", black: "C" },
    mode,
  };
}

function seriesPair(): Circuit {
  return {
    points: [
      pt("A", 120, 170, "A"),
      pt("B", 300, 170, "B"),
      pt("C", 480, 170, "C"),
    ],
    parts: [
      { id: "r1", kind: "resistor", a: "A", b: "B", ohms: 470, label: "R1" },
      { id: "r2", kind: "resistor", a: "B", b: "C", ohms: 470, label: "R2" },
    ],
    probes: { red: "A", black: "C" },
    mode: "Ω",
  };
}

function knob(
  position: number,
  red: string,
  black: string,
  power = false,
): Circuit {
  const c: Circuit = {
    points: [
      pt("a", 170, 230, "Pin 1"),
      pt("w", 300, 110, "Wiper (pin 2)"),
      pt("b", 430, 230, "Pin 3"),
    ],
    parts: [
      {
        id: "k",
        kind: "pot",
        a: "a",
        b: "b",
        w: "w",
        ohms: 10000,
        position,
        label: "10 kΩ knob",
      },
    ],
    probes: { red, black },
    mode: "Ω",
  };
  if (power) {
    c.points.push(pt("plus", 430, 330, "3.3 V"), pt("gnd", 170, 330, "Ground"));
    c.parts.push(
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 3.3,
        internal: 0.01,
        label: "3.3 V",
      },
      { id: "w1", kind: "wire", a: "b", b: "plus" },
      { id: "w2", kind: "wire", a: "a", b: "gnd" },
    );
    c.ground = "gnd";
    c.mode = "V";
  }
  return c;
}

const strip = (pin: string) => Number(pin.slice(1)) + (pin[0] > "E" ? 100 : 0);
const columnX: Record<string, number> = {
  A: 150,
  D: 150,
  B: 250,
  C: 350,
  E: 440,
  F: 520,
  G: 560,
  H: 590,
  I: 610,
  J: 630,
};

// Build the circuit a breadboard layout makes. Holes on one strip share metal;
// each part joins two strips.
export function fromBoard(
  paths: PartPath[],
  contacts: [string, string],
): Circuit {
  const pins = [
    ...new Set([...paths.flatMap(([c, a, b]) => [c + a, c + b]), ...contacts]),
  ];
  const rows = [...new Set(pins.map((p) => Number(p.slice(1))))].sort(
    (a, b) => a - b,
  );
  const gap = rows.length > 1 ? Math.min(110, 230 / (rows.length - 1)) : 0;
  const y = (row: number) => 70 + rows.indexOf(row) * gap;
  const points = pins.map((p) =>
    pt(p, columnX[p[0]] ?? 440, y(Number(p.slice(1))), p),
  );
  const parts: Part[] = [];
  const byStrip = new Map<number, Point[]>();
  for (const p of points)
    byStrip.set(strip(p.id), [...(byStrip.get(strip(p.id)) ?? []), p]);
  for (const [, holes] of byStrip) {
    holes.sort((a, b) => a.x - b.x);
    for (let k = 1; k < holes.length; k++)
      parts.push({
        id: "metal-" + holes[k - 1].id + "-" + holes[k].id,
        kind: "wire",
        a: holes[k - 1].id,
        b: holes[k].id,
        strip: true,
        fixed: true,
        label: "Strip metal",
      });
  }
  paths.forEach(([col, a, b, label], i) => {
    const part: Part = {
      id: "bb" + i,
      a: col + a,
      b: col + b,
      kind: "resistor",
      label,
    };
    if (label === "Wire") part.kind = "wire";
    else if (label === "Open" || label === "Closed") {
      part.kind = "switch";
      part.closed = label === "Closed";
      part.label = "Button";
    } else part.ohms = parseInt(label);
    parts.push(part);
  });
  return {
    points,
    parts,
    probes: { red: contacts[0], black: contacts[1] },
    mode: "Ω",
  };
}

// Your own LED and supply as measured in Lesson 1: 3.50 V, 2.41 V at the LED.
const measured = { volts: 3.5, vf: 2.41, vfAt: 0.0033, internal: 0.01 };

export type LessonOptions = {
  guided?: boolean;
  second?: boolean;
  setting?: number;
  variant?: boolean;
};

export function lessonCircuit(
  n: number,
  o: LessonOptions = {},
): Circuit | null {
  const second = !!o.second;
  switch (n) {
    case 1:
      return o.guided
        ? loose(
            { kind: "resistor", ohms: 330, label: "330 Ω" },
            ["End A", "End C"],
            second,
            "Ω",
          )
        : ledLoop(measured);
    case 2:
      return seriesPair();
    case 3:
      return loose(
        { kind: "diode", label: "Diode" },
        ["Anode", "Cathode (band)"],
        second,
        "diode",
      );
    case 4:
      return {
        points: [pt("R", 220, 170, "Red tip"), pt("K", 400, 170, "Black tip")],
        parts: [
          {
            id: "tips",
            kind: "switch",
            a: "R",
            b: "K",
            closed: second,
            label: "Tips touching",
          },
        ],
        probes: { red: "R", black: "K" },
        mode: "Ω",
      };
    case 6: {
      const points = Array.from({ length: 20 }, (_, i) =>
        pt(
          "h" + i,
          50 + i * 24 + (i >= 10 ? 44 : 0),
          170,
          i === 0 ? "Hole 1" : i === 19 ? "Hole 20" : undefined,
        ),
      );
      const parts: Part[] = [];
      for (let i = 1; i < 20; i++)
        if (i !== 10)
          parts.push({
            id: "rail" + i,
            kind: "wire",
            a: "h" + (i - 1),
            b: "h" + i,
            strip: true,
            label: "Rail metal",
          });
      return {
        points,
        parts,
        probes: { red: "h0", black: second ? "h19" : "h1" },
        mode: "Ω",
      };
    }
    case 7:
      return loose(
        {
          kind: "resistor",
          ohms: second ? 470 : 430,
          label: second ? "470 Ω" : "430 Ω",
        },
        ["End A", "End C"],
        false,
        "Ω",
      );
    case 10:
      return knob(0.5, "a", "b");
    case 11:
      return second
        ? knob(o.guided ? 0.4 : 0.5, "a", "w")
        : knob(0.5, "a", "b");
    case 13:
      return {
        points: [
          pt("L1", 170, 100, "Leg 1"),
          pt("L2", 170, 260, "Leg 2"),
          pt("L3", 430, 100, "Leg 3"),
          pt("L4", 430, 260, "Leg 4"),
        ],
        parts: [
          {
            id: "pair1",
            kind: "wire",
            a: "L1",
            b: "L2",
            strip: true,
            fixed: true,
            label: "Linked legs",
          },
          {
            id: "pair2",
            kind: "wire",
            a: "L3",
            b: "L4",
            strip: true,
            fixed: true,
            label: "Linked legs",
          },
          {
            id: "button",
            kind: "switch",
            a: "L1",
            b: "L3",
            closed: second,
            label: "Button",
          },
        ],
        probes: { red: "L2", black: "L4" },
        mode: "Ω",
      };
    case 15:
      return loose(
        { kind: "ldr", light: second ? 0.5663 : 0.8997, label: "Light sensor" },
        ["End A", "End C"],
        false,
        "Ω",
      );
    case 16:
      return {
        points: [
          pt("B", 170, 185, "Base"),
          pt("C", 430, 80, "Collector"),
          pt("E", 430, 290, "Emitter"),
        ],
        parts: [
          {
            id: "be",
            kind: "diode",
            a: "B",
            b: "E",
            vf: 0.64,
            vfAt: 1.07e-3,
            label: "Base–emitter junction",
          },
          {
            id: "bc",
            kind: "diode",
            a: "B",
            b: "C",
            vf: 0.66,
            vfAt: 1.06e-3,
            label: "Base–collector junction",
          },
        ],
        probes: { red: "B", black: second ? "C" : "E" },
        mode: "diode",
      };
    case 17: {
      const c = finish(
        loop(
          {
            kind: "supply",
            volts: 5,
            // Lesson 17: limit 50 mA first, then 5 mA.
            limit: second ? 0.005 : 0.05,
            on: true,
            label: "Bench supply",
          },
          [{ id: "w1", kind: "wire", a: "", b: "" }],
          {
            id: "r1",
            kind: "resistor",
            a: "",
            b: "",
            ohms: 330,
            label: "330 Ω",
          },
        ),
      );
      return c;
    }
    case 18:
      // Lesson 18: the bench supply at 5 V, 330 Ω first, then 470 Ω.
      return ledLoop({
        ...measured,
        volts: 5,
        ohms: second ? 470 : 330,
        label: "Bench supply, 5 V",
      });
    case 19: {
      if (o.variant)
        return finish(
          loop(
            { kind: "wire", label: "Wire where the battery was" },
            [
              {
                id: "r1",
                kind: "resistor",
                a: "",
                b: "",
                ohms: 100000,
                label: "100 kΩ",
              },
            ],
            {
              id: "cap",
              kind: "capacitor",
              a: "",
              b: "",
              farads: 10e-6,
              rated: 16,
              polarized: true,
              v0: 3,
              label: "10 µF",
            },
          ),
        );
      return finish(
        loop(
          { volts: 3, internal: 0.01, label: "Battery" },
          [
            {
              id: "sw",
              kind: "switch",
              a: "",
              b: "",
              closed: true,
              label: "Switch",
            },
            {
              id: "r1",
              kind: "resistor",
              a: "",
              b: "",
              ohms: 100000,
              label: "100 kΩ",
            },
          ],
          {
            id: "cap",
            kind: "capacitor",
            a: "",
            b: "",
            farads: 10e-6,
            rated: 16,
            polarized: true,
            label: "10 µF",
          },
        ),
      );
    }
    case 20:
    case 22:
      return n === 20 ? knob(0.5, "w", "a", true) : knob(0.5, "a", "w");
    case 21: {
      const c = finish(
        loop(
          { volts: 3.3, internal: 0.01, label: "3.3 V" },
          [
            {
              id: "sw",
              kind: "switch",
              a: "",
              b: "",
              pulse: { hz: 100, duty: (o.setting ?? 50) / 100 },
              label: "Fast switch",
            },
            {
              id: "r1",
              kind: "resistor",
              a: "",
              b: "",
              ohms: 100,
              label: "100 Ω",
            },
          ],
          { id: "led", kind: "led", a: "", b: "", label: "LED" },
        ),
      );
      c.probes = { red: "t1", black: "gnd" };
      return c;
    }
    default:
      return null;
  }
}

// Circuits to play with in Circuit lab. Each one shows off a part that can be
// pushed too far.
export const playground: { title: string; build: () => Circuit }[] = [
  {
    title: "LED loop",
    build: () => ledLoop({ volts: 4.5, ohms: 220, internal: 0.3 }),
  },
  {
    title: "Motor and switch",
    build: () => {
      const c = finish(
        loop(
          { volts: 6, internal: 0.2, label: "4 × AA" },
          [
            {
              id: "fuse",
              kind: "fuse",
              a: "",
              b: "",
              amps: 2,
              label: "2 A fuse",
            },
            {
              id: "sw",
              kind: "switch",
              a: "",
              b: "",
              closed: false,
              label: "Switch",
            },
          ],
          { id: "motor", kind: "motor", a: "", b: "", label: "Motor" },
        ),
      );
      c.points.find((p) => p.id === "out")!.label = "Motor +";
      return c;
    },
  },
  {
    title: "Capacitor filling up",
    build: () =>
      finish(
        loop(
          { volts: 9, internal: 1.7, label: "9 V" },
          [
            {
              id: "sw",
              kind: "switch",
              a: "",
              b: "",
              closed: false,
              label: "Switch",
            },
            {
              id: "r1",
              kind: "resistor",
              a: "",
              b: "",
              ohms: 10000,
              label: "10 kΩ",
            },
          ],
          {
            id: "cap",
            kind: "capacitor",
            a: "",
            b: "",
            farads: 100e-6,
            rated: 16,
            polarized: true,
            label: "100 µF",
          },
        ),
      ),
  },
  {
    title: "Fuse and a short",
    build: () =>
      finish(
        loop(
          { volts: 9, internal: 1.7, label: "9 V" },
          [
            {
              id: "fuse",
              kind: "fuse",
              a: "",
              b: "",
              amps: 1,
              label: "1 A fuse",
            },
            { id: "w1", kind: "wire", a: "", b: "" },
          ],
          {
            id: "r1",
            kind: "resistor",
            a: "",
            b: "",
            ohms: 100,
            label: "Load",
          },
        ),
      ),
  },
  {
    title: "Light sensor divider",
    build: () => {
      const c = finish(
        loop(
          { volts: 5, internal: 0.01, label: "5 V" },
          [
            {
              id: "ldr",
              kind: "ldr",
              a: "",
              b: "",
              light: 0.6,
              label: "Light sensor",
            },
          ],
          {
            id: "r1",
            kind: "resistor",
            a: "",
            b: "",
            ohms: 10000,
            label: "10 kΩ",
          },
        ),
      );
      c.points.find((p) => p.id === "out")!.label = "Middle";
      return c;
    },
  },
  {
    title: "Bench supply and LED",
    build: () =>
      finish(
        loop(
          { kind: "supply", volts: 5, limit: 0.05, label: "Bench supply" },
          [
            {
              id: "r1",
              kind: "resistor",
              a: "",
              b: "",
              ohms: 150,
              label: "150 Ω",
            },
          ],
          {
            id: "led",
            kind: "led",
            a: "",
            b: "",
            color: "green",
            label: "LED",
          },
        ),
      ),
  },
];
