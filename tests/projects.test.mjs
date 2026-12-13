import test from "node:test";
import assert from "node:assert/strict";
import { seed } from "../src/seed.ts";
import { parse } from "../src/state.ts";
import {
  attach,
  plan,
  newBuild,
  results,
  status,
  owner,
  readings,
} from "../src/builds.ts";
import { record, resetRun } from "../src/learning.ts";
test("version 2 projects, checks, photos and journal migrate deterministically", () => {
  const old = structuredClone(seed);
  old.version = 2;
  const p = plan("Old", "Test");
  delete p.id;
  delete p.builds;
  p.done = [1];
  old.projects = [p];
  old.inventory[0].photo = "data:image/png;base64,AA==";
  const next = parse(old);
  assert.deepEqual(parse(old), next);
  assert.equal(next.version, 10);
  assert.deepEqual(next.projects[0], { ...p, id: "legacy-0", builds: [] });
  assert.deepEqual(next.notes, old.notes);
  assert.deepEqual(next.inventory, old.inventory);
});
test("lesson repeats remain separate from versions, including earlier failed readings", () => {
  const s = parse(seed),
    p = plan("Plant monitor", "Two states"),
    b = newBuild(s, 23);
  s.projects.push(p);
  p.builds.push(b);
  attach(s, b);
  s.progress[22].prediction = "fall";
  record(s, 23, "470", "Ω");
  record(s, 23, "471", "Ω");
  assert.equal(status(s, b), "Needs review");
  record(s, 23, "225", "Ω");
  assert.equal(status(s, b), "Tested");
  assert.equal(readings(s, b).length, 3);
  resetRun(s, 23);
  assert.equal(owner(s, 23).build, b);
  assert.deepEqual(b.runs, [0, 1]);
  assert.deepEqual(results(s, b), [undefined, undefined]);
  record(s, 23, "469", "Ω");
  record(s, 23, "224", "Ω");
  const next = newBuild(s, 23, "Different button", b);
  p.builds.push(next);
  assert.throws(() => attach(s, next));
  resetRun(s, 23, false);
  attach(s, next);
  next.parts[0].count = 2;
  next.photo = "data:image/jpeg;base64,AA==";
  s.notes.unshift({
    text: "Which pin?",
    lesson: 23,
    buildId: next.id,
    run: 2,
    date: "Today",
    open: true,
  });
  const restored = parse(JSON.parse(JSON.stringify(s)));
  const [a, z] = restored.projects[0].builds;
  assert.equal(a.parts[0].count, 1);
  assert.equal(a.photo, "");
  assert.equal(results(restored, a)[0].value, "469");
  assert.equal(results(restored, a, 0)[1].value, "225");
  assert.equal(status(restored, z), "Needs review");
  assert.equal(owner(restored, 23).build, z);
  assert.equal(status(restored, a), "Tested");
  z.runs.push(0);
  assert.throws(() => parse(restored));
});
test("unrelated imported data stays outside the test", () => {
  const s = parse(seed);
  const b = newBuild(s, 2);
  attach(s, b);
  assert.equal(readings(s, b).length, 0);
  assert.equal(b.parts[0].count, 2);
});

test("version 4 copies projects and build photos into the build log and closes the supply note", () => {
  const old = structuredClone(seed);
  old.version = 4;
  delete old.log;
  old.inventory = old.inventory.map((i) =>
    i.id === "seed-2" ? { ...i, status: "Ordered" } : i,
  );
  old.notes = old.notes.map((n) =>
    n.text.startsWith("Powered LED")
      ? { ...n, text: n.text.split(" Resolved")[0] }
      : n,
  );
  const p = plan("Rover", "Two motors");
  p.done = [0];
  const b = newBuild(old, 5, "Moved the ground wire");
  b.photo = "data:image/png;base64,AA==";
  p.builds.push(b);
  old.projects = [p];
  const next = parse(old);
  assert.equal(next.version, 10);
  assert.deepEqual(next.projects, old.projects);
  assert.equal(next.log.length, 2);
  assert.deepEqual(next.log[0].checks, p.checks);
  assert.deepEqual(next.log[0].done, [0]);
  assert.equal(next.log[1].photo, b.photo);
  assert.equal(next.log[1].lesson, 5);
  assert.equal(next.inventory.find((i) => i.id === "seed-2").status, "Owned");
  const note = next.notes.find((n) => n.text.startsWith("Powered LED"));
  assert.match(note.text, /Resolved 2026-12-12/);
  assert.equal(
    parse(next).notes.find((n) => n.text.startsWith("Powered LED")).text,
    note.text,
  );
});

test("version 5 gains lesson 48 and the supply note says it arrived", () => {
  const old = structuredClone(seed);
  old.version = 5;
  old.progress = old.progress.slice(0, 47);
  old.progress[3].passed = true;
  old.inventory = old.inventory.map((i) =>
    i.id === "seed-2"
      ? { ...i, ratings: "0–32 V, 0–10 A • expected Dec 12, 2026" }
      : i,
  );
  const next = parse(old);
  assert.equal(next.version, 10);
  assert.equal(next.progress.length, 90);
  assert.equal(next.progress[3].passed, true);
  assert.deepEqual(next.progress.slice(0, 47), old.progress);
  assert.equal(
    next.inventory.find((i) => i.id === "seed-2").ratings,
    "0–32 V, 0–10 A • arrived Dec 12, 2026",
  );
  assert.deepEqual(parse(next), next);
});

test("version 6 gains module 13's lessons and keeps all progress", () => {
  const old = structuredClone(seed);
  old.version = 6;
  old.progress = old.progress.slice(0, 48);
  old.progress[47].passed = true;
  old.skips = [12];
  const next = parse(old);
  assert.equal(next.version, 10);
  assert.equal(next.progress.length, 90);
  assert.deepEqual(next.progress.slice(0, 48), old.progress);
  assert.deepEqual(next.skips, [12]);
  assert.deepEqual(parse(next), next);
});

test("version 7 marks the AstroAI gone and names the Crenova MS8233D", () => {
  const old = structuredClone(seed);
  old.version = 7;
  old.inventory[0] = {
    ...old.inventory[0],
    status: "Owned",
    uses: "Lessons 1–3",
    location: "Drawer 1",
  };
  old.inventory[1] = {
    ...old.inventory[1],
    name: "Orange Crenova auto-ranging multimeter with clamp leads",
    model: "",
    ratings: "",
    confidence: "Unconfirmed",
    location: "Desk",
  };
  old.readings = [...seed.readings];
  const next = parse(old);
  assert.equal(next.version, 10);
  const [astro, crenova] = next.inventory;
  assert.equal(astro.status, "Gone");
  assert.equal(astro.name, "AstroAI multimeter");
  assert.equal(astro.location, "Drawer 1");
  assert.equal(crenova.name, "Crenova MS8233D multimeter");
  assert.equal(crenova.model, "MS8233D");
  assert.equal(crenova.confidence, "Confirmed");
  assert.equal(crenova.location, "Desk");
  assert.equal(next.inventory.length, old.inventory.length);
  assert.deepEqual(next.readings, old.readings);
  assert.deepEqual(next.progress, old.progress);
  assert.deepEqual(parse(next), next);
});

test("version 7 leaves a meter entry the owner renamed alone", () => {
  const old = structuredClone(seed);
  old.version = 7;
  old.inventory[1] = { ...old.inventory[1], name: "My orange meter" };
  const next = parse(old);
  assert.equal(next.inventory[1].name, "My orange meter");
});
