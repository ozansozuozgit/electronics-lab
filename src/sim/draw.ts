// Pure drawing helpers for the bench: where a part sits, what color a push is,
// how fast its dots move.
import type { Circuit, Part, Point } from "./types.ts";

export type XY = [number, number];
export type Shape = {
  line: XY[]; // a, bends, b
  first: XY[]; // a side up to the body
  second: XY[]; // body to the b side
  at: XY; // body centre
  angle: number; // degrees, along the body from a toward b
};

const len = ([x1, y1]: XY, [x2, y2]: XY) => Math.hypot(x2 - x1, y2 - y1);

export function shape(p: Part, points: Map<string, Point>): Shape {
  const pa = points.get(p.a),
    pb = points.get(p.b);
  const a: XY = pa ? [pa.x, pa.y] : [0, 0],
    b: XY = pb ? [pb.x, pb.y] : [0, 0];
  const line: XY[] = [a, ...(p.via ?? []), b];
  let best = 0;
  for (let k = 1; k < line.length - 1; k++)
    if (len(line[k], line[k + 1]) > len(line[best], line[best + 1])) best = k;
  const [s, e] = [line[best], line[best + 1]];
  const at: XY = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2];
  const angle = (Math.atan2(e[1] - s[1], e[0] - s[0]) * 180) / Math.PI;
  return {
    line,
    first: [...line.slice(0, best + 1), at],
    second: [at, ...line.slice(best + 1)],
    at,
    angle,
  };
}

export const pathD = (pts: XY[]) =>
  pts
    .map(([x, y], i) => (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1))
    .join("");

// Ground is a cool blue, full push a hot red, amber in between. A push below
// ground (a motor kick) turns violet.
const stops: [number, [number, number, number]][] = [
  [0, [70, 104, 160]],
  [0.5, [214, 170, 52]],
  [1, [255, 78, 58]],
];
export function pushColor(v: number, top: number) {
  if (v < -0.05) return "rgb(160, 110, 255)";
  const t = Math.max(0, Math.min(1, v / Math.max(top, 1e-9)));
  for (let k = 1; k < stops.length; k++) {
    const [t1, c1] = stops[k - 1],
      [t2, c2] = stops[k];
    if (t <= t2) {
      const f = (t - t1) / (t2 - t1);
      const c = c1.map((x, i) => Math.round(x + (c2[i] - x) * f));
      return "rgb(" + c.join(", ") + ")";
    }
  }
  return "rgb(255, 78, 58)";
}

export const topPush = (c: Circuit) =>
  Math.max(
    1,
    ...c.parts
      .filter(
        (p) => (p.kind === "battery" || p.kind === "supply") && !p.removed,
      )
      .map((p) => p.volts ?? 0),
  );

// Dots per second along the wire. Square-root scale: a short circuit races,
// a few milliamps drift, microamps sit still.
export function dotSpeed(amps: number) {
  const a = Math.abs(amps);
  if (a < 2e-5) return 0;
  return Math.sign(amps) * Math.min(420, 60 * Math.sqrt(a / 0.01));
}

const colors = [
  "#1b1b1b",
  "#7a4a24",
  "#d12f2f",
  "#ef7d22",
  "#f2d024",
  "#3c9a48",
  "#2f62c8",
  "#7d4cb8",
  "#8b8b8b",
  "#f4f4f4",
];
// Four-band color code: two digits, a multiplier and a gold tolerance band.
export function bands(ohms: number) {
  if (!(ohms >= 1)) return [colors[0], colors[0], "#c9a33b", "#c9a33b"];
  const exp = Math.floor(Math.log10(ohms)) - 1;
  const digits = Math.round(ohms / 10 ** exp);
  const [d1, d2] =
    digits >= 100 ? [1, 0] : [Math.floor(digits / 10), digits % 10];
  const m = digits >= 100 ? exp + 1 : exp;
  return [colors[d1], colors[d2], m < 0 ? "#c9a33b" : colors[m], "#c9a33b"];
}

export const ohmsText = (r: number) =>
  r >= 1e6
    ? +(r / 1e6).toPrecision(3) + " MΩ"
    : r >= 1000
      ? +(r / 1000).toPrecision(3) + " kΩ"
      : r + " Ω";
export const faradsText = (f: number) =>
  f >= 1e-3
    ? +(f * 1e3).toPrecision(3) + " mF"
    : f >= 1e-6
      ? +(f * 1e6).toPrecision(3) + " µF"
      : +(f * 1e9).toPrecision(3) + " nF";
