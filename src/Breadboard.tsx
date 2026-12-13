// A full-size breadboard drawn upright, as it sits in front of you: rows
// 1–30 run down, columns a–e on the left half and f–j on the right, power
// rails at both edges. Only the rows a lesson uses are drawn. Parts added in
// the current step get an amber outline.
import { Fragment } from "react";
import { pinRow, type BoardPart, type Pin } from "./steps.ts";

const RING = "#ffb020";
const COL: Record<string, number> = {
  "L+": 22,
  "L-": 40,
  a: 76,
  b: 94,
  c: 112,
  d: 130,
  e: 148,
  f: 196,
  g: 214,
  h: 232,
  i: 250,
  j: 268,
  "R+": 304,
  "R-": 322,
};
const STEP = 18;
const WIRE: Record<string, string> = {
  red: "#d93434",
  black: "#222",
  yellow: "#e8b923",
  green: "#2f9a4a",
  blue: "#2f66c8",
  white: "#e9e9e9",
};
const LED: Record<string, string> = {
  red: "#ff4b3e",
  green: "#3bd16f",
  yellow: "#ffd23f",
  blue: "#4a8dff",
  white: "#f4f6ff",
};
const digit = ["#1a1a1a", "#8a4e37", "#d23b2f", "#f28421", "#f3d345", "#2f9a4a", "#2f66c8", "#884797", "#8d8d8d", "#f5f5f5"];
function bands(ohms: number) {
  const exp = Math.floor(Math.log10(ohms)) - 1;
  const two = Math.round(ohms / 10 ** exp);
  return [digit[Math.floor(two / 10)], digit[two % 10], digit[Math.max(0, exp)]];
}
export const ohmsName = (ohms: number) =>
  ohms >= 1e6 ? ohms / 1e6 + " MΩ" : ohms >= 1000 ? ohms / 1000 + " kΩ" : ohms + " Ω";

export function partPins(p: BoardPart): Pin[] {
  switch (p.kind) {
    case "jumper":
    case "resistor":
      return [p.from, p.to];
    case "led":
      return [p.long, p.short];
    case "diode":
      return [p.plain, p.band];
    case "cap":
      return [p.plus, p.minus];
    case "pot":
      return [p.a, p.wiper, p.b];
    case "button":
      return ["e" + p.rowA, "f" + p.rowA, "e" + p.rowB, "f" + p.rowB];
    case "clip":
    case "probe":
      return [p.pin];
    case "part":
    case "remove":
      return p.pins;
  }
}

// The board after a list of steps: removes take earlier parts away.
export function placed(steps: BoardPart[][]): BoardPart[] {
  let out: BoardPart[] = [];
  for (const add of steps)
    for (const p of add) {
      if (p.kind === "remove") {
        const gone = new Set(p.pins);
        out = out.filter((q) => !partPins(q).every((x) => gone.has(x)));
      } else if (p.kind === "clip") {
        // A clip moves rather than multiplies: one red, one black.
        out = out.filter((q) => !(q.kind === "clip" && q.lead === p.lead));
        out.push(p);
      } else if (p.kind !== "probe") out.push(p);
    }
  return out;
}

export function rowsUsed(parts: BoardPart[]): [number, number] {
  const rows = parts.flatMap((p) => partPins(p).map(pinRow));
  if (!rows.length) return [1, 12];
  const lo = Math.max(1, Math.min(...rows) - 2),
    hi = Math.min(30, Math.max(...rows) + 2);
  return hi - lo < 8 ? [lo, Math.min(30, lo + 8)] : [lo, hi];
}

export function Breadboard({
  parts,
  fresh,
  rows,
  label,
}: {
  parts: BoardPart[];
  fresh: BoardPart[];
  rows: [number, number];
  label: string;
}) {
  const [r0, r1] = rows;
  const top = 34;
  const y = (r: number) => top + (r - r0) * STEP;
  const at = (p: Pin): [number, number] => {
    const m = /^([a-j]|[LR][+-])(\d+)$/.exec(p)!;
    return [COL[m[1]], y(Number(m[2]))];
  };
  const height = y(r1) + 26;
  const list = [...parts.filter((p) => !fresh.includes(p)), ...fresh.filter((p) => p.kind !== "remove")];
  // Clips and probes on the outer rails reach past the board's edge.
  const pad = list.some((p) => p.kind === "clip" || p.kind === "probe") ? 52 : 0;
  return (
    <svg className="circuit breadboard" viewBox={`${-pad} 0 ${344 + 2 * pad} ${height}`} role="img" aria-label={label}>
      <rect x={4} y={4} width={336} height={height - 8} rx={10} fill="#f3f1ea" stroke="#cfcabb" />
      {/* rails */}
      {(["L", "R"] as const).map((side) => (
        <Fragment key={side}>
          <line x1={COL[side + "+"] - 9} x2={COL[side + "+"] - 9} y1={top - 14} y2={height - 14} stroke="#d93434" strokeWidth={2} />
          <line x1={COL[side + "-"] + 9} x2={COL[side + "-"] + 9} y1={top - 14} y2={height - 14} stroke="#2f66c8" strokeWidth={2} />
          <text x={COL[side + "+"]} y={20} fontSize={11} fontWeight={700} textAnchor="middle" fill="#d93434">
            +
          </text>
          <text x={COL[side + "-"]} y={20} fontSize={13} fontWeight={700} textAnchor="middle" fill="#2f66c8">
            −
          </text>
        </Fragment>
      ))}
      <rect x={166} y={top - 12} width={12} height={height - top - 2} rx={3} fill="#e2ded2" />
      {Object.entries(COL)
        .filter(([k]) => k.length === 1)
        .map(([k, x]) => (
          <text key={k} x={x} y={20} fontSize={10} textAnchor="middle" fill="#7d7869" fontFamily="var(--mono)">
            {k}
          </text>
        ))}
      {Array.from({ length: r1 - r0 + 1 }, (_, i) => r0 + i).map((r) => (
        <g key={r}>
          <text x={60} y={y(r) + 3.5} fontSize={9} textAnchor="end" fill="#7d7869" fontFamily="var(--mono)">
            {r}
          </text>
          <text x={284} y={y(r) + 3.5} fontSize={9} fill="#7d7869" fontFamily="var(--mono)">
            {r}
          </text>
          {Object.values(COL).map((x) => (
            <rect key={x} x={x - 3} y={y(r) - 3} width={6} height={6} rx={1} fill="#4b4a45" />
          ))}
        </g>
      ))}
      {list.map((p, i) => (
        <Part key={i} p={p} at={at} hot={fresh.includes(p)} />
      ))}
    </svg>
  );
}

function Part({ p, at, hot }: { p: BoardPart; at: (p: Pin) => [number, number]; hot: boolean }) {
  const halo = (d: string) =>
    hot ? <path d={d} stroke={RING} strokeWidth={12} strokeOpacity={0.55} fill="none" strokeLinecap="round" /> : null;
  switch (p.kind) {
    case "jumper": {
      const [x1, y1] = at(p.from),
        [x2, y2] = at(p.to);
      const mx = (x1 + x2) / 2,
        my = (y1 + y2) / 2 - Math.min(26, Math.hypot(x2 - x1, y2 - y1) / 4);
      const d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
      return (
        <g>
          {halo(d)}
          <path d={d} stroke="#00000033" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={d} stroke={WIRE[p.color ?? "yellow"]} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case "resistor": {
      const [x1, y1] = at(p.from),
        [x2, y2] = at(p.to);
      const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      const mx = (x1 + x2) / 2,
        my = (y1 + y2) / 2;
      const [b1, b2, b3] = bands(p.ohms);
      return (
        <g>
          {halo(`M ${x1} ${y1} L ${x2} ${y2}`)}
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#9aa0a6" strokeWidth={2} />
          <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
            <rect x={-15} y={-6} width={30} height={12} rx={5} fill="#d9c08f" stroke="#a88f5c" />
            <rect x={-9} y={-6} width={3} height={12} fill={b1} />
            <rect x={-3} y={-6} width={3} height={12} fill={b2} />
            <rect x={3} y={-6} width={3} height={12} fill={b3} />
            <rect x={10} y={-6} width={2.5} height={12} fill="#c9a43b" />
          </g>
          <text x={mx + 18} y={my - 8} fontSize={9.5} fontWeight={700} fill="#4a4436" stroke="#f3f1ea" strokeWidth={3} paintOrder="stroke">
            {ohmsName(p.ohms)}
          </text>
        </g>
      );
    }
    case "led": {
      const [x1, y1] = at(p.long),
        [x2, y2] = at(p.short);
      const mx = (x1 + x2) / 2 + 14,
        my = (y1 + y2) / 2;
      return (
        <g>
          {halo(`M ${x1} ${y1} L ${mx} ${my} L ${x2} ${y2}`)}
          <path d={`M ${x1} ${y1} L ${mx - 4} ${my - 3}`} stroke="#9aa0a6" strokeWidth={2.5} />
          <path d={`M ${x2} ${y2} L ${mx - 4} ${my + 3}`} stroke="#9aa0a6" strokeWidth={2} />
          <circle cx={mx} cy={my} r={9} fill={LED[p.color ?? "red"]} stroke="#00000055" />
          <text x={x1 - 9} y={y1 + 3.5} fontSize={11} fontWeight={800} fill="#d93434" textAnchor="end">
            +
          </text>
          <text x={mx + 12} y={my + 3.5} fontSize={9} fill="#4a4436" stroke="#f3f1ea" strokeWidth={3} paintOrder="stroke">
            long leg +
          </text>
        </g>
      );
    }
    case "diode": {
      const [x1, y1] = at(p.plain),
        [x2, y2] = at(p.band);
      const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      const mx = (x1 + x2) / 2,
        my = (y1 + y2) / 2;
      return (
        <g>
          {halo(`M ${x1} ${y1} L ${x2} ${y2}`)}
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#9aa0a6" strokeWidth={2} />
          <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
            <rect x={-11} y={-5} width={22} height={10} rx={3} fill="#1e1e1e" />
            <rect x={6} y={-5} width={3} height={10} fill="#d7d7d7" />
          </g>
          <text x={mx + 14} y={my - 7} fontSize={9} fill="#4a4436" stroke="#f3f1ea" strokeWidth={3} paintOrder="stroke">
            stripe end
          </text>
        </g>
      );
    }
    case "cap": {
      const [x1, y1] = at(p.plus),
        [x2, y2] = at(p.minus);
      const mx = (x1 + x2) / 2 + 16,
        my = (y1 + y2) / 2;
      return (
        <g>
          {halo(`M ${x1} ${y1} L ${mx} ${my} L ${x2} ${y2}`)}
          <path d={`M ${x1} ${y1} L ${mx - 6} ${my - 4} M ${x2} ${y2} L ${mx - 6} ${my + 4}`} stroke="#9aa0a6" strokeWidth={2} />
          <circle cx={mx} cy={my} r={11} fill="#2a4a8a" />
          <path d={`M ${mx} ${my + 2} m -9 4 a 11 11 0 0 0 18 0`} fill="#cfd6e4" />
          <text x={mx + 14} y={my - 6} fontSize={9.5} fontWeight={700} fill="#4a4436" stroke="#f3f1ea" strokeWidth={3} paintOrder="stroke">
            {p.label}
          </text>
        </g>
      );
    }
    case "pot": {
      const pts = [p.a, p.wiper, p.b].map(at);
      const xs = pts.map((q) => q[0]),
        ys = pts.map((q) => q[1]);
      const cx = Math.max(...xs) + 24,
        cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      return (
        <g>
          {halo(pts.map((q, i) => `${i ? "L" : "M"} ${q[0]} ${q[1]}`).join(" ") + ` L ${cx} ${cy}`)}
          {pts.map((q, i) => (
            <line key={i} x1={q[0]} y1={q[1]} x2={cx - 12} y2={cy + (i - 1) * 8} stroke="#9aa0a6" strokeWidth={2} />
          ))}
          <rect x={cx - 14} y={cy - 16} width={28} height={32} rx={4} fill="#2a5aa8" />
          <circle cx={cx} cy={cy} r={8} fill="#e9e9e9" />
          <text x={cx + 18} y={cy + 3} fontSize={9.5} fontWeight={700} fill="#4a4436" stroke="#f3f1ea" strokeWidth={3} paintOrder="stroke">
            {p.label}
          </text>
        </g>
      );
    }
    case "part": {
      const pts = p.pins.map(at);
      const xs = pts.map((q) => q[0]),
        ys = pts.map((q) => q[1]);
      const right = Math.max(...xs) < 172;
      const bx = right ? Math.max(...xs) + 16 : Math.min(...xs) - 16 - 30;
      const top = Math.min(...ys) - 8,
        h = Math.max(...ys) - Math.min(...ys) + 16;
      return (
        <g>
          {halo(pts.map((q, i) => `${i ? "L" : "M"} ${q[0]} ${q[1]}`).join(" "))}
          {pts.map((q, i) => (
            <g key={i}>
              <line x1={q[0]} y1={q[1]} x2={right ? bx : bx + 30} y2={q[1]} stroke="#9aa0a6" strokeWidth={2} />
              <circle cx={q[0]} cy={q[1]} r={2.5} fill="#9aa0a6" />
            </g>
          ))}
          <rect x={bx} y={top} width={30} height={h} rx={4} fill="#2b2b2b" />
          {p.legs &&
            pts.map((q, i) =>
              p.legs?.[i] ? (
                <text key={"l" + i} x={bx + 15} y={q[1] + 3} fontSize={8} fontWeight={700} textAnchor="middle" fill="#f3f1ea">
                  {p.legs[i]}
                </text>
              ) : null,
            )}
          <text
            x={right ? bx + 36 : bx - 6}
            y={top + h / 2 + 3}
            fontSize={9.5}
            fontWeight={700}
            textAnchor={right ? "start" : "end"}
            fill="#4a4436" stroke="#f3f1ea" strokeWidth={3} paintOrder="stroke"
          >
            {p.label}
          </text>
        </g>
      );
    }
    case "button": {
      const [xa, ya] = at("e" + p.rowA),
        [xb, yb] = at("f" + p.rowB);
      return (
        <g>
          {halo(`M ${xa} ${ya} L ${xb} ${ya} L ${xb} ${yb} L ${xa} ${yb} Z`)}
          <rect x={xa - 4} y={ya - 4} width={xb - xa + 8} height={yb - ya + 8} rx={4} fill="#2b2b2b" />
          <circle cx={(xa + xb) / 2} cy={(ya + yb) / 2} r={9} fill="#555" />
        </g>
      );
    }
    case "clip": {
      const [x, y0] = at(p.pin);
      const left = x < 172;
      const ex = left ? x - 30 : x + 30;
      // Red reaches up, black down, so a pair side by side never overlaps.
      const dy = p.lead === "red" ? -12 : 14;
      const ey = y0 + dy;
      const color = p.lead === "red" ? "#d93434" : "#222";
      const d = `M ${x} ${y0} L ${ex} ${ey}`;
      const turn = (left ? 180 : 0) + (dy < 0 ? (left ? 20 : -20) : left ? -20 : 20);
      return (
        <g>
          {halo(d)}
          <path d={d} stroke="#e8b923" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <g transform={`translate(${ex} ${ey}) rotate(${turn})`}>
            <path d="M 0 0 l 12 -5 l 10 1 l -10 9 z" fill="#b8bcc2" stroke="#6d7177" />
            <rect x={20} y={-6} width={22} height={12} rx={5} fill={color} stroke="#f3f1ea" strokeWidth={1.2} />
          </g>
        </g>
      );
    }
    case "probe": {
      const [x, y0] = at(p.pin);
      const left = p.lead === "black";
      const ex = left ? x - 46 : x + 46;
      const color = p.lead === "red" ? "#d93434" : "#222";
      const d = `M ${x} ${y0} L ${ex} ${y0 - 30}`;
      return (
        <g>
          {halo(d)}
          <line x1={x} y1={y0} x2={(x + ex) / 2} y2={y0 - 15} stroke="#c9ccd1" strokeWidth={2.5} />
          <line x1={(x + ex) / 2} y1={y0 - 15} x2={ex} y2={y0 - 30} stroke={color} strokeWidth={7} strokeLinecap="round" />
          <text x={ex} y={y0 - 36} fontSize={9.5} fontWeight={700} textAnchor="middle" fill={color} stroke="#f3f1ea" strokeWidth={3} paintOrder="stroke">
            {p.lead} probe
          </text>
        </g>
      );
    }
    case "remove":
      return null;
  }
}
