// Builder basics (lessons 54 on): shape, safety and media rules every lesson
// must keep, plus the start of a fresh workspace and the v8 → v9 upgrade.
import test from "node:test";
import assert from "node:assert/strict";
import { course } from "../src/course.ts";
import { basics, units } from "../src/basics/index.ts";
import { cards, modules, order, startLessons } from "../src/curriculum.ts";
import { parse } from "../src/state.ts";
import { seed } from "../src/seed.ts";

const scenes = new Set([
  "loop", "ground", "heat", "budget", "divider", "valve", "motor", "kick",
  "power", "connector", "solder", "module", "probe", "meter", "supply",
  "meterways", "capacitor", "buses", "joints", "breadboard",
]);
const sims = /^https:\/\/(wokwi\.com\/projects\/new\/esp32(-s3)?|www\.falstad\.com\/circuit\/circuitjs\.html\?cct=.+)$/;

test("lessons run 54 to 90 with no gaps, in unit order", () => {
  assert.equal(basics[0].id, 54);
  assert.equal(basics.at(-1).id, 90);
  const ids = units.flatMap((u) => u.lessons.map((l) => l.id));
  assert.deepEqual(ids, basics.map((b) => b.id));
  assert.deepEqual(startLessons, [54, 55]);
  assert.deepEqual(order, ids);
  assert.equal(modules.length, units.length - 1);
});

for (const b of basics) {
  const c = b.lesson,
    n = b.id;
  test("lesson " + n + " keeps the builder-basics shape", () => {
    assert.equal(course[n - 1], c);
    assert.ok(c.title && c.aim && c.idea && c.kit && c.setup, "text fields");
    assert.ok(c.video?.length >= 1 && c.video.length <= 2, "1–2 videos");
    for (const v of c.video) {
      assert.match(v.id, /^[\w-]{11}$/, "YouTube id");
      assert.ok(v.title && v.channel, "video caption");
    }
    assert.ok(c.notice?.length >= 2 && c.notice.length <= 4, "2–4 notice lines");
    if (c.sim) {
      assert.match(c.sim.url, sims, "known simulator URL");
      assert.ok(c.sim.task.length > 40, "sim task says what to do");
      if (c.sim.tool === "Falstad") {
        assert.ok(c.sim.circuit, "Falstad circuits open preloaded");
        assert.equal(c.sim.url.split("?cct=")[1], encodeURIComponent(c.sim.circuit));
        assert.ok(c.sim.url.length < 4000, "circuit fits in a link");
      }
      if (c.sim.files) {
        const d = JSON.parse(c.sim.files.diagram);
        assert.ok(d.parts.some((p) => p.type.startsWith("board-esp32")), "ESP32 diagram");
        assert.match(c.sim.files.sketch, /void setup\(\)/, "Arduino sketch");
      }
    }
    assert.equal(c.readings.length, 2, "two readings");
    for (const r of c.readings) assert.ok(r[4]?.length, "reading units: " + r[0]);
    assert.equal(c.quiz.length, 2, "two quiz questions");
    assert.ok(c.pre.every((p) => p < n), "prerequisites come earlier");
    if (c.source === "wokwi") {
      assert.ok(c.sim, "Wokwi lessons link the project");
      assert.ok(!c.powered, "Wokwi lessons need no power");
    }
    if (c.supply) assert.match(c.setup, /Output off/i, "output off before wiring");
    if (c.powered && /USB/.test(c.kit) && !c.supply)
      assert.match(c.setup, /Unplug USB/i, "USB unplugged before wiring");
    const card = cards[n];
    assert.ok(card, "has a card");
    assert.ok(scenes.has(card.scene), "known scene");
    assert.ok(card.see && c.later && c.example, "see, example and Building with AI");
    for (const q of c.quiz) assert.equal(new Set(q.slice(1, 4)).size, 3, q[0]);
  });
}

test("no lesson text uses the retired push/flow words for volts and amps", () => {
  const text = JSON.stringify(basics);
  assert.doesNotMatch(text, /\b(the|more|less|much|its) (push|flow)\b|flow limit|push and flow/i);
});

test("a fresh workspace starts at the meter lesson", () => {
  const s = parse(structuredClone(seed));
  assert.equal(s.lesson, 54);
  assert.equal(s.progress.length, course.length);
});

test("a version 8 workspace keeps its progress and moves to lesson 54", () => {
  const old = structuredClone(seed);
  old.version = 8;
  old.lesson = 12;
  old.progress = old.progress.slice(0, 53);
  old.progress[4].verified = true;
  const s = parse(old);
  assert.equal(s.version, 10);
  assert.equal(s.lesson, 54);
  assert.equal(s.progress.length, 90);
  assert.ok(s.progress[4].verified);
});

test("a version 9 workspace unpauses runs and restarts any setup from output off", () => {
  const old = structuredClone(seed);
  old.version = 9;
  old.progress[79] = { ...old.progress[79], step: 2, setupIndex: 3, prediction: "drops" };
  old.progress[53] = { ...old.progress[53], step: 3, paused: "Need a part" };
  const s = parse(old);
  assert.equal(s.version, 10);
  assert.equal(s.progress[79].step, 1);
  assert.equal(s.progress[79].setupIndex, 0);
  assert.equal(s.progress[79].prediction, "drops");
  assert.equal(s.progress[53].paused, "");
  assert.equal(s.progress[53].step, 3);
});
