// Wraps the live bench for a lesson: picks the starting circuit, keeps guided
// experiments locked and hidden until a reading is recorded, and links the
// breadboard view to the same parts.
import { owner } from "./builds.ts";
import { useState } from "react";
import { course } from "./course.ts";
import { board, mapped, withFault } from "./bench.ts";
import { model } from "./learning.ts";
import { type State, type Update } from "./state.ts";
import { BoardView } from "./BoardView.tsx";
import { LiveBench } from "./LiveBench.tsx";
import { fromBoard, lessonCircuit } from "./sim/presets.ts";

export function Bench({
  n,
  s,
  update,
  ask,
  free = false,
  guided: lesson = false,
}: {
  n: number;
  s: State;
  update: Update;
  ask?: (q: string) => void;
  free?: boolean;
  // Shown beside the lesson's bench step: locked and blind until recorded.
  guided?: boolean;
}) {
  const p = s.progress[n - 1],
    c = course[n - 1];
  const [mode, M] = useState(false),
    [setting, S] = useState(0),
    [variant, V] = useState(false),
    [fault, setFault] = useState(false),
    [selected, select] = useState<string | null>(null);
  const guided = !free && lesson && p.step < 4;
  const blind = guided && (!c.virtual || p.step === 0);
  const second = guided ? !!p.index : mode;
  const x = (guided ? p.setting : setting) || 0,
    v = guided ? p.variant : variant;
  const m = c.virtual && guided ? model(n, x, v) : null;
  const toggle = (b: boolean) =>
    guided ? update((z) => (z.progress[n - 1].variant = b)) : V(b);
  const set = (a: number) =>
    guided ? update((z) => (z.progress[n - 1].setting = a)) : S(a);
  const map = mapped(n);
  const column = free ? "A" : owner(s, n)?.build.column;
  let circuit = lessonCircuit(n, {
    guided,
    second,
    setting: c.virtual ? x : undefined,
    variant: v,
  });
  if (map) {
    const layout = board(n, second, column);
    circuit = fromBoard(
      fault ? withFault(layout.paths) : layout.paths,
      layout.contacts,
    );
  }
  const key = [n, second, x, v, fault, guided].join("-");
  return (
    <section className="panel simulator">
      {!guided && c.readings.length > 1 && (
        <div className="row modes">
          <div className="switch">
            {c.readings.map(([title], i) => (
              <button
                key={title}
                aria-pressed={second === !!i}
                onClick={() => M(!!i)}
              >
                {title}
              </button>
            ))}
          </div>
        </div>
      )}
      {circuit && (
        <LiveBench
          key={key}
          circuit={circuit}
          blind={blind}
          locked={guided}
          selected={map ? selected : undefined}
          onSelect={map ? select : undefined}
          title={guided ? c.readings[+second][0] : "Live bench"}
        />
      )}
      {map && (
        <BoardView
          step={guided && p.step < 2 ? 0 : undefined}
          column={column}
          n={n}
          second={second}
          ask={ask}
          practice={free}
          onFault={setFault}
          selected={selected}
          onSelect={select}
        />
      )}
      {m && (
        <div className="instrument">
          {m.modes && (
            <div className="switch">
              {m.modes.map((t, i) => (
                <button
                  key={t}
                  aria-pressed={v === !!i}
                  onClick={() => toggle(!!i)}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
          {
            <label className="range">
              <span>
                {m.label}
                <b>
                  {x} {m.suffix}
                </b>
              </span>
              <input
                type="range"
                min={0}
                max={m.max}
                step={m.step}
                value={x}
                onChange={(e) => set(+e.target.value)}
              />
            </label>
          }
          {blind ? (
            <p>Predict first.</p>
          ) : (
            <div className="readout">
              <span>{m.detail}</span>
              <b>
                {m.value} {m.unit}
              </b>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
