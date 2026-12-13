// The hands-on part of a lesson as a guided build: one action per step,
// each with a picture of the exact knob, jack or breadboard hole. It keeps
// the same progress fields as the older stepper (Lessons.tsx); a setup
// position saved by that stepper reopens at the nearest step here.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ListChecks, Sparkles, Zap, Unplug } from "lucide-react";
import { course } from "./course.ts";
import { canKeep, comparison, first, keepReading, missing, record, resetRun, units } from "./learning.ts";
import { conversion } from "./units.ts";
import { titles } from "./state.ts";
import {
  amps,
  firstTimeSteps,
  linePic,
  volts,
  meterSteps,
  supplySteps,
  type Pic,
} from "./instruments.ts";
import { Picture } from "./Instruments.tsx";
import { Breadboard, placed, rowsUsed } from "./Breadboard.tsx";
import { guides } from "./basics/guides.ts";
import type { BoardPart, GuideStep } from "./steps.ts";
import { jump, type Props } from "./Lessons.tsx";

type Item = {
  group: string;
  do: string;
  why?: string;
  see?: string;
  pic?: Pic;
  board?: { parts: BoardPart[]; fresh: BoardPart[] };
  list?: string[];
};

export const hasGuide = (n: number) => !!guides[n];

function boardFor(steps: GuideStep[], upto: number, base: BoardPart[][] = []) {
  const adds = [...base, ...steps.slice(0, upto + 1).map((s) => s.add ?? [])];
  const step = steps[upto];
  const fresh = (step.add ?? []).filter((p) => p.kind !== "remove");
  const probes = fresh.filter((p) => p.kind === "probe");
  return { parts: [...placed(adds), ...probes], fresh };
}

function Shot({ item, rows, n }: { item: Item; rows: [number, number]; n: number }) {
  // Probes alone on an empty breadboard mislead (e.g. on a strip board), so
  // draw the board only once a real part sits on it.
  if (item.board?.parts.some((p) => p.kind !== "probe"))
    return (
      <figure className="instrument board">
        <Breadboard
          parts={item.board.parts}
          fresh={item.board.fresh}
          rows={rows}
          label={"Breadboard for lesson " + n + ": " + item.do}
        />
      </figure>
    );
  if (item.pic) return <Picture pic={item.pic} />;
  return null;
}

function StepText({ item, big }: { item: Item; big?: boolean }) {
  return (
    <div className="steptext">
      {big ? (
        <p className="do dobig" data-focus tabIndex={-1}>
          {item.do}
        </p>
      ) : (
        <p className="do">{item.do}</p>
      )}
      {item.list && (
        <ul className="partslist">
          {item.list.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      {item.see && (
        <p className="see">
          <b>You should see:</b> {item.see}
        </p>
      )}
      {item.why && <p className="why">{item.why}</p>}
    </div>
  );
}

// tools: the simulator's open and copy buttons, shown beside the steps that
// happen in the simulator so you don't scroll back up for them.
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export function BenchGuide(props: Props & { tools?: ReactNode }) {
  const { s, update, go } = props;
  const n = s.lesson,
    p = s.progress[n - 1],
    c = course[n - 1],
    g = guides[n],
    k = p.step,
    wokwi = c.source === "wokwi",
    powered = !!c.powered,
    usb = powered && /USB/.test(c.kit) && !c.supply;
  const [err, E] = useState("");
  const [all, A] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const allParts = useMemo(
    () => [...g.build, ...g.measure.flat()].flatMap((x) => x.add ?? []),
    [g],
  );
  const rows = useMemo(() => rowsUsed(allParts.filter((x) => x.kind !== "remove")), [allParts]);
  const items = useMemo<Item[]>(() => {
    const out: Item[] = [
      {
        group: "Get your parts",
        do: "Get these out and put them in front of you.",
        list: g.parts,
      },
    ];
    for (const x of firstTimeSteps(n)) out.push({ group: "First time only", ...x });
    for (const x of supplySteps(n)) out.push({ group: "Set up the supply", ...x });
    for (const x of meterSteps(n)) out.push({ group: "Set up the meter", ...x });
    g.build.forEach((x, i) =>
      out.push({
        group: wokwi ? "Build it in Wokwi" : "Build the circuit",
        do: x.do,
        why: x.why,
        see: x.see,
        board: x.add?.length ? boardFor(g.build, i) : undefined,
        pic: x.add?.length ? undefined : linePic(n, x.do + " " + (x.see ?? "")),
      }),
    );
    return out;
  }, [g, n, wokwi]);

  const idx = Math.min(p.setupIndex, items.length - 1);
  const item = items[idx];
  const groups = [...new Set(items.map((x) => x.group))];
  const groupStart = (name: string) => items.findIndex((x) => x.group === name);
  const groupEnd = (name: string) => items.length - [...items].reverse().findIndex((x) => x.group === name);

  // After a step or phase change, scroll up if needed and move keyboard focus
  // to the new step's text, so the old button doesn't keep it.
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (top.current && top.current.getBoundingClientRect().top < 0)
      top.current.scrollIntoView({ block: "start" });
    top.current?.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true });
  }, [k, idx, p.index]);

  function change(fn: (q: typeof p) => void) {
    E("");
    update((x) => fn(x.progress[n - 1]));
  }
  const toSetup = (i: number) =>
    change((r) => {
      r.step = 2;
      r.setupIndex = i;
    });

  const phase = k <= 1 ? 0 : k === 2 ? 1 : k === 3 ? 2 : 3;
  const phases = ["Guess", "Set up and build", "Measure", "Finish"];

  // Measuring: the board after the build, plus this reading's steps.
  const buildAdds = g.build.map((x) => x.add ?? []);
  const measure = g.measure[p.index] ?? [];
  const [label] = c.readings[p.index] ?? [""];
  // Pictures for this reading's steps. CC, once lit, stays lit in the
  // following pictures until OUT goes dark, and a knob step's new setting
  // stays on the displays after it.
  const measurePics = useMemo(() => {
    let cc = false;
    let set: { v: number; a: number } | undefined;
    return measure.map((x) => {
      const pic = linePic(n, x.do + " " + (x.see ?? ""));
      if (pic?.kind !== "supply") return pic;
      if (/coarse|fine/.test(pic.focus ?? "")) set = { v: pic.v, a: pic.a };
      if (!pic.out) cc = false;
      else if (pic.cc) cc = true;
      return { ...pic, ...set, cc: cc && pic.out };
    });
  }, [measure, n]);
  // "Stopping here?" lists only switching things off, never the finish's
  // extra experiments (some of those power the circuit again).
  const shutdown = useMemo(() => {
    const all = [...g.build, ...g.measure.flat()].map((x) => x.do + " " + (x.see ?? "")).join(" ");
    const out: GuideStep[] = [];
    if (c.capture || c.source === "wokwi") return out;
    if (c.supply) out.push({ do: "If OUT is lit, press it so it goes dark." });
    if (/USB (data )?cable/.test(all)) out.push({ do: "Unplug the USB cable from the board." });
    if (/crocodile clip|\bclips?\b/i.test(all)) out.push({ do: "Unclip the crocodile clips and lay them apart." });
    if (/capacitor/i.test(all) && c.supply)
      out.push({ do: "Leave the capacitor in the board for now. The Finish steps empty it before you pull it out." });
    if (/\bprobes?\b/i.test(all)) out.push({ do: "Take the probes off and turn the meter dial to OFF." });
    if (/\biron\b/i.test(all)) out.push({ do: "Switch the station off and leave the iron in its stand to cool." });
    if (c.supply) out.push({ do: "If the displays are lit, press POWER to switch the supply off." });
    return out;
  }, [g, c]);
  const options = units(n, p.index);
  const unit = options.includes(p.unit) ? p.unit : options[0];
  const val = p.draft;
  const latest = s.readings.filter((r) => r.lesson === n && (r.run ?? 0) === p.run);
  const prev = first(s, n);
  const needs = missing(s, n);

  function save() {
    try {
      update((x) => record(x, n, val, unit));
      E("");
    } catch (e) {
      E((e as Error).message);
    }
  }

  return (
    <div className="bguide" ref={top}>
      <div className="bghead">
        <span className="where">
          {wokwi ? "In Wokwi, in your browser" : "On your real bench"}
          <small>
            {wokwi ? null : powered ? <Zap /> : <Unplug />}
            {wokwi
              ? "Simulation only"
              : usb
                ? "Powered from USB"
                : c.supply
                  ? "Bench supply, low current limit"
                  : powered
                    ? "Powered"
                    : "No power"}
          </small>
        </span>
        <ol className="phases">
          {phases.map((name, i) => (
            <li
              key={name}
              className={i < phase ? "done" : i === phase ? "now" : ""}
              aria-current={i === phase ? "step" : undefined}
            >
              {i < phase ? <Check /> : <span>{i + 1}</span>}
              {name}
            </li>
          ))}
        </ol>
      </div>

      {phase === 0 && (
        <div className="bgcard">
          <h2 data-focus tabIndex={-1}>Before you start: make a guess</h2>
          <p>A rough guess is fine. Guessing first makes the result stick.</p>
          {needs.length > 0 && (
            <p className="prior">
              Do these lessons first:{" "}
              {needs.map((id) => (
                <button className="link" key={id} onClick={() => go("Learn", id)}>
                  {titles[id - 1]}
                </button>
              ))}
            </p>
          )}
          <label>
            {c.predict}
            <textarea
              placeholder="My guess and why…"
              value={p.prediction}
              onChange={(e) => change((r) => (r.prediction = e.target.value))}
            />
          </label>
          <div className="actions">
            <button
              className="secondary"
              onClick={() =>
                change((r) => {
                  r.prediction ||= "(skipped)";
                  r.step = 2;
                  r.setupIndex = 0;
                })
              }
            >
              Skip the guess
            </button>
            <button
              className="primary"
              onClick={() =>
                p.prediction.trim()
                  ? change((r) => {
                      r.step = 2;
                      r.setupIndex = 0;
                    })
                  : E("Type a quick guess, or press Skip the guess.")
              }
            >
              Save my guess and start <ArrowRight />
            </button>
          </div>
        </div>
      )}

      {phase === 1 && (
        <>
          <div className="bgcard stepcard">
            <div className="stepmain">
              <div className="stepmeta">
                <b>{item.group}</b>
                <span>
                  Step {idx + 1} of {items.length}
                </span>
              </div>
              <StepText item={item} big />
              {props.ask && (
                <button
                  className="link asklink"
                  onClick={() =>
                    props.ask!(`I'm on this step: "${item.do}". I'm not sure what to do or what I should see. Can you walk me through it?`)
                  }
                >
                  <Sparkles /> Ask the tutor about this step
                </button>
              )}
              {item.group === "Set up the supply" && n > 55 && idx === groupStart(item.group) && (
                <button className="link" onClick={() => toSetup(groupEnd(item.group))}>
                  Already set up? Check the displays read {volts(c.supply?.[0] ?? 0)} V and {amps(c.supply?.[1] ?? 0)} A, OUT and OCP are dark, leads are in and the clips are apart. Then skip ahead.
                </button>
              )}
              <div className="actions">
                <button
                  className="secondary"
                  aria-label="Previous step"
                  onClick={() =>
                    idx
                      ? change((r) => (r.setupIndex = idx - 1))
                      : change((r) => (r.step = 0))
                  }
                >
                  <ArrowLeft /> Back
                </button>
                <button
                  className="primary"
                  onClick={() =>
                    change((r) => {
                      if (idx < items.length - 1) r.setupIndex = idx + 1;
                      else {
                        r.step = 3;
                        r.index = 0;
                      }
                    })
                  }
                >
                  {idx < items.length - 1 ? "Done, next step" : "Done, start measuring"}
                  <ArrowRight />
                </button>
              </div>
            </div>
            <div className="stepshot">
              <Shot item={item} rows={rows} n={n} />
              {wokwi && !item.pic && !item.board && props.tools}
            </div>
          </div>
          <div className="allsteps">
            <button className="link" onClick={() => A(!all)} aria-expanded={all}>
              <ListChecks /> All {items.length} steps
              <ChevronDown className={all ? "open" : ""} />
            </button>
            {all && (
              <div className="steplist">
                {groups.map((name) => (
                  <div key={name}>
                    <h4>{name}</h4>
                    <ol start={groupStart(name) + 1}>
                      {items.map((x, i) =>
                        x.group === name ? (
                          <li key={i} className={i < idx ? "done" : i === idx ? "now" : ""}>
                            <button className="link" onClick={() => toSetup(i)}>
                              {x.do}
                            </button>
                          </li>
                        ) : null,
                      )}
                    </ol>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {phase === 2 && (
        <div className="bgcard">
          <div className="stepmeta" data-focus tabIndex={-1}>
            <b>
              Reading {p.index + 1} of {c.readings.length}
            </b>
            <span>{label}</span>
          </div>
          {p.feedback && (
            <div className="focusResult" role="alert">
              <strong>
                {latest[0]?.value} {latest[0]?.unit} · {label}
              </strong>
              <span>Expected · {latest[0]?.target}</span>
              <p>{p.feedback}</p>
              {!canKeep(n, p.index) && (
                <p>This check must pass before anything gets power. Fix it and measure again, or ask the tutor.</p>
              )}
              <div className="row askrow">
                {canKeep(n, p.index) && (
                  <button className="secondary" onClick={() => update((x) => keepReading(x, n))}>
                    Keep it and go on <ArrowRight />
                  </button>
                )}
                {props.ask && (
                  <button
                    className="link"
                    onClick={() =>
                      props.ask!(
                        `I read ${latest[0]?.value} ${latest[0]?.unit} for "${label}", but the lesson expects ${lower(latest[0]?.target ?? "")}. What's the most likely reason, and what one thing should I check?`,
                      )
                    }
                  >
                    <Sparkles /> Ask the tutor
                  </button>
                )}
              </div>
            </div>
          )}
          {p.index > 0 && prev && (
            <div className="prior">
              {prev.label} · {prev.value} {prev.unit}
            </div>
          )}
          <ol className="measure">
            {measure.map((x, i) => {
              // One board per change worth seeing: a real part, or the
              // reading's last probe or clip move (not every one of them).
              const lastAdd = measure.map((y) => !!y.add?.length).lastIndexOf(true);
              const drawn = x.add?.some((y) => y.kind !== "probe" && y.kind !== "clip") || i === lastAdd;
              const it: Item = {
                group: "",
                do: x.do,
                why: x.why,
                see: x.see,
                board: x.add?.length && drawn
                  ? boardFor(measure, i, [...buildAdds, ...g.measure.slice(0, p.index).flat().map((y) => y.add ?? [])])
                  : undefined,
                pic: x.add?.length ? undefined : measurePics[i],
              };
              return (
                <li key={i}>
                  <StepText item={it} />
                  <Shot item={it} rows={rows} n={n} />
                </li>
              );
            })}
          </ol>
          <label htmlFor="reading">{wokwi ? "What Wokwi shows" : "What you read"}</label>
          <div className="row readingrow">
            <input
              id="reading"
              value={val}
              disabled={unit === "OL"}
              inputMode="decimal"
              placeholder="Number"
              onChange={(e) => change((r) => (r.draft = e.target.value))}
            />
            <select aria-label="Unit" value={unit} onChange={(e) => change((r) => (r.unit = e.target.value))}>
              {units(n, p.index).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <button className="primary" onClick={save}>
              Save reading <ArrowRight />
            </button>
          </div>
          {unit !== "OL" && /^\d*\.?\d+$/.test(val.trim()) && <p className="converted">{conversion(val, unit)}</p>}
          {shutdown.length > 0 && <details className="stophere">
            <summary>Stopping here? Shut down safely</summary>
            <ol className="measure">
              {shutdown.map((x, i) => (
                <li key={i}>
                  <StepText item={{ group: "", ...x }} />
                </li>
              ))}
            </ol>
          </details>}
          <details>
            <summary>Units and OL</summary>
            <p>
              Type the number and pick the unit shown beside it. 0.020 A is 20 mA; 0.940 kΩ is 940 Ω. OL means open,
              or too big to measure: pick OL when the screen shows OL.
            </p>
          </details>
          <div className="actions">
            <button
              className="secondary"
              onClick={() =>
                change((r) => {
                  if (r.index) {
                    r.index = 0;
                    r.draft = "";
                    r.unit = "";
                    r.feedback = "";
                  } else {
                    r.step = 2;
                    r.setupIndex = items.length - 1;
                  }
                })
              }
            >
              <ArrowLeft /> Back
            </button>
          </div>
        </div>
      )}

      {phase === 3 && (
        <div className="bgcard">
          <h2 data-focus tabIndex={-1}>
            {p.verified ? "Finish up and compare" : "Finish up, then look at the pattern"}
          </h2>
          <ol className="measure">
            {g.finish.map((x, i) => {
              const it: Item = {
                group: "",
                ...x,
                board: x.add?.some((y) => y.kind !== "probe")
                  ? boardFor(g.finish, i, [...buildAdds, ...g.measure.flat().map((y) => y.add ?? [])])
                  : undefined,
                pic: x.add?.length ? undefined : linePic(n, x.do + " " + (x.see ?? "")),
              };
              return (
                <li key={i}>
                  <StepText item={it} />
                  <Shot item={it} rows={rows} n={n} />
                </li>
              );
            })}
          </ol>
          <div className="results">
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
          </div>
          {p.prediction.trim() && <p>Your guess: “{p.prediction}”</p>}
          <p>{comparison(s, n)}</p>
          {p.verified && <p>{c.apply}</p>}
          <label>
            What would you do differently next time?
            <textarea
              value={p.reflection}
              placeholder="Optional note"
              onChange={(e) => change((r) => (r.reflection = e.target.value))}
            />
          </label>
          <div className="actions">
            <button className="secondary" onClick={() => update((x) => resetRun(x, n))}>
              Do it again
            </button>
            <button className="primary" onClick={() => jump("recall")}>
              Knowledge check <ArrowRight />
            </button>
          </div>
        </div>
      )}
      {err && (
        <div role="alert" className="notice">
          {err}
        </div>
      )}
    </div>
  );
}
