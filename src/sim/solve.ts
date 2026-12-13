// Nodal analysis for small DC circuits. Every part becomes conductances and
// current sources. Diodes and LEDs are solved by Newton iteration, capacitors and
// motor windings by backward Euler steps of length dt.
import type { Circuit, Live, Part, Solution } from "./types.ts";

export const VT = 0.02585;
export const WIRE = 0.02;
export const CONTACT = 0.02;
export const FUSE = 0.05;
export const ESR = 0.1;
const OPEN = 1e-9;
const GMIN = 1e-12;
const METER = 1e-7; // 10 MΩ
// A small brushed hobby motor: stall current is volts / RA.
export const MOTOR = {
  ra: 3.3,
  l: 2e-3,
  k: 0.0045,
  j: 1.8e-6,
  b: 6.75e-7,
  amps: 0.5,
};
const LED_VF: Record<string, number> = {
  red: 2.0,
  yellow: 2.05,
  green: 2.2,
  blue: 3.0,
  white: 3.0,
};

export function freshLive(c: Circuit): Live {
  const cap: Record<string, number> = {};
  for (const p of c.parts) if (p.kind === "capacitor") cap[p.id] = p.v0 ?? 0;
  return {
    t: 0,
    dtNext: 1e-5,
    heat: {},
    damage: {},
    cap,
    coil: {},
    spin: {},
    kick: {},
    fuse: {},
    cc: {},
    vj: {},
  };
}

export const groundOf = (c: Circuit) =>
  c.ground ??
  c.parts.find((p) => p.kind === "battery" || p.kind === "supply")?.b ??
  c.points[0]?.id;

export const ldrOhms = (light = 0.5) => 10 ** (6 * (1 - light) + 3 * light);

export function junction(p: Part) {
  const led = p.kind === "led";
  const n = led ? 2 : 1.75,
    rs = led ? 5 : 0.05;
  const at = p.vfAt ?? (led ? 0.02 : 1e-3);
  const vf = p.vf ?? (led ? LED_VF[p.color ?? "red"] : 0.6);
  const nvt = n * VT;
  return { is: at / Math.exp((vf - at * rs) / nvt), nvt, rs };
}

export const pulseOn = (p: Part, t: number) =>
  p.pulse ? (t * p.pulse.hz) % 1 < p.pulse.duty : !!p.closed;

// Relay: the contact closes once the coil carries 45% of its rated current.
export const RELAY = { ohms: 70, henries: 0.02, amps: 0.07, pull: 0.45 };
export function relayClosed(c: Circuit, p: Part, live: Live) {
  const coil = c.parts.find((q) => q.id === p.by);
  if (!coil || coil.removed || live.damage[coil.id] === "open") return false;
  return (
    Math.abs(live.coil[coil.id] ?? 0) > RELAY.pull * (coil.amps ?? RELAY.amps)
  );
}

// MOSFET channel: a valve. Below vth it is shut. It opens over the next few
// volts and is fully open at RON. The gate itself takes no flow. A
// logic-level part (vth 1.6 V) is open at 3.3 V; a standard one (3 V) is not.
export const MOSFET = { ron: 0.05, vth: 1.6, standard: 3 };
export function channel(vgs: number, vth = MOSFET.vth) {
  const x = (vgs - vth) / 0.15,
    over = x > 30 ? vgs - vth : 0.15 * Math.log1p(Math.exp(x)),
    q = (over / 0.8) ** 2;
  return OPEN + q / (1 + q) / MOSFET.ron;
}

type Junction = {
  key: string;
  p: number;
  n: number;
  is: number;
  nvt: number;
  vcrit: number;
};
type Reader = (V: (id: string) => number) => number;
type Channel = { key: string; d: number; s: number; gate: number; vth: number };

// Solve the circuit at time live.t. With dt the capacitors and windings use
// their last state; without dt they are open and shorted (steady DC).
export function solve(c: Circuit, live: Live, dt: number | null): Solution {
  const ground = groundOf(c);
  const index = new Map<string, number>();
  const node = (id: string) => {
    if (id === ground) return -1;
    let k = index.get(id);
    if (k === undefined) index.set(id, (k = index.size));
    return k;
  };
  for (const pt of c.points) node(pt.id);
  const conductances: [number, number, number][] = [];
  const sources: [number, number, number][] = [];
  const junctions: Junction[] = [];
  const channels: Channel[] = [];
  const readers: Record<string, Reader> = {};
  const powers: Record<string, Reader> = {};
  const g = (a: number, b: number, s: number) => conductances.push([a, b, s]);
  // Current s flows through the source from a to b, out into b.
  const src = (a: number, b: number, s: number) => sources.push([a, b, s]);
  const resistor = (id: string, a: string, b: string, ohms: number) => {
    g(node(a), node(b), 1 / ohms);
    readers[id] = (V) => (V(a) - V(b)) / ohms;
    powers[id] = (V) => (V(a) - V(b)) ** 2 / ohms;
  };
  // A source of emf e in series with r, pushing current out of a.
  const thevenin = (a: string, b: string, r: number, e: number) => {
    g(node(a), node(b), 1 / r);
    src(node(b), node(a), e / r);
    return (V: (id: string) => number) => (V(a) - V(b) - e) / r;
  };
  for (const part of c.parts) {
    const damage = live.damage[part.id];
    if (part.removed || damage === "open" || part.fault === "open") continue;
    let { a, b } = part;
    if (part.reversed && part.kind !== "capacitor") [a, b] = [b, a];
    const sign = a === part.a ? 1 : -1;
    const id = part.id;
    if (damage === "short" || part.fault === "short") {
      resistor(id, part.a, part.b, WIRE);
      continue;
    }
    switch (part.kind) {
      case "wire":
        resistor(id, a, b, WIRE);
        break;
      case "resistor":
        resistor(id, a, b, part.ohms ?? 1000);
        break;
      case "ldr":
        resistor(id, a, b, ldrOhms(part.light));
        break;
      case "fuse":
        resistor(id, a, b, FUSE);
        break;
      case "switch":
        if (part.by ? relayClosed(c, part, live) : pulseOn(part, live.t))
          resistor(id, a, b, CONTACT);
        else {
          g(node(a), node(b), OPEN);
          readers[id] = (V) => (V(a) - V(b)) * OPEN;
        }
        break;
      case "pot": {
        const total = part.ohms ?? 10000,
          w = part.w!,
          pos = Math.min(1, Math.max(0, part.position ?? 0.5));
        const r1 = Math.max(1, total * pos),
          r2 = Math.max(1, total * (1 - pos));
        g(node(part.a), node(w), 1 / r1);
        g(node(w), node(part.b), 1 / r2);
        readers[id] = (V) => (V(part.a) - V(w)) / r1;
        readers[id + "#2"] = (V) => (V(w) - V(part.b)) / r2;
        powers[id] = (V) =>
          (V(part.a) - V(w)) ** 2 / r1 + (V(w) - V(part.b)) ** 2 / r2;
        break;
      }
      case "battery": {
        if (part.on === false) break;
        const r = part.internal ?? 0.3;
        const read = thevenin(a, b, r, part.volts ?? 9);
        readers[id] = (V) => sign * read(V);
        powers[id] = (V) => read(V) ** 2 * r;
        break;
      }
      case "supply": {
        if (part.on === false) break;
        if (live.cc[id]) {
          const limit = part.limit ?? 1;
          g(node(a), node(b), 1e-7);
          src(node(b), node(a), limit);
          readers[id] = (V) => sign * ((V(a) - V(b)) * 1e-7 - limit);
        } else {
          const read = thevenin(a, b, 0.01, part.volts ?? 5);
          readers[id] = (V) => sign * read(V);
        }
        powers[id] = () => 0;
        break;
      }
      case "led":
      case "diode": {
        const j = junction(part),
          mid = id + "#j";
        g(node(a), node(mid), 1 / j.rs);
        junctions.push({
          key: id,
          p: node(mid),
          n: node(b),
          is: j.is,
          nvt: j.nvt,
          vcrit: j.nvt * Math.log(j.nvt / (Math.SQRT2 * j.is)),
        });
        readers[id] = (V) => (sign * (V(a) - V(mid))) / j.rs;
        powers[id] = (V) => Math.abs((V(a) - V(b)) * (V(a) - V(mid))) / j.rs;
        break;
      }
      case "capacitor": {
        const mid = id + "#c";
        g(node(a), node(mid), 1 / ESR);
        if (dt) {
          const s = (part.farads ?? 1e-4) / dt;
          g(node(mid), node(b), s);
          src(node(b), node(mid), s * (live.cap[id] ?? 0));
        } else g(node(mid), node(b), GMIN);
        readers[id] = (V) => (V(a) - V(mid)) / ESR;
        powers[id] = (V) => (V(a) - V(mid)) ** 2 / ESR;
        break;
      }
      case "mosfet": {
        if (!part.w) break;
        const vth = part.vth ?? MOSFET.vth,
          gate = part.w;
        channels.push({
          key: id,
          d: node(part.a),
          s: node(part.b),
          gate: node(gate),
          vth,
        });
        const gch = (V: (id: string) => number) =>
          channel(V(gate) - V(part.b), vth);
        readers[id] = (V) => (V(part.a) - V(part.b)) * gch(V);
        powers[id] = (V) => (V(part.a) - V(part.b)) ** 2 * gch(V);
        break;
      }
      case "coil": {
        const mid = id + "#l",
          ohms = part.ohms ?? RELAY.ohms;
        g(node(a), node(mid), 1 / ohms);
        if (dt) {
          const s = dt / RELAY.henries;
          g(node(mid), node(b), s);
          src(node(mid), node(b), live.coil[id] ?? 0);
        } else g(node(mid), node(b), 1 / 1e-4);
        readers[id] = (V) => (sign * (V(a) - V(mid))) / ohms;
        powers[id] = (V) => (V(a) - V(mid)) ** 2 / ohms;
        break;
      }
      case "motor": {
        const mid = id + "#m";
        const e = MOTOR.k * (part.jammed ? 0 : (live.spin[id] ?? 0));
        const read = thevenin(a, mid, MOTOR.ra, e);
        if (dt) {
          const s = dt / MOTOR.l;
          g(node(mid), node(b), s);
          src(node(mid), node(b), live.coil[id] ?? 0);
        } else g(node(mid), node(b), 1 / 1e-4);
        readers[id] = (V) => sign * read(V);
        powers[id] = (V) => Math.abs((V(a) - V(b)) * read(V));
        break;
      }
    }
  }
  const size = index.size;
  const A0 = new Float64Array(size * size),
    z0 = new Float64Array(size);
  const stampG = (A: Float64Array, a: number, b: number, s: number) => {
    if (a >= 0) A[a * size + a] += s;
    if (b >= 0) A[b * size + b] += s;
    if (a >= 0 && b >= 0) {
      A[a * size + b] -= s;
      A[b * size + a] -= s;
    }
  };
  const stampI = (z: Float64Array, a: number, b: number, s: number) => {
    if (a >= 0) z[a] -= s;
    if (b >= 0) z[b] += s;
  };
  // A real meter in volts mode draws a little: about 10 MΩ between its tips.
  // That pulls a floating joint toward the black probe, as on the bench.
  if (live.probe) {
    const [r, k] = live.probe;
    if (r !== k) conductances.push([node(r), node(k), METER]);
  }
  for (const [a, b, s] of conductances) stampG(A0, a, b, s);
  for (const [a, b, s] of sources) stampI(z0, a, b, s);
  for (let k = 0; k < size; k++) A0[k * size + k] += GMIN;
  let x = new Float64Array(size);
  const vjOld = junctions.map((j) => live.vj[j.key] ?? 0.5);
  const vgOld = channels.map((m) => live.vj[m.key] ?? 0);
  const at = (k: number) => (k < 0 ? 0 : x[k]);
  for (let iteration = 0; iteration < 300; iteration++) {
    const A = A0.slice(),
      z = z0.slice();
    junctions.forEach((j, k) => {
      const [current, slope] = diodeAt(j, vjOld[k]);
      stampG(A, j.p, j.n, slope + GMIN);
      stampI(z, j.p, j.n, current - slope * vjOld[k]);
    });
    channels.forEach((m, k) => stampG(A, m.d, m.s, channel(vgOld[k], m.vth)));
    x = gauss(A, z, size);
    let worst = 0;
    // The gate is driven from elsewhere, so a few passes settle the valve.
    channels.forEach((m, k) => {
      const vgs = at(m.gate) - at(m.s);
      worst = Math.max(worst, Math.abs(vgs - vgOld[k]));
      vgOld[k] = vgs;
    });
    junctions.forEach((j, k) => {
      const raw = at(j.p) - at(j.n);
      worst = Math.max(worst, Math.abs(raw - vjOld[k]));
      vjOld[k] = limitStep(raw, vjOld[k], j);
    });
    if (worst < 1e-9) break;
  }
  junctions.forEach((j, k) => (live.vj[j.key] = vjOld[k]));
  channels.forEach((m, k) => (live.vj[m.key] = vgOld[k]));
  const V = (id: string) => {
    const k = id === ground ? -1 : index.get(id);
    return k === undefined || k < 0 ? 0 : x[k];
  };
  const result: Solution = { v: {}, i: {}, p: {}, iw: {} };
  for (const pt of c.points) result.v[pt.id] = V(pt.id);
  for (const [id, read] of Object.entries(readers)) result.i[id] = read(V);
  for (const [id, read] of Object.entries(powers)) result.p[id] = read(V);
  for (const part of c.parts)
    if (part.kind === "pot" && result.i[part.id] !== undefined)
      result.iw[part.id] = result.i[part.id + "#2"] - result.i[part.id];
  // Internal points are kept for the time step that follows.
  for (const [id] of index) if (id.includes("#")) result.v[id] = V(id);
  return result;
}

function diodeAt(j: Junction, v: number): [number, number] {
  const x = v / j.nvt;
  if (x > 80) {
    const e = Math.exp(80);
    return [j.is * (e * (1 + x - 80) - 1), (j.is * e) / j.nvt];
  }
  const e = Math.exp(x);
  return [j.is * (e - 1), (j.is * e) / j.nvt];
}

// The SPICE junction limit keeps Newton steps on the steep curve sensible.
function limitStep(next: number, old: number, j: Junction) {
  if (next > j.vcrit && Math.abs(next - old) > 2 * j.nvt) {
    if (old > 0) {
      const arg = 1 + (next - old) / j.nvt;
      return arg > 0 ? old + j.nvt * Math.log(arg) : j.vcrit;
    }
    return j.nvt * Math.log(next / j.nvt);
  }
  return next;
}

function gauss(A: Float64Array, z: Float64Array, n: number) {
  for (let col = 0; col < n; col++) {
    let best = col;
    for (let r = col + 1; r < n; r++)
      if (Math.abs(A[r * n + col]) > Math.abs(A[best * n + col])) best = r;
    if (best !== col) {
      for (let k = 0; k < n; k++) {
        const t = A[col * n + k];
        A[col * n + k] = A[best * n + k];
        A[best * n + k] = t;
      }
      const t = z[col];
      z[col] = z[best];
      z[best] = t;
    }
    const pivot = A[col * n + col] || 1e-30;
    for (let r = col + 1; r < n; r++) {
      const f = A[r * n + col] / pivot;
      if (!f) continue;
      for (let k = col; k < n; k++) A[r * n + k] -= f * A[col * n + k];
      z[r] -= f * z[col];
    }
  }
  const x = new Float64Array(n);
  for (let r = n - 1; r >= 0; r--) {
    let s = z[r];
    for (let k = r + 1; k < n; k++) s -= A[r * n + k] * x[k];
    x[r] = s / (A[r * n + r] || 1e-30);
  }
  return x;
}
