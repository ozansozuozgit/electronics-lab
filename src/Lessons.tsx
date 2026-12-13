import { owner } from "./builds.ts";
import { mapped, placements } from "./bench.ts";
import { BoardView } from "./BoardView.tsx";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import type { BenchState } from "./LiveBench.tsx";
import { next as following } from "./curriculum.ts";
import {
  ArrowRight,
  ArrowLeft,
  Brain,
  Unplug,
  Zap,
} from "lucide-react";
import { type State, type Update, complete, titles } from "./state.ts";
import {
  answer,
  comparison,
  first,
  littleChange,
  missing,
  model,
  resetRun,
  units,
  record,
} from "./learning.ts";
import { conversion } from "./units.ts";
import { instrumentSteps, linePic, outHint } from "./instruments.ts";
import { Picture } from "./Instruments.tsx";
import { wiring } from "./wiring.ts";
import { WireBoard } from "./WireBoard.tsx";
import { course } from "./course.ts";
export type Props = {
  s: State;
  update: Update;
  buildId?: string;
  openBuild?: (id: string) => void;
  ask?: (prompt: string) => void;
  // section: a lesson section to scroll to, such as "bench" or "recall".
  go: (page: string, n?: number, section?: string) => void;
};
// Scroll the lesson page to one of its sections.
export function jump(id: string) {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}
// Shows the live bench's meter and records it. The bench reports 14 times a
// second, so this polls a ref instead of re-rendering the whole page.
function Capture({
  bench,
  onCapture,
}: {
  bench: RefObject<BenchState | null>;
  onCapture: (value: number, text: string) => void;
}) {
  const [shown, show] = useState<BenchState["reading"] | null>(null);
  useEffect(() => {
    const t = setInterval(() => show(bench.current?.reading ?? null), 250);
    return () => clearInterval(t);
  }, [bench]);
  const ok = shown?.mode === "V" && shown.value !== null && !!shown.touching;
  return (
    <div className="capture">
      <div className="readout">
        Bench meter <b>{shown?.text ?? "—"}</b>
      </div>
      {!ok && (
        <small>
          Set the bench meter to V and put the probes where the step says.
        </small>
      )}
      <button
        className="primary"
        disabled={!ok}
        onClick={() => shown && onCapture(shown.value ?? 0, shown.text)}
      >
        Capture this reading
        <ArrowRight />
      </button>
    </div>
  );
}
function LinePicture({ n, line }: { n: number; line: string }) {
  const pic = linePic(n, line);
  if (!pic) return null;
  return (
    <Picture
      pic={pic}
      caption={
        pic.kind === "supply" && pic.focus === "out" ? outHint : undefined
      }
    />
  );
}
function Help() {
  return (
    <details>
      <summary>Check the part & meter</summary>
      <p>
        Check the markings against a matching reference. Your Crenova MS8233D
        picks its own range: read the unit beside the number (mV, V, Ω, kΩ,
        MΩ). OL means open or too big to measure.
      </p>
    </details>
  );
}
// Setup sentences grouped so the whole setup, instrument cards included, is
// about 3 to 5 cards rather than a dozen clicks.
const covered =
  /^(Output off\.|Check that OCP is off\b.*|Set [\d.]+ ?V and an? [\d.]+ m?A limit.*)$/;
function chunks(lines: string[], cards: number) {
  const size = Math.max(Math.ceil(lines.length / cards), lines.length > 4 ? 2 : 1);
  const out: string[] = [];
  for (let i = 0; i < lines.length; i += size)
    out.push(lines.slice(i, i + size).join(" "));
  return out;
}
export function Experiment(
  props: Props & { bench?: RefObject<BenchState | null> },
) {
  const { s, update, go, ask, bench } = props;
  const n = s.lesson,
    p = s.progress[n - 1],
    c = course[n - 1],
    k = p.step,
    // No real parts: a model lesson, one read off the live bench, or one
    // read off Wokwi in the browser.
    wokwi = c.source === "wokwi",
    sim = !!c.virtual || !!c.capture || wokwi,
    powered = !!c.powered,
    // Board lessons run from USB alone; the bench supply text would be wrong.
    usb = powered && /USB/.test(c.kit) && !/bench supply/i.test(c.kit);
  const [err, E] = useState("");
  const [label, task] = c.readings[p.index];
  const prev = first(s, n);
  const unit = p.unit || units(n, p.index)[0];
  const val = p.draft;
  const m = c.virtual && !c.capture ? model(n, p.setting, p.variant) : null;
  const needs = missing(s, n);
  const column = owner(s, n)?.build.column;
  const plan = mapped(n) ? placements(n, column) : null;
  // Meter and supply steps with pictures come first, then the lesson's own.
  const pre = sim ? [] : instrumentSteps(n);
  const onboard =
    !!plan && ((k === 2 && p.setupIndex >= pre.length) || k === 3) && !p.paused;
  const panel = useRef<HTMLDivElement>(null);
  // Supply lessons with a breadboard layout get one picture step per part.
  const wires = sim ? undefined : wiring[n];
  const own = plan
    ? plan.map((x) => x.text)
    : wires
      ? wires.map((x) => x.text)
      : chunks(
          c.setup
            .split(/(?<=[.?!]) (?=[A-Z])/)
            // The supply card already says these; don't repeat them.
            .filter((l) => !(n > 55 && c.supply && covered.test(l))),
          Math.max(2, 5 - pre.length),
        );
  const setup = [...pre.map((x) => x.text), ...own];
  const idx = Math.min(p.setupIndex, setup.length - 1);
  // Position within the lesson's own steps; negative on an instrument step.
  const at = idx - pre.length;
  const latest = s.readings.filter(
    (r) => r.lesson === n && (r.run ?? 0) === p.run,
  );
  const trace = !!p.feedback && littleChange(prev, latest[0]);
  useLayoutEffect(() => {
    if (
      onboard &&
      panel.current &&
      panel.current.getBoundingClientRect().top < 0
    )
      panel.current.scrollIntoView({ block: "start" });
  }, [onboard, k, idx, p.index, latest.length]);
  const diagram = onboard ? (
    <BoardView
      column={column}
      n={n}
      ask={ask}
      key={[k, idx, p.index, trace].join("-")}
      trace={trace}
      second={!!p.index}
      step={k === 2 ? at : undefined}
    />
  ) : null;
  function change(fn: (q: typeof p) => void) {
    E("");
    update((x) => fn(x.progress[n - 1]));
  }
  function next() {
    if (k === 0 && !p.prediction.trim()) {
      E("A rough prediction is enough. Try a direction and a reason.");
      return;
    }
    if (k === 3) {
      try {
        update((x) => record(x, n, val, unit));
        E("");
      } catch (e) {
        E((e as Error).message);
      }
      return;
    }
    if (k === 4) {
      jump("recall");
      return;
    }
    change((r) => {
      if (k === 2 && idx < setup.length - 1) r.setupIndex++;
      else r.step++;
    });
  }
  function back() {
    if (k === 4) update((x) => resetRun(x, n));
    else
      change((r) => {
        if (k === 2 && idx) r.setupIndex--;
        else if (k === 3 && p.index) {
          r.index = 0;
          r.draft = "";
          r.unit = "";
          r.feedback = "";
        } else r.step--;
      });
  }
  const action =
    k === 0
      ? "Save prediction"
      : k === 1
        ? sim
          ? "Open setup"
          : powered
            ? "Output is off"
            : "Everything is disconnected"
        : k === 2
          ? idx === setup.length - 1
            ? "Start test"
            : plan && at > 0
              ? "Placed in " + plan[at].pins.join(" and ")
              : "Next setup step"
          : k === 3
            ? m
              ? "Capture simulation"
              : p.feedback
                ? "Save another reading"
                : "Save reading"
            : p.verified
              ? "Knowledge check"
              : "Repeat test";
  const done = k === 4;
  return (
    <div
      ref={panel}
      className={"experiment" + (onboard ? " onboard" : "")}
    >
      <div className="row step">
        <span>
          {["Predict", "Make it safe", "Set up", "Measure", "Compare"][k]} ·
          step {k + 1} of 5 ·{" "}
          {wokwi ? "in Wokwi" : sim ? "on the live bench" : "on your real bench"}
        </span>
        <small>
          {!sim && (powered ? <Zap /> : <Unplug />)}
          {sim
            ? "Simulation only"
            : usb
              ? "Powered from USB"
              : powered
                ? "Powered, low limit"
                : "Unpowered"}
        </small>
      </div>
      <div className="segments">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} className={i <= k ? "filled" : ""} />
        ))}
      </div>
      <>
          {k === 0 && (
            <>
              <h2>Predict first</h2>
              <p className="kit">{c.kit}</p>
              {needs.length > 0 && (
                <p className="prior">
                  Review first{" "}
                  {needs.map((id) => (
                    <button
                      className="link"
                      key={id}
                      onClick={() => go("Learn", id)}
                    >
                      {titles[id - 1]}
                    </button>
                  ))}
                </p>
              )}
              <label>
                {c.predict}
                <textarea
                  placeholder="My prediction and why…"
                  value={p.prediction}
                  onChange={(e) =>
                    change((r) => (r.prediction = e.target.value))
                  }
                />
              </label>
            </>
          )}
          {k === 1 && (
            <>
              <h2>
                {wokwi
                  ? "Open the Wokwi project"
                  : sim
                    ? "Use the live bench only"
                    : usb
                      ? "Plug in USB last"
                      : powered
                        ? "Output off while you set up"
                        : "Isolate the parts"}
              </h2>
              <p>
                {wokwi
                  ? "This one runs in Wokwi, in your browser. Use the Open Wokwi link in Try it, follow the steps, and type what Wokwi shows. Leave your real board unplugged."
                  : sim
                    ? "Leave your real equipment disconnected. All results here are labeled simulated."
                    : usb
                      ? "This lesson runs from USB, not the bench supply. Wire with USB unplugged. Plug it in only to measure, and unplug it before you move a wire."
                      : powered
                        ? n > 55
                          ? "Keep the supply's OUT off while you set it and wire. The next card has the settings. Switch the output on only to measure."
                          : "Keep the supply's OUT off while you set it and wire. The next steps show each knob and display. Switch the output on only to measure."
                        : "Disconnect every supply, battery and USB cable. Use only loose, unpowered parts or an empty board on a dry nonconductive surface."}
              </p>
              <b>{c.kit}</b>
              {!sim && !powered && (
                <p>
                  Use intact leads. If a part, terminal or meter mode is
                  uncertain, pause here. Never use resistance or diode mode on a
                  live circuit.
                </p>
              )}
            </>
          )}
          {k === 2 && (
            <>
              {!plan && at >= 0 && (
                <h2>
                  {c.capture
                    ? "Set up the live bench"
                    : wokwi
                      ? "Build it in Wokwi"
                      : sim
                        ? "Set up the model"
                        : "Prepare the test"}
                </h2>
              )}
              <small>
                Part {idx + 1} of {setup.length}
              </small>
              {at < 0 ? (
                <>
                  <h2>{pre[idx].title}</h2>
                  {pre[idx].pic && <Picture pic={pre[idx].pic} />}
                  <p>{pre[idx].text}</p>
                </>
              ) : (
                <>
                  {plan && <h2>{plan[at].title}</h2>}
                  <p>{own[at]}</p>
                  {diagram}
                  {wires && wires[at].add.length > 0 && (
                    <WireBoard n={n} step={at} />
                  )}
                  {!plan && <LinePicture n={n} line={own[at]} />}
                </>
              )}
              {idx > 0 && (
                <details>
                  <summary>Previous setup steps</summary>
                  <p>{setup.slice(0, idx).join(" ")}</p>
                </details>
              )}
            </>
          )}
          {k === 3 && (
            <>
              <small>
                Reading {p.index + 1} of {c.readings.length}
              </small>
              <h2>{trace ? "The reading barely moved" : label}</h2>
              {p.feedback && (
                <div className="focusResult" role="alert">
                  <strong>
                    {latest[0]?.value} {latest[0]?.unit} · {label}
                  </strong>
                  <span>Expected · {latest[0]?.target}</span>
                  <p>{p.feedback}</p>
                  {trace && <b>Trace row 15 on the board.</b>}
                </div>
              )}
              {p.index > 0 && prev && (
                <div className="prior">
                  {prev.label} · {prev.value} {prev.unit}
                  {!prev.ok && " · Review after both readings"}
                </div>
              )}
              <p>{task}</p>
              {diagram}
              <LinePicture n={n} line={task} />
              {c.capture && bench ? (
                <Capture
                  bench={bench}
                  onCapture={(value) => {
                    try {
                      update((x) => record(x, n, value.toFixed(2), "V"));
                      E("");
                    } catch (e) {
                      E((e as Error).message);
                    }
                  }}
                />
              ) : m ? (
                <div className="readout">
                  Model result{" "}
                  <b>
                    {m.value} {m.unit}
                  </b>
                </div>
              ) : (
                <>
                  <label htmlFor="reading">
                    {wokwi
                      ? "Simulated reading from Wokwi"
                      : "Physical reading"}
                  </label>
                  <div className="row">
                    <input
                      id="reading"
                      aria-label="Measured value"
                      value={val}
                      disabled={unit === "OL"}
                      inputMode="decimal"
                      placeholder="Reading"
                      onChange={(e) =>
                        change((r) => (r.draft = e.target.value))
                      }
                    />
                    <select
                      aria-label="Unit"
                      value={unit}
                      onChange={(e) => change((r) => (r.unit = e.target.value))}
                    >
                      {units(n, p.index).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  {unit !== "OL" && /^\d*\.?\d+$/.test(val.trim()) && (
                    <p className="converted">{conversion(val, unit)}</p>
                  )}
                  {wokwi ? (
                    <p>
                      Type the number Wokwi shows, from its serial monitor or
                      the part you click. Expected: {c.readings[p.index][2]}.
                    </p>
                  ) : (
                    <details open={val.trim() === "1" || unit === "OL"}>
                      <summary>Units & OL</summary>
                      <p>
                        Your meter picks the range itself, so read the unit
                        beside the number. 0.940 kΩ means 940 Ω. OL means open,
                        or too big to measure. Choose OL here when the display
                        shows OL.
                      </p>
                    </details>
                  )}
                </>
              )}
            </>
          )}
          {k === 4 && (
            <>
              <h2>
                {p.verified ? "Compare your result" : "Review the pattern"}
              </h2>
              {!sim && (
                <p>
                  {usb
                    ? "Unplug USB. "
                    : powered && "Switch the supply output off. "}
                  {c.cleanup && c.cleanup + " "}
                  Remove the probes and switch off the meter.
                </p>
              )}
              <p>You predicted “{p.prediction}”</p>
              {c.readings.map(([l]) => {
                const a = latest.find((r) => r.label === l);
                return (
                  a && (
                    <div className="row result" key={l}>
                      <span>{l}</span>
                      <b>
                        {a.value} {a.unit}
                      </b>
                    </div>
                  )
                );
              })}
              <p>{comparison(s, n)}</p>
              {p.verified && <p>{c.apply}</p>}
              <label>
                What would you change next time?
                <textarea
                  value={p.reflection}
                  placeholder="Optional note"
                  onChange={(e) =>
                    change((r) => (r.reflection = e.target.value))
                  }
                />
              </label>
            </>
          )}
          {err && (
            <div role="alert" className="notice">
              {err}
            </div>
          )}
          <div className="actions">
            {k > 0 && (!done || p.verified) && (
              <button
                className="secondary"
                aria-label={done ? "Repeat" : "Previous step"}
                onClick={back}
              >
                {done ? "Repeat" : <ArrowLeft />}
              </button>
            )}
            {!(k === 3 && c.capture) && (
              <button
                className="primary"
                onClick={done && !p.verified ? back : next}
              >
                {action}
                <ArrowRight />
              </button>
            )}
          </div>
          {!sim && !done && k > 0 && <Help />}
      </>
    </div>
  );
}
export function Check({ s, update, go }: Props) {
  const n = s.lesson,
    p = s.progress[n - 1],
    c = course[n - 1];
  const [feedback, F] = useState("");
  const [review, R] = useState(false);
  const q = c.quiz[p.hits % 2];
  const choices = [q[1], q[2], q[3]];
  const start = (n * 2 + p.hits + p.attempts) % 3;
  const done = complete(s, n);
  return (
    <section className="panel pad">
      <h3>
        <Brain />
        Knowledge check
      </h3>
      {feedback && (
        <p role="status" className="prior">
          {feedback}
        </p>
      )}
      {!p.passed || review ? (
        <>
          {feedback.startsWith("Review") && (
            <details open>
              <summary>Review the idea</summary>
              <p>{c.idea}</p>
            </details>
          )}
          <small>Question {(p.hits % 2) + 1} of 2</small>
          <h2>{q[0]}</h2>
          {[0, 1, 2]
            .map((i) => choices[(i + start) % 3])
            .map((t) => (
              <button
                className="answer"
                key={t}
                onClick={() => {
                  const correct = t === q[1];
                  update((x) => answer(x, n, t));
                  F((correct ? "Correct. " : "Review and retry. ") + q[4]);
                  R(false);
                }}
              >
                {t}
              </button>
            ))}
          <p>
            Apply the idea twice. A missed answer brings back the first
            question.
          </p>
        </>
      ) : (
        <>
          <p>
            Both answers are correct.
          </p>
          {!p.verified && (
            <button className="primary" onClick={() => jump("bench")}>
              Finish the bench step
            </button>
          )}
          {done && (
            <button
              className="primary"
              onClick={() => {
                const after = following(s, n);
                if (after) go("Learn", after);
                else go("Course map");
              }}
            >
              {following(s, n) ? "Next lesson" : "Back to the modules"}
              <ArrowRight />
            </button>
          )}
          <button
            className="link next"
            onClick={() => {
              R(true);
              F("");
            }}
          >
            Review again
          </button>
        </>
      )}
    </section>
  );
}
