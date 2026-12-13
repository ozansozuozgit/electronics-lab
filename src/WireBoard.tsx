// A breadboard picture for one wiring step: everything placed so far, with
// the parts added in this step ringed in amber.
import { Fragment } from "react";
import { name, pins, wiring, type WirePart } from "./wiring.ts";

const RING = "#d98b00",
  ink = "#314c59",
  cols = Array.from({ length: 15 }, (_, i) => i + 1),
  rows = ["a", "b", "c", "d", "e"];
const X = (c: number) => 100 + (c - 1) * 24;
const RAIL = { "+": 34, "-": 54 } as const;
function at(pin: string): [number, number] {
  const c = Number(pin.slice(1));
  const r = pin[0];
  if (r === "+" || r === "-") return [X(c), RAIL[r]];
  return [X(c), 92 + rows.indexOf(r) * 22];
}
// Resistor colour bands: first digit, second digit, multiplier.
const digit = [
  "#1a1a1a",
  "#8a4e37",
  "#d23b2f",
  "#f28421",
  "#f3d345",
  "#2f9a4a",
  "#2f66c8",
  "#884797",
  "#8d8d8d",
  "#f5f5f5",
];
function bands(ohms: number) {
  const exp = Math.floor(Math.log10(ohms)) - 1;
  const two = Math.round(ohms / 10 ** exp);
  return [digit[Math.floor(two / 10)], digit[two % 10], digit[exp]];
}

function Body({ part }: { part: WirePart }) {
  if (part.kind === "leads") return null;
  const [a, b] = pins(part).map(at);
  const [x1, y1] = a,
    [x2, y2] = b;
  const mx = (x1 + x2) / 2,
    my = (y1 + y2) / 2,
    deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  if (part.kind === "jumper") {
    const color = part.from.startsWith("+")
      ? "#d93434"
      : part.to.startsWith("-")
        ? "#1d2a33"
        : "#e07b1a";
    const lift = Math.min(28, Math.hypot(x2 - x1, y2 - y1) / 2 + 8);
    return (
      <g>
        <path
          d={`M${x1} ${y1} Q${mx + 18} ${my - lift} ${x2} ${y2}`}
          stroke="#fbfdfe"
          strokeWidth={9}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M${x1} ${y1} Q${mx + 18} ${my - lift} ${x2} ${y2}`}
          stroke={color}
          strokeWidth={4.5}
          fill="none"
          strokeLinecap="round"
        />
        {part.label && (
          <text x={mx + 24} y={my + 6} fontSize={10} fill={ink} textAnchor="start">
            {part.label}
          </text>
        )}
      </g>
    );
  }
  const legs = (
    <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="#8a9399" strokeWidth={2.2} />
  );
  if (part.kind === "resistor")
    return (
      <g>
        {legs}
        <g transform={`translate(${mx} ${my}) rotate(${deg})`}>
          <rect x={-18} y={-6.5} width={36} height={13} rx={6} fill="#e7cf9f" stroke="#a8875a" />
          {bands(part.ohms).map((c, i) => (
            <rect key={i} x={-11 + i * 6} y={-6.5} width={3.5} height={13} fill={c} />
          ))}
          <rect x={9} y={-6.5} width={3.5} height={13} fill="#c9a227" />
        </g>
        <text x={mx} y={my - 13} fontSize={10.5} fontWeight={650} fill={ink} textAnchor="middle">
          {name(part.ohms)}
        </text>
      </g>
    );
  if (part.kind === "diode")
    return (
      <g>
        {legs}
        <g transform={`translate(${mx} ${my}) rotate(${deg})`}>
          <rect x={-15} y={-6} width={30} height={12} rx={2} fill="#202426" />
          <rect x={8} y={-6} width={4} height={12} fill="#c8ccd0" />
        </g>
        <text x={mx} y={my - 12} fontSize={10.5} fontWeight={650} fill={ink} textAnchor="middle">
          diode, band →
        </text>
      </g>
    );
  // LED: a red dome beside its two legs (above a flat part, to the right
  // of an upright one); the long leg is marked on the other side.
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (y2 - y1) / len,
    ny = -(x2 - x1) / len;
  const cx = mx + nx * 18,
    cy = my + ny * 18;
  return (
    <g>
      <path d={`M${x1} ${y1}L${cx} ${cy}`} stroke="#8a9399" strokeWidth={2.2} />
      <path d={`M${x2} ${y2}L${cx} ${cy}`} stroke="#8a9399" strokeWidth={2.2} />
      <circle cx={cx} cy={cy} r={9} fill="#e8473a" stroke="#9c2a21" />
      <circle cx={cx - 3} cy={cy - 3} r={2.5} fill="#ffd2cc" />
      <text x={x1 - nx * 18} y={y1 - ny * 16 + 3.5} fontSize={9.5} fill={ink} textAnchor="middle" fontWeight={650}>
        long
      </text>
    </g>
  );
}

export function WireBoard({ n, step }: { n: number; step: number }) {
  const steps = wiring[n];
  if (!steps) return null;
  const placed = steps.slice(0, step + 1).flatMap((s) => s.add);
  const fresh = new Set(steps[step]?.add ?? []);
  const used = new Set(placed.flatMap(pins));
  const ringed = [...fresh].flatMap(pins);
  const hasLeads = placed.some((p) => p.kind === "leads");
  return (
    <figure className="instrument wires">
      <svg
        className="circuit wireboard"
        viewBox="0 0 470 222"
        role="img"
        aria-label={"Breadboard, step " + (step + 1) + ": " + (steps[step]?.text ?? "")}
      >
        <rect x={0} y={0} width={470} height={222} rx={12} fill="#eef3f5" />
        <rect x={68} y={14} width={392} height={200} rx={10} fill="#fbfdfe" stroke="#d3dfe3" />
        <line x1={86} x2={442} y1={RAIL["+"] - 10} y2={RAIL["+"] - 10} stroke="#d93434" strokeWidth={2} />
        <line x1={86} x2={442} y1={RAIL["-"] + 10} y2={RAIL["-"] + 10} stroke="#2f66c8" strokeWidth={2} />
        <text x={451} y={RAIL["+"] + 4} fontSize={13} fontWeight={700} fill="#d93434" textAnchor="middle">
          +
        </text>
        <text x={451} y={RAIL["-"] + 4} fontSize={14} fontWeight={700} fill="#2f66c8" textAnchor="middle">
          −
        </text>
        {cols.map((c) => (
          <Fragment key={c}>
            <rect x={X(c) - 8} y={82} width={16} height={108} rx={4} fill="#edf2f4" />
            <text x={X(c)} y={206} fontSize={9} fill="#6b7f88" textAnchor="middle">
              {c}
            </text>
            {(["+", "-"] as const).map((r) => (
              <rect key={r} x={X(c) - 3} y={RAIL[r] - 3} width={6} height={6} rx={1.5} fill={used.has(r + c) ? "#56656c" : "#c3ced3"} />
            ))}
            {rows.map((r) => (
              <rect key={r} x={X(c) - 3} y={at(r + c)[1] - 3} width={6} height={6} rx={1.5} fill={used.has(r + c) ? "#56656c" : "#c3ced3"} />
            ))}
          </Fragment>
        ))}
        {rows.map((r) => (
          <text key={r} x={80} y={at(r + "1")[1] + 3.5} fontSize={9} fill="#6b7f88" textAnchor="middle">
            {r}
          </text>
        ))}
        {hasLeads && (
          <g>
            <path d={`M0 ${RAIL["+"] - 14} C40 ${RAIL["+"] - 14} 60 ${RAIL["+"]} ${X(1)} ${RAIL["+"]}`} stroke="#d93434" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M0 ${RAIL["-"] + 14} C40 ${RAIL["-"] + 14} 60 ${RAIL["-"]} ${X(1)} ${RAIL["-"]}`} stroke="#1d2a33" strokeWidth={5} fill="none" strokeLinecap="round" />
            <text x={4} y={RAIL["+"] - 21} fontSize={9.5} fontWeight={650} fill={ink} textAnchor="start">
              supply +
            </text>
            <text x={4} y={RAIL["-"] + 30} fontSize={9.5} fontWeight={650} fill={ink} textAnchor="start">
              supply −
            </text>
          </g>
        )}
        {placed.map((p, i) => (
          <Body key={i} part={p} />
        ))}
        {ringed.map((pin, i) => {
          const [x, y] = at(pin);
          return <circle key={i} cx={x} cy={y} r={8} fill="none" stroke={RING} strokeWidth={3} />;
        })}
      </svg>
    </figure>
  );
}
