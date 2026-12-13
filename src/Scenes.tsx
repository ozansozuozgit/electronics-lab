// Short looping pictures that open each module and lesson. Every shape has a
// plain word next to it, so nothing has to be decoded. Motion stops when the
// device asks for reduced motion (see scenes.css).
import type { ReactNode } from "react";
import type { Scene as Name } from "./curriculum.ts";
import "./scenes.css";

type XY = { x: number; y: number };
const Label = ({
  x,
  y,
  children,
  end,
  mid,
  tone,
}: XY & {
  children: ReactNode;
  end?: boolean;
  mid?: boolean;
  tone?: string;
}) => (
  <text
    x={x}
    y={y}
    className={"sc-label" + (tone ? " " + tone : "")}
    textAnchor={mid ? "middle" : end ? "end" : "start"}
  >
    {children}
  </text>
);
// A battery seen from the side: + cap on the right.
// up: stood on end with + at the top; the voltage then sits beside it.
const Battery = ({
  x,
  y,
  volts = "5 V",
  up,
}: XY & { volts?: string; up?: boolean }) =>
  up ? (
    <g>
      <g transform={`translate(${x} ${y}) rotate(-90)`}>
        <rect
          className="sc-cell"
          x={-30}
          y={-13}
          width={56}
          height={26}
          rx={5}
        />
        <rect className="sc-cap" x={26} y={-6} width={6} height={12} rx={2} />
      </g>
      <text className="sc-sign" x={x - 4} y={y - 14}>
        +
      </text>
      <text className="sc-sign" x={x - 4} y={y + 24}>
        −
      </text>
      <text className="sc-volts" x={x + 18} y={y + 4}>
        {volts}
      </text>
    </g>
  ) : (
    <BatterySide x={x} y={y} volts={volts} />
  );
// Long readings such as 7.4 V get a longer cell so they clear the minus sign.
const BatterySide = ({ x, y, volts }: XY & { volts: string }) => {
  const ext = volts.length > 3 ? 14 : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        className="sc-cell"
        x={-30 - ext}
        y={-13}
        width={56 + ext}
        height={26}
        rx={5}
      />
      <rect className="sc-cap" x={26} y={-6} width={6} height={12} rx={2} />
      <text className="sc-sign" x={16} y={5}>
        +
      </text>
      <text className="sc-sign" x={-24 - ext} y={5}>
        −
      </text>
      <text
        className="sc-volts sc-oncell"
        x={-4 - ext / 2}
        y={4}
        textAnchor="middle"
      >
        {volts}
      </text>
    </g>
  );
};
const Resistor = ({ x, y, up, hot }: XY & { up?: boolean; hot?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${up ? 90 : 0})`}>
    <rect
      className={"sc-res" + (hot ? " sc-hot" : "")}
      x={-20}
      y={-7}
      width={40}
      height={14}
      rx={6}
    />
    {[-10, -3, 4].map((b, i) => (
      <rect
        key={b}
        className="sc-band"
        x={b}
        y={-7}
        width={3.5}
        height={14}
        style={{ fill: ["#8a5a2b", "#1f1f1f", "#c0392b"][i] }}
      />
    ))}
  </g>
);
const Led = ({
  x,
  y,
  on = true,
  burnt,
}: XY & { on?: boolean; burnt?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    {on && !burnt && <circle className="sc-glow" r={22} />}
    <path
      className={"sc-led" + (burnt ? " sc-burnt" : on ? " sc-lit" : "")}
      d="M-9 6 V-4 A9 9 0 0 1 9 -4 V6 Z"
    />
    <rect className="sc-rim" x={-11} y={5} width={22} height={4} rx={1} />
  </g>
);
// Wires with moving dots: the dots are flow.
const Wire = ({
  d,
  flow = true,
  slow,
}: {
  d: string;
  flow?: boolean;
  slow?: boolean;
}) => (
  <>
    <path className="sc-wire" d={d} />
    {flow && <path className={"sc-flow" + (slow ? " sc-slow" : "")} d={d} />}
  </>
);
// A pocket meter: yellow body, reading on its screen.
const MiniMeter = ({ x, y, reading }: XY & { reading: string }) => (
  <g>
    <rect className="sc-meterbody" x={x} y={y} width={52} height={32} rx={5} />
    <rect
      className="sc-screen"
      x={x + 5}
      y={y + 5}
      width={42}
      height={18}
      rx={2}
    />
    <text
      className="sc-volts sc-small"
      x={x + 26}
      y={y + 18}
      textAnchor="middle"
    >
      {reading}
    </text>
  </g>
);
// A short upright resistor for tight spots, centred on x, y.
const SmallRes = ({ x, y }: XY) => (
  <rect className="sc-res" x={x - 4} y={y - 7} width={8} height={14} rx={3} />
);
// A labelled box: a board, module or chip in a wiring sketch.
const Box = ({
  x,
  y,
  w,
  h,
  children,
}: XY & { w: number; h: number; children: ReactNode }) => (
  <g>
    <rect className="sc-box" x={x} y={y} width={w} height={h} rx={4} />
    <text
      className="sc-boxtext"
      x={x + w / 2}
      y={y + h / 2 + 4}
      textAnchor="middle"
    >
      {children}
    </text>
  </g>
);
const Frame = ({ title, children }: { title: string; children: ReactNode }) => (
  <svg className="scene" viewBox="0 0 360 200" role="img" aria-label={title}>
    <title>{title}</title>
    {children}
  </svg>
);

const scenes: Record<Name, () => ReactNode> = {
  loop: () => (
    <Frame title="A battery drives current round a loop through a resistor and an LED">
      <Wire d="M120 150 H40 V50 H150" />
      <Wire d="M190 50 H300 V150 H239" />
      <Wire d="M221 150 H182" />
      <Battery x={150} y={150} />
      <Resistor x={170} y={50} />
      <Led x={230} y={146} />
      <Label x={140} y={30}>
        Resistor: limits current
      </Label>
      <Label x={196} y={182}>
        LED: lit by current
      </Label>
      <Label x={60} y={182}>
        Battery: voltage
      </Label>
      <Label x={46} y={100}>
        moving dots = current
      </Label>
    </Frame>
  ),
  ground: () => (
    <Frame title="Ground is the shared road back to the battery's minus side">
      <Wire d="M60 58 V50 H200" />
      <Wire d="M240 50 H300 V150" />
      <Wire d="M300 150 H60 V120" />
      <path className="sc-ground-path" d="M300 150 H60" />
      <Battery x={60} y={90} up />
      <Resistor x={220} y={50} />
      <Label x={110} y={140}>
        ground wire: the road back
      </Label>
      <Label x={100} y={34}>
        current goes out
      </Label>
      <text className="sc-zero" x={20} y={186}>
        0 V: every voltage is measured from here
      </text>
    </Frame>
  ),
  heat: () => (
    <Frame title="Too much current through a part turns into heat until it burns">
      <Wire d="M120 150 H40 V50 H150" />
      <Wire d="M190 50 H300 V150 H239" />
      <Wire d="M221 150 H182" />
      <Battery x={150} y={150} volts="9 V" />
      <Resistor x={170} y={50} hot />
      <g className="sc-smoke">
        <circle cx={166} cy={30} r={6} />
        <circle cx={176} cy={18} r={8} />
        <circle cx={168} cy={6} r={5} />
      </g>
      <Led x={230} y={146} burnt />
      <Label x={196} y={34}>
        too small: glows red
      </Label>
      <Label x={236} y={182}>
        LED: burnt, dark
      </Label>
      <Label x={20} y={20}>
        More current, more heat
      </Label>
    </Frame>
  ),
  budget: () => (
    <Frame title="A supply gives only what parts take, until it runs out">
      <rect className="sc-supply" x={20} y={60} width={80} height={80} rx={8} />
      <text className="sc-volts" x={60} y={96} textAnchor="middle">
        5.0 V
      </text>
      <text className="sc-volts sc-small" x={60} y={116} textAnchor="middle">
        limit 0.5 A
      </text>
      <Wire d="M100 80 H320" />
      <Wire d="M100 120 H320" flow={false} />
      {[150, 220, 290].map((x, i) => (
        <g key={x}>
          <path className="sc-wire" d={`M${x} 80 V120`} />
          <path className={"sc-flow sc-tap" + i} d={`M${x} 80 V120`} />
        </g>
      ))}
      <Label x={130} y={150}>
        board
      </Label>
      <Label x={206} y={150}>
        LED
      </Label>
      <Label x={274} y={150}>
        motor
      </Label>
      <Label x={20} y={40}>
        Supply: the most it can give
      </Label>
      <Label x={130} y={182}>
        Each part takes its own share
      </Label>
    </Frame>
  ),
  divider: () => (
    <Frame title="Two resistors in a row split the voltage between them">
      <Wire d="M80 73 V40 H180 V52" slow />
      <Wire d="M180 148 V170 H80 V135" slow />
      <Wire d="M180 92 V108" slow />
      <Battery x={80} y={105} up />
      <Resistor x={180} y={72} up />
      <Resistor x={180} y={128} up />
      <path className="sc-wire" d="M180 100 H250" />
      <circle className="sc-dot" cx={180} cy={100} r={4} />
      <rect className="sc-tag" x={250} y={86} width={70} height={28} rx={6} />
      <text className="sc-volts" x={285} y={105} textAnchor="middle">
        2.5 V
      </text>
      <Label x={196} y={60}>
        top half
      </Label>
      <Label x={196} y={142}>
        bottom half
      </Label>
      <Label x={250} y={78}>
        middle point
      </Label>
    </Frame>
  ),
  valve: () => (
    <Frame title="A few volts on the gate open a valve for a big current">
      <Wire d="M174 30 V70" />
      <Wire d="M174 130 V170" />
      <rect className="sc-chip" x={150} y={70} width={48} height={60} rx={4} />
      <path className="sc-channel" d="M174 76 V124" />
      <path className="sc-wire" d="M20 100 H150" />
      <path className="sc-gate-pulse" d="M20 100 H150" />
      <Label x={186} y={30}>
        big current: lamp or motor
      </Label>
      <Label x={206} y={104}>
        MOSFET: the valve
      </Label>
      <Label x={10} y={88}>
        board pin: 3.3 V
      </Label>
      <Label x={10} y={124}>
        gate: the handle
      </Label>
      <Label x={10} y={140}>
        takes almost no current
      </Label>
    </Frame>
  ),
  motor: () => (
    <Frame title="A motor spins with current; fast pulses set its speed">
      <Wire d="M120 150 H40 V60 H160" />
      <Wire d="M220 60 H300 V150 H182" />
      <Battery x={150} y={150} volts="6 V" />
      <circle className="sc-motor" cx={190} cy={60} r={30} />
      <text className="sc-volts" x={190} y={64} textAnchor="middle">
        M
      </text>
      <g className="sc-spin" style={{ transformOrigin: "190px 60px" }}>
        <rect
          className="sc-shaft"
          x={186}
          y={20}
          width={8}
          height={14}
          rx={2}
        />
      </g>
      <Label x={10} y={24}>
        Motor: spins with current
      </Label>
      <Label x={20} y={186}>
        Reverse the voltage and it spins the other way
      </Label>
    </Frame>
  ),
  kick: () => (
    <Frame title="Switching a motor or coil off throws back a spike; a diode across the coil catches it">
      <Wire d="M40 68 V40 H286 V89" flow={false} />
      <Wire d="M40 132 V160 H130" flow={false} />
      <Wire d="M170 160 H286 V104" flow={false} />
      <Battery x={40} y={100} volts="6 V" up />
      <path
        className="sc-coil"
        d="M230 40 V58 a8 8 0 0 0 0 16 a8 8 0 0 0 0 16 a8 8 0 0 0 0 16 a8 8 0 0 0 0 16 V160"
      />
      <path className="sc-diode" d="M278 104 H294 L286 90 Z M278 89 H294" />
      <circle className="sc-dot" cx={230} cy={40} r={4} />
      <circle className="sc-dot" cx={230} cy={160} r={4} />
      <path className="sc-switch" d="M130 160 L164 142" />
      <circle className="sc-dot" cx={130} cy={160} r={3} />
      <circle className="sc-dot" cx={170} cy={160} r={3} />
      <path
        className="sc-spike"
        d="M244 52 H274 V148 H244 Z M268 106 L274 98 L280 106"
      />
      <Label x={110} y={132}>
        switch opens
      </Label>
      <Label x={214} y={104} end>
        coil
      </Label>
      <Label x={298} y={84}>
        diode
      </Label>
      <Label x={298} y={100}>
        bar to +
      </Label>
      <Label x={298} y={134} tone="sc-bad">
        spike
      </Label>
      <Label x={20} y={190}>
        diode across the coil gives the spike a loop
      </Label>
    </Frame>
  ),
  power: () => (
    <Frame title="Power path: battery, fuse, switch, regulator, then the board">
      <Wire d="M72 100 H330" />
      <Battery x={54} y={100} volts="7.4 V" />
      <rect className="sc-fuse" x={92} y={92} width={34} height={16} rx={4} />
      <path className="sc-fuse-wire" d="M96 100 H122" />
      <rect className="sc-box" x={168} y={86} width={44} height={28} rx={4} />
      <text className="sc-volts sc-small" x={190} y={104} textAnchor="middle">
        5 V
      </text>
      <rect className="sc-board" x={250} y={78} width={66} height={44} rx={4} />
      <Label x={86} y={80}>
        fuse
      </Label>
      <Label x={152} y={72}>
        step-down
      </Label>
      <Label x={256} y={70}>
        board
      </Label>
      <Label x={20} y={150}>
        The fuse melts first, before wires burn.
      </Label>
      <Label x={20} y={172}>
        The step-down turns 7.4 V into a steady 5 V.
      </Label>
    </Frame>
  ),
  connector: () => (
    <Frame title="A connector is metal pressed on metal; loose means resistance and heat">
      <rect
        className="sc-housing"
        x={70}
        y={70}
        width={80}
        height={60}
        rx={6}
      />
      <rect className="sc-pin" x={150} y={90} width={60} height={8} />
      <rect className="sc-pin sc-loose" x={150} y={106} width={60} height={8} />
      <path className="sc-wire" d="M20 94 H70 M20 110 H70" />
      <path className="sc-flow" d="M20 94 H70" />
      <path className="sc-wire" d="M210 94 H340 M220 110 H340" />
      <path className="sc-flow" d="M210 94 H340" />
      <path className="sc-gap" d="M210 110 H220" />
      <Label x={70} y={58}>
        housing
      </Label>
      <Label x={226} y={86}>
        tight pin: no loss
      </Label>
      <Label x={226} y={132}>
        loose pin: heat
      </Label>
    </Frame>
  ),
  solder: () => (
    <Frame title="Heat the pad and pin together, then feed solder into the joint">
      <rect className="sc-pcb" x={40} y={130} width={280} height={18} rx={2} />
      <rect className="sc-pad" x={150} y={124} width={60} height={8} rx={2} />
      <rect className="sc-lead" x={176} y={70} width={8} height={78} />
      <path
        className="sc-fillet"
        d="M154 124 Q175 122 176 94 H184 Q185 122 206 124 Z"
      />
      <path className="sc-iron" d="M60 40 L168 112" />
      <path className="sc-tip" d="M160 106 L172 116" />
      <path className="sc-solder" d="M300 40 L194 112" />
      <Label x={20} y={22}>
        iron on pad and pin
      </Label>
      <Label x={206} y={22}>
        solder: other side
      </Label>
      <Label x={100} y={172}>
        good joint: smooth cone
      </Label>
      <Label x={40} y={172}>
        board
      </Label>
    </Frame>
  ),
  module: () => (
    <Frame title="A module has VCC for power, GND for the zero, and signal pins">
      <rect
        className="sc-board"
        x={110}
        y={40}
        width={140}
        height={80}
        rx={6}
      />
      <rect
        className="sc-chipbody"
        x={150}
        y={60}
        width={60}
        height={34}
        rx={3}
      />
      {["VCC", "GND", "OUT"].map((t, i) => (
        <g key={t}>
          <rect
            className="sc-pinhead"
            x={136 + i * 36}
            y={120}
            width={16}
            height={22}
          />
          <text
            className="sc-pinname"
            x={144 + i * 36}
            y={160}
            textAnchor="middle"
          >
            {t}
          </text>
        </g>
      ))}
      <Label x={20} y={182}>
        VCC: power in
      </Label>
      <Label x={140} y={182}>
        GND: zero
      </Label>
      <Label x={236} y={182}>
        OUT: signal
      </Label>
      <Label x={260} y={70}>
        sensor module
      </Label>
    </Frame>
  ),
  probe: () => (
    <Frame title="Black probe on ground, walk the red probe along the path">
      <Wire d="M60 73 V60 H226" />
      <Wire d="M236 60 H320 V150 H60 V135" flow={false} />
      <Battery x={60} y={105} up />
      {[110, 190, 270].map((x, i) => (
        <g key={x}>
          <circle className="sc-dot" cx={x} cy={60} r={4} />
          <text className="sc-volts sc-small" x={x} y={44} textAnchor="middle">
            {["5.0 V", "5.0 V", "0.0 V"][i]}
          </text>
        </g>
      ))}
      <path className="sc-gap" d="M226 60 H236" />
      <g className="sc-walk">
        <path className="sc-probe-red" d="M110 64 L120 110" />
      </g>
      <path className="sc-probe-black" d="M90 150 L100 186" />
      <Label x={231} y={82} mid>
        the break is here
      </Label>
      <Label x={106} y={186}>
        black probe stays on ground
      </Label>
      <Label x={130} y={124}>
        red probe moves along
      </Label>
    </Frame>
  ),
  supply: () => (
    <Frame title="Bench supply: set volts and a current limit with the output off, then short the leads to prove the limit">
      <rect
        className="sc-supply"
        x={20}
        y={30}
        width={170}
        height={130}
        rx={10}
      />
      <rect
        className="sc-display"
        x={32}
        y={42}
        width={90}
        height={46}
        rx={4}
      />
      <text className="sc-seg" x={77} y={61} textAnchor="middle">
        0.01 V
      </text>
      <text className="sc-seg sc-seg-a" x={77} y={80} textAnchor="middle">
        0.050 A
      </text>
      <circle className="sc-cc" cx={146} cy={52} r={7} />
      <circle className="sc-knob" cx={60} cy={126} r={17} />
      <path className="sc-knob-mark" d="M60 126 V112" />
      <rect
        className="sc-outbtn"
        x={92}
        y={116}
        width={36}
        height={20}
        rx={4}
      />
      <circle className="sc-term sc-term-red" cx={150} cy={142} r={8} />
      <circle className="sc-term" cx={174} cy={142} r={8} />
      <Wire d="M150 150 V182 H320 V120" />
      <Wire d="M174 134 V100 H320 V120" flow={false} />
      <circle className="sc-dot" cx={320} cy={120} r={4} />
      <Label x={134} y={40}>
        CC
      </Label>
      <Label x={196} y={56}>
        CC lit: limit holding
      </Label>
      <Label x={196} y={72}>
        volts drop to near 0
      </Label>
      <Label x={44} y={157}>
        knob
      </Label>
      <Label x={90} y={152}>
        output
      </Label>
      <Label x={226} y={94}>
        black lead (−)
      </Label>
      <Label x={226} y={176}>
        red lead (+)
      </Label>
      <Label x={312} y={124} end>
        leads shorted
      </Label>
      <Label x={32} y={22}>
        display: volts and amps
      </Label>
    </Frame>
  ),
  meter: () => (
    <Frame title="A meter: black lead in COM, red lead in V Ohm, tips together read near zero">
      <rect
        className="sc-meterbody"
        x={120}
        y={20}
        width={120}
        height={160}
        rx={12}
      />
      <rect
        className="sc-screen"
        x={136}
        y={36}
        width={88}
        height={40}
        rx={4}
      />
      <text className="sc-volts" x={180} y={63} textAnchor="middle">
        0.2 Ω
      </text>
      <circle className="sc-jack" cx={156} cy={160} r={7} />
      <circle className="sc-jack sc-redjack" cx={204} cy={160} r={7} />
      <path className="sc-probe-black" d="M156 160 Q80 170 70 110" />
      <path className="sc-probe-red" d="M204 160 Q290 170 290 110" />
      <Label x={128} y={196}>
        COM
      </Label>
      <Label x={196} y={196}>
        VΩ
      </Label>
      <Label x={20} y={100}>
        black lead
      </Label>
      <Label x={262} y={100}>
        red lead
      </Label>
    </Frame>
  ),
  meterways: () => (
    <Frame title="Volts: the meter touches both ends of a part. Current: the loop is opened and runs through the meter">
      <path className="sc-divide" d="M180 30 V186" />
      <Wire d="M30 73 V60 H80" />
      <Wire d="M120 60 H150 V150 H30 V135" />
      <Battery x={30} y={105} up />
      <Resistor x={100} y={60} />
      <path className="sc-probe-black" d="M74 60 Q74 80 88 90" />
      <path className="sc-probe-red" d="M126 60 Q126 80 112 90" />
      <circle className="sc-dot" cx={74} cy={60} r={3.5} />
      <circle className="sc-dot" cx={126} cy={60} r={3.5} />
      <MiniMeter x={74} y={90} reading="5.0 V" />
      <Label x={10} y={20}>
        volts: across a part
      </Label>
      <Label x={10} y={180}>
        loop stays closed
      </Label>
      <Wire d="M210 73 V60 H246" />
      <Wire d="M298 60 H330 V85" />
      <Wire d="M330 125 V150 H210 V135" />
      <Battery x={210} y={105} up />
      <Resistor x={330} y={105} up />
      <path className="sc-probe-red" d="M232 60 H248" />
      <path className="sc-probe-black" d="M296 60 H312" />
      <MiniMeter x={246} y={44} reading="50 mA" />
      <Label x={190} y={20}>
        current: in the loop
      </Label>
      <Label x={190} y={180}>
        loop runs through meter
      </Label>
    </Frame>
  ),
  capacitor: () => (
    <Frame title="A 100 nF capacitor at the chip's power pins holds the voltage steady when the chip gulps current">
      <rect className="sc-supply" x={14} y={32} width={52} height={56} rx={6} />
      <text className="sc-volts" x={40} y={64} textAnchor="middle">
        3.3 V
      </text>
      <Wire d="M66 46 H250" slow />
      <path className="sc-wire" d="M66 74 H250" />
      <path className="sc-wire" d="M232 46 V56 M232 64 V74" />
      <path className="sc-plate" d="M221 56 H243 M221 64 H243" />
      <circle className="sc-dot" cx={232} cy={46} r={3.5} />
      <circle className="sc-dot" cx={232} cy={74} r={3.5} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect
            className="sc-chippin"
            x={256 + i * 12}
            y={30}
            width={5}
            height={5}
          />
          <rect
            className="sc-chippin"
            x={256 + i * 12}
            y={85}
            width={5}
            height={5}
          />
        </g>
      ))}
      <rect
        className="sc-chipbody"
        x={250}
        y={34}
        width={52}
        height={52}
        rx={3}
      />
      <path className="sc-leader" d="M232 80 V93" />
      <Label x={16} y={24}>
        supply
      </Label>
      <Label x={252} y={22}>
        chip
      </Label>
      <Label x={92} y={38}>
        supply wire
      </Label>
      <Label x={92} y={90}>
        ground
      </Label>
      <Label x={344} y={106} end>
        100 nF at the chip's power pins
      </Label>
      <Label x={14} y={128}>
        no cap: voltage dips
      </Label>
      <Label x={190} y={128}>
        with cap: steady
      </Label>
      <rect className="sc-plot" x={14} y={136} width={158} height={50} rx={4} />
      <rect
        className="sc-plot"
        x={190}
        y={136}
        width={158}
        height={50}
        rx={4}
      />
      <path
        className="sc-trace sc-trace-bad"
        d="M22 150 H78 L86 176 L96 162 L108 152 L116 150 H164"
      />
      <path
        className="sc-trace sc-trace-good"
        d="M198 150 H254 L262 153 L272 151 L280 150 H340"
      />
      <Label x={98} y={178}>
        chip gulps
      </Label>
      <Label x={256} y={176}>
        cap feeds it
      </Label>
    </Frame>
  ),
  buses: () => (
    <Frame title="UART crosses TX to RX; I2C shares SDA and SCL, each module has an address; SPI shares clock and data, one CS line per chip">
      <text className="sc-busname" x={6} y={32}>
        UART
      </text>
      <Box x={48} y={12} w={48} h={32}>
        board
      </Box>
      <Wire d="M96 20 H150 L230 36 H280" slow />
      <Wire d="M280 20 H230 L150 36 H96" slow />
      <Box x={280} y={12} w={60} h={32}>
        module
      </Box>
      <Label x={100} y={16}>
        TX
      </Label>
      <Label x={100} y={49}>
        RX
      </Label>
      <Label x={276} y={16} end>
        TX
      </Label>
      <Label x={276} y={49} end>
        RX
      </Label>
      <Label x={190} y={53} mid>
        TX goes to RX
      </Label>

      <text className="sc-busname" x={6} y={106}>
        I2C
      </text>
      <Box x={48} y={72} w={48} h={60}>
        board
      </Box>
      <path className="sc-wire sc-thin" d="M96 80 H280 V62 H304" />
      <path className="sc-wire sc-thin" d="M96 124 H304 V62" />
      <path
        className="sc-wire sc-thin"
        d="M155 80 V90 M175 114 V124 M221 80 V90 M241 114 V124"
      />
      {[
        [155, 80],
        [221, 80],
        [175, 124],
        [241, 124],
      ].map(([cx, cy]) => (
        <circle key={cx} className="sc-dot" cx={cx} cy={cy} r={3} />
      ))}
      <SmallRes x={280} y={71} />
      <SmallRes x={304} y={71} />
      <Box x={140} y={90} w={50} h={24}>
        0x3C
      </Box>
      <Box x={206} y={90} w={50} h={24}>
        0x68
      </Box>
      <Label x={100} y={76}>
        SDA
      </Label>
      <Label x={100} y={120}>
        SCL
      </Label>
      <Label x={270} y={72} end>
        pull-ups
      </Label>
      <Label x={310} y={66}>
        3.3 V
      </Label>

      <text className="sc-busname" x={6} y={176}>
        SPI
      </text>
      <Box x={48} y={146} w={48} h={50}>
        board
      </Box>
      <path className="sc-bus" d="M96 152 H265 V162 M175 152 V162" />
      <path className="sc-wire sc-thin" d="M96 172 H150 M96 192 H255 V184" />
      <Box x={150} y={162} w={50} h={22}>
        chip 1
      </Box>
      <Box x={240} y={162} w={50} h={22}>
        chip 2
      </Box>
      <Label x={100} y={144}>
        SCK MOSI MISO: shared
      </Label>
      <Label x={104} y={168}>
        CS1
      </Label>
      <Label x={104} y={188}>
        CS2
      </Label>
    </Frame>
  ),
  joints: () => (
    <Frame title="Solder joints cut in half: good is a smooth cone; cold is a dull ball; too little leaves the pad bare; a bridge joins two pads">
      <Label x={10} y={22}>
        four joints, cut in half
      </Label>
      <rect className="sc-pcb" x={6} y={120} width={348} height={14} rx={2} />
      {[20, 110, 200, 285, 323].map((x, i) => (
        <rect
          key={x}
          className="sc-pad"
          x={x}
          y={114}
          width={i < 3 ? 50 : 22}
          height={6}
          rx={1}
        />
      ))}
      <path
        className="sc-joint"
        d="M21 114 Q40 110 42 82 H48 Q50 110 69 114 Z"
      />
      <ellipse className="sc-joint sc-cold" cx={135} cy={94} rx={17} ry={13} />
      <path
        className="sc-joint"
        d="M213 114 Q221 113 222 104 H228 Q229 113 237 114 Z"
      />
      <path
        className="sc-joint"
        d="M286 114 Q289 92 300 90 H330 Q341 92 344 114 Z"
      />
      {[45, 135, 225, 296, 334].map((x) => (
        <rect
          key={x}
          className="sc-pinlead"
          x={x - 3}
          y={52}
          width={6}
          height={90}
        />
      ))}
      {[
        [45, "good", "smooth cone"],
        [135, "cold", "dull ball"],
        [225, "too little", "pad bare"],
        [315, "bridge", "pads joined"],
      ].map(([x, name, why], i) => (
        <g key={name}>
          <Label x={Number(x)} y={160} mid tone={i ? "sc-bad" : "sc-good"}>
            {name}
          </Label>
          <Label x={Number(x)} y={176} mid>
            {why}
          </Label>
        </g>
      ))}
    </Frame>
  ),
  breadboard: () => (
    <Frame title="The same circuit as a schematic and on a breadboard: matching colours show which wire is which strip">
      <path className="sc-node sc-n1" d="M30 72 V42 H56" />
      <path className="sc-node sc-n2" d="M98 42 H124 V70" />
      <path className="sc-node sc-n3" d="M124 84 V114 H30 V80" />
      <path className="sc-sym" d="M18 72 H42" />
      <path className="sc-sym sc-sym-thick" d="M24 80 H36" />
      <path
        className="sc-sym"
        d="M56 42 l3 -6 l6 12 l6 -12 l6 12 l6 -12 l6 12 l6 -12 l3 6"
      />
      <path
        className="sc-sym sc-sym-fill"
        d="M116 70 H132 L124 84 Z M116 84 H132"
      />
      <path
        className="sc-sym"
        d="M135 72 L143 66 M139 66 H143 V70 M135 80 L143 74 M139 74 H143 V78"
      />
      <path
        className="sc-sym"
        d="M77 114 V122 M67 122 H87 M71 127 H83 M75 132 H79"
      />
      <circle className="sc-dot" cx={77} cy={114} r={3.5} />
      <text className="sc-sign sc-symtext" x={10} y={70}>
        +
      </text>
      <Label x={40} y={92}>
        5 V
      </Label>
      <path className="sc-sym" d="M8 143 H26 M17 135 V151" />
      <circle className="sc-dot" cx={17} cy={143} r={3.5} />
      <Label x={32} y={147}>
        dot: joined
      </Label>
      <path className="sc-sym" d="M8 164 H26 M17 156 V172" />
      <Label x={32} y={168}>
        no dot: not joined
      </Label>
      <rect className="sc-bb" x={158} y={30} width={194} height={142} rx={6} />
      <rect
        className="sc-tint sc-n1"
        x={166}
        y={38}
        width={178}
        height={12}
        rx={3}
      />
      <rect
        className="sc-tint sc-n3"
        x={166}
        y={152}
        width={178}
        height={12}
        rx={3}
      />
      {[
        [190, "sc-n1"],
        [232, "sc-n2"],
        [260, "sc-n3"],
      ].map(([x, n]) => (
        <rect
          key={n}
          className={"sc-tint " + n}
          x={Number(x) - 6}
          y={66}
          width={12}
          height={72}
          rx={4}
        />
      ))}
      {Array.from({ length: 9 }, (_, k) => (
        <g key={"r" + k}>
          <rect
            className="sc-hole"
            x={174 + k * 14}
            y={42}
            width={4}
            height={4}
          />
          <rect
            className="sc-hole"
            x={174 + k * 14}
            y={156}
            width={4}
            height={4}
          />
        </g>
      ))}
      {Array.from({ length: 12 }, (_, k) =>
        [74, 88, 102, 116, 130].map((y) => (
          <rect
            key={k + "-" + y}
            className="sc-hole"
            x={174 + k * 14}
            y={y - 2}
            width={4}
            height={4}
          />
        )),
      )}
      <path className="sc-node sc-n1" d="M190 44 V74" />
      <path className="sc-node sc-n3" d="M260 130 V158" />
      <path
        className="sc-legs"
        d="M190 102 H232 M241 89 L232 116 M251 89 L260 116"
      />
      <Resistor x={211} y={102} />
      <Led x={246} y={80} />
      <text className="sc-bbtext" x={340} y={48} textAnchor="end">
        +5 V
      </text>
      <text className="sc-bbtext" x={340} y={162} textAnchor="end">
        ground
      </text>
      <Label x={10} y={20}>
        schematic
      </Label>
      <Label x={160} y={20}>
        breadboard
      </Label>
      <Label x={10} y={190}>
        same colour = same connection
      </Label>
    </Frame>
  ),
};

export function Scene({ name }: { name: Name }) {
  return <div className="scene-wrap">{scenes[name]()}</div>;
}
