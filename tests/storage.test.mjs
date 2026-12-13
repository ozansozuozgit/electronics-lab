import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { parse, context } from "../src/state.ts";
import { seed } from "../src/seed.ts";
test("portable seed preserves uncertainty", () => {
  const s = parse(JSON.parse(JSON.stringify(seed)));
  assert.equal(s.inventory.length, 45);
  assert.match(context(s), /Series 1 Ω expected 940 Ω investigate/);
  assert.equal(s.progress[1].verified, false);
  assert.throws(() => parse({ ...s, progress: [] }));
});
test("restart, stale tab, origin and invalid backups", async (t) => {
  const env = {
    ...process.env,
    PORT: "4189",
    LAB_NO_AI: "1",
    LAB_DATA: mkdtempSync(tmpdir() + "/e-lab-"),
  };
  const start = async () => {
    const p = spawn(
      process.execPath,
      ["--experimental-strip-types", "server.mjs"],
      { env },
    );
    t.after(() => p.kill());
    await once(p.stdout, "data");
    return p;
  };
  const p = await start();
  const get = () =>
    fetch("http://127.0.0.1:4189/api/state").then((x) => x.json());
  const post = (body, headers = {}) =>
    fetch("http://127.0.0.1:4189/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    }).then((r) => r.status);
  const data = await get();
  data.state.lesson = 3;
  assert.equal(
    await post({ ...data, state: { ...data.state, version: 2 } }),
    409,
  );
  assert.equal(await post(data, { Origin: "https://example.org" }), 403);
  assert.equal(await post(data), 200);
  assert.equal(await post(data), 409);
  assert.equal(await post({ rev: 2, state: {} }), 422);
  p.kill();
  await once(p, "exit");
  await start();
  assert.equal((await get()).state.lesson, 3);
});

test("an older workspace is backed up before its first migrated save", async (t) => {
  const dir = mkdtempSync(tmpdir() + "/e-lab-");
  const old = structuredClone(seed);
  old.version = 3;
  old.tab = "Concept";
  delete old.skips;
  delete old.log;
  old.progress = old.progress.slice(0, 23);
  old.inventory[0].location = "Keep me";
  const db = new DatabaseSync(dir + "/lab.sqlite");
  db.exec("CREATE TABLE records(rev INTEGER PRIMARY KEY, state TEXT NOT NULL)");
  db.prepare("INSERT INTO records VALUES(7,?)").run(JSON.stringify(old));
  db.close();
  const p = spawn(
    process.execPath,
    ["--experimental-strip-types", "server.mjs"],
    {
      env: { ...process.env, PORT: "4191", LAB_NO_AI: "1", LAB_DATA: dir },
    },
  );
  t.after(() => p.kill());
  let out = "";
  while (!out.includes("http://")) out += (await once(p.stdout, "data"))[0];
  assert.match(out, /Backed up the version 3 workspace/);
  assert.ok(readdirSync(dir).includes("pre-v10-rev7.sqlite"));
  const copy = new DatabaseSync(dir + "/pre-v10-rev7.sqlite");
  assert.equal(
    JSON.parse(
      copy.prepare("SELECT state FROM records ORDER BY rev DESC").get().state,
    ).version,
    3,
  );
  copy.close();
  const data = await fetch("http://127.0.0.1:4191/api/state").then((x) =>
    x.json(),
  );
  assert.equal(data.state.version, 10);
  assert.equal(data.state.progress.length, 90);
  assert.equal(data.state.inventory[0].location, "Keep me");
  assert.equal("tab" in data.state, false);
});
