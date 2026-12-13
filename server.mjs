import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, existsSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { parse, VERSION } from "./src/state.ts";
import { seed } from "./src/seed.ts";
import { CSP } from "./src/headers.ts";

const port = Number(process.env.PORT || 4178);
const dir = process.env.LAB_DATA || "data";
mkdirSync(dir, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(dir + "/lab.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS records(rev INTEGER PRIMARY KEY, state TEXT NOT NULL)",
);
const latest = db.prepare("SELECT * FROM records ORDER BY rev DESC LIMIT 1");
// Before an older workspace is migrated, keep a full copy of the database.
{
  const row = latest.get();
  const { rev, state } = row ?? { rev: 0, state: "{}" };
  const stored = JSON.parse(state).version;
  const copy = `${dir}/pre-v${VERSION}-rev${rev}.sqlite`;
  if (row && stored < VERSION && !existsSync(copy)) {
    db.exec(`VACUUM INTO '${copy.replaceAll("'", "''")}'`);
    console.log("Backed up the version " + stored + " workspace to " + copy);
  }
}
db.prepare("INSERT OR IGNORE INTO records VALUES(1,?)").run(
  JSON.stringify(parse(seed)),
);
// The tutor answers through Claude Code on this Mac, so it runs on the
// owner's own Claude sign-in. It gets the open lesson and nothing else.
import { question, systemPrompt, userText } from "./src/tutor.ts";
import { tmpdir, homedir } from "node:os";
const claude = [process.env.LAB_CLAUDE, homedir() + "/.local/bin/claude"].find(
  (p) => p && existsSync(p),
);
const tutorReady = () => !process.env.LAB_NO_AI && !!claude;
for (const sig of ["SIGTERM", "SIGINT"])
  process.once(sig, () => process.exit());
async function ask(body) {
  const q = question.parse(body);
  if (!tutorReady()) throw Error("The tutor is off on this server.");
  if (q.images.length) throw Error("Photos work on the hosted lab only, not this local server.");
  const system = systemPrompt(q);
  const prompt =
    q.history.map((m) => (m.role === "user" ? "Learner: " : "Tutor: ") + m.text).join("\n\n") +
    (q.history.length ? "\n\n" : "") +
    "Learner: " +
    userText(q);
  return new Promise((resolve, reject) => {
    const p = spawn(
      claude,
      [
        "-p",
        "--model", process.env.LAB_TUTOR_MODEL || "claude-sonnet-5-5",
        "--tools", "",
        "--no-session-persistence",
        "--strict-mcp-config",
        "--setting-sources", "",
        "--system-prompt", system,
        "--output-format", "json",
      ],
      { cwd: tmpdir(), stdio: ["pipe", "pipe", "pipe"] },
    );
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    let late = false;
    const timer = setTimeout(() => ((late = true), p.kill()), 120000);
    p.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    p.on("close", () => {
      clearTimeout(timer);
      try {
        const r = JSON.parse(out);
        if (r.is_error || !r.result) throw Error(r.result || "No answer");
        resolve({ text: String(r.result).trim() });
      } catch (e) {
        reject(
          Error(
            late
              ? "The tutor took over two minutes and was stopped. Try a shorter question."
              : "Claude Code did not answer. Is it signed in?",
          ),
        );
      }
    });
    p.stdin.end(prompt);
  });
}
const types = {
  js: "text/javascript",
  css: "text/css",
  woff2: "font/woff2",
  html: "text/html",
  svg: "image/svg+xml",
};
createServer(async (req, res) => {
  const send = (code, data) => {
    res.writeHead(code, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Security-Policy", CSP);
  if (
    !["127.0.0.1:" + port, "localhost:" + port].includes(req.headers.host) ||
    (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)
  )
    return send(403, {});
  try {
    if (req.method === "GET") {
      if (req.url === "/api/state") {
        const { rev, state } = latest.get();
        return send(200, { rev, state: parse(JSON.parse(state)) });
      }
      if (req.url === "/api/instructor")
        return send(200, {
          ready: tutorReady(),
          photos: false,
          reason: "The tutor needs Claude Code installed and signed in on this Mac.",
        });
      const path = req.url === "/" ? "/index.html" : req.url;
      if (
        !/^\/(index\.html|mark\.svg|assets\/[\w.-]+)$/.test(path) ||
        !existsSync("dist" + path)
      )
        return send(404, {});
      res.setHeader(
        "Content-Type",
        types[path.split(".").pop()] || "application/octet-stream",
      );
      return res.end(readFileSync("dist" + path));
    }
    if (
      req.method !== "POST" ||
      req.headers["content-type"] !== "application/json"
    )
      return send(400, {});
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 32000000) return send(413, {});
      chunks.push(chunk);
    }
    const body = JSON.parse(Buffer.concat(chunks));
    if (req.url === "/api/ask")
      return ask(body).then(
        (r) => send(200, r),
        (e) => send(502, { error: e.message }),
      );
    if (req.url !== "/api/state") return send(404, {});
    // A tab still running an older version must reload, not overwrite.
    const v = body.state?.version;
    if (typeof v === "number" && v !== VERSION) return send(409, {});
    const state = parse(body.state);
    const rev = latest.get().rev;
    if (body.rev !== rev) return send(409, {});
    db.prepare("INSERT INTO records VALUES(?,?)").run(
      rev + 1,
      JSON.stringify(state),
    );
    db.prepare("DELETE FROM records WHERE rev<=?").run(rev - 5);
    return send(200, { rev: rev + 1 });
  } catch {
    return send(422, {});
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Electronics Lab • http://127.0.0.1:" + port),
);
