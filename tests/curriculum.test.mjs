// Every module, lesson card and break-it goal must point at real parts, and
// the goals must be reachable by the edits the bench allows.
import test from "node:test";
import assert from "node:assert/strict";
import { course } from "../src/course.ts";
import {
  cards,
  modules,
  retired,
  startLessons,
  order,
  withHiddenFault,
} from "../src/curriculum.ts";
import { freshLive, run, meter } from "../src/sim/live.ts";
import { addAcross } from "../src/sim/edit.ts";
import { seed } from "../src/seed.ts";

const words = (s) => s.trim().split(/\s+/).length;
// Run a circuit for a while and return what the lesson page would hand a goal.
function bench(c, seconds = 4, live = freshLive(c)) {
  // The bench hands goals the frame-averaged solution, as run() returns it.
  const sol = run(c, live, seconds);
  return {
    circuit: c,
    live,
    sol,
    reading: { text: "", value: null, mode: "volts" },
  };
}
const set = (c, id, change) => ({
  ...c,
  parts: c.parts.map((p) => (p.id === id ? { ...p, ...change } : p)),
});
// Change a running circuit without losing its heat, charge or spin.
// Like the bench, an edit starts with a tiny time step so kicks show up.
function then(b, c, seconds = 4) {
  b.live.dtNext = 1e-5;
  return bench(c, seconds, b.live);
}
// Close every switch a hand can work, so a hidden fault has flow to stop.
const allOn = (c) => ({
  ...c,
  parts: c.parts.map((p) =>
    p.kind === "switch" && !p.by ? { ...p, closed: true } : p,
  ),
});

test("modules cover every live lesson once, retired ones never", () => {
  const all = modules.flatMap((m) => m.lessons);
  assert.equal(new Set(all).size, all.length);
  assert.equal(modules.length, 8);
  for (let n = 1; n <= course.length; n++) {
    if (retired.includes(n) || startLessons.includes(n))
      assert.ok(!all.includes(n), "lesson " + n);
    else assert.ok(all.includes(n), "lesson " + n);
  }
  assert.equal(new Set(order).size, course.length - retired.length);
  for (const m of modules)
    for (const q of m.skip) assert.equal(new Set(q.slice(1, 4)).size, 3);
});
// Every card, first course included: Break it still uses the old ones.
const every = Object.keys(cards).map(Number);

test("every card is short, its parts exist and its goals run", () => {
  const ids = new Set(seed.inventory.map((i) => i.id));
  for (const n of order) assert.ok(cards[n], "card " + n);
  for (const n of every) {
    const card = cards[n];
    assert.ok(
      words(card.see) <= 60,
      n + " see is " + words(card.see) + " words",
    );
    if (card.guess)
      assert.equal(new Set(card.guess.slice(1, 4)).size, 3, n + " guess");
    if (card.play) {
      const b = bench(card.play.build(), 0.5);
      for (const g of card.play.goals)
        assert.equal(typeof g.test(b), "boolean");
    }
    if (card.fault) {
      assert.ok(words(card.fault.why) <= 60, n + " fault");
      const f = card.fault.build();
      assert.ok(
        f.parts.some((p) => p.id === card.fault.part),
        n + " fault part " + card.fault.part,
      );
    }
    for (const id of card.check ?? []) assert.ok(ids.has(id), n + " " + id);
    if (course[n - 1].powered)
      assert.ok(card.safety, n + " needs a safety banner");
  }
});

test("a hidden fault changes the circuit's behavior", () => {
  for (const n of every.filter((n) => cards[n].fault)) {
    const card = cards[n];
    const built = card.fault.build();
    // Meter-only boards have no supply: compare what the ohms meter reads.
    if (!built.parts.some((p) => p.kind === "battery" || p.kind === "supply")) {
      const read = (c) => {
        c = allOn(c);
        const b = bench(c, 0.1);
        const [r, k] = [
          c.probes?.red ?? c.points[0].id,
          c.probes?.black ?? c.points.at(-1).id,
        ];
        return meter(c, b.live, b.sol, r, k, "Ω").text;
      };
      assert.notEqual(
        read(built),
        read(withHiddenFault(card.fault)),
        "lesson " + n,
      );
      continue;
    }
    const good = bench(allOn(built), 1).sol;
    const bad = bench(allOn(withHiddenFault(card.fault)), 1).sol;
    const diff =
      Object.keys(good.v).some(
        (k) => Math.abs((good.v[k] ?? 0) - (bad.v[k] ?? 0)) > 0.01,
      ) ||
      Object.keys(good.i).some(
        (k) => Math.abs((good.i[k] ?? 0) - (bad.i[k] ?? 0)) > 1e-4,
      );
    assert.ok(
      diff || n === 14 || n === 4,
      "fault in lesson " + n + " shows nothing",
    );
  }
});

// A known path to each goal, using only edits the bench offers.
const g = (n, i) => cards[n].play.goals[i].test;
test("break-it goals are reachable", () => {
  let b = bench(set(cards[1].play.build(), "sw", { closed: false }));
  assert.ok(g(1, 0)(b));
  b = bench(set(cards[1].play.build(), "r1", { ohms: 100 }));
  assert.ok(g(1, 1)(b));
  b = bench(set(cards[1].play.build(), "r1", { ohms: 10 }), 20);
  assert.ok(g(1, 2)(b), "LED burns");

  b = bench(set(cards[24].play.build(), "ground", { removed: true }));
  assert.ok(g(24, 0)(b));
  b = bench(set(cards[25].play.build(), "share", { removed: false }));
  assert.ok(g(25, 0)(b), "joined grounds light the LED");

  b = bench(set(cards[29].play.build(), "rb", { removed: true }));
  assert.ok(g(29, 1)(b), "clamp carries flow");

  // Relay: click on, then off for a kick, then add a diode across the coil.
  let c = cards[31].play.build();
  const pin = c.parts.find((p) => p.kind === "switch" && !p.by);
  b = bench(set(c, pin.id, { closed: true }), 1);
  assert.ok(g(31, 0)(b), "relay lights the lamp");
  b = then(b, set(c, pin.id, { closed: false }), 0.2);
  assert.ok(g(31, 1)(b), "coil kick " + b.live.kick.coil);
  b = then(b, addAcross(c, "coil", "diode", b.sol), 0.2);
  assert.ok(g(31, 2)(b), "flyback across the coil");

  // Motor: stall, kick, catch.
  c = set(cards[33].play.build(), "sw", { closed: true });
  b = bench(set(c, "motor", { jammed: true }), 1);
  assert.ok(g(33, 0)(b), "stall flow " + b.sol.i.motor);
  b = bench(c, 3);
  b = then(b, set(c, "sw", { closed: false }), 0.1);
  assert.ok(g(33, 1)(b), "motor kick " + b.live.kick.motor);
  assert.ok(g(33, 2)(then(b, addAcross(c, "motor", "diode", b.sol), 0.1)));

  // Driver without its diode kicks.
  c = cards[34].play.build();
  const gate = c.parts.find((p) => p.kind === "switch");
  c = set(set(c, gate.id, { closed: true }), "fly", { removed: true });
  b = bench(c, 3);
  assert.ok(g(34, 0)(b), "driver runs the motor");
  b = then(b, set(c, gate.id, { closed: false }), 0.1);
  assert.ok(g(34, 1)(b), "driver kick " + b.live.kick.motor);

  // Budget: everything on hits the limit and browns out the board.
  c = cards[27].play.build();
  for (const p of c.parts)
    if (p.kind === "switch") c = set(c, p.id, { closed: true });
  b = bench(c, 0.3);
  assert.ok(g(27, 0)(b), "limit");
  assert.ok(g(28, 0)(b), "brownout");

  const sag = cards[46].play.build();
  const msw = sag.parts.find((p) => p.kind === "switch");
  b = bench(set(sag, msw.id, { closed: true }), 0.3);
  assert.ok(g(46, 0)(b), "far end browns out");
  b = bench(set(set(sag, msw.id, { closed: true }), "wireR", { ohms: 0.1 }), 2);
  assert.ok(g(46, 1)(b), "thick wire fixes it " + b.sol.v.a);

  b = bench(set(cards[39].play.build(), "crimp", { ohms: 10 }), 30);
  assert.ok(g(39, 1)(b), "bad crimp burns");
  b = bench(set(cards[41].play.build(), "j1", { ohms: 1000 }));
  assert.ok(g(41, 0)(b), "cold joint dims");

  // Bench supply: short the leads, then push past the limit, then burn R1.
  c = cards[48].play.build();
  b = bench(set(c, "short", { closed: true }), 1);
  assert.ok(g(48, 0)(b), "CC holds 50 mA: " + b.sol.i.src);
  assert.ok(!g(48, 0)(bench(c, 1)), "no CC with the leads apart");
  b = bench(set(c, "src", { volts: 12 }), 2);
  assert.ok(g(48, 1)(b), "limit protects R1 at 12 V");
  b = bench(set(c, "src", { volts: 30, limit: 1 }), 20);
  assert.ok(g(48, 2)(b), "R1 burns with the limit up");

  // Module 13. Board pins: BOOT pulls GPIO 0 low; an LED drags it between.
  c = cards[49].play.build();
  assert.ok(
    !g(49, 0)(bench(c, 1)) && !g(49, 1)(bench(c, 1)),
    "nothing at rest",
  );
  assert.ok(g(49, 0)(bench(set(c, "boot", { closed: true }), 1)), "BOOT low");
  b = bench(set(c, "yours", { closed: true }), 1);
  assert.ok(g(49, 1)(b), "LED drags GPIO 0 to " + b.sol.v.io0);

  // Pin map: lose the split's bottom, then set it right.
  c = cards[50].play.build();
  assert.ok(g(50, 0)(bench(set(c, "rb", { removed: true }), 1)), "clamp");
  b = bench(set(c, "rb", { ohms: 2200 }), 1);
  assert.ok(g(50, 1)(b), "2.2 kΩ split reads " + b.sol.v.m);
  assert.ok(!g(50, 1)(bench(c, 1)), "not at the start");

  // Upload and watch: the program sets the pin; power off drops it.
  c = set(cards[51].play.build(), "prog", { closed: true });
  assert.ok(g(51, 0)(bench(c, 1)), "pin on");
  assert.ok(!g(51, 0)(bench(cards[51].play.build(), 1)), "not before upload");
  assert.ok(g(51, 1)(bench(set(c, "pin", { on: false }), 1)), "power off");

  // One part at a time: light, overload, open the loop.
  c = set(cards[52].play.build(), "prog", { closed: true });
  b = bench(c, 1);
  assert.ok(g(52, 0)(b), "LED flow " + b.sol.i.led);
  assert.ok(g(52, 1)(bench(set(c, "r1", { ohms: 1 }), 10)), "pin overload");
  assert.ok(g(52, 2)(bench(set(c, "ground", { removed: true }), 1)), "no loop");

  // When the AI is wrong: same valve as lesson 34.
  c = cards[53].play.build();
  const gate53 = c.parts.find((p) => p.kind === "switch" && !p.by);
  c = set(c, gate53.id, { closed: true });
  b = bench(c, 1);
  assert.ok(g(53, 0)(b), "motor runs");
  b = then(
    b,
    set(set(c, gate53.id, { closed: false }), "fly", { removed: true }),
    0.2,
  );
  assert.ok(g(53, 1)(b), "kick " + b.live.kick.motor);
});
