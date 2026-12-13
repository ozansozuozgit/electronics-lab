// Bench edits. Each returns a new circuit and leaves the old one untouched.
import type { Circuit, Kind, Part, Point } from "./types.ts";
import type { Solution } from "./types.ts";

export const change = (
  c: Circuit,
  id: string,
  patch: Partial<Part>,
): Circuit => ({
  ...c,
  parts: c.parts.map((p) => (p.id === id ? { ...p, ...patch } : p)),
});

const defaults: Partial<Record<Kind, Partial<Part>>> = {
  resistor: { ohms: 1000, watts: 0.25 },
  led: { color: "red" },
  diode: {},
  capacitor: { farads: 100e-6, rated: 16, polarized: true },
  fuse: { amps: 1 },
  switch: { closed: true },
  wire: {},
};

export const addable: Kind[] = [
  "wire",
  "resistor",
  "led",
  "diode",
  "capacitor",
];
export const insertable: Kind[] = [
  "resistor",
  "fuse",
  "switch",
  "led",
  "diode",
];

let counter = 0;
const newId = (c: Circuit, kind: Kind) => {
  let id = "";
  do id = kind + "-" + ++counter;
  while (c.parts.some((p) => p.id === id));
  return id;
};

// Draw an added part on a detour beside the one it bridges.
function detour(c: Circuit, p: Part, offset: number): [number, number][] {
  const pts = new Map<string, Point>(c.points.map((x) => [x.id, x]));
  const a = pts.get(p.a)!,
    b = pts.get(p.b)!;
  const dx = b.x - a.x,
    dy = b.y - a.y,
    l = Math.hypot(dx, dy) || 1;
  let nx = -dy / l,
    ny = dx / l;
  // Push the detour away from the middle of the circuit.
  const cx = c.points.reduce((s, x) => s + x.x, 0) / c.points.length,
    cy = c.points.reduce((s, x) => s + x.y, 0) / c.points.length;
  const mx = (a.x + b.x) / 2,
    my = (a.y + b.y) / 2;
  if ((mx - cx) * nx + (my - cy) * ny < 0) [nx, ny] = [-nx, -ny];
  const inset = Math.min(18, l / 4);
  return [
    [
      a.x + (dx / l) * inset + nx * offset,
      a.y + (dy / l) * inset + ny * offset,
    ],
    [
      b.x - (dx / l) * inset + nx * offset,
      b.y - (dy / l) * inset + ny * offset,
    ],
  ];
}

// Put a new part across an existing one, between the same two points. A diode
// goes in blocking, the way a flyback diode sits across a motor.
export function addAcross(
  c: Circuit,
  id: string,
  kind: Kind,
  sol?: Solution,
): Circuit {
  const host = c.parts.find((p) => p.id === id);
  if (!host) return c;
  const taken = c.parts.filter(
    (p) =>
      p.id !== id &&
      ((p.a === host.a && p.b === host.b) ||
        (p.a === host.b && p.b === host.a)),
  ).length;
  const higherA = sol ? (sol.v[host.a] ?? 0) >= (sol.v[host.b] ?? 0) : true;
  const blocking = kind === "diode" || kind === "led";
  const [a, b] = blocking === higherA ? [host.b, host.a] : [host.a, host.b];
  const part: Part = {
    id: newId(c, kind),
    kind,
    ...defaults[kind],
    a,
    b,
    label: kind === "wire" ? "Short" : undefined,
  };
  part.via = detour(c, { ...host, a, b }, 46 * (taken + 1));
  return { ...c, parts: [...c.parts, part] };
}

// Turn a wire into a part, in series with the loop it belonged to.
export function insertInto(c: Circuit, id: string, kind: Kind): Circuit {
  return {
    ...c,
    parts: c.parts.map((p) =>
      p.id === id && p.kind === "wire"
        ? { ...p, ...defaults[kind], kind, removed: false }
        : p,
    ),
  };
}

export const polarized = (p: Part) =>
  ["battery", "supply", "led", "diode", "motor"].includes(p.kind) ||
  (p.kind === "capacitor" && !!p.polarized);
