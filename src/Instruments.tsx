// Pictures of the owner's meter (Crenova MS8233D) and bench supply
// (Jesverty SPS-3010V), drawn from front photos (see docs/reference/README.md). The part
// a step is about gets an amber ring.
import { amps, dial, volts, type MeterFocus, type MeterMode, type Pic } from "./instruments.ts";

const RING = "#ffc23d";
const rad = (deg: number) => (deg * Math.PI) / 180;
const at = (cx: number, cy: number, r: number, deg: number) =>
  [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))] as const;

// Dial angles, clockwise from straight up, matching the photo.
const angles = [-100, -78, -56, -30, -6, 16, 40, 62, 82, 102];
const stop: Record<MeterMode, number> = { dcv: 1, ohm: 3, beep: 3, diode: 3, ma: 7 };
const screen: Record<MeterMode, { unit: string; dc: boolean; sym?: string }> =
  {
    dcv: { unit: "V", dc: true },
    ohm: { unit: "Ω", dc: false },
    beep: { unit: "Ω", dc: false, sym: "beep" },
    diode: { unit: "V", dc: false, sym: "→|" },
    ma: { unit: "mA", dc: true },
  };

function DialLabel({ i, x, y, on }: { i: number; x: number; y: number; on: boolean }) {
  const fill = on ? RING : i === 0 ? "#f5a04a" : "#d8dadf";
  const weight = on ? 700 : 500;
  if (dial[i] === "⎓V")
    return (
      <g fill={fill} fontWeight={weight}>
        <line x1={x - 13} x2={x - 3} y1={y - 5} y2={y - 5} stroke={fill} strokeWidth={1.6} />
        <line x1={x - 13} x2={x - 3} y1={y - 1} y2={y - 1} stroke={fill} strokeWidth={1.6} strokeDasharray="2 1.5" />
        <text x={x + 4} y={y + 4} textAnchor="middle" fontSize={12}>
          V
        </text>
      </g>
    );
  const text =
    dial[i] === "cap" ? "⊣⊢" : dial[i] === "Ω" ? "Ω →|" : dial[i] === "A" ? "10A" : dial[i];
  return (
    <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fill={fill} fontWeight={weight}>
      {text}
    </text>
  );
}

export function MeterFace({ mode, focus }: { mode: MeterMode; focus?: MeterFocus }) {
  const showDial = !focus || focus === "dial";
  const showFunc = !focus || focus === "func";
  const redLead = focus !== "com";
  const cx = 130,
    cy = 236,
    sel = stop[mode],
    face = screen[mode],
    func = mode !== "dcv";
  const [px, py] = at(cx, cy, 40, angles[sel]);
  const [bx, by] = at(cx, cy, -34, angles[sel]);
  const jacks = [
    { x: 62, label: "10A" },
    { x: 130, label: "COM" },
    { x: 198, label: "VΩ mA" },
  ];
  return (
    <svg className="circuit meterface" viewBox="0 0 260 430" role="img" aria-label={"Meter: dial on " + dial[sel] + (func ? ", press FUNC" : "") + ", black lead in COM, red lead in VΩ, 10A empty"}>
      <rect x={10} y={10} width={240} height={386} rx={28} fill="#f26b1d" />
      <rect x={24} y={24} width={212} height={358} rx={18} fill="#1d1f22" />
      <rect x={40} y={38} width={180} height={80} rx={6} fill="#c9d6cf" />
      <rect x={48} y={44} width={30} height={12} rx={2} fill="none" stroke="#1a1a1a" />
      <text x={63} y={53.5} fontSize={8} textAnchor="middle" fill="#1a1a1a">
        AUTO
      </text>
      {face.dc && (
        <text x={50} y={86} fontSize={13} fontWeight={700} fill="#1a1a1a">
          DC
        </text>
      )}
      {face.sym && (
        <text x={92} y={54} fontSize={10} fontWeight={700} fill="#1a1a1a">
          {face.sym}
        </text>
      )}
      <text x={170} y={102} fontSize={36} textAnchor="end" fill="#1a1a1a" fontFamily="var(--mono)">
        -.--
      </text>
      <text x={210} y={102} fontSize={15} textAnchor="end" fontWeight={700} fill="#1a1a1a">
        {face.unit}
      </text>
      {["FUNC", "RANGE", "MAX", "HOLD"].map((b, i) => (
        <g key={b}>
          <rect x={38 + i * 47} y={132} width={38} height={22} rx={11} fill="#0f1012" stroke="#444" />
          <text x={57 + i * 47} y={146.5} fontSize={8.5} textAnchor="middle" fill="#e6e6e6">
            {b}
          </text>
          {b === "FUNC" && func && showFunc && (
            <rect x={34} y={128} width={46} height={30} rx={15} fill="none" stroke={RING} strokeWidth={3} />
          )}
        </g>
      ))}
      {angles.map((deg, i) => {
        const [lx, ly] = at(cx, cy, 72, deg);
        const [dx, dy] = at(cx, cy, 54, deg);
        return (
          <g key={i}>
            <circle cx={dx} cy={dy} r={2} fill="#d8dadf" />
            {i === sel && showDial && <circle cx={lx} cy={ly} r={16} fill="none" stroke={RING} strokeWidth={3} />}
            <DialLabel i={i} x={lx} y={ly} on={i === sel && showDial} />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={46} fill="#111214" stroke="#34363b" strokeWidth={3} />
      <line x1={bx} y1={by} x2={px} y2={py} stroke="#2c2e33" strokeWidth={18} strokeLinecap="round" />
      <circle cx={px} cy={py} r={3.5} fill="#f2f2f2" />
      {jacks.map((j) => (
        <g key={j.label}>
          <text x={j.x} y={320} fontSize={11} fontWeight={700} textAnchor="middle" fill="#e6e6e6">
            {j.label}
          </text>
          <circle cx={j.x} cy={344} r={13} fill="#050505" stroke="#5a5c61" strokeWidth={4} />
          {((focus === "com" && j.label === "COM") || (focus === "red" && j.label !== "COM" && j.label !== "10A")) && (
            <circle cx={j.x} cy={344} r={21} fill="none" stroke={RING} strokeWidth={3} />
          )}
        </g>
      ))}
      <text x={62} y={372} fontSize={9.5} textAnchor="middle" fill={RING}>
        leave empty
      </text>
      <line x1={130} y1={344} x2={130} y2={430} stroke="#5a5c61" strokeWidth={14} strokeLinecap="round" />
      <line x1={130} y1={344} x2={130} y2={430} stroke="#111" strokeWidth={9} strokeLinecap="round" />
      {redLead && (
        <>
          <line x1={198} y1={344} x2={198} y2={430} stroke="#7a1d1d" strokeWidth={14} strokeLinecap="round" />
          <line x1={198} y1={344} x2={198} y2={430} stroke="#d93434" strokeWidth={9} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

type SupplyPic = Extract<Pic, { kind: "supply" }>;

// A curved arrow around a knob: which way to turn it.
function Turn({ cx, cy, dir }: { cx: number; cy: number; dir: "cw" | "ccw" }) {
  // On the knob's right side, clear of the labels above and below it.
  const r = 25;
  const [a0, a1] = dir === "cw" ? [30, 140] : [140, 30];
  const [x1, y1] = at(cx, cy, r, a0);
  const [hx, hy] = at(cx, cy, r, a1);
  const sweep = dir === "cw" ? 1 : 0;
  // Barbs point back along the arc from the arrowhead.
  const back = (dir === "cw" ? a1 + 90 : a1 - 90) + 180;
  const barb = (d: number) => [hx + 9 * Math.sin(rad(back + d)), hy - 9 * Math.cos(rad(back + d))];
  const [ax, ay] = barb(-32);
  const [bx2, by2] = barb(32);
  return (
    <g stroke={RING} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${x1} ${y1} A ${r} ${r} 0 0 ${sweep} ${hx} ${hy}`} />
      <path d={`M ${ax} ${ay} L ${hx} ${hy} L ${bx2} ${by2}`} />
    </g>
  );
}

// A crocodile clip at the end of a lead.
function Clip({ x, y, color, flip }: { x: number; y: number; color: string; flip?: boolean }) {
  const d = flip ? -1 : 1;
  return (
    <g>
      <path
        d={`M ${x} ${y} l ${10 * d} 6 l ${20 * d} -2 l 6 ${d > 0 ? 0 : 0} l ${-6 * d} 6 l ${-20 * d} 2 z`}
        fill="#b8bcc2"
        stroke="#6d7177"
      />
      <rect x={x - 7} y={y - 6} width={14} height={18} rx={4} fill={color} transform={`rotate(${flip ? 20 : -20} ${x} ${y})`} />
    </g>
  );
}

export function SupplyFace({ v, a, out, focus, cc, turn, leads }: Omit<SupplyPic, "kind">) {
  const ring = (on: boolean) => (on ? { stroke: RING, strokeWidth: 3, fill: "none" } : null);
  const knobs = ["V-COARSE", "V-FINE", "A-COARSE", "A-FINE"];
  const knobFocus = ["vcoarse", "vfine", "acoarse", "afine"].indexOf(focus);
  const cvOn = out && !cc,
    ccOn = out && !!cc;
  // With OUT off the displays show the preset voltage and current limit (Jesverty manual).
  // With OUT on and no CC, the current depends on the circuit, so no number.
  const aText =
    focus === "acoarse" ? "0.000" : !out || cc ? amps(a) : "-.---";
  const vRing = ["v", "vdisplay", "vcoarse", "vfine"].includes(focus);
  const aRing = ["a", "adisplay", "acoarse", "afine"].includes(focus);
  // Leads appear once they are plugged in, in step order.
  const order = ["red", "black", "gnd", "clips"];
  const redLead = order.includes(focus) || focus === "leads" || out || !!leads;
  const blackLead = (order.includes(focus) && focus !== "red") || focus === "leads" || out || !!leads;
  const label = out
    ? "Supply with OUT on" + (cc ? ", CC lit" : ", CV lit")
    : "Supply with OUT off, set to " + volts(v) + " V and " + amps(a) + " A";
  return (
    <svg className="circuit supplyface" viewBox="0 0 380 372" role="img" aria-label={label}>
      <rect x={8} y={8} width={364} height={290} rx={20} fill="#2a2c30" />
      <rect x={22} y={20} width={236} height={218} rx={14} fill="#0b0c0e" />
      {vRing && <rect x={34} y={28} width={212} height={50} rx={6} {...ring(true)} />}
      {aRing && <rect x={34} y={94} width={212} height={50} rx={6} {...ring(true)} />}
      <text x={218} y={70} fontSize={42} textAnchor="end" fill="#f4f4f4" fontFamily="var(--mono)">
        {/* In CC the live voltage drops below the setting: no fixed number. */}
        {out && cc ? "-.--" : volts(v)}
      </text>
      <text x={234} y={70} fontSize={14} fill="#f4f4f4" fontWeight={700}>
        V
      </text>
      <text x={70} y={90} fontSize={11} fontWeight={700} fill={cvOn ? "#3ddc84" : "#304037"}>
        CV
      </text>
      <text x={150} y={90} fontSize={11} fontWeight={700} fill={ccOn ? "#ff4d4d" : "#4a3030"}>
        CC
      </text>
      <text x={218} y={136} fontSize={42} textAnchor="end" fill="#f4f4f4" fontFamily="var(--mono)">
        {aText}
      </text>
      <text x={234} y={136} fontSize={14} fill="#f4f4f4" fontWeight={700}>
        A
      </text>
      <text x={70} y={156} fontSize={10} fill="#4a3030">
        OCP
      </text>
      {focus === "ocp" && <rect x={62} y={145} width={36} height={16} rx={4} {...ring(true)} />}
      <text x={150} y={156} fontSize={10} fill="#304037">
        OPN
      </text>
      {focus === "opn" && <rect x={142} y={145} width={36} height={16} rx={4} {...ring(true)} />}
      <text x={218} y={186} fontSize={24} textAnchor="end" fill="#6b6e75" fontFamily="var(--mono)">
        --.--
      </text>
      <text x={234} y={186} fontSize={12} fill="#6b6e75" fontWeight={700}>
        W
      </text>
      <rect x={34} y={200} width={22} height={9} rx={4.5} fill="none" stroke="#9aa0a6" />
      <rect x={66} y={198} width={26} height={13} rx={1} fill="none" stroke="#9aa0a6" />
      <text x={63} y={228} fontSize={8} textAnchor="middle" fill="#9aa0a6">
        USB-C · USB-A
      </text>
      {[
        { x: 150, label: "OCP", lit: false, on: focus === "ocp" },
        { x: 204, label: "OUT", lit: out, on: focus === "out" || focus === "outoff" },
      ].map((b) => (
        <g key={b.label}>
          <circle cx={b.x} cy={206} r={10} fill={b.lit ? "#9cf07a" : "#141517"} stroke="#55575c" />
          <text x={b.x} y={230} fontSize={9.5} textAnchor="middle" fill="#e6e6e6" fontWeight={700}>
            {b.label}
          </text>
          {b.on && <circle cx={b.x} cy={206} r={15} {...ring(true)} />}
        </g>
      ))}
      {knobs.map((k, i) => {
        const y = 40 + i * 54;
        const on = (focus === "v" && i < 2) || (focus === "a" && i >= 2) || knobFocus === i;
        return (
          <g key={k}>
            <circle cx={318} cy={y} r={16} fill="#151618" stroke="#45474c" strokeWidth={2} />
            <line x1={318} y1={y - 13} x2={318} y2={y - 6} stroke="#bbb" strokeWidth={2} />
            {on && !turn && <circle cx={318} cy={y} r={20} {...ring(true)} />}
            {knobFocus === i && turn && <Turn cx={318} cy={y} dir={turn} />}
            <text x={318} y={y + 31} fontSize={9.5} textAnchor="middle" fill={on ? RING : "#e6e6e6"} fontWeight={on ? 700 : 500}>
              {k}
            </text>
          </g>
        );
      })}
      <text x={48} y={256} fontSize={10} textAnchor="middle" fill="#e6e6e6" fontWeight={700}>
        POWER
      </text>
      <circle cx={48} cy={276} r={15} fill="#7ccf5a" />
      {focus === "power" && <circle cx={48} cy={276} r={21} {...ring(true)} />}
      {[
        { x: 196, label: "−", color: "#151515", on: focus === "black" || focus === "leads" },
        { x: 256, label: "GND", color: "#1f9d4a", on: focus === "gnd" },
        { x: 316, label: "+", color: "#d93434", on: focus === "red" || focus === "leads" },
      ].map((t) => (
        <g key={t.label}>
          <text x={t.x} y={256} fontSize={t.label === "GND" ? 10 : 15} textAnchor="middle" fill="#e6e6e6" fontWeight={700}>
            {t.label}
          </text>
          <circle cx={t.x} cy={276} r={14} fill="#0e0e0e" stroke="#bfc2c7" strokeWidth={2} />
          <circle cx={t.x} cy={276} r={7} fill={t.color} stroke="#000" />
          {t.on && <circle cx={t.x} cy={276} r={20} {...ring(true)} />}
        </g>
      ))}
      {(focus === "gnd" || focus === "leads") && (
        <text x={256} y={316} fontSize={10} textAnchor="middle" fill={RING} fontWeight={700}>
          leave empty
        </text>
      )}
      {blackLead && (
        <>
          <path d="M 196 276 C 196 320, 150 330, 120 344" stroke="#111" strokeWidth={6} fill="none" strokeLinecap="round" />
          <Clip x={116} y={346} color="#1b1b1b" flip />
        </>
      )}
      {redLead && (
        <>
          <path d="M 316 276 C 316 320, 300 336, 276 346" stroke="#d93434" strokeWidth={6} fill="none" strokeLinecap="round" />
          <Clip x={272} y={348} color="#d93434" flip />
        </>
      )}
      {focus === "clips" && (
        <>
          <rect x={64} y={326} width={240} height={40} rx={10} {...ring(true)} />
          <text x={196} y={352} fontSize={10.5} textAnchor="middle" fill={RING} fontWeight={700}>
            clips apart
          </text>
        </>
      )}
    </svg>
  );
}

export function Picture({ pic, caption }: { pic: Pic; caption?: string }) {
  return (
    <figure className={"instrument " + pic.kind}>
      {pic.kind === "meter" ? <MeterFace mode={pic.mode} focus={pic.focus} /> : <SupplyFace {...pic} />}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
