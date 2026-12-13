// One description for every circuit on the bench. Points are places a probe can
// touch. Every connection, wires included, is a part between two points.
export type Kind =
  | "battery"
  | "supply"
  | "resistor"
  | "pot"
  | "ldr"
  | "led"
  | "diode"
  | "switch"
  | "motor"
  | "capacitor"
  | "fuse"
  | "wire"
  | "mosfet" // a = drain, b = source, w = gate
  | "coil"; // relay coil; a switch with by = this id is its contact

export type LedColor = "red" | "yellow" | "green" | "blue" | "white";

export type Point = { id: string; x: number; y: number; label?: string };

export type Part = {
  id: string;
  kind: Kind;
  // a is + for sources, the anode for diodes and LEDs, + for electrolytics.
  a: string;
  b: string;
  w?: string; // potentiometer wiper, or MOSFET gate
  label?: string;
  via?: [number, number][]; // bends between a and b, for drawing only
  ohms?: number;
  watts?: number;
  volts?: number;
  limit?: number; // bench supply current limit, amps
  internal?: number; // battery internal resistance, ohms
  on?: boolean; // sources: false means switched off
  position?: number; // potentiometer, 0 at a, 1 at b
  light?: number; // light sensor, 0 dark to 1 bright
  color?: LedColor;
  vf?: number; // diode or LED forward drop at vfAt amps
  vfAt?: number;
  closed?: boolean;
  pulse?: { hz: number; duty: number };
  farads?: number;
  rated?: number; // capacitor voltage rating
  polarized?: boolean;
  v0?: number; // capacitor starting voltage
  amps?: number; // fuse rating, or the continuous rating of a diode or motor
  jammed?: boolean; // motor shaft held still
  reversed?: boolean;
  removed?: boolean;
  fixed?: boolean; // cannot be edited on the bench
  strip?: boolean; // breadboard metal, drawn without a body
  vth?: number; // MOSFET gate push where it starts to open, volts
  by?: string; // switch moved by this relay coil
  fault?: "open" | "short"; // a hidden fault: drawn as normal, behaves broken
  needs?: number; // a resistor standing in for a board: the push it needs, volts
};

export type Mode = "V" | "Ω" | "diode";

export type Circuit = {
  points: Point[];
  parts: Part[];
  ground?: string;
  probes?: { red: string | null; black: string | null };
  mode?: Mode;
  width?: number;
  height?: number;
};

// What happened to a part that was pushed too hard.
export type Damage = "open" | "short";

export type Live = {
  t: number;
  dtNext: number;
  heat: Record<string, number>; // 1 means running at its rating, steady
  damage: Record<string, Damage>;
  cap: Record<string, number>; // capacitor voltage
  coil: Record<string, number>; // current through a motor winding or relay coil
  spin: Record<string, number>; // motor speed, rad/s
  kick: Record<string, number>; // biggest recent push across a motor or coil
  fuse: Record<string, number>;
  cc: Record<string, boolean>; // bench supply holding its current limit
  vj: Record<string, number>; // last junction voltages, a warm start for the solver
  probe?: [string, string]; // meter in volts mode across these points (10 MΩ)
};

export type Solution = {
  v: Record<string, number>; // point voltages from ground
  i: Record<string, number>; // part current from a to b (sources: out of +)
  p: Record<string, number>; // power turned into heat, light or motion
  iw: Record<string, number>; // potentiometer wiper current into w
};
