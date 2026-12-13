// The live bench: a circuit you can watch, probe, change and break.
import { marks, meaning, shortName } from "./sim/meaning.ts";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Pause, Play, Power, RotateCcw } from "lucide-react";
import type {
  Circuit,
  Live,
  Mode,
  Part,
  Point,
  Solution,
} from "./sim/types.ts";
import {
  advance,
  freshLive,
  meter,
  warnings,
  heatWord,
  formatAmps,
  volts,
  HOT,
  SMOKE,
  WARM,
} from "./sim/live.ts";
import {
  shape,
  pathD,
  pushColor,
  topPush,
  dotSpeed,
  bands,
  ohmsText,
  faradsText,
  type XY,
} from "./sim/draw.ts";
import {
  addAcross,
  addable,
  change,
  insertInto,
  insertable,
  polarized,
} from "./sim/edit.ts";
import { ldrOhms, MOTOR, relayClosed } from "./sim/solve.ts";
import "./livebench.css";

type Probes = {
  red: string | null;
  black: string | null;
  redXY?: XY;
  blackXY?: XY;
};
export type LiveBenchProps = {
  circuit: Circuit;
  blind?: boolean;
  locked?: boolean;
  selected?: string | null;
  onSelect?: (id: string | null) => void;
  title?: string;
  // Power, reset, switches and the meter work, but parts cannot be changed.
  inspect?: boolean;
  // Called about 14 times a second with what the bench is doing now.
  onState?: (s: BenchState) => void;
};
export type BenchState = {
  circuit: Circuit;
  live: Live;
  sol: Solution;
  // touching: both probes sit on a point, so the value is a real reading.
  reading: {
    text: string;
    value: number | null;
    mode: Mode;
    touching?: boolean;
  };
};

const RESISTORS = [
  0.1, 1, 4.7, 10, 22, 47, 100, 150, 220, 330, 430, 470, 1000, 2200, 4700,
  10000, 47000, 100000, 1000000,
];
const WATTS = [0.25, 0.5, 1, 5];
const BATTERY = [1.5, 3, 4.5, 6, 9, 12];
const LIMITS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 3];
const FARADS = [1e-6, 10e-6, 100e-6, 1000e-6];
const RATED = [6.3, 16, 25, 50];
const FUSES = [0.25, 0.5, 1, 2, 5];
const LED_COLORS = ["red", "yellow", "green", "blue", "white"] as const;
const glowColor: Record<string, string> = {
  red: "#ff3b30",
  yellow: "#ffd60a",
  green: "#30d158",
  blue: "#3d8bff",
  white: "#f4f6ff",
};
const kindName: Record<string, string> = {
  battery: "Battery",
  supply: "Bench supply",
  resistor: "Resistor",
  pot: "Knob (potentiometer)",
  ldr: "Light sensor",
  led: "LED",
  diode: "Diode",
  switch: "Switch",
  motor: "Motor",
  capacitor: "Capacitor",
  fuse: "Fuse",
  wire: "Wire",
  mosfet: "MOSFET",
  coil: "Relay coil",
};

function useReducedMotion() {
  const [reduced, set] = useState(
    () =>
      typeof matchMedia !== "undefined" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => set(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return reduced;
}

const article = (k: string) =>
  k === "led" ? "an LED" : "a " + kindName[k].toLowerCase();
const isSource = (p: Part) => p.kind === "battery" || p.kind === "supply";
const dynamicParts = (c: Circuit) =>
  c.parts.some(
    (p) =>
      !p.removed &&
      (p.kind === "capacitor" ||
        p.kind === "motor" ||
        (p.kind === "switch" && p.pulse)),
  );
const pointName = (p: Point) => p.label || p.id;

export function LiveBench({
  circuit: initial,
  blind,
  locked,
  selected,
  onSelect,
  title = "Live bench",
  inspect,
  onState,
}: LiveBenchProps) {
  const reduced = useReducedMotion();
  const [circuit, setCircuit] = useState(initial);
  const [own, setOwn] = useState<string | null>(null);
  const chosen = selected === undefined ? own : selected;
  const select = (id: string | null) => {
    setOwn(id);
    onSelect?.(id);
  };
  const [mode, setMode] = useState<Mode>(initial.mode ?? "V");
  const [probes, setProbes] = useState<Probes>({
    red: initial.probes?.red ?? null,
    black: initial.probes?.black ?? null,
  });
  const [paused, setPaused] = useState(false);
  const live = useRef<Live>(freshLive(initial));
  const [sol, setSol] = useState<Solution>(
    () => advance(initial, live.current, 0).sol,
  );
  const smooth = useRef<Record<string, number>>({ ...sol.v });
  const circuitRef = useRef(circuit),
    pausedRef = useRef(paused);
  circuitRef.current = circuit;
  pausedRef.current = paused;
  const dots = useRef(
    new Map<string, { el: SVGPathElement; amps: () => number; off: number }>(),
  );
  const rotors = useRef(new Map<string, { el: SVGGElement; angle: number }>());
  const solRef = useRef(sol);

  useEffect(() => {
    let frame = 0,
      last = performance.now(),
      painted = 0;
    const tick = (now: number) => {
      // Keep real time even when the browser draws few frames.
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const run = pausedRef.current ? 0 : dt;
      const { sol: next } = advance(circuitRef.current, live.current, run);
      solRef.current = next;
      const k = 1 - Math.exp(-dt / 0.3);
      for (const [id, v] of Object.entries(next.v)) {
        const old = smooth.current[id];
        smooth.current[id] = old === undefined ? v : old + (v - old) * k;
      }
      if (!reduced && run) {
        for (const d of dots.current.values()) {
          d.off -= dotSpeed(d.amps()) * run;
          d.el.setAttribute("stroke-dashoffset", d.off.toFixed(1));
        }
        for (const [id, r] of rotors.current) {
          const w = live.current.spin[id] ?? 0;
          r.angle =
            (r.angle +
              Math.sign(w) * Math.min(Math.abs(w) * 0.012, 14) * run * 57.3) %
            360;
          r.el.setAttribute("transform", "rotate(" + r.angle.toFixed(1) + ")");
        }
      }
      if (now - painted > 70) {
        painted = now;
        setSol(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  const edit = (next: Circuit) => {
    live.current.dtNext = 1e-5;
    setCircuit(next);
  };
  const reset = () => {
    live.current = freshLive(initial);
    smooth.current = {};
    setCircuit(initial);
    setMode(initial.mode ?? "V");
    setProbes({
      red: initial.probes?.red ?? null,
      black: initial.probes?.black ?? null,
    });
    setPaused(false);
    select(null);
  };

  const W = circuit.width ?? 640,
    H = circuit.height ?? 400;
  const points = useMemo(
    () => new Map(circuit.points.map((p) => [p.id, p])),
    [circuit.points],
  );
  const top = topPush(circuit);
  const s = live.current;
  const list = warnings(circuit, s, sol);
  const sources = circuit.parts.filter((p) => isSource(p) && !p.removed);
  const powered = sources.some((p) => p.on !== false);
  s.probe =
    mode === "V" && probes.red && probes.black
      ? [probes.red, probes.black]
      : undefined;
  const shownSol: Solution = { ...sol, v: { ...sol.v, ...smooth.current } };
  const reading = meter(
    circuit,
    s,
    mode === "V" ? shownSol : sol,
    probes.red,
    probes.black,
    mode,
  );
  const current = chosen
    ? circuit.parts.find((p) => p.id === chosen)
    : undefined;
  const report = useRef(onState);
  report.current = onState;
  useEffect(() => {
    report.current?.({
      circuit,
      live: s,
      sol,
      reading: {
        text: reading.text,
        value: reading.value,
        mode,
        touching: !!(probes.red && probes.black),
      },
    });
  });

  // Probe dragging.
  const svg = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<"red" | "black" | null>(null);
  const toSvg = (e: PointerEvent): XY => {
    const m = svg.current?.getScreenCTM();
    if (!m) return [0, 0];
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };
  const nearest = ([x, y]: XY) => {
    let best: Point | null = null,
      d = 34;
    for (const p of circuit.points) {
      const e = Math.hypot(p.x - x, p.y - y);
      if (e < d) [best, d] = [p, e];
    }
    return best as Point | null;
  };
  const meterBox = { x: W - 150, y: H - 116, w: 138, h: 104 };
  const jack = (which: "red" | "black"): XY => [
    meterBox.x + (which === "red" ? 40 : 98),
    meterBox.y + meterBox.h - 14,
  ];
  const tip = (which: "red" | "black"): XY => {
    const xy = which === "red" ? probes.redXY : probes.blackXY;
    const at = probes[which];
    if (drag !== which && at && points.get(at)) {
      const p = points.get(at)!;
      return which === "red" ? [p.x - 12, p.y + 12] : [p.x + 12, p.y + 12];
    }
    if (xy) return xy;
    return [meterBox.x + (which === "red" ? 30 : 108), meterBox.y - 34];
  };
  const startDrag = (which: "red" | "black") => (e: PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    setDrag(which);
  };
  const moveDrag = (e: PointerEvent) => {
    if (!drag) return;
    const xy = toSvg(e);
    setProbes((p) => ({ ...p, [drag + "XY"]: xy }));
  };
  const endDrag = (e: PointerEvent) => {
    if (!drag) return;
    const xy = toSvg(e),
      hit = nearest(xy);
    setProbes((p) => ({ ...p, [drag]: hit?.id ?? null, [drag + "XY"]: xy }));
    setDrag(null);
  };

  const currentOf = (key: string) => () => {
    const x = solRef.current;
    if (key.endsWith("#w")) return x.iw[key.slice(0, -2)] ?? 0;
    if (key.endsWith("#b")) return x.i[key.slice(0, -2) + "#2"] ?? 0;
    if (key.endsWith("#a")) return x.i[key.slice(0, -2)] ?? 0;
    return x.i[key] ?? 0;
  };
  const dotRef = (key: string) => (el: SVGPathElement | null) => {
    if (el)
      dots.current.set(key, {
        el,
        amps: currentOf(key),
        off: dots.current.get(key)?.off ?? 0,
      });
    else dots.current.delete(key);
  };

  // A relay contact is drawn as the coil holds it, not as it was set.
  const shapes = circuit.parts.map((p) => ({
    p: p.by ? { ...p, closed: relayClosed(circuit, p, s) } : p,
    sh: shape(p, points),
  }));
  const v = (id: string) => shownSol.v[id] ?? 0;
  const amps = (p: Part) => sol.i[p.id] ?? 0;
  const brightness = (p: Part) =>
    s.damage[p.id] || p.removed
      ? 0
      : Math.min(
          1,
          Math.sqrt(Math.max(0, (p.reversed ? -1 : 1) * amps(p)) / 0.02),
        );

  return (
    <section className="livebench" aria-label={title}>
      <div className="lb-toolbar">
        <h3>{title}</h3>
        <div className="lb-tools">
          {sources.length > 0 && !locked && (
            <button
              className={"lb-tool " + (powered ? "on" : "")}
              aria-pressed={powered}
              title={
                powered
                  ? "Tap to switch the power off"
                  : "Tap to switch the power on"
              }
              onClick={() =>
                edit({
                  ...circuit,
                  parts: circuit.parts.map((p) =>
                    isSource(p) ? { ...p, on: !powered } : p,
                  ),
                })
              }
            >
              <Power aria-hidden /> {powered ? "Power: on" : "Power: off"}
            </button>
          )}
          {dynamicParts(circuit) && (
            <button
              className="lb-tool"
              onClick={() => setPaused(!paused)}
              aria-pressed={paused}
            >
              {paused ? <Play aria-hidden /> : <Pause aria-hidden />}{" "}
              {paused ? "Play" : "Pause"}
            </button>
          )}
          {!locked && (
            <button className="lb-tool" onClick={reset}>
              <RotateCcw aria-hidden /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="lb-warnings" aria-live="polite">
        {list.slice(0, 3).map((w, i) => (
          <button
            key={i}
            className={"lb-warning " + w.level}
            onClick={() => w.id && select(w.id)}
          >
            {w.text}
          </button>
        ))}
      </div>

      <svg
        ref={svg}
        className={"circuit lb-stage" + (drag ? " dragging" : "")}
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label="Circuit. Colors show voltage, moving dots show current."
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClick={(e) => e.target === svg.current && select(null)}
      >
        <defs>
          {Object.entries(glowColor).map(([name, color]) => (
            <radialGradient key={name} id={"glow-" + name}>
              <stop offset="0" stopColor={color} stopOpacity="0.95" />
              <stop offset="0.35" stopColor={color} stopOpacity="0.45" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </radialGradient>
          ))}
          <radialGradient id="heat">
            <stop offset="0" stopColor="#ff7a1a" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ff3b1a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Leads, colored by push at each end */}
        {shapes.map(({ p, sh }) => {
          const gone = p.removed || s.damage[p.id] === "open";
          const cls =
            "lb-lead" + (p.strip ? " strip" : "") + (gone ? " gone" : "");
          return (
            <g key={p.id}>
              <path
                className={cls}
                d={pathD(sh.first)}
                stroke={gone ? undefined : pushColor(v(p.a), top)}
              />
              <path
                className={cls}
                d={pathD(sh.second)}
                stroke={gone ? undefined : pushColor(v(p.b), top)}
              />
              {(p.kind === "pot" || p.kind === "mosfet") &&
                p.w &&
                points.get(p.w) && (
                  <path
                    className="lb-lead"
                    d={pathD([
                      [points.get(p.w)!.x, points.get(p.w)!.y],
                      [sh.at[0], sh.at[1] - 12],
                    ])}
                    stroke={pushColor(v(p.w), top)}
                  />
                )}
            </g>
          );
        })}

        {/* Flow dots */}
        <g className={"lb-dots" + (reduced ? " still" : "")} aria-hidden>
          {shapes.map(({ p, sh }) => {
            if (p.removed || s.damage[p.id] === "open") return null;
            if (p.kind === "pot") {
              const w = p.w && points.get(p.w);
              return (
                <g key={p.id}>
                  <path
                    ref={dotRef(p.id + "#a")}
                    d={pathD(sh.first)}
                    className={Math.abs(sol.i[p.id] ?? 0) < 2e-5 ? "idle" : ""}
                  />
                  <path
                    ref={dotRef(p.id + "#b")}
                    d={pathD(sh.second)}
                    className={
                      Math.abs(sol.i[p.id + "#2"] ?? 0) < 2e-5 ? "idle" : ""
                    }
                  />
                  {w && (
                    <path
                      ref={dotRef(p.id + "#w")}
                      d={pathD([
                        [w.x, w.y],
                        [sh.at[0], sh.at[1] - 12],
                      ])}
                      className={
                        Math.abs(sol.iw[p.id] ?? 0) < 2e-5 ? "idle" : ""
                      }
                    />
                  )}
                </g>
              );
            }
            const idle = Math.abs(amps(p)) < 2e-5;
            return (
              <path
                key={p.id}
                ref={dotRef(p.id)}
                d={pathD(sh.line)}
                className={idle ? "idle" : ""}
              />
            );
          })}
        </g>
        {reduced &&
          shapes.map(({ p, sh }) =>
            Math.abs(amps(p)) >= 2e-5 && !p.removed && !s.damage[p.id] ? (
              <path
                key={"arrow-" + p.id}
                className="lb-arrow"
                d="M-6 -6 L4 0 L-6 6"
                transform={`translate(${(sh.first[sh.first.length - 2][0] + sh.at[0]) / 2} ${(sh.first[sh.first.length - 2][1] + sh.at[1]) / 2}) rotate(${sh.angle + (amps(p) < 0 ? 180 : 0)})`}
              />
            ) : null,
          )}

        {/* LED glow sits under the bodies */}
        {shapes.map(({ p, sh }) =>
          p.kind === "led" && brightness(p) > 0.02 ? (
            <circle
              key={"glow-" + p.id}
              cx={sh.at[0]}
              cy={sh.at[1]}
              r={16 + 34 * brightness(p)}
              fill={`url(#glow-${p.color ?? "red"})`}
              opacity={brightness(p)}
            />
          ) : null,
        )}

        {/* Part bodies */}
        {shapes.map(({ p, sh }) => (
          <Body
            key={p.id}
            p={p}
            at={sh.at}
            angle={sh.angle}
            live={s}
            sol={sol}
            reduced={reduced}
            lit={brightness(p)}
            chosen={chosen === p.id}
            blind={!!blind}
            onPick={() => {
              select(chosen === p.id ? null : p.id);
            }}
            onToggle={
              !locked && p.kind === "switch" && !p.pulse && !p.by
                ? () => edit(change(circuit, p.id, { closed: !p.closed }))
                : undefined
            }
            rotor={(el) => {
              if (el)
                rotors.current.set(p.id, {
                  el,
                  angle: rotors.current.get(p.id)?.angle ?? 0,
                });
              else rotors.current.delete(p.id);
            }}
          />
        ))}

        {/* Relay linkage: the coil moves the switch */}
        {shapes
          .filter(({ p }) => p.kind === "switch" && p.by)
          .map(({ p, sh }) => {
            const coil = shapes.find((q) => q.p.id === p.by);
            return coil ? (
              <path
                key={"link-" + p.id}
                className="lb-link"
                d={pathD([sh.at, coil.sh.at])}
              />
            ) : null;
          })}

        {/* Points */}
        {circuit.points.map((pt) => (
          <g key={pt.id} className="lb-point">
            <title>
              {(pt.label ? pt.label + ": " : "") + marks.joint.does}
            </title>
            <circle cx={pt.x} cy={pt.y} r="6" fill={pushColor(v(pt.id), top)} />
          </g>
        ))}

        {/* Probe leads first, so the meter body sits over them and they
            never cross its readout or mode label. */}
        {(["black", "red"] as const).map((which) => {
          const [x, y] = tip(which),
            [jx, jy] = jack(which);
          return (
            <g key={which} className={"lb-probe " + which}>
              <title>{marks[which].name + ": " + marks[which].does}</title>
              <path
                d={`M${jx} ${jy} Q${(jx + x) / 2} ${Math.max(jy, y) + 60} ${x} ${y}`}
              />
              <circle
                className="hit"
                cx={x}
                cy={y}
                r="24"
                onPointerDown={startDrag(which)}
              />
              <circle className="tip" cx={x} cy={y} r="10" />
            </g>
          );
        })}

        {/* Meter and probes */}
        <g className="lb-meter" aria-hidden>
          <rect
            x={meterBox.x}
            y={meterBox.y}
            width={meterBox.w}
            height={meterBox.h}
            rx="12"
          />
          <rect
            className="screen"
            x={meterBox.x + 10}
            y={meterBox.y + 10}
            width={meterBox.w - 20}
            height="44"
            rx="5"
          />
          <text
            className="value"
            x={meterBox.x + meterBox.w - 16}
            y={meterBox.y + 41}
            textAnchor="end"
          >
            {blind ? "? ? ?" : reading.text}
          </text>
          <text className="mode" x={meterBox.x + 14} y={meterBox.y + 72}>
            {mode === "V" ? "DC volts" : mode === "Ω" ? "Ohms" : "Diode test"}
          </text>
          <circle
            cx={jack("red")[0]}
            cy={jack("red")[1]}
            r="6"
            fill="#d0342c"
          />
          <circle
            cx={jack("black")[0]}
            cy={jack("black")[1]}
            r="6"
            fill="#111"
            stroke="#666"
          />
        </g>

        {/* Point names go over the probe leads, with a halo, so a lead
            never hides one. */}
        <g className="lb-pointnames" aria-hidden>
          {circuit.points
            .filter((pt) => pt.label)
            .map((pt) => (
              <text key={pt.id} x={pt.x} y={pt.y - 14} textAnchor="middle">
                {pt.label}
              </text>
            ))}
        </g>
      </svg>

      <div className="lb-meterbar">
        <div className="lb-switch" role="group" aria-label="Meter mode">
          {(["V", "Ω", "diode"] as Mode[]).map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {m === "V" ? "Volts" : m === "Ω" ? "Ohms" : "Diode"}
            </button>
          ))}
        </div>
        {(["red", "black"] as const).map((which) => (
          <label key={which} className={"lb-probeselect " + which}>
            <span>{which === "red" ? "Red probe" : "Black probe"}</span>
            <select
              value={probes[which] ?? ""}
              onChange={(e) =>
                setProbes((p) => ({
                  ...p,
                  [which]: e.target.value || null,
                  [which + "XY"]: undefined,
                }))
              }
            >
              <option value="">Not touching</option>
              {circuit.points.map((pt) => (
                <option key={pt.id} value={pt.id}>
                  {pointName(pt)}
                </option>
              ))}
            </select>
          </label>
        ))}
        <output className="lb-reading" aria-live="polite">
          {blind ? "Hidden until you record" : reading.text}
          {reading.note && !blind && <small>{reading.note}</small>}
        </output>
      </div>

      <div className="lb-legend" aria-hidden>
        <span className="bar" />
        <span>0 V</span>
        <span className="grow">voltage</span>
        <span>{+top.toFixed(1)} V</span>
        <span className="dotkey">
          {reduced ? "Arrows show current" : "Dot speed shows current"}
        </span>
      </div>

      <SymbolKey
        circuit={circuit}
        reduced={reduced}
        meter
        pick={(kind) => {
          const first = circuit.parts.find(
            (q) =>
              (q.needs ? "board" : q.kind) === kind && !q.strip && !q.removed,
          );
          if (first) select(first.id);
        }}
      />

      {current && (
        <PartPanel
          key={current.id}
          p={current}
          circuit={circuit}
          live={s}
          sol={sol}
          blind={!!blind}
          locked={!!locked || !!inspect}
          edit={edit}
          repair={() => {
            delete s.damage[current.id];
            delete s.fuse[current.id];
            s.heat[current.id] = 0;
            edit({ ...circuit });
          }}
          close={() => select(null)}
        />
      )}
    </section>
  );
}

function Body({
  p,
  at,
  angle,
  live,
  sol,
  reduced,
  lit,
  chosen,
  blind,
  onPick,
  onToggle,
  rotor,
}: {
  p: Part;
  at: XY;
  angle: number;
  live: Live;
  sol: Solution;
  reduced: boolean;
  lit: number;
  chosen: boolean;
  blind: boolean;
  onPick: () => void;
  onToggle?: () => void;
  rotor: (el: SVGGElement | null) => void;
}) {
  const heat = live.heat[p.id] ?? 0,
    damage = live.damage[p.id];
  const upright = p.kind === "supply" || p.kind === "motor" || p.kind === "ldr";
  const across = (sol.v[p.a] ?? 0) - (sol.v[p.b] ?? 0);
  const flow = sol.i[p.id] ?? 0;
  const label =
    (p.label || kindName[p.kind]) +
    (blind
      ? ""
      : ". Voltage across " + volts(across) + ", current " + formatAmps(flow)) +
    ". " +
    heatWord(heat, !!damage) +
    (p.removed ? ". Removed" : "");
  if (p.kind === "wire" && p.strip && !chosen)
    return (
      <g
        className="lb-body wire"
        role="button"
        tabIndex={-1}
        aria-label={label}
        onClick={onPick}
      >
        <rect
          className="hitline"
          x={at[0] - 20}
          y={at[1] - 14}
          width="40"
          height="28"
        />
      </g>
    );
  const glow = Math.max(0, Math.min(0.9, (heat - WARM * 0.6) / 1.4));
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick();
    }
  };
  return (
    <g
      className={
        "lb-body " +
        p.kind +
        (chosen ? " chosen" : "") +
        (p.removed ? " removed" : "") +
        (damage ? " burnt" : "")
      }
      transform={`translate(${at[0]} ${at[1]})`}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={chosen}
      onClick={(e) => {
        e.stopPropagation();
        if (onToggle) onToggle();
        if (!onToggle || !chosen) onPick();
      }}
      onKeyDown={keys}
    >
      <title>
        {shortName(p.kind, p.color) + ": " + (meaning[p.kind]?.does ?? "")}
      </title>
      {glow > 0 && (
        <circle r={26 + 18 * glow} fill="url(#heat)" opacity={glow} />
      )}
      <g transform={upright ? undefined : `rotate(${angle})`}>
        <rect className="hit" x="-32" y="-26" width="64" height="52" rx="10" />
        {chosen && (
          <rect
            className="ring"
            x="-34"
            y="-28"
            width="68"
            height="56"
            rx="12"
          />
        )}
        <Symbol p={p} live={live} lit={lit} rotor={rotor} heat={heat} />
      </g>
      {heat >= HOT && !damage && (
        <text className="lb-hot" y="-34" textAnchor="middle">
          hot
        </text>
      )}
      {damage && (
        <g className="lb-char">
          <path d="M-9 -12 L-2 -2 L-7 3 L3 12" />
          <text y="-34" textAnchor="middle">
            {p.kind === "fuse" ? "blown" : "burnt"}
          </text>
        </g>
      )}
      {heat >= SMOKE && (
        <g className={"lb-smoke" + (reduced ? " still" : "")} aria-hidden>
          <circle cx="-6" cy="-24" r="7" />
          <circle cx="5" cy="-30" r="9" />
          <circle cx="-2" cy="-38" r="6" />
        </g>
      )}
      <ValueTag p={p} upright={upright} angle={angle} />
    </g>
  );
}

// Every part says what it is under its drawing: the value (if it has one)
// and its plain name, so a triangle or a circle is never a guess.
function ValueTag({
  p,
  upright,
  angle,
}: {
  p: Part;
  upright: boolean;
  angle: number;
}) {
  if (p.strip || (p.kind === "wire" && p.label !== "Short")) return null;
  const value = p.needs
    ? "needs " + p.needs + " V"
    : p.kind === "resistor"
      ? ohmsText(p.ohms ?? 1000)
      : p.kind === "battery"
        ? (p.volts ?? 9) + " V"
        : p.kind === "capacitor"
          ? faradsText(p.farads ?? 1e-4)
          : p.kind === "fuse"
            ? (p.amps ?? 1) + " A"
            : p.kind === "pot"
              ? Math.round((p.position ?? 0.5) * 100) + "%"
              : p.kind === "switch" && p.pulse
                ? Math.round(p.pulse.duty * 100) + "% on"
                : p.kind === "switch"
                  ? p.closed
                    ? "closed"
                    : "open"
                  : "";
  const base = shortName(p.kind, p.color),
    own = p.label && p.label !== kindName[p.kind] ? p.label : "",
    // A load modelled as a resistor (a board, a module) or a pin modelled as
    // a battery goes by its own name, not its stand-in's.
    stand = !!own && (!!p.needs || (p.kind === "battery" && /pin|gpio|usb/i.test(own))),
    name = !own
      ? p.needs
        ? "Module"
        : base
      : stand
        ? own
        : own.toLowerCase().includes(base.split(" ").pop()!.toLowerCase())
        ? own
        : base + " (" + own + ")";
  const vertical =
    !upright && Math.abs(Math.sin((angle * Math.PI) / 180)) > 0.7;
  const x = vertical ? 32 : 0,
    y = vertical ? (value ? -2 : 5) : upright ? 46 : 32,
    anchor = vertical ? "start" : "middle";
  return (
    <g className="lb-label" aria-hidden>
      {value && (
        <text className="lb-tag" x={x} y={y} textAnchor={anchor}>
          {value}
        </text>
      )}
      <text
        className="lb-name"
        x={x}
        y={value ? y + 17 : y}
        textAnchor={anchor}
      >
        {name}
      </text>
    </g>
  );
}

function Symbol({
  p,
  live,
  lit,
  rotor,
  heat,
}: {
  p: Part;
  live: Live;
  lit: number;
  rotor: (el: SVGGElement | null) => void;
  heat: number;
}) {
  const damage = live.damage[p.id];
  const hotStroke = heat >= HOT ? "#ff7a3a" : undefined;
  switch (p.kind) {
    case "wire":
      return p.label === "Short" ? (
        <path className="lb-short" d="M-14 -6 L-4 6 L4 -6 L14 6" />
      ) : null;
    case "resistor":
      if (p.needs)
        return (
          <g>
            <rect
              className="lb-board"
              x="-26"
              y="-16"
              width="52"
              height="32"
              rx="4"
              stroke={hotStroke}
            />
            <rect
              className="lb-chip"
              x="-9"
              y="-8"
              width="18"
              height="16"
              rx="2"
            />
            {[-12, -4, 4, 12].map((x) => (
              <path
                key={x}
                className="lb-pin"
                d={`M${x} -16 v-4 M${x} 16 v4`}
              />
            ))}
          </g>
        );
    // falls through
    case "pot": {
      const b = bands(p.ohms ?? (p.kind === "pot" ? 10000 : 1000));
      return (
        <g>
          <rect
            className={"lb-resistor" + (p.kind === "pot" ? " pot" : "")}
            x="-24"
            y="-8"
            width="48"
            height="16"
            rx="7"
            stroke={hotStroke}
          />
          {p.kind === "resistor" &&
            !damage &&
            [-14, -7, 0, 13].map((x, i) => (
              <rect key={i} x={x} y="-8" width="4" height="16" fill={b[i]} />
            ))}
          {p.kind === "pot" && (
            <path className="lb-wiper" d="M0 -22 L0 -10 M-5 -15 L0 -9 L5 -15" />
          )}
        </g>
      );
    }
    case "ldr":
      return (
        <g>
          <circle className="lb-ldr" r="20" />
          <path
            className="lb-zig"
            d="M-13 0 L-9 -6 L-4 6 L1 -6 L6 6 L10 -6 L13 0"
          />
          <path
            className="lb-light"
            d="M-30 -30 L-18 -18 M-22 -18 L-18 -18 L-18 -22 M-20 -36 L-8 -24 M-12 -24 L-8 -24 L-8 -28"
            opacity={0.3 + 0.7 * (p.light ?? 0.5)}
          />
          <text className="lb-small" y="38" textAnchor="middle">
            {ohmsText(Math.round(ldrOhms(p.light)))}
          </text>
        </g>
      );
    case "led":
    case "diode": {
      const fill =
        p.kind === "led"
          ? damage
            ? "#3a3a3a"
            : lit > 0.05
              ? glowColor[p.color ?? "red"]
              : "#5b2a2a"
          : "#1d1f22";
      const flip = p.reversed ? "scale(-1 1)" : undefined;
      return (
        <g transform={flip}>
          <path
            className="lb-diode"
            d="M-11 -12 L-11 12 L11 0 Z"
            fill={
              p.kind === "led" && !damage
                ? lit > 0.05
                  ? fill
                  : ledOff(p.color)
                : fill
            }
            stroke={hotStroke}
          />
          <path className="lb-bar" d="M12 -12 L12 12" />
          {p.kind === "led" && (
            <path
              className="lb-rays"
              d="M0 -16 L8 -26 M5 -26 L8 -26 L8 -23 M8 -12 L16 -22 M13 -22 L16 -22 L16 -19"
            />
          )}
        </g>
      );
    }
    case "switch": {
      const closed = damage === "short" ? true : p.pulse ? false : !!p.closed;
      return (
        <g>
          <circle className="lb-contact" cx="-18" cy="0" r="4" />
          <circle className="lb-contact" cx="18" cy="0" r="4" />
          <path
            className="lb-lever"
            d={closed ? "M-18 0 L18 0" : "M-18 0 L14 -18"}
          />
          {p.pulse && (
            <path
              className="lb-pulse"
              d="M-16 14 h6 v-8 h6 v8 h6 v-8 h6 v8 h4"
            />
          )}
        </g>
      );
    }
    case "mosfet": {
      const open = (live.vj[p.id] ?? 0) > (p.vth ?? 1.6) + 0.3;
      return (
        <g>
          <rect
            className="lb-mosfet"
            x="-22"
            y="-12"
            width="44"
            height="24"
            rx="6"
            stroke={hotStroke}
          />
          <path
            className={"lb-channel" + (open || damage ? " open" : "")}
            d="M-16 0 H16"
          />
          <path className="lb-gate" d="M-10 -6 H10" />
          <text className="lb-tiny" x="-15" y="-15" textAnchor="middle">
            D
          </text>
          <text className="lb-tiny" x="15" y="-15" textAnchor="middle">
            S
          </text>
        </g>
      );
    }
    case "coil":
      return (
        <g>
          <rect
            className="lb-coilbox"
            x="-24"
            y="-12"
            width="48"
            height="24"
            rx="6"
            stroke={hotStroke}
          />
          <path
            className="lb-coil"
            d="M-18 4 q4.5 -16 9 0 q4.5 -16 9 0 q4.5 -16 9 0 q4.5 -16 9 0"
          />
        </g>
      );
    case "motor":
      return (
        <g>
          <circle className="lb-motor" r="22" stroke={hotStroke} />
          <g ref={rotor}>
            <path className="lb-rotor" d="M0 -15 L0 15 M-15 0 L15 0" />
          </g>
          <text className="lb-m" y="6" textAnchor="middle">
            M
          </text>
          {p.jammed && (
            <path className="lb-jam" d="M-26 -26 L26 26 M26 -26 L-26 26" />
          )}
        </g>
      );
    case "capacitor": {
      const charge = Math.min(
        1,
        Math.abs(live.cap[p.id] ?? 0) / Math.max(1, p.rated ?? 16),
      );
      return (
        <g>
          <rect
            className="lb-charge"
            x="-4"
            y={-16}
            width="8"
            height="32"
            opacity={0.15 + 0.85 * charge}
          />
          <path className="lb-plate" d="M-5 -16 L-5 16" />
          <path
            className="lb-plate"
            d={p.polarized ? "M9 -16 Q4 0 9 16" : "M5 -16 L5 16"}
          />
          {p.polarized && (
            <text
              className="lb-small"
              x={p.reversed ? 14 : -16}
              y="-18"
              textAnchor="middle"
            >
              +
            </text>
          )}
        </g>
      );
    }
    case "fuse":
      return (
        <g>
          <rect
            className="lb-fuse"
            x="-20"
            y="-8"
            width="40"
            height="16"
            rx="4"
          />
          <path
            className="lb-fusewire"
            d={damage ? "M-20 0 L-4 0 M4 0 L20 0" : "M-20 0 L20 0"}
          />
        </g>
      );
    case "battery": {
      const off = p.on === false;
      const flip = p.reversed ? "scale(-1 1)" : undefined;
      return (
        <g transform={flip} opacity={off ? 0.45 : 1}>
          <rect
            className="lb-cell"
            x="-18"
            y="-20"
            width="36"
            height="40"
            rx="5"
          />
          <path className="lb-plus" d="M-7 -14 L-7 14" />
          <path className="lb-minus" d="M5 -8 L5 8" />
          <text className="lb-small" x="-11" y="-24" textAnchor="middle">
            +
          </text>
        </g>
      );
    }
    case "supply": {
      const off = p.on === false,
        cc = live.cc[p.id];
      return (
        <g opacity={off ? 0.55 : 1}>
          <rect
            className="lb-supply"
            x="-34"
            y="-28"
            width="68"
            height="56"
            rx="7"
          />
          <text className="lb-supplytext" x="0" y="-8" textAnchor="middle">
            {(p.volts ?? 5).toFixed(1)} V
          </text>
          <text className="lb-supplytext" x="0" y="10" textAnchor="middle">
            ≤ {formatAmps(p.limit ?? 1)}
          </text>
          <circle
            cx="-22"
            cy="20"
            r="3.5"
            fill={off ? "#333" : cc ? "#ff453a" : "#3a3a3a"}
          />
          <circle
            cx="22"
            cy="20"
            r="3.5"
            fill={off ? "#333" : !cc ? "#30d158" : "#3a3a3a"}
          />
          <text className="lb-tiny" x="-22" y="-16" textAnchor="middle">
            {cc ? "CC" : ""}
          </text>
        </g>
      );
    }
  }
}
const ledOff = (c = "red") =>
  ({
    red: "#5a2323",
    yellow: "#5a5020",
    green: "#22492b",
    blue: "#1f3058",
    white: "#4a4d55",
  })[c];

function PartPanel({
  p,
  circuit,
  live,
  sol,
  blind,
  locked,
  edit,
  repair,
  close,
}: {
  p: Part;
  circuit: Circuit;
  live: Live;
  sol: Solution;
  blind: boolean;
  locked: boolean;
  edit: (c: Circuit) => void;
  repair: () => void;
  close: () => void;
}) {
  const set = (patch: Partial<Part>) => edit(change(circuit, p.id, patch));
  const across = (sol.v[p.a] ?? 0) - (sol.v[p.b] ?? 0);
  const flow = sol.i[p.id] ?? 0;
  const heat = live.heat[p.id] ?? 0,
    damage = live.damage[p.id];
  const can = !locked && !p.fixed;
  const pick = <T extends number | string>(
    label: string,
    value: T,
    options: readonly T[],
    show: (x: T) => string,
    on: (x: T) => void,
  ) => (
    <label className="lb-field">
      <span>{label}</span>
      <select
        value={String(value)}
        onChange={(e) => on(options.find((o) => String(o) === e.target.value)!)}
      >
        {options.map((o) => (
          <option key={String(o)} value={String(o)}>
            {show(o)}
          </option>
        ))}
      </select>
    </label>
  );
  const slider = (
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    show: string,
    on: (x: number) => void,
  ) => (
    <label className="lb-field wide">
      <span>
        {label} <b>{show}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => on(+e.target.value)}
      />
    </label>
  );
  return (
    <div className="lb-panel">
      <div className="lb-panelhead">
        <h4>
          {p.label && p.label !== kindName[p.kind]
            ? p.label + " · " + kindName[p.kind]
            : kindName[p.kind]}
        </h4>
        <button className="lb-tool" onClick={close}>
          Done
        </button>
      </div>
      {meaning[p.needs ? "board" : p.kind] && (
        <p className="lb-means">
          {meaning[p.needs ? "board" : p.kind].look}{" "}
          {meaning[p.needs ? "board" : p.kind].does}
        </p>
      )}
      <dl className="lb-readings">
        <div>
          <dt>Push across</dt>
          <dd>{blind ? "?" : volts(Math.abs(across))}</dd>
        </div>
        <div>
          <dt>Flow</dt>
          <dd>
            {blind
              ? "?"
              : formatAmps(
                  p.kind === "motor" || isSource(p) ? Math.abs(flow) : flow,
                )}
          </dd>
        </div>
        <div>
          <dt>Heat</dt>
          <dd className={heat >= HOT || damage ? "hot" : ""}>
            {heatWord(heat, !!damage)}
          </dd>
        </div>
        {p.kind === "motor" && (
          <div>
            <dt>Speed</dt>
            <dd>
              {Math.round(((live.spin[p.id] ?? 0) * 60) / (2 * Math.PI))} rpm
            </dd>
          </div>
        )}
        {p.kind === "capacitor" && (
          <div>
            <dt>Stored voltage</dt>
            <dd>{blind ? "?" : volts(live.cap[p.id] ?? 0)}</dd>
          </div>
        )}
      </dl>
      {damage && can && (
        <button className="lb-action" onClick={repair}>
          Fit a new {p.kind === "fuse" ? "fuse" : "one"}
        </button>
      )}
      {can && !damage && (
        <div className="lb-controls">
          {p.kind === "battery" &&
            pick(
              "Voltage",
              p.volts ?? 9,
              BATTERY,
              (x) => x + " V",
              (x) =>
                set({ volts: x, internal: x >= 9 ? 1.7 : 0.1 * (x / 1.5) }),
            )}
          {p.kind === "supply" && (
            <>
              {slider(
                "Voltage",
                p.volts ?? 5,
                0,
                30,
                0.1,
                (p.volts ?? 5).toFixed(1) + " V",
                (x) => set({ volts: x }),
              )}
              {pick("Current limit", p.limit ?? 1, LIMITS, formatAmps, (x) =>
                set({ limit: x }),
              )}
            </>
          )}
          {isSource(p) && (
            <button
              className="lb-action"
              aria-pressed={p.on !== false}
              onClick={() => set({ on: p.on === false })}
            >
              {p.on === false ? "Switch on" : "Switch off"}
            </button>
          )}
          {p.kind === "resistor" && (
            <>
              {pick("Value", p.ohms ?? 1000, RESISTORS, ohmsText, (x) =>
                set({ ohms: x }),
              )}
              {pick(
                "Size",
                p.watts ?? 0.25,
                WATTS,
                (x) => x + " W",
                (x) => set({ watts: x }),
              )}
            </>
          )}
          {p.kind === "pot" &&
            slider(
              "Turn the knob",
              Math.round((p.position ?? 0.5) * 100),
              0,
              100,
              1,
              Math.round((p.position ?? 0.5) * 100) + "%",
              (x) => set({ position: x / 100 }),
            )}
          {p.kind === "ldr" &&
            slider(
              "Light",
              Math.round((p.light ?? 0.5) * 100),
              0,
              100,
              1,
              (p.light ?? 0.5) > 0.75
                ? "bright"
                : (p.light ?? 0.5) < 0.3
                  ? "dark"
                  : "dim",
              (x) => set({ light: x / 100 }),
            )}
          {p.kind === "led" &&
            pick(
              "Color",
              p.color ?? "red",
              LED_COLORS,
              (x) => x,
              (x) => set({ color: x, vf: undefined, vfAt: undefined }),
            )}
          {p.kind === "mosfet" &&
            pick(
              "Type",
              (p.vth ?? 1.6) < 2.5 ? "logic" : "standard",
              ["logic", "standard"],
              (x) =>
                x === "logic"
                  ? "Logic-level (opens by 2 V)"
                  : "Standard (needs about 5 V)",
              (x) => set({ vth: x === "logic" ? 1.6 : 3 }),
            )}
          {p.kind === "switch" && p.by && (
            <p className="lb-means">
              The relay coil moves this switch. Power the coil to close it.
            </p>
          )}
          {p.kind === "switch" && !p.pulse && !p.by && (
            <button
              className="lb-action"
              onClick={() => set({ closed: !p.closed })}
            >
              {p.closed ? "Open the switch" : "Close the switch"}
            </button>
          )}
          {p.kind === "switch" && p.pulse && (
            <>
              {slider(
                "Time on",
                Math.round(p.pulse.duty * 100),
                0,
                100,
                5,
                Math.round(p.pulse.duty * 100) + "%",
                (x) => set({ pulse: { ...p.pulse!, duty: x / 100 } }),
              )}
              {pick(
                "Speed",
                p.pulse.hz,
                [1, 4, 100] as const,
                (x) => (x === 100 ? "100 per second" : x + " per second"),
                (x) => set({ pulse: { ...p.pulse!, hz: x } }),
              )}
            </>
          )}
          {p.kind === "motor" && (
            <button
              className="lb-action"
              aria-pressed={!!p.jammed}
              onClick={() => set({ jammed: !p.jammed })}
            >
              {p.jammed ? "Let the shaft go" : "Hold the shaft"}
            </button>
          )}
          {p.kind === "capacitor" && (
            <>
              {pick("Size", p.farads ?? 1e-4, FARADS, faradsText, (x) =>
                set({ farads: x }),
              )}
              {pick(
                "Rated for",
                p.rated ?? 16,
                RATED,
                (x) => x + " V",
                (x) => set({ rated: x }),
              )}
            </>
          )}
          {p.kind === "fuse" &&
            pick(
              "Rating",
              p.amps ?? 1,
              FUSES,
              (x) => x + " A",
              (x) => set({ amps: x }),
            )}
          {polarized(p) && (
            <button
              className="lb-action"
              onClick={() => set({ reversed: !p.reversed })}
            >
              Turn it around
            </button>
          )}
          {p.kind === "wire" ? (
            <>
              <button
                className="lb-action"
                onClick={() => set({ removed: !p.removed })}
              >
                {p.removed ? "Reconnect the wire" : "Cut the wire"}
              </button>
              {insertable.map((k) => (
                <button
                  key={k}
                  className="lb-action subtle"
                  onClick={() => edit(insertInto(circuit, p.id, k))}
                >
                  Put {article(k)} here
                </button>
              ))}
            </>
          ) : (
            <>
              <button
                className="lb-action"
                onClick={() => set({ removed: !p.removed })}
              >
                {p.removed ? "Put it back" : "Take it out"}
              </button>
              {addable.map((k) => (
                <button
                  key={k}
                  className="lb-action subtle"
                  onClick={() => edit(addAcross(circuit, p.id, k, sol))}
                >
                  {k === "wire"
                    ? "Short it with a wire"
                    : "Add " + article(k) + " across"}
                </button>
              ))}
            </>
          )}
        </div>
      )}
      {p.kind === "motor" && !blind && (
        <p className="lb-note">
          Stall current here is about{" "}
          {formatAmps(
            Math.abs(((sol.v[p.a] ?? 0) - (sol.v[p.b] ?? 0)) / MOTOR.ra) || 0,
          )}{" "}
          if you hold the shaft.
        </p>
      )}
    </div>
  );
}

// "What the symbols mean": one row per kind of mark on this bench, drawn
// with the same symbol the stage uses. Tap a row to select that part.
function SymbolKey({
  circuit,
  reduced,
  meter,
  pick,
}: {
  circuit: Circuit;
  reduced: boolean;
  meter: boolean;
  pick: (kind: string) => void;
}) {
  const keyOf = (p: Part) => (p.needs ? "board" : p.kind);
  const kinds = [
    ...new Set(
      circuit.parts
        .filter((p) => !p.strip && (p.kind !== "wire" || p.label === "Short"))
        .map(keyOf),
    ),
  ];
  const sample = (kind: string): Part =>
    circuit.parts.find((p) => keyOf(p) === kind && !p.strip) ?? {
      id: "key-" + kind,
      kind: kind as Part["kind"],
      a: "",
      b: "",
    };
  const live = freshKeyLive();
  const extra = [
    "joint",
    reduced ? "arrows" : "flow",
    "push",
    ...(meter ? ["red", "black"] : []),
    "hot",
  ];
  return (
    <details className="lb-key">
      <summary>What the symbols mean</summary>
      <ul>
        {kinds.map((k) => {
          const m = meaning[k];
          const p = { ...sample(k), reversed: false, removed: false };
          return (
            <li key={k}>
              <button className="lb-keyrow" onClick={() => pick(k)}>
                <svg className="circuit lb-keyicon" viewBox="-36 -30 72 60">
                  <Symbol
                    p={p}
                    live={live}
                    lit={k === "led" ? 1 : 0}
                    rotor={() => {}}
                    heat={0}
                  />
                </svg>
                <span>
                  <b>{m.name}</b>
                  <small>{m.look}</small>
                  {m.does}
                </span>
              </button>
            </li>
          );
        })}
        {extra.map((k) => (
          <li key={k}>
            <div className="lb-keyrow">
              <svg className="circuit lb-keyicon" viewBox="-36 -30 72 60">
                <MarkIcon kind={k} />
              </svg>
              <span>
                <b>{marks[k].name}</b>
                <small>{marks[k].look}</small>
                {marks[k].does}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </details>
  );
}

const freshKeyLive = (): Live => ({
  t: 0,
  dtNext: 0,
  heat: {},
  damage: {},
  cap: {},
  coil: {},
  spin: {},
  kick: {},
  fuse: {},
  cc: {},
  vj: {},
});

function MarkIcon({ kind }: { kind: string }) {
  switch (kind) {
    case "joint":
      return (
        <g>
          <path className="lb-keywire" d="M-30 0 H30 M0 0 V24" />
          <circle r="6" fill="#e0a43a" />
        </g>
      );
    case "flow":
      return (
        <path
          className="lb-keywire flow"
          d="M-30 0 H30"
          strokeDasharray="2 10"
          strokeLinecap="round"
        />
      );
    case "arrows":
      return (
        <g>
          <path className="lb-keywire" d="M-30 0 H30" />
          <path className="lb-keyarrow" d="M-6 -7 L4 0 L-6 7" />
        </g>
      );
    case "push":
      return (
        <g>
          <defs>
            <linearGradient id="keypush">
              <stop stopColor="rgb(70,104,160)" />
              <stop offset=".5" stopColor="rgb(232,160,58)" />
              <stop offset="1" stopColor="rgb(255,78,58)" />
            </linearGradient>
          </defs>
          <rect
            x="-30"
            y="-5"
            width="60"
            height="10"
            rx="5"
            fill="url(#keypush)"
          />
        </g>
      );
    case "red":
      return <circle r="10" fill="#d0342c" stroke="#fff" strokeWidth="3" />;
    case "black":
      return <circle r="10" fill="none" stroke="#fff" strokeWidth="3" />;
    case "hot":
      return (
        <g>
          <circle r="22" fill="#ff7a1a" opacity=".35" />
          <rect
            className="lb-resistor"
            x="-20"
            y="-7"
            width="40"
            height="14"
            rx="6"
            stroke="#ff7a3a"
          />
          <path className="lb-crack" d="M-6 -10 L0 -2 L-4 2 L4 10" />
        </g>
      );
  }
  return null;
}
