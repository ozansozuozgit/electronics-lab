// Workspace settings and backup, plus the lesson tutor: a chat about the
// lesson you are on, answered by Claude through the local server.
import { useState, useRef, useEffect } from "react";
import { X, Download, ImagePlus, Send, Sparkles, Trash2 } from "lucide-react";
import { type Props } from "./Lessons.tsx";
import { context, parse, type State } from "./state.ts";
import { course } from "./course.ts";
import { benchContext } from "./benchContext.ts";
import { BODY_BYTES, PHOTO_CHARS } from "./limits.ts";
export function download(name: string, data: string) {
  const url = URL.createObjectURL(new Blob([data], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "electronics-lab-" + name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function Settings({ s, update }: Props) {
  return (
    <>
      <h1>Workspace</h1>
      <section className="panel pad">
        <h2>Teaching preferences</h2>
        <p>The tutor reads this before every answer.</p>
        <textarea
          value={s.preference}
          onChange={(e) => update((x) => (x.preference = e.target.value))}
        />
        <h2>Local data</h2>
        <p>
          Backups include your progress, readings and tutor chats. Learning
          context is a shorter text summary for another assistant.
        </p>
        <div className="wrap">
          <button
            className="primary"
            onClick={() => download("backup.json", JSON.stringify(s, null, 2))}
          >
            <Download />
            Back up workspace
          </button>
          <Export s={s} />
        </div>
        <label>
          Restore a JSON backup
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                const data = parse(JSON.parse(await f.text()));
                if (
                  confirm(
                    "Replace this workspace with the selected backup? A copy of your current workspace will download first.",
                  )
                ) {
                  download("before-restore.json", JSON.stringify(s));
                  update((x) => Object.assign(x, data));
                }
              } catch {
                alert("Invalid backup. Your workspace was unchanged.");
              }
            }}
          />
        </label>
      </section>
    </>
  );
}
function Export({ s }: { s: State }) {
  return (
    <button
      className="secondary"
      onClick={() => download("context.txt", context(s))}
    >
      <Download />
      Export my learning context
    </button>
  );
}

// One-tap ways to ask about the lesson.
const starters = [
  ["Explain like I'm five", "Explain this lesson's main idea like I'm five."],
  ["Another analogy", "Give me a different everyday analogy for this lesson's idea, and say where it breaks down."],
  ["Why it matters", "Why does this matter when I build my own projects with AI? Give one real example."],
  ["Quiz me", "Ask me one question about this lesson. Wait for my answer before explaining."],
] as const;

// Answers are plain text with short paragraphs and "- " bullets.
function Reply({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((block, i) =>
        /^\s*[-•] /.test(block) ? (
          <ul key={i}>
            {block
              .split("\n")
              .filter((l) => l.trim())
              .map((l, j) => (
                <li key={j}>{l.replace(/^\s*[-•] /, "")}</li>
              ))}
          </ul>
        ) : (
          <p key={i}>{block}</p>
        ),
      )}
    </>
  );
}

export function Instructor({
  s,
  update,
  close,
  prompt,
  promptKey,
}: Props & { close: () => void; prompt: string; promptKey: number }) {
  const n = s.lesson;
  const [question, Q] = useState(prompt),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [ready, R] = useState<boolean | null>(null),
    [why, W] = useState(""),
    // The question being answered. It joins the saved chat only with its
    // reply, so a failed send never leaves a stray or doubled question.
    [pending, P] = useState(""),
    // Bench photos for the next question, as JPEG data URLs, and how many
    // are still being shrunk. Photos belong to the lesson they were taken for.
    [photos, setPhotos] = useState<string[]>([]),
    [shrinking, setShrinking] = useState(0),
    [canPhoto, setCanPhoto] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  // Bumped on a lesson change, so a photo still shrinking for the old lesson
  // is dropped instead of joining the new one.
  const batch = useRef(0);
  const room = 3 - photos.length - shrinking;
  async function addPhotos(files: File[]) {
    if (!canPhoto) return;
    if (busy) return E("Wait for the answer, then add the photo.");
    E("");
    const mine = batch.current;
    const take = files.slice(0, Math.max(0, room));
    if (files.length > take.length) E("Up to 3 photos per question.");
    setShrinking((k) => k + take.length);
    const failed: string[] = [];
    for (const f of take) {
      try {
        const d = await shrink(f);
        if (batch.current === mine) setPhotos((p) => [...p, d].slice(0, 3));
      } catch {
        failed.push(f.name || "a photo");
      } finally {
        setShrinking((k) => k - 1);
      }
    }
    if (failed.length) E(`Could not read ${failed.join(", ")}. Try a JPEG or PNG.`);
  }
  const box = useRef<HTMLDivElement>(null);
  const thread = s.messages.filter((m) => m.lesson === n);
  useEffect(() => {
    fetch("/api/instructor")
      .then((r) => r.json())
      .then((x) => {
        R(!!x.ready);
        W(x.reason ?? "");
        setCanPhoto(!!x.photos);
      })
      .catch(() => R(false));
  }, []);
  // A new handoff ("Ask the tutor about this step") replaces the draft.
  useEffect(() => {
    if (prompt) Q(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promptKey]);
  // A new lesson starts with an empty box and no old error.
  useEffect(() => {
    E("");
    batch.current++;
    setPhotos([]);
    Q((q) => (q === prompt ? q : ""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  // Scroll only the chat, never the lesson page behind it.
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [thread.length, busy]);
  async function send(text = question) {
    if (busy || shrinking || ready === false) return;
    const sent = photos;
    if (!text.trim() && sent.length) text = "Here is a photo of my bench. Does it match my current step?";
    if (!text.trim()) return;
    const images = sent.map((d) => ({ media_type: "image/jpeg", data: d.split(",")[1] }));
    const photos_ = sent.length;
    const shown = photos_ ? `${text}\n(${photos_} photo${photos_ > 1 ? "s" : ""} attached)` : text;
    B(true);
    E("");
    P(shown);
    const history = thread.slice(-10).map((m) => ({ role: m.role, text: m.text }));
    Q("");
    try {
      const body = JSON.stringify({ lesson: n, question: text, history, preference: s.preference, bench: benchContext(s, n), images });
      if (new Blob([body]).size > BODY_BYTES) throw Error("The photos are too big together. Send one at a time.");
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      if (!r.ok)
        throw Error(
          r.status === 413
            ? "The photos are too big together. Send one at a time."
            : ((await r.json().catch(() => ({}))).error ?? ""),
        );
      const { text: reply } = await r.json();
      setPhotos((p) => p.filter((d) => !sent.includes(d)));
      update((x) =>
        x.messages.push(
          { role: "user", text: shown, lesson: n },
          { role: "assistant", text: reply, lesson: n },
        ),
      );
    } catch (e) {
      E(
        "No answer. " +
          ((e as Error).message ||
            "The tutor did not answer. Try again in a minute.") +
          " Your question is back in the box.",
      );
      // Don't overwrite something typed while waiting, or a new lesson's box.
      if (n === s.lesson) Q((q) => (q.trim() ? q : text));
    } finally {
      B(false);
      P("");
    }
  }
  return (
    <aside className="tutor" aria-label="Lesson tutor">
      <div className="row tutorhead">
        <h2>
          <Sparkles /> Tutor
        </h2>
        <button title="Close" className="icon" onClick={close}>
          <X />
        </button>
      </div>
      <small>
        About this lesson: {course[n - 1].title}
      </small>
      <div className="thread" ref={box}>
        {thread.length === 0 && (
          <p className="muted">
            Ask anything about this lesson: a word you don't know, a step that
            confuses you, or a simpler explanation.
          </p>
        )}
        {thread.map((m, i) => (
          <article className={m.role} key={i}>
            {m.role === "user" ? <p>{m.text}</p> : <Reply text={m.text} />}
          </article>
        ))}
        {pending && (
          <article className="user">
            <p>{pending}</p>
          </article>
        )}
        {busy && <p className="muted">Thinking…</p>}
      </div>
      {error && <p className="tutorerror">{error}</p>}
      {ready === false && (
        <p className="tutorerror">
          {why || "The tutor is off on this server."}
        </p>
      )}
      <div className="teachingPrompts">
        {starters.map(([label, text]) => (
          <button
            className="secondary"
            key={label}
            disabled={busy || ready === false}
            onClick={() => send(text)}
          >
            {label}
          </button>
        ))}
      </div>
      {photos.length > 0 && (
        <div className="photos">
          {photos.map((d, i) => (
            <figure key={i}>
              <img src={d} alt={`Bench photo ${i + 1}`} />
              <button
                className="icon"
                title="Remove photo"
                onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}
              >
                <X />
              </button>
            </figure>
          ))}
        </div>
      )}
      <textarea
        aria-label="Question for the tutor"
        value={question}
        disabled={ready === false}
        onChange={(e) => Q(e.target.value)}
        onPaste={(e) => {
          const files = [...e.clipboardData.files];
          if (!files.length || !canPhoto) return;
          // Pasted text still lands in the box; only a bare image is taken over.
          if (!e.clipboardData.getData("text/plain")) e.preventDefault();
          void addPhotos(files);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void send();
          }
        }}
        placeholder={photos.length ? "What should it check? (optional)" : "Ask about this lesson…"}
      />
      <input
        ref={picker}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void addPhotos([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      <div className="row">
        <button
          className="link"
          disabled={!thread.length || busy}
          onClick={() =>
            update((x) => (x.messages = x.messages.filter((m) => m.lesson !== n)))
          }
        >
          <Trash2 /> Clear this chat
        </button>
        {canPhoto && (
          <button
            className="secondary"
            title="Add a photo of your bench (up to 3)"
            disabled={busy || ready === false || room <= 0}
            onClick={() => picker.current?.click()}
          >
            <ImagePlus /> Photo
          </button>
        )}
        <button
          className="primary"
          disabled={busy || shrinking > 0 || (!question.trim() && !photos.length) || ready === false}
          onClick={() => send()}
        >
          Send
          <Send />
        </button>
      </div>
    </aside>
  );
}

// A phone photo is several MB; the tutor needs about 1280 px on the long
// edge to read a display or a breadboard row. Each photo must stay under the
// server's per-photo limit so three of them fit one request.
async function shrink(file: File) {
  const img = await decode(file);
  try {
    for (const edge of [1280, 960]) {
      const scale = Math.min(1, edge / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      try {
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const g = canvas.getContext("2d")!;
        g.fillStyle = "#fff"; // transparent PNGs would turn black in JPEG
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.drawImage(img, 0, 0, canvas.width, canvas.height);
        for (const q of [0.82, 0.7, 0.55, 0.4]) {
          const url = canvas.toDataURL("image/jpeg", q);
          if (!url.startsWith("data:image/jpeg;base64,")) throw Error("not encoded");
          if (url.length < PHOTO_CHARS) return url;
        }
      } finally {
        canvas.width = 0; // frees the canvas at once (iOS caps canvas memory)
      }
    }
    throw Error("too big");
  } finally {
    if ("close" in img) img.close();
  }
}

// createImageBitmap first; an <img> as the fallback reads formats only the
// browser itself knows (HEIC in Safari), and files with no MIME type.
async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file);
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}
