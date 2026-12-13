// Known answers for the live bench. Each test builds a tiny circuit and checks a
// value you could also work out by hand or read off a datasheet.
import test from "node:test";
import assert from "node:assert/strict";
import { solve, freshLive } from "../src/sim/solve.ts";
import { advance, run, meter, warnings } from "../src/sim/live.ts";

const pts = (...ids) => ids.map((id, i) => ({ id, x: i * 50, y: 0 }));
const near = (got, want, tol, msg) =>
  assert.ok(
    Math.abs(got - want) <= tol,
    `${msg ?? ""} got ${got}, want ${want} ± ${tol}`,
  );
const dc = (c) => solve(c, freshLive(c), null);

test("a 1 kΩ / 2 kΩ divider splits 9 V into 6 V", () => {
  const c = {
    points: pts("top", "mid", "gnd"),
    parts: [
      {
        id: "bat",
        kind: "battery",
        a: "top",
        b: "gnd",
        volts: 9,
        internal: 1e-6,
      },
      { id: "r1", kind: "resistor", a: "top", b: "mid", ohms: 1000 },
      { id: "r2", kind: "resistor", a: "mid", b: "gnd", ohms: 2000 },
    ],
  };
  const s = dc(c);
  near(s.v.mid, 6, 1e-4);
  near(s.i.r1, 0.003, 1e-7);
  near(s.i.r2, s.i.r1, 1e-9, "same flow all round the loop");
  near(s.i.bat, -0.003, 1e-7, "flow comes out of the + end");
});

test("the meter reads series, parallel, open and shorted resistors", () => {
  const base = (parts) => ({ points: pts("A", "B", "C"), parts });
  const read = (c, r = "A", b = "C") => {
    const s = freshLive(c);
    return meter(c, s, dc(c), r, b, "Ω");
  };
  const r1 = { id: "r1", kind: "resistor", a: "A", b: "B", ohms: 470 };
  const r2 = { id: "r2", kind: "resistor", a: "B", b: "C", ohms: 470 };
  near(read(base([r1, r2])).value, 940, 0.5);
  near(
    read(base([r1, r2]), "A", "B").value,
    470,
    0.5,
    "black probe on B sees R1 only",
  );
  const par = base([
    { ...r1, b: "C" },
    { ...r2, a: "A" },
  ]);
  near(read(par).value, 235, 0.3);
  const mixed = base([
    { id: "x", kind: "resistor", a: "A", b: "C", ohms: 100 },
    { id: "y", kind: "resistor", a: "A", b: "C", ohms: 400 },
  ]);
  near(read(mixed).value, 80, 0.2);
  assert.equal(read(base([r1, { ...r2, removed: true }])).text, "OL");
  const bypass = base([r1, r2, { id: "w", kind: "wire", a: "B", b: "C" }]);
  near(read(bypass).value, 470, 0.5, "a wire across R2 takes it out");
});

test("a 10 kΩ knob at 40% reads 4 kΩ from its end to the wiper", () => {
  const c = {
    points: pts("a", "w", "b"),
    parts: [
      {
        id: "k",
        kind: "pot",
        a: "a",
        b: "b",
        w: "w",
        ohms: 10000,
        position: 0.4,
      },
    ],
  };
  near(meter(c, freshLive(c), dc(c), "a", "w", "Ω").value, 4000, 2);
  near(meter(c, freshLive(c), dc(c), "a", "b", "Ω").value, 10000, 5);
});

test("LED loop: 3.5 V, 330 Ω and a 2.41 V LED carry about 3.3 mA", () => {
  const c = {
    points: pts("p", "m", "g"),
    parts: [
      {
        id: "bat",
        kind: "battery",
        a: "p",
        b: "g",
        volts: 3.5,
        internal: 0.01,
      },
      { id: "r", kind: "resistor", a: "p", b: "m", ohms: 330 },
      { id: "led", kind: "led", a: "m", b: "g", vf: 2.41, vfAt: 0.0033 },
    ],
  };
  const s = dc(c);
  near(s.i.r * 1000, 3.3, 0.07);
  near(s.v.m, 2.41, 0.02);
  near(s.i.led, s.i.r, 1e-6, "LED and resistor carry the same flow");
  const back = {
    ...c,
    parts: c.parts.map((p) => (p.id === "led" ? { ...p, reversed: true } : p)),
  };
  assert.ok(Math.abs(dc(back).i.r) < 1e-6, "a backwards LED blocks the loop");
});

test("diode test: forward 0.45–0.85 V, reverse OL, a shorted diode reads 0", () => {
  const c = {
    points: pts("A", "K"),
    parts: [{ id: "d", kind: "diode", a: "A", b: "K" }],
  };
  const s = freshLive(c),
    sol = dc(c);
  const fwd = meter(c, s, sol, "A", "K", "diode").value;
  assert.ok(fwd > 0.45 && fwd < 0.85, "forward " + fwd);
  assert.equal(meter(c, s, sol, "K", "A", "diode").text, "OL");
  s.damage.d = "short";
  near(meter(c, s, sol, "K", "A", "diode").value, 0, 0.01);
});

test("a red LED in diode mode reads near its own drop and a powered circuit refuses ohms", () => {
  const c = {
    points: pts("A", "K"),
    parts: [{ id: "d", kind: "led", a: "A", b: "K" }],
  };
  const v = meter(c, freshLive(c), dc(c), "A", "K", "diode").value;
  assert.ok(v > 1.6 && v < 2, "red LED at about 1 mA " + v);
  const live = {
    ...c,
    parts: [...c.parts, { id: "b", kind: "battery", a: "A", b: "K", volts: 3 }],
  };
  assert.equal(
    meter(live, freshLive(live), dc(live), "A", "K", "Ω").value,
    null,
  );
});

test("RC charge: 3 V through 100 kΩ into 10 µF reaches 63% after one second", () => {
  const c = {
    points: pts("p", "m", "g"),
    parts: [
      { id: "bat", kind: "battery", a: "p", b: "g", volts: 3, internal: 0.01 },
      { id: "r", kind: "resistor", a: "p", b: "m", ohms: 100000 },
      {
        id: "c",
        kind: "capacitor",
        a: "m",
        b: "g",
        farads: 10e-6,
        rated: 16,
        polarized: true,
      },
    ],
  };
  const s = freshLive(c);
  run(c, s, 1);
  near(s.cap.c, 3 * (1 - Math.exp(-1)), 0.04);
  run(c, s, 4);
  near(s.cap.c, 3 * (1 - Math.exp(-5)), 0.03);
});

test("a charged capacitor empties through a resistor", () => {
  const c = {
    points: pts("m", "g"),
    parts: [
      { id: "r", kind: "resistor", a: "m", b: "g", ohms: 100000 },
      { id: "c", kind: "capacitor", a: "m", b: "g", farads: 10e-6, v0: 3 },
    ],
  };
  const s = freshLive(c);
  run(c, s, 1);
  near(s.cap.c, 3 * Math.exp(-1), 0.04);
});

test("a short across a 9 V battery blows a 1 A fuse", () => {
  const c = {
    points: pts("p", "f", "g"),
    parts: [
      { id: "bat", kind: "battery", a: "p", b: "g", volts: 9, internal: 1.7 },
      { id: "fuse", kind: "fuse", a: "p", b: "f", amps: 1 },
      { id: "w", kind: "wire", a: "f", b: "g" },
    ],
  };
  const s = freshLive(c);
  const first = advance(c, s, 0).sol;
  assert.match(
    warnings(c, s, first)
      .map((w) => w.text)
      .join(" "),
    /Short circuit/,
  );
  const sol = run(c, s, 0.5);
  assert.equal(s.damage.fuse, "open");
  assert.ok(Math.abs(sol.i.w) < 1e-3);
});

test("10 Ω across 9 V burns a quarter-watt resistor; 1 kΩ stays cool", () => {
  const make = (ohms) => ({
    points: pts("p", "g"),
    parts: [
      { id: "bat", kind: "battery", a: "p", b: "g", volts: 9, internal: 0.01 },
      { id: "r", kind: "resistor", a: "p", b: "g", ohms, watts: 0.25 },
    ],
  });
  const hot = make(10),
    s = freshLive(hot);
  run(hot, s, 0.3);
  assert.equal(s.damage.r, undefined, "a visible moment before it fails");
  assert.match(
    warnings(hot, s, advance(hot, s, 0).sol)
      .map((w) => w.text)
      .join(" "),
    /overheating/,
  );
  run(hot, s, 3);
  assert.equal(s.damage.r, "open");
  const cool = make(1000),
    t = freshLive(cool);
  run(cool, t, 10);
  assert.equal(t.damage.r, undefined);
  assert.ok(t.heat.r < 0.2);
});

test("an LED straight on 5 V warns, then burns out", () => {
  const c = {
    points: pts("p", "g"),
    parts: [
      { id: "bat", kind: "battery", a: "p", b: "g", volts: 5, internal: 0.3 },
      { id: "led", kind: "led", a: "p", b: "g" },
    ],
  };
  const s = freshLive(c);
  assert.match(
    warnings(c, s, advance(c, s, 0).sol)
      .map((w) => w.text)
      .join(" "),
    /LED will burn out/,
  );
  run(c, s, 2);
  assert.equal(s.damage.led, "open");
});

test("bench supply: 3 V into 470 Ω holds 4 mA in current limit, else 6.38 mA", () => {
  const make = (limit) => ({
    points: pts("p", "g"),
    parts: [
      { id: "psu", kind: "supply", a: "p", b: "g", volts: 3, limit },
      { id: "r", kind: "resistor", a: "p", b: "g", ohms: 470 },
    ],
  });
  const a = make(0.004),
    s = freshLive(a);
  const held = advance(a, s, 1 / 60).sol;
  assert.equal(s.cc.psu, true);
  near(held.v.p, 0.004 * 470, 0.01);
  const b = make(0.01),
    t = freshLive(b);
  const free = advance(b, t, 1 / 60).sol;
  assert.ok(!t.cc.psu);
  near(free.i.r * 1000, 6.38, 0.03);
});

const motorLoop = (extra = []) => ({
  points: pts("p", "s", "m", "g"),
  parts: [
    { id: "bat", kind: "battery", a: "p", b: "g", volts: 6, internal: 0.2 },
    { id: "sw", kind: "switch", a: "p", b: "s", closed: true },
    { id: "w", kind: "wire", a: "s", b: "m" },
    { id: "mot", kind: "motor", a: "m", b: "g" },
    ...extra,
  ],
});

test("a held motor draws its stall current; a free one settles far lower", () => {
  const stalled = motorLoop();
  stalled.parts[3].jammed = true;
  const s = freshLive(stalled);
  const sol = run(stalled, s, 0.1);
  near(
    sol.i.mot,
    6 / (3.3 + 0.2 + 0.04),
    0.05,
    "stall = volts / winding resistance",
  );
  const free = motorLoop(),
    t = freshLive(free);
  const spun = run(free, t, 2);
  assert.ok(
    spun.i.mot < 0.3 * sol.i.mot,
    "back push cuts the current once spinning",
  );
  assert.ok(t.spin.mot > 500);
});

test("switching a motor off kicks back a spike; a flyback diode catches it", () => {
  const kick = (extra) => {
    const c = motorLoop(extra),
      s = freshLive(c);
    run(c, s, 1);
    s.kick.mot = 0;
    const off = {
      ...c,
      parts: c.parts.map((p) => (p.id === "sw" ? { ...p, closed: false } : p)),
    };
    s.dtNext = 1e-5;
    run(off, s, 0.05);
    return s.kick.mot;
  };
  assert.ok(
    kick([]) > 3 * 6,
    "no diode: the kick is several times the battery",
  );
  const caught = kick([{ id: "d", kind: "diode", a: "g", b: "m" }]);
  assert.ok(
    caught < 6 + 1.2,
    "with a diode: about the battery plus one drop, got " + caught,
  );
});

test("a 50% pulsed switch averages half the push", () => {
  const c = {
    points: pts("p", "s", "g"),
    parts: [
      {
        id: "bat",
        kind: "battery",
        a: "p",
        b: "g",
        volts: 3.3,
        internal: 0.01,
      },
      {
        id: "sw",
        kind: "switch",
        a: "p",
        b: "s",
        pulse: { hz: 100, duty: 0.5 },
      },
      { id: "r", kind: "resistor", a: "s", b: "g", ohms: 1000 },
    ],
  };
  const s = freshLive(c);
  let sum = 0;
  for (let k = 0; k < 60; k++) sum += advance(c, s, 1 / 60).sol.v.s;
  near(sum / 60, 1.65, 0.03, "a meter averages over a second");
});

test("a light sensor runs from 1 MΩ dark to 1 kΩ bright", () => {
  const read = (light) => {
    const c = {
      points: pts("A", "C"),
      parts: [{ id: "l", kind: "ldr", a: "A", b: "C", light }],
    };
    return meter(c, freshLive(c), dc(c), "A", "C", "Ω").value;
  };
  near(read(0), 1e6, 5e3);
  near(read(1), 1000, 2);
  assert.ok(read(0.3) > read(0.7));
});

test("loose parts and removed links never crash the solver", () => {
  const c = {
    points: pts("p", "island", "g"),
    parts: [
      { id: "bat", kind: "battery", a: "p", b: "g", volts: 9 },
      {
        id: "r",
        kind: "resistor",
        a: "p",
        b: "island",
        ohms: 100,
        removed: true,
      },
      { id: "c", kind: "capacitor", a: "island", b: "g" },
    ],
  };
  const sol = run(c, freshLive(c), 0.1);
  for (const v of Object.values(sol.v)) assert.ok(Number.isFinite(v));
});

const valve = (gate, vth, load = 10, volts = 5) => ({
  points: pts("p", "d", "g", "gnd"),
  ground: "gnd",
  parts: [
    { id: "bat", kind: "battery", a: "p", b: "gnd", volts, internal: 0.01 },
    {
      id: "gate",
      kind: "battery",
      a: "g",
      b: "gnd",
      volts: gate,
      internal: 0.01,
      on: gate > 0,
    },
    { id: "load", kind: "resistor", a: "p", b: "d", ohms: load, watts: 100 },
    { id: "q", kind: "mosfet", a: "d", b: "gnd", w: "g", vth },
  ],
});

test("MOSFET: 5 V on the gate opens it fully; no gate push shuts it", () => {
  const on = dc(valve(5, 1.6));
  near(on.i.q, 5 / 10.06, 0.01, "fully open passes the load current");
  const off = dc(valve(0, 1.6));
  assert.ok(Math.abs(off.i.q) < 1e-6, "shut: no flow, got " + off.i.q);
});

test("MOSFET at 3.3 V: a logic-level part stays cool, a standard one heats", () => {
  const ll = dc(valve(3.3, 1.6, 4, 6)),
    std = dc(valve(3.3, 3, 4, 6));
  assert.ok(ll.p.q < 0.25, "logic-level wastes little, got " + ll.p.q);
  assert.ok(std.p.q > 3 * ll.p.q, "standard wastes far more, got " + std.p.q);
});

const relay = (on, extra = []) => ({
  points: pts("c", "cg", "p", "s", "led", "gnd"),
  ground: "gnd",
  parts: [
    { id: "cb", kind: "battery", a: "c", b: "gnd", volts: 5, internal: 0.05 },
    { id: "sw", kind: "switch", a: "c", b: "cg", closed: on },
    { id: "coil", kind: "coil", a: "cg", b: "gnd" },
    { id: "bat", kind: "battery", a: "p", b: "gnd", volts: 5, internal: 0.05 },
    { id: "k", kind: "switch", a: "p", b: "s", by: "coil" },
    { id: "r", kind: "resistor", a: "s", b: "led", ohms: 220 },
    { id: "d1", kind: "led", a: "led", b: "gnd" },
    ...extra,
  ],
});

test("relay: the coil pulls its contact closed; switching it off kicks back", () => {
  const c = relay(true),
    s = freshLive(c);
  const sol = run(c, s, 0.3);
  assert.ok(sol.i.d1 > 0.005, "contact closed lights the LED, got " + sol.i.d1);
  const kick = (extra) => {
    const c2 = relay(true, extra),
      t = freshLive(c2);
    run(c2, t, 0.3);
    t.kick.coil = 0;
    t.dtNext = 1e-5;
    const after = run(relay(false, extra), t, 0.1);
    return { kick: t.kick.coil, led: after.i.d1 };
  };
  const bare = kick([]);
  assert.ok(bare.kick > 18, "no diode: big kick, got " + bare.kick);
  assert.ok(bare.led < 1e-4, "contact opened again");
  const caught = kick([{ id: "fd", kind: "diode", a: "gnd", b: "cg" }]);
  assert.ok(caught.kick < 7, "flyback diode catches it, got " + caught.kick);
});

test("the meter's 10 MΩ input pulls a floating joint to the black probe", () => {
  // 5 V through an open switch (1 GΩ) to a joint with nothing else on it.
  const c = {
    points: [
      { id: "p", x: 0, y: 0 },
      { id: "f", x: 0, y: 0 },
      { id: "gnd", x: 0, y: 0 },
    ],
    parts: [
      { id: "b", kind: "battery", a: "p", b: "gnd", volts: 5, internal: 0.05 },
      { id: "s", kind: "switch", a: "p", b: "f", closed: false },
    ],
    ground: "gnd",
    probes: { red: "f", black: "gnd" },
    mode: "V",
  };
  const s = freshLive(c);
  s.probe = ["f", "gnd"];
  const v = solve(c, s, null).v.f;
  assert.ok(v < 0.1, `floating joint read ${v} V`);
  // A low-resistance joint is not disturbed.
  s.probe = ["p", "gnd"];
  near(solve(c, s, null).v.p, 5, 0.01);
});
