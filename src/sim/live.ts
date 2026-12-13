// Time on the bench: heat builds up, fuses blow, capacitors fill and motors spin.
import { solve, freshLive, groundOf, MOTOR, RELAY } from "./solve.ts";
import type { Circuit, Damage, Live, Mode, Part, Solution } from "./types.ts";
export { freshLive, groundOf };

// Heat is measured against the part's rating: 1 is running at its limit for a
// long time. Smoke starts at SMOKE and the part fails at BURN.
export const WARM = 0.5,
  HOT = 1,
  SMOKE = 1.6,
  BURN = 2.5;
const FUSE_BLOW = 0.3;
const MAX_STEP = 1 / 60;

const profile: Partial<
  Record<Part["kind"], { tau: number; fail?: Damage; load: Load }>
> = {
  resistor: {
    tau: 1.5,
    fail: "open",
    load: (p, s) => s.p[p.id] / (p.watts ?? 0.25),
  },
  pot: { tau: 1.5, fail: "open", load: (p, s) => s.p[p.id] / (p.watts ?? 0.2) },
  ldr: { tau: 1.5, fail: "open", load: (p, s) => s.p[p.id] / 0.1 },
  led: { tau: 1, fail: "open", load: (p, s) => Math.abs(s.i[p.id]) / 0.02 },
  diode: {
    tau: 1.2,
    fail: "short",
    load: (p, s) => Math.abs(s.i[p.id]) / (p.amps ?? 1),
  },
  motor: {
    tau: 5,
    fail: "open",
    load: (p, s) => Math.abs(s.i[p.id]) / (p.amps ?? MOTOR.amps),
  },
  wire: {
    tau: 2,
    fail: "open",
    load: (p, s) => (p.strip ? 0 : Math.abs(s.i[p.id]) / 3),
  },
  capacitor: { tau: 3, fail: "open", load: capLoad },
  mosfet: {
    tau: 2,
    fail: "short",
    load: (p, s) => s.p[p.id] / (p.watts ?? 1),
  },
  coil: {
    tau: 4,
    fail: "open",
    load: (p, s) => Math.abs(s.i[p.id]) / (1.6 * (p.amps ?? RELAY.amps)),
  },
  battery: { tau: 8, load: (p, s) => Math.abs(s.i[p.id]) / batteryMax(p) },
};
type Load = (p: Part, s: Solution, live: Live) => number;
function capLoad(p: Part, s: Solution, live: Live) {
  const v = live.cap[p.id] ?? 0,
    backwards = p.polarized && (p.reversed ? v > 1 : v < -1);
  return backwards ? 2 : (1.3 * Math.abs(v)) / (p.rated ?? 16);
}
export const batteryMax = (p: Part) => ((p.volts ?? 9) >= 9 ? 0.5 : 2);

const live = (p: Part, s: Live) => !p.removed && !s.damage[p.id];
const dynamic = (c: Circuit, s: Live) =>
  c.parts.some(
    (p) =>
      live(p, s) &&
      (p.kind === "capacitor" ||
        p.kind === "motor" ||
        p.kind === "coil" ||
        (p.kind === "switch" && p.pulse)),
  );
const outOfPlus = (p: Part, s: Solution) =>
  (p.reversed ? 1 : -1) * (s.i[p.id] ?? 0);
const terminal = (p: Part, s: Solution) =>
  (p.reversed ? -1 : 1) * ((s.v[p.a] ?? 0) - (s.v[p.b] ?? 0));

// Solve once, letting each bench supply settle on holding voltage or current.
function settle(c: Circuit, s: Live, dt: number | null) {
  let sol = solve(c, s, dt);
  for (let round = 0; round < 4; round++) {
    let changed = false;
    for (const p of c.parts) {
      if (p.kind !== "supply" || p.on === false || p.removed) continue;
      if (!s.cc[p.id] && outOfPlus(p, sol) > (p.limit ?? 1) + 1e-9)
        changed = s.cc[p.id] = true;
      else if (s.cc[p.id] && terminal(p, sol) > (p.volts ?? 5) + 1e-6) {
        s.cc[p.id] = false;
        changed = true;
      }
    }
    if (!changed) break;
    sol = solve(c, s, dt);
  }
  return sol;
}

// Move the state on by dt. Returns true when a part failed.
function commit(c: Circuit, s: Live, sol: Solution, dt: number) {
  let failed = false;
  for (const p of c.parts) {
    if (!live(p, s)) continue;
    if (p.kind === "capacitor")
      s.cap[p.id] = (sol.v[p.id + "#c"] ?? 0) - (sol.v[p.b] ?? 0);
    if (p.kind === "motor") {
      const coil = (p.reversed ? -1 : 1) * (sol.i[p.id] ?? 0);
      s.coil[p.id] = coil;
      const w = s.spin[p.id] ?? 0;
      s.spin[p.id] = p.jammed
        ? 0
        : (w + (dt * MOTOR.k * coil) / MOTOR.j) /
          (1 + (dt * MOTOR.b) / MOTOR.j);
      const across = Math.abs((sol.v[p.a] ?? 0) - (sol.v[p.b] ?? 0));
      s.kick[p.id] = Math.max(
        (s.kick[p.id] ?? 0) * Math.exp(-dt / 1.5),
        across,
      );
    }
    if (p.kind === "coil") {
      s.coil[p.id] = (p.reversed ? -1 : 1) * (sol.i[p.id] ?? 0);
      const across = Math.abs((sol.v[p.a] ?? 0) - (sol.v[p.b] ?? 0));
      s.kick[p.id] = Math.max(
        (s.kick[p.id] ?? 0) * Math.exp(-dt / 1.5),
        across,
      );
    }
    if (p.kind === "fuse") {
      const x = Math.abs(sol.i[p.id] ?? 0) / (p.amps ?? 1);
      const e = s.fuse[p.id] ?? 0;
      s.fuse[p.id] = x > 1 ? e + (x * x - 1) * dt : Math.max(0, e - dt);
      if (s.fuse[p.id] > FUSE_BLOW) {
        s.damage[p.id] = "open";
        failed = true;
      }
      continue;
    }
    const f = profile[p.kind];
    if (!f) continue;
    // Capped so even a huge overload takes a visible moment to burn through.
    const x = Math.min(f.load(p, sol, s) || 0, 2.5);
    const t = s.heat[p.id] ?? 0;
    s.heat[p.id] = t + (x * x - t) * (1 - Math.exp(-dt / f.tau));
    if (f.fail && s.heat[p.id] >= BURN) {
      s.damage[p.id] = f.fail;
      s.heat[p.id] = BURN;
      failed = true;
    }
  }
  // Damaged parts cool down slowly.
  for (const id of Object.keys(s.damage))
    if (s.heat[id]) s.heat[id] *= Math.exp(-dt / 6);
  return failed;
}

function nextEdge(c: Circuit, t: number) {
  let soonest = Infinity;
  for (const p of c.parts) {
    if (p.kind !== "switch" || !p.pulse || p.removed) continue;
    const { hz, duty } = p.pulse,
      phase = (t * hz) % 1;
    const until = (phase < duty ? duty - phase : 1 - phase) / hz;
    soonest = Math.min(soonest, Math.max(until, 1e-7), 1 / hz / 40);
  }
  return soonest;
}

// Advance by frame seconds. The returned solution is averaged over the frame, the
// way an eye or a meter would see a fast-changing circuit.
export function advance(c: Circuit, s: Live, frame: number) {
  if (frame <= 0) return { sol: settle(c, s, 1e-5), failed: false };
  const moving = dynamic(c, s);
  const sum: Solution = { v: {}, i: {}, p: {}, iw: {} };
  let total = 0,
    remaining = frame,
    steps = 0,
    failed = false,
    last: Solution | null = null;
  while (remaining > 1e-12 && steps < 800) {
    let dt = moving ? Math.min(remaining, s.dtNext) : remaining;
    dt = Math.min(dt, nextEdge(c, s.t));
    const start = s.t;
    s.t = start + dt / 2; // a pulsed switch takes its state from mid-step
    const sol = settle(c, s, moving ? dt : null);
    s.t = start + dt;
    if (commit(c, s, sol, dt)) {
      failed = true;
      s.dtNext = 1e-5;
    } else s.dtNext = Math.min(MAX_STEP, s.dtNext * 1.6);
    for (const key of ["v", "i", "p", "iw"] as const)
      for (const [id, val] of Object.entries(sol[key]))
        sum[key][id] = (sum[key][id] ?? 0) + val * dt;
    total += dt;
    remaining -= dt;
    steps++;
    last = sol;
  }
  if (!total || !last) return { sol: settle(c, s, 1e-5), failed };
  for (const key of ["v", "i", "p", "iw"] as const)
    for (const id of Object.keys(sum[key])) sum[key][id] /= total;
  return { sol: sum, failed };
}

// Run for a stretch of time in fixed frames. Used by tests and quick previews.
export function run(c: Circuit, s: Live, seconds: number, frame = 1 / 60) {
  let out = advance(c, s, 0);
  for (let t = 0; t < seconds - 1e-9; t += frame)
    out = advance(c, s, Math.min(frame, seconds - t));
  return out.sol;
}

export const heatWord = (t = 0, damaged = false) =>
  damaged
    ? "burnt out"
    : t >= SMOKE
      ? "smoking"
      : t >= HOT
        ? "overheating"
        : t >= WARM
          ? "warm"
          : "cool";

export type Warning = {
  id?: string;
  level: "danger" | "warn" | "info";
  text: string;
};

const name = (p: Part) => p.label || p.kind;
const amps = (i: number) =>
  Math.abs(i) >= 1
    ? Math.abs(i).toFixed(1) + " A"
    : Math.round(Math.abs(i) * 1000) + " mA";

export function warnings(c: Circuit, s: Live, sol: Solution): Warning[] {
  const out: Warning[] = [];
  const topVolts = Math.max(
    1,
    ...c.parts
      .filter(
        (p) => (p.kind === "battery" || p.kind === "supply") && p.on !== false,
      )
      .map((p) => p.volts ?? 0),
  );
  for (const p of c.parts) {
    if (p.removed) continue;
    const id = p.id,
      t = s.heat[id] ?? 0,
      i = sol.i[id] ?? 0,
      damage = s.damage[id];
    if (damage) {
      const text: Record<string, string> = {
        resistor: "This resistor burnt out. The loop is open now.",
        pot: "The knob's track burnt out.",
        ldr: "The light sensor burnt out.",
        led: "The LED burnt out. It will not light again.",
        diode: "The diode failed shorted. It now conducts both ways.",
        motor: "The motor winding burnt out.",
        mosfet:
          "The MOSFET failed shorted. It is stuck open: flow always passes.",
        coil: "The relay coil burnt out.",
        wire: "The wire melted open.",
        capacitor: "The capacitor popped.",
        fuse: "The fuse blew. It opened the loop to protect the rest.",
      };
      out.push({
        id,
        level: "danger",
        text: text[p.kind] ?? "This part failed.",
      });
      continue;
    }
    if (p.kind === "battery" && p.on !== false) {
      const flow = outOfPlus(p, sol),
        load = terminal(p, sol) / Math.max(flow, 1e-9);
      if (flow > 0.5 && load < 1)
        out.push({
          id,
          level: "danger",
          text: "Short circuit: almost nothing limits the flow out of the battery.",
        });
      else if (t >= HOT)
        out.push({
          id,
          level: "warn",
          text: "The battery is getting hot. It is giving " + amps(flow) + ".",
        });
    }
    if (p.kind === "supply" && p.on !== false && s.cc[id]) {
      const short = terminal(p, sol) < 0.2 * (p.volts ?? 5);
      out.push({
        id,
        level: short ? "danger" : "info",
        text: short
          ? "Short circuit: the supply's current limit is holding it at " +
            amps(p.limit ?? 1) +
            "."
          : "Current limit reached: the supply holds " +
            amps(p.limit ?? 1) +
            " and lowers its push.",
      });
    }
    if (p.kind === "motor") {
      if (p.jammed && Math.abs(i) > 0.05)
        out.push({
          id,
          level: t >= HOT ? "danger" : "warn",
          text: "Motor stalled: it draws " + amps(i) + " and heats up.",
        });
      if ((s.kick[id] ?? 0) > 2 * topVolts + 2)
        out.push({
          id,
          level: "warn",
          text:
            "Motor kick: switching it off threw back about " +
            Math.round(s.kick[id]) +
            " V. A diode across the motor catches it.",
        });
    }
    if (p.kind === "coil" && (s.kick[id] ?? 0) > 2 * topVolts + 2)
      out.push({
        id,
        level: "warn",
        text:
          "Coil kick: switching the relay off threw back about " +
          Math.round(s.kick[id]) +
          " V. A diode across the coil catches it.",
      });
    if (p.kind === "mosfet" && t >= HOT)
      out.push({
        id,
        level: t >= SMOKE ? "danger" : "warn",
        text: "The MOSFET is overheating: it is only half open, so it acts like a resistor. Give the gate more push or use a logic-level part.",
      });
    if (p.needs && p.kind === "resistor") {
      const across = Math.abs((sol.v[p.a] ?? 0) - (sol.v[p.b] ?? 0));
      if (across > 0.3 && across < p.needs)
        out.push({
          id,
          level: "warn",
          text:
            "Brownout: " +
            (p.label ?? "the board") +
            " gets " +
            across.toFixed(2) +
            " V but needs " +
            p.needs +
            " V. It would reset.",
        });
    }
    if (p.kind === "led") {
      const back =
        (p.reversed ? -1 : 1) * ((sol.v[p.a] ?? 0) - (sol.v[p.b] ?? 0));
      if (Math.abs(i) > 0.025)
        out.push({
          id,
          level: "danger",
          text:
            "LED will burn out: " + amps(i) + " flowing. Keep it near 20 mA.",
        });
      else if (back < -5)
        out.push({
          id,
          level: "warn",
          text: "More than 5 V backwards can damage this LED.",
        });
      else if (back < -1)
        out.push({
          id,
          level: "info",
          text: "This LED is backwards, so it blocks the flow.",
        });
      continue;
    }
    if (p.kind === "capacitor" && t >= WARM)
      out.push({
        id,
        level: "danger",
        text:
          p.polarized &&
          Math.abs(s.cap[id] ?? 0) > 1 &&
          capLoad(p, sol, s) === 2
            ? "This capacitor is in backwards. It will pop."
            : "This capacitor is past its voltage rating. It will pop.",
      });
    if (p.kind === "resistor" || p.kind === "pot" || p.kind === "ldr") {
      const watts = sol.p[id] ?? 0,
        rating =
          p.watts ?? (p.kind === "pot" ? 0.2 : p.kind === "ldr" ? 0.1 : 0.25);
      if (t >= HOT)
        out.push({
          id,
          level: "danger",
          text:
            "This resistor is overheating: " +
            watts.toFixed(2) +
            " W in a " +
            rating +
            " W part.",
        });
      else if (t >= WARM)
        out.push({
          id,
          level: "warn",
          text:
            "This resistor is warm: " +
            watts.toFixed(2) +
            " W of " +
            rating +
            " W.",
        });
    }
    if (p.kind === "diode" && t >= HOT)
      out.push({
        id,
        level: "danger",
        text: "The diode is overheating at " + amps(i) + ".",
      });
    if (p.kind === "wire" && t >= HOT)
      out.push({
        id,
        level: "danger",
        text: "This wire is too thin for " + amps(i) + ". It is heating up.",
      });
    if (p.kind === "fuse" && (s.fuse[id] ?? 0) > 0)
      out.push({
        id,
        level: "warn",
        text:
          "The fuse is carrying more than its " +
          amps(p.amps ?? 1) +
          " rating.",
      });
  }
  const rank = { danger: 0, warn: 1, info: 2 };
  return out.sort((x, y) => rank[x.level] - rank[y.level]);
}

// What a multimeter would show between two points.
export function meter(
  c: Circuit,
  s: Live,
  sol: Solution,
  red: string | null,
  black: string | null,
  mode: Mode,
): { text: string; value: number | null; note?: string } {
  if (mode === "V") {
    if (!red || !black)
      return {
        text: "0.00 V",
        value: 0,
        note: "A probe is not touching anything.",
      };
    const v = (sol.v[red] ?? 0) - (sol.v[black] ?? 0);
    return { text: volts(v), value: v };
  }
  const powered = c.parts.some(
    (p) =>
      (p.kind === "battery" || p.kind === "supply") &&
      p.on !== false &&
      !p.removed,
  );
  if (powered)
    return {
      text: "- - - -",
      value: null,
      note: "Switch the power off first. Ohms and diode tests need a dead circuit.",
    };
  if (!red || !black)
    return {
      text: "OL",
      value: Infinity,
      note: "A probe is not touching anything.",
    };
  if (red === black)
    return mode === "Ω"
      ? { text: "0.0 Ω", value: 0 }
      : { text: "0.000 V", value: 0 };
  const test: Circuit = {
    ...c,
    ground: black,
    parts: [
      ...c.parts,
      {
        id: "meter#test",
        kind: "battery",
        a: red,
        b: black,
        volts: mode === "Ω" ? 0.5 : 3,
        internal: mode === "Ω" ? 10000 : 2200,
      },
    ],
  };
  const probe = { ...freshLive(c), damage: s.damage, cap: s.cap };
  const v = solve(test, probe, null).v[red] ?? 0;
  if (mode === "diode")
    return v >= 2
      ? { text: "OL", value: Infinity }
      : { text: v.toFixed(3) + " V", value: v };
  const ohms = (10000 * v) / (0.5 - v);
  if (!(ohms < 40e6) || ohms < 0) return { text: "OL", value: Infinity };
  return { text: formatOhms(ohms), value: ohms };
}

export const volts = (v: number) =>
  (Math.abs(v) < 0.005 ? "0.00" : v.toFixed(Math.abs(v) >= 100 ? 0 : 2)) + " V";
export const formatOhms = (r: number) =>
  r < 1000
    ? r.toFixed(1) + " Ω"
    : r < 1e6
      ? +(r / 1000).toPrecision(3) + " kΩ"
      : +(r / 1e6).toPrecision(3) + " MΩ";
export const formatAmps = amps;
