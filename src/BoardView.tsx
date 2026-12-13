import { useId, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  board,
  connected,
  faultPath,
  placements,
  type PartPath,
} from "./bench.ts";
import { course } from "./course.ts";
import "./board.css";

const ink = "#314c59",
  green = "#006f63",
  red = "#bf4336",
  y = (r: number) => 46 + (r - 10) * 27;
function Branch({
  path,
  x,
  diagram,
  paint,
}: {
  path: PartPath;
  x: number;
  diagram: boolean;
  paint: string;
}) {
  const [, a, b, part] = path,
    mid = (y(a) + y(b)) / 2,
    sw = ["Open", "Closed"].includes(part);
  return (
    <g transform={"translate(" + x + " " + mid + ")"}>
      <path
        stroke={part === "Wire" ? "#b66512" : ink}
        strokeWidth="3"
        d={
          "M0 " +
          (y(a) - mid) +
          "V" +
          (sw ? -22 : 0) +
          " M0 " +
          (y(b) - mid) +
          "V" +
          (sw ? 22 : 0)
        }
      />
      {sw ? (
        <>
          <path
            stroke="#a65500"
            strokeWidth="3.5"
            d={part === "Closed" ? "M0 22V-22" : "M0 22L20 -14"}
          />
          {[-22, 22].map((k) => (
            <circle
              key={k}
              cy={k}
              r="4"
              fill="white"
              stroke={ink}
              strokeWidth="2"
            />
          ))}
        </>
      ) : (
        part !== "Wire" &&
        (diagram ? (
          <rect
            x="-8"
            y="-28"
            width="16"
            height="56"
            fill="white"
            stroke={ink}
            strokeWidth="2.5"
          />
        ) : (
          <>
            <rect
              x="-11"
              y="-39"
              width="22"
              height="78"
              rx="7"
              fill={"url(#" + paint + ")"}
              stroke="#34607a"
            />
            {[
              "#f3d345",
              part === "430 Ω" ? "#f28421" : "#884797",
              "#192535",
              "#192535",
              "#8a4e37",
            ].map((c, i) => (
              <rect
                key={i}
                x="-11"
                y={[-30, -19, -8, 3, 24][i]}
                width="22"
                height="7"
                fill={c}
              />
            ))}
          </>
        ))
      )}
    </g>
  );
}
type BoardProps = {
  n: number;
  second: boolean;
  step?: number;
  column?: "A" | "D";
  ask?: (q: string) => void;
  trace?: boolean;
  practice?: boolean;
  onFault?: (b: boolean) => void;
  // Shared with the live bench: part "bb" + index of its path.
  selected?: string | null;
  onSelect?: (id: string | null) => void;
};
// The tap target for a part. On the breadboard it covers only the body, so the
// holes at each end can still be picked.
function Pick({
  x,
  a,
  b,
  on,
  chosen,
  label,
  body,
}: {
  x: number;
  a: number;
  b: number;
  on?: () => void;
  chosen: boolean;
  label: string;
  body?: boolean;
}) {
  if (!on) return null;
  const inset = body ? 14 : -10;
  return (
    <rect
      className={"bb-pick" + (chosen ? " chosen" : "")}
      x={x - 18}
      y={y(a) + inset}
      width="36"
      height={Math.max(12, y(b) - y(a) - 2 * inset)}
      rx="12"
      role="button"
      tabIndex={0}
      aria-label={label + (chosen ? ", selected" : "")}
      aria-pressed={chosen}
      onClick={on}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          on();
        }
      }}
    />
  );
}
export function BoardView({
  n,
  second,
  step,
  column = "A",
  ask,
  trace,
  practice,
  onFault,
  selected,
  onSelect,
}: BoardProps) {
  const pick = (i: number) =>
    onSelect
      ? () => onSelect(selected === "bb" + i ? null : "bb" + i)
      : undefined;
  const [pin, setPin] = useState(trace ? "B15" : ""),
    [metal, show] = useState(false),
    [schema, view] = useState(false),
    [guess, choose] = useState(""),
    [fault, test] = useState(false),
    [answer, check] = useState("");
  const paint = useId(),
    layout = board(n, second, column),
    setup = placements(n, column),
    instruction = step === undefined ? undefined : setup[step];
  const paths = layout.paths.slice(0, step === undefined ? undefined : step);
  if (fault) paths[1] = faultPath;
  const contacts: string[] =
    step === undefined || step > layout.paths.length ? layout.contacts : [];
  const both = n === 5,
    cols = both ? "ABCDEFGHIJ" : "ABCDE",
    rows = Array.from({ length: both ? 4 : 11 }, (_, i) => 10 + i);
  const width = both ? 392 : 356,
    height = both ? 168 : 348;
  const x = (c: string) =>
    both
      ? 34 + cols.indexOf(c) * 33 + (c > "E" ? 31 : 0)
      : 46 + cols.indexOf(c) * 42;
  const net = pin ? connected(paths, pin) : [];
  const endpoints = paths
    .flatMap(([c, a, b]) => [c + a, c + b])
    .concat(contacts);
  const strip = pin ? connected([], pin) : [];
  const remote = net.filter((p) => !strip.includes(p));
  const explain = net.length
    ? pin +
      " shares a strip with " +
      strip.filter((p) => p !== pin).join(", ") +
      (remote.length
        ? ". The model also connects " +
          remote.join(", ") +
          " through the " +
          (n === 9 ? "jumper" : "closed button")
        : "") +
      ". " +
      paths
        .filter(([c, a, b]) => net.includes(c + a) || net.includes(c + b))
        .map(([c, a, b, v]) => c + a + "–" + c + b + " · " + v)
        .join(" / ")
    : "";
  const select = (p: string) => {
    setPin(p === pin ? "" : p);
    if (quiz) choose(p);
  };
  const quiz =
    !schema &&
    !!instruction &&
    n >= 9 &&
    step === layout.paths.length + 1 &&
    !guess;
  const focus = instruction?.pins || [];
  const sx = (c: string) =>
    ({ A: 53, D: 53, B: 154, C: 254, E: 312, F: 344 })[c] || 312;
  const nodes = [...new Set(endpoints.map((p) => Number(p.slice(1))))];
  return (
    <div className="wiring">
      <div className="viewbar">
        {["Breadboard", "Schematic"].map((t, i) => (
          <button
            key={t}
            aria-pressed={!!i === schema}
            onClick={() => view(!!i)}
          >
            {t}
          </button>
        ))}
      </div>
      {quiz && (
        <div className="coach">
          Select another hole on the same strip as {paths[0][0] + paths[0][1]}.{" "}
          <button className="link" onClick={() => choose("skip")}>
            Show me
          </button>
        </div>
      )}
      {guess && guess !== "skip" && (
        <small role="status">
          {connected([], paths[0][0] + paths[0][1])
            .slice(1)
            .includes(guess)
            ? "Yes, that’s the same strip."
            : "Try a different hole on row 10, anywhere between A and E."}
        </small>
      )}
      <svg
        className="circuit bread"
        viewBox={"0 0 " + width + " " + height}
        aria-label={
          schema
            ? "Schematic with row numbers"
            : "Breadboard. Select a hole or use arrow keys and Enter."
        }
        role="group"
        textAnchor="middle"
        fontSize="14"
        fontWeight="550"
        fill={ink}
      >
        <defs>
          <linearGradient id={paint}>
            <stop stopColor="#3c7796" />
            <stop offset=".43" stopColor="#9fd2e7" />
            <stop offset="1" stopColor="#35698a" />
          </linearGradient>
        </defs>
        {schema ? (
          <>
            {both ? (
              <>
                <path d="M45 74H175" stroke={green} strokeWidth="4" />
                {["A10", "E10", "F10"].map((p, i) => (
                  <g key={p}>
                    <circle
                      cx={45 + 130 * i}
                      cy={74}
                      r={6}
                      fill={
                        contacts.includes(p) ? (p === "A10" ? red : ink) : green
                      }
                    />
                    <text x={45 + 130 * i} y={54}>
                      {p}
                    </text>
                  </g>
                ))}
                <text x="196" y="127">
                  E and F are separate contacts
                </text>
              </>
            ) : (
              <>
                {nodes.map((row) => {
                  const points = endpoints.filter((p) => +p.slice(1) === row),
                    xs = points.map((p) => sx(p[0]));
                  return (
                    <g key={row} transform={"translate(0 " + y(row) + ")"}>
                      <text x="20" y="5">
                        {row}
                      </text>
                      <path
                        d={"M" + Math.min(...xs) + " 0H" + Math.max(...xs)}
                        stroke={net.includes("A" + row) ? green : ink}
                        strokeWidth="3"
                      />
                      {points.map((p) => (
                        <g key={p}>
                          <circle
                            cx={sx(p[0])}
                            r={6}
                            fill={
                              contacts[0] === p
                                ? red
                                : net.includes(p)
                                  ? green
                                  : ink
                            }
                          />
                          <text
                            x={sx(p[0])}
                            y={row === 20 ? 23 : -13}
                            stroke="white"
                            strokeWidth="4"
                            paintOrder="stroke"
                          >
                            {p}
                          </text>
                        </g>
                      ))}
                    </g>
                  );
                })}
                {paths.map((path, i) => (
                  <g key={i}>
                    <Branch {...{ path, paint }} x={sx(path[0])} diagram />
                    <Pick
                      x={sx(path[0])}
                      a={path[1]}
                      b={path[2]}
                      on={pick(i)}
                      chosen={selected === "bb" + i}
                      label={
                        path[3] +
                        " " +
                        path[0] +
                        path[1] +
                        " to " +
                        path[0] +
                        path[2]
                      }
                    />
                    <text
                      textAnchor="start"
                      x={sx(path[0]) + (path[3] === "Open" ? 25 : 15)}
                      y={(y(path[1]) + y(path[2])) / 2 + 5}
                    >
                      {path[3]}
                    </text>
                  </g>
                ))}
                {!paths.length && (
                  <text x="178" y="170">
                    Empty board
                  </text>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <rect
              x={both ? 197 : 235}
              y="10"
              width={both ? 16 : 12}
              height={height - 20}
              rx="6"
              fill="#e6edef"
            />
            {[...cols].map((c) => (
              <text
                key={c}
                x={x(c)}
                y="22"
                fill={focus.some((p) => p[0] === c) ? green : ink}
              >
                {c}
              </text>
            ))}
            {rows.map((r) => (
              <g key={r}>
                <text x={both ? 10 : 14} y={y(r) + 5} fontSize={both ? 12 : 14}>
                  {r}
                </text>
                {(both ? ["A", "F"] : ["A"]).map((c) => {
                  const active = net.includes(c + r),
                    used = endpoints.some((p) =>
                      connected([], c + r).includes(p),
                    );
                  return (
                    <g key={c}>
                      <rect
                        x={x(c) - (both ? 13 : 18)}
                        y={y(r) - 10}
                        width={both ? 158 : 204}
                        height="20"
                        rx="9"
                        fill={active ? "#72d7be" : used ? "#beeade" : "#e7eef1"}
                      />
                      {(active || metal) && (
                        <path
                          stroke={active ? green : "#af7843"}
                          strokeWidth={metal ? 7 : 3}
                          d={"M" + x(c) + " " + y(r) + "h" + (both ? 132 : 168)}
                        />
                      )}
                    </g>
                  );
                })}
                {[...cols].map((c) => (
                  <circle
                    key={c}
                    cx={x(c)}
                    cy={y(r)}
                    r="4.5"
                    fill="#506774"
                    stroke="#99abb4"
                    strokeWidth="1.5"
                  />
                ))}
              </g>
            ))}
            {paths.map((path, i) => (
              <g
                key={path[0]}
                opacity={
                  instruction &&
                  focus.length &&
                  focus[0][0] !== "E" &&
                  !focus.includes(path[0] + path[1])
                    ? 0.48
                    : 1
                }
              >
                <Branch {...{ path, paint }} x={x(path[0])} diagram={false} />
              </g>
            ))}
            {!both &&
              paths.map(([c, a, b, v], i) => (
                <g
                  key={c}
                  transform={
                    "translate(256 " +
                    (contacts.includes("E15")
                      ? [64, 116, 208][i]
                      : 91 + i * 55) +
                    ")"
                  }
                >
                  <rect
                    width="92"
                    height="46"
                    rx="7"
                    fill="white"
                    stroke="#d5e1e6"
                  />
                  <text x="46" y="18" fontWeight="700">
                    {v}
                  </text>
                  <text x="46" y="35" fontSize="12">
                    {c + a}–{c + b}
                  </text>
                </g>
              ))}
            {contacts.map((p, i) => (
              <g key={p} fill={i ? ink : red}>
                <circle
                  cx={x(p[0])}
                  cy={y(+p.slice(1))}
                  r="8"
                  stroke="white"
                  strokeWidth="2"
                />
                {!both && (
                  <text x="295" y={y(+p.slice(1)) + 5}>
                    {i ? "Black " : "Red "}
                    {p}
                  </text>
                )}
              </g>
            ))}
            {rows.flatMap((r) =>
              [...cols].map((c) => {
                const p = c + r,
                  active = pin === p,
                  target = focus.includes(p);
                return (
                  <g
                    key={p}
                    className="socket"
                    transform={"translate(" + x(c) + " " + y(r) + ")"}
                    tabIndex={p === (pin || "A10") ? 0 : -1}
                    role="button"
                    aria-label={p}
                    aria-pressed={active}
                    onClick={() => select(p)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        select(p);
                      }
                      const delta: Record<string, number> = {
                        ArrowLeft: -1,
                        ArrowRight: 1,
                        ArrowDown: cols.length,
                        ArrowUp: -cols.length,
                      };
                      if (e.key in delta) {
                        e.preventDefault();
                        const i =
                          (r - 10) * cols.length +
                          cols.indexOf(c) +
                          delta[e.key];
                        e.currentTarget.ownerSVGElement
                          ?.querySelectorAll<SVGGElement>(".socket")
                          [i]?.focus();
                      }
                    }}
                  >
                    {(target || active) && (
                      <circle
                        r="10"
                        fill="none"
                        stroke={active ? "#0759a7" : green}
                        strokeWidth="3"
                      />
                    )}
                    <rect
                      x={both ? -16 : -20}
                      y="-13"
                      width={both ? 32 : 40}
                      height="26"
                      fill="transparent"
                    />
                  </g>
                );
              }),
            )}
            {paths.map((path, i) => (
              <Pick
                key={"pick" + i}
                body
                x={x(path[0])}
                a={path[1]}
                b={path[2]}
                on={pick(i)}
                chosen={selected === "bb" + i}
                label={
                  path[3] + " " + path[0] + path[1] + " to " + path[0] + path[2]
                }
              />
            ))}
          </>
        )}
      </svg>
      {both && contacts.length > 0 && (
        <b>
          Red {contacts[0]} · Black {contacts[1]}
        </b>
      )}
      {instruction && (
        <div className="reason">
          <b>Why these holes?</b>
          <p>{instruction.why}</p>
        </div>
      )}
      {!schema && (
        <div className="row tools">
          <button
            className="link"
            onClick={() => show(!metal)}
            aria-pressed={metal}
          >
            {metal ? "Hide metal strips" : "Show metal strips"}
          </button>
          {pin ? (
            <button onClick={() => setPin("")}>Clear {pin}</button>
          ) : (
            <small>Select a hole</small>
          )}
        </div>
      )}
      <BoardKey schema={schema} paint={paint} />
      {pin && (
        <div className="coach" aria-live="polite">
          {explain}
          {ask && (
            <button
              className="link"
              onClick={() =>
                ask(
                  "Lesson " +
                    n +
                    " · " +
                    course[n - 1].title +
                    ". " +
                    explain +
                    " Why does this connection matter? Explain the concept without predicting my reading.",
                )
              }
            >
              <Sparkles /> Ask about {pin}
            </button>
          )}
        </div>
      )}
      {practice && n === 23 && (
        <>
          <button
            className="link"
            onClick={() => {
              test(!fault);
              onFault?.(!fault);
              check("");
              setPin("");
            }}
          >
            {fault ? "Restore working model" : "Try a virtual fault"}
          </button>
          {fault && (
            <div className="coach">
              The virtual meter stays at 470 Ω even when pressed. Find the
              break.
              <div className="viewbar">
                {["A10", "B14", "C20"].map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      check(p);
                      setPin(p);
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
              {answer &&
                (answer === "B14"
                  ? "Correct. B14 and C15 sit on different strips, so the second path never closes."
                  : "Trace the lower end of the 430 Ω resistor to the switch. Do they share a row?")}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// "What you see": every mark on the breadboard or schematic, in plain words.
function BoardKey({ schema, paint }: { schema: boolean; paint: string }) {
  const rows: [React.ReactNode, string, string][] = [
    [
      schema ? (
        <rect
          x="-7"
          y="-16"
          width="14"
          height="32"
          fill="white"
          stroke={ink}
          strokeWidth="2.5"
        />
      ) : (
        <rect
          x="-8"
          y="-18"
          width="16"
          height="36"
          rx="6"
          fill={"url(#" + paint + ")"}
          stroke="#34607a"
        />
      ),
      "Resistor",
      schema
        ? "A box. It limits current."
        : "Striped body with a leg in each end hole. The bands give its value.",
    ],
    [
      <path d="M0 -18 V18" stroke="#b66512" strokeWidth="3" />,
      "Jumper wire",
      "Orange line. Joins two holes as if they were one.",
    ],
    [
      <>
        <path d="M0 16 L14 -10" stroke="#a65500" strokeWidth="3.5" />
        <circle cy="-16" r="4" fill="white" stroke={ink} strokeWidth="2" />
        <circle cy="16" r="4" fill="white" stroke={ink} strokeWidth="2" />
      </>,
      "Button",
      "Lever between two circles. Pressed, the lever touches both and joins them.",
    ],
    [
      <>
        <rect x="-20" y="-8" width="40" height="16" rx="8" fill="#72d7be" />
        <path d="M-16 0 H16" stroke={green} strokeWidth="3" />
      </>,
      schema ? "Green line" : "Green strip",
      schema
        ? "The row you selected and everything joined to it."
        : "Holes in one row of five share a hidden metal strip, so they are one point.",
    ],
    [
      <>
        <circle cx="-9" r="6" fill={red} />
        <circle cx="9" r="6" fill="#314c59" />
      </>,
      "Meter probes",
      "Red is the meter's + tip, dark is its − tip.",
    ],
    [
      <text y="5" fontSize="14" textAnchor="middle" fill={ink}>
        A10
      </text>,
      "Hole name",
      "Letter is the column, number is the row. A10 is column A, row 10.",
    ],
  ];
  return (
    <details className="bb-key">
      <summary>What the marks mean</summary>
      <ul>
        {rows.map(([icon, name, text]) => (
          <li key={name}>
            <svg className="circuit bb-keyicon" viewBox="-24 -22 48 44">
              {icon}
            </svg>
            <span>
              <b>{name}</b> {text}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
