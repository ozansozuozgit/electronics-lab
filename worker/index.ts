// The hosted lab: the workspace in D1 and the tutor on the Claude API.
// Same routes and rules as server.mjs. There is no sign-in by the owner's
// choice, so the tutor has a daily cap to bound what the API key can spend.
import Anthropic from "@anthropic-ai/sdk";
import { parse, VERSION } from "../src/state.ts";
import { seed } from "../src/seed.ts";
import { question, systemPrompt, turns } from "../src/tutor.ts";
import { CSP } from "../src/headers.ts";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  ANTHROPIC_API_KEY?: string;
  TUTOR_MODEL?: string;
}

const DAILY_QUESTIONS = 300;
const MAX_BODY = 2_000_000; // D1 rows top out near 2 MB

const security = {
  "Content-Security-Policy": CSP,
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=31536000",
};
const json = (code: number, data: unknown) =>
  new Response(JSON.stringify(data), {
    status: code,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...security },
  });

// Tables are made once per Worker instance; a workspace from an older
// version is copied aside before the app migrates it.
let ready: Promise<void> | undefined;
function setup(db: D1Database) {
  return (ready ??= (async () => {
    await db.batch([
      db.prepare("CREATE TABLE IF NOT EXISTS records(rev INTEGER PRIMARY KEY, state TEXT NOT NULL)"),
      db.prepare("CREATE TABLE IF NOT EXISTS backups(name TEXT PRIMARY KEY, state TEXT NOT NULL)"),
      db.prepare("CREATE TABLE IF NOT EXISTS questions(day TEXT PRIMARY KEY, n INTEGER NOT NULL)"),
      db.prepare("DROP TABLE IF EXISTS failures"),
    ]);
    const row = await latest(db);
    if (row && JSON.parse(row.state).version < VERSION)
      await db
        .prepare("INSERT OR IGNORE INTO backups VALUES(?,?)")
        .bind(`pre-v${VERSION}-rev${row.rev}`, row.state)
        .run();
    await db
      .prepare("INSERT OR IGNORE INTO records VALUES(1,?)")
      .bind(JSON.stringify(parse(seed)))
      .run();
  })().catch((e) => {
    ready = undefined;
    throw e;
  }));
}
const latest = (db: D1Database) =>
  db
    .prepare("SELECT rev, state FROM records ORDER BY rev DESC LIMIT 1")
    .first<{ rev: number; state: string }>();

async function ask(body: unknown, env: Env) {
  if (!env.ANTHROPIC_API_KEY) return json(502, { error: "The tutor has no API key yet." });
  const q = question.parse(body);
  const day = new Date().toISOString().slice(0, 10);
  const used = await env.DB.prepare(
    "INSERT INTO questions VALUES(?,1) ON CONFLICT(day) DO UPDATE SET n = n + 1 RETURNING n",
  )
    .bind(day)
    .first<number>("n");
  if ((used ?? 0) > DAILY_QUESTIONS)
    return json(502, { error: `The tutor has answered ${DAILY_QUESTIONS} questions today. It resets at midnight UTC.` });
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, timeout: 110_000, maxRetries: 1 });
  try {
    const r = await client.beta.messages.create({
      model: env.TUTOR_MODEL || "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: systemPrompt(q),
      messages: turns(q),
    });
    if (r.stop_reason === "refusal")
      return json(502, { error: "The tutor declined that one. Try rewording the question." });
    const text = r.content
      .flatMap((b) => (b.type === "text" ? [b.text] : []))
      .join("")
      .trim();
    if (!text) return json(502, { error: "The tutor gave an empty answer. Try again." });
    return json(200, { text });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError)
      return json(502, { error: "The tutor's API key was rejected. It needs a new key." });
    if (e instanceof Anthropic.PermissionDeniedError)
      return json(502, { error: "The API key cannot use this model or has no credit left." });
    if (e instanceof Anthropic.RateLimitError)
      return json(502, { error: "Too many questions at once. Wait a minute." });
    if (e instanceof Anthropic.APIConnectionTimeoutError)
      return json(502, { error: "The tutor took too long. Try a shorter question." });
    if (e instanceof Anthropic.APIError)
      return json(502, { error: `The tutor could not answer (error ${e.status ?? "unknown"}).` });
    throw e;
  }
}

async function api(req: Request, env: Env, path: string) {
  const db = env.DB;
  if (req.method === "GET") {
    if (path === "/api/state") {
      const row = (await latest(db))!;
      return json(200, { rev: row.rev, state: parse(JSON.parse(row.state)) });
    }
    if (path === "/api/instructor")
      return json(200, {
        ready: !!env.ANTHROPIC_API_KEY,
        photos: true,
        reason: "The tutor has no API key yet.",
      });
    return json(404, {});
  }
  if (req.method !== "POST" || req.headers.get("Content-Type") !== "application/json")
    return json(400, {});
  if (Number(req.headers.get("Content-Length") ?? 0) > MAX_BODY) return json(413, {});
  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, {});
  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(422, {});
  }
  if (path === "/api/ask") return ask(body, env).catch(() => json(422, {}));
  if (path !== "/api/state") return json(404, {});
  // A tab still running an older version must reload, not overwrite.
  const v = body?.state?.version;
  if (typeof v === "number" && v !== VERSION) return json(409, {});
  let state;
  try {
    state = parse(body.state);
  } catch {
    return json(422, {});
  }
  const rev = (await latest(db))!.rev;
  if (body.rev !== rev) return json(409, {});
  try {
    await db.batch([
      db.prepare("INSERT INTO records VALUES(?,?)").bind(rev + 1, JSON.stringify(state)),
      db.prepare("DELETE FROM records WHERE rev <= ?").bind(rev - 5),
    ]);
  } catch {
    return json(409, {}); // another tab saved the same revision first
  }
  return json(200, { rev: rev + 1 });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const origin = req.headers.get("Origin");
    if (req.method === "POST" && origin && origin !== url.origin) return json(403, {});
    await setup(env.DB);
    if (url.pathname.startsWith("/api/")) return api(req, env, url.pathname);
    if (req.method !== "GET" && req.method !== "HEAD") return json(405, {});
    const res = await env.ASSETS.fetch(req);
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(security)) out.headers.set(k, v);
    out.headers.set(
      "Cache-Control",
      url.pathname.startsWith("/assets/") ? "private, max-age=31536000, immutable" : "no-store",
    );
    return out;
  },
} satisfies ExportedHandler<Env>;
