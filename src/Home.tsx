// Home: where to continue and how much is left. Modules: the unit
// tiles, each with its progress and a skip check.
import { useState } from "react";
import {
  ArrowRight,
  CircleCheck,
} from "lucide-react";
import { course } from "./course.ts";
import {
  covered,
  startLessons,
  modules,
  next,
  order,
  type Module,
} from "./curriculum.ts";
import { Scene } from "./Scenes.tsx";
import { complete } from "./state.ts";
import type { Props } from "./Lessons.tsx";
import "./lesson.css";


export function Home({ s, go }: Props) {
  // A retired lesson opened from history never becomes the place to continue.
  const at = order.includes(s.lesson)
    ? s.lesson
    : (order.find((x) => !covered(s, x)) ?? order[0]);
  const n = covered(s, at) ? (next(s, at) ?? at) : at;
  const m = modules.find((x) => x.lessons.includes(n));
  const done = order.filter((x) => covered(s, x)).length;
  const open = order.filter((x) => !covered(s, x));
  const left = open.reduce((t, x) => t + course[x - 1].minutes, 0);
  const leftRequired = open
    .filter((x) => course[x - 1].required || startLessons.includes(x))
    .reduce((t, x) => t + course[x - 1].minutes, 0);
  return (
    <>
      <h1>Electronics Lab</h1>
      <section className="panel pad continue">
        <Scene name={m?.scene ?? "meter"} />
        <div>
          <small>{m ? m.title : "Start here"}</small>
          <h2>{course[n - 1].title}</h2>
          <p>{course[n - 1].aim}</p>
          <button className="primary" onClick={() => go("Learn", n)}>
            Continue <ArrowRight />
          </button>
          <small>
            {done} of {order.length} lessons covered · about {hours(left)} left,{" "}
            {hours(leftRequired)} of it required
          </small>
        </div>
      </section>
    </>
  );
}

// Minutes as "2 h 30 min", "45 min" or "3 h".
export const hours = (min: number) => {
  const h = Math.floor(min / 60),
    m = Math.round(min % 60);
  return h ? h + " h" + (m ? " " + m + " min" : "") : m + " min";
};

function SkipCheck({
  m,
  pass,
  close,
}: {
  m: Module;
  pass: () => void;
  close: () => void;
}) {
  const [i, setI] = useState(0);
  const [miss, setMiss] = useState("");
  const q = m.skip[i];
  const choices = [q[1], q[2], q[3]];
  const start = (m.id + i) % 3;
  return (
    <div
      className="skipcheck"
      role="group"
      aria-label={"Skip check for " + m.title}
    >
      <small>
        Question {i + 1} of {m.skip.length} · all right skips this unit, except
        required lessons
      </small>
      <b>{q[0]}</b>
      <div className="choices">
        {[0, 1, 2].map((k) => {
          const t = choices[(k + start) % 3];
          return (
            <button
              key={t}
              className="answer"
              // One miss ends the attempt: the unit has to be taken.
              disabled={!!miss}
              onClick={() => {
                if (t !== q[1]) return setMiss(q[4]);
                if (i === m.skip.length - 1) return pass();
                setI(i + 1);
              }}
            >
              {t}
            </button>
          );
        })}
      </div>
      {miss && (
        <p className="prior" role="status">
          Not quite: {miss} Take the unit instead.
        </p>
      )}
      <button className="link" onClick={close}>
        {miss ? "Close" : "Cancel"}
      </button>
    </div>
  );
}

const startNotes = [
  "Every measurement you will need, on your own meter",
  "Set volts and a current limit, then prove the limit works",
];

export function Modules({ s, update, go }: Props) {
  const [checking, setChecking] = useState(0);
  return (
    <>
      <h1>Course map</h1>
      <p>
        Two start lessons, then {modules.length} units: from how a circuit works
        to building with AI. Know a unit already? Pass its skip check. Safety
        and soldering lessons stay required.
      </p>
      <div className="starts">
        {startLessons.map((n, i) => (
          <button
            key={n}
            className="item path startcard"
            data-lesson={n}
            onClick={() => go("Learn", n)}
          >
            <b>Start {i + 1}</b>
            <span>
              {course[n - 1].title}
              <small>
                Required · {course[n - 1].minutes} min · {startNotes[i]}
              </small>
            </span>
            {complete(s, n) ? <CircleCheck /> : <ArrowRight />}
          </button>
        ))}
      </div>
      <div className="modules">
        {modules.map((m) => {
          const got = m.lessons.filter((n) => complete(s, n)).length;
          const skipped = s.skips.includes(m.id);
          return (
            <section
              key={m.id}
              className={"panel module" + (skipped ? " skipped" : "")}
            >
              <Scene name={m.scene} />
              <small>
                Unit {m.id - 100} ·{" "}
                {hours(m.lessons.reduce((t, n) => t + course[n - 1].minutes, 0))}
              </small>
              <h2>{m.title}</h2>
              <p>{m.line}</p>
              <div
                className="track"
                aria-label={got + " of " + m.lessons.length + " lessons"}
              >
                <div style={{ width: (100 * got) / m.lessons.length + "%" }} />
              </div>
              <ol>
                {m.lessons.map((n) => (
                  <li key={n}>
                    <button
                      className="link"
                      data-lesson={n}
                      onClick={() => go("Learn", n)}
                    >
                      {complete(s, n) && <CircleCheck />}
                      {course[n - 1].title}
                      {course[n - 1].required && (
                        <span className="pill">Required</span>
                      )}
                    </button>
                    <small className="mins">{course[n - 1].minutes} min</small>
                  </li>
                ))}
              </ol>
              {skipped ? (
                <div className="row">
                  <span className="pill">Skipped by check</span>
                  <button
                    className="link"
                    onClick={() =>
                      update(
                        (x) => (x.skips = x.skips.filter((k) => k !== m.id)),
                      )
                    }
                  >
                    Undo
                  </button>
                </div>
              ) : checking === m.id ? (
                <SkipCheck
                  m={m}
                  close={() => setChecking(0)}
                  pass={() => {
                    update((x) => x.skips.push(m.id));
                    setChecking(0);
                  }}
                />
              ) : (
                got < m.lessons.length &&
                m.skip.length > 0 &&
                // A unit of only required lessons has nothing to skip.
                !m.lessons.every((n) => course[n - 1].required) && (
                  <button
                    className="secondary"
                    onClick={() => setChecking(m.id)}
                  >
                    I know this: skip check
                  </button>
                )
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
