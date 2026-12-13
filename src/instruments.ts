// Step-by-step instrument setup for hands-on lessons: which meter dial
// position, and how to set the bench supply, each with a picture.
// Layouts come from the owner's reference photos in docs/reference/:
// Crenova MS8233D (6000 counts) and Jesverty SPS-3010V.
import { course } from "./course.ts";
import { units } from "./learning.ts";

export type MeterMode = "dcv" | "ohm" | "beep" | "diode" | "ma";
export type SupplyFocus =
  | "power"
  | "v"
  | "a"
  | "leads"
  | "out"
  | "adisplay"
  | "outoff"
  | "ocp"
  | "opn"
  | "vcoarse"
  | "vfine"
  | "acoarse"
  | "afine"
  | "vdisplay"
  | "red"
  | "black"
  | "gnd"
  | "clips";
export type MeterFocus = "com" | "red" | "dial" | "func";
export type Pic =
  | { kind: "meter"; mode: MeterMode; focus?: MeterFocus }
  | {
      kind: "supply";
      v: number;
      a: number;
      out: boolean;
      focus: SupplyFocus;
      cc?: boolean;
      // Which way to turn the focused knob.
      turn?: "cw" | "ccw";
      // Leads plugged in (always true once the setup is done).
      leads?: boolean;
    };
export type Step = { title: string; text: string; pic?: Pic };

// MS8233D dial, clockwise from OFF (owner's photo).
export const dial = [
  "OFF",
  "⎓V",
  "~V",
  "Ω",
  "cap",
  "Hz%",
  "µA",
  "mA",
  "A",
  "NCV",
] as const;

// A reading taken off the supply's own display needs no meter.
const supplyDisplay = (task: string) =>
  /supply's (current|flow|A) display/i.test(task);

export function meterMode(n: number): MeterMode | null {
  const c = course[n - 1];
  if (c.virtual || c.capture || c.meter === "none" || c.source === "wokwi")
    return null;
  const beepy = /with the beep|until the beep|that beep|it beeps/i.test(c.setup + c.readings.map((r) => r[1]).join(" "));
  if (c.dial) return c.dial === "ohm" && beepy ? "beep" : c.dial;
  if (n === 3 || n === 16) return "diode";
  if (!c.powered) return beepy ? "beep" : "ohm";
  const tasks = c.readings.map((r) => r[1]).filter((t) => !supplyDisplay(t));
  if (!tasks.length) return null;
  return c.readings.every((_, i) => units(n, i)[0] === "mA") &&
    tasks.every((t) => /mA/.test(t))
    ? "ma"
    : "dcv";
}

export const volts = (v: number) => v.toFixed(2);
export const amps = (a: number) => (a < 10 ? a.toFixed(3) : a.toFixed(2));

export const meterText: Record<MeterMode, [string, string]> = {
  dcv: [
    "Meter on DC volts",
    "Turn the dial to ⎓V, the first stop after OFF. The next stop, ~V, is AC: not that one. Black lead in COM, red lead in the right jack (VΩ). Leave 10A empty. Volts is safe on a live circuit; Ω and diode are not.",
  ],
  ohm: [
    "Meter on ohms",
    "Turn the dial to Ω, the third stop after OFF. That stop also holds diode and beep: press FUNC until the screen shows Ω with no diode or beep symbol. Black lead in COM, red in the right jack. Leave 10A empty.",
  ],
  beep: [
    "Meter on ohms with the beep",
    "Turn the dial to Ω, the third stop after OFF. Press FUNC until the beep symbol shows: a joined path beeps. Black lead in COM, red in the right jack. Leave 10A empty.",
  ],
  diode: [
    "Meter on diode test",
    "Turn the dial to the Ω stop, the third after OFF. Press FUNC until the diode symbol (→|) shows. Black lead in COM, red in the right jack. Leave 10A empty.",
  ],
  ma: [
    "Meter on milliamps",
    "Output off first. Dial to mA, the seventh stop after OFF; press FUNC if the screen shows AC. Red stays in the right jack. Never use 10A. On mA the meter is almost a short: put it in series, never across a part. Afterwards, turn the dial straight back to ⎓V.",
  ],
};

// The steps that come before the lesson's own wiring steps.
export function instrumentSteps(n: number): Step[] {
  const c = course[n - 1];
  const steps: Step[] = [];
  const mode = meterMode(n);
  if (mode) {
    const [title, text] = meterText[mode];
    steps.push({ title, text, pic: { kind: "meter", mode } });
  }
  if (c.supply) {
    const [v, a] = c.supply;
    const pic = (focus: SupplyFocus): Pic => ({
      kind: "supply",
      v,
      a,
      out: false,
      focus,
    });
    const ma = Math.round(a * 1000);
    // Lesson 55 teaches the supply knob by knob. Later lessons repeat it as
    // one card: the same routine, only the numbers change.
    if (n > 55) {
      steps.push({
        title: "Supply: " + volts(v) + " V, " + amps(a) + " A limit, output off",
        text:
          "Same routine as Your bench supply. POWER on, OUT off, OCP off. V-COARSE and V-FINE to " +
          volts(v) +
          " V. A-COARSE and A-FINE to " +
          amps(a) +
          " A (" +
          (a < 1 ? ma + " mA" : a + " A") +
          "). Red lead to +, black to −, green GND post empty.",
        pic: pic("v"),
      });
      return steps;
    }
    steps.push(
      {
        title: "Supply on, output off",
        text: "Nothing on the leads yet. Press POWER, the green button at the bottom left. If OUT lights by itself, press OUT to turn it off. The top display now shows the set voltage, the middle one the current limit. If OCP is lit, press the OCP button, left of OUT: with OCP on, the supply cuts out instead of limiting.",
        pic: pic("power"),
      },
      {
        title: "Set the voltage to " + volts(v) + " V",
        text:
          "Turn V-COARSE until the top display is near " +
          v +
          ", then V-FINE until it reads exactly " +
          volts(v) +
          ".",
        pic: pic("v"),
      },
      {
        title: "Set the current limit to " + amps(a) + " A",
        text:
          "Turn A-COARSE, then A-FINE, until the middle display reads " +
          amps(a) +
          ". That is " +
          (a < 1 ? ma + " mA" : a + " A") +
          ": the most current the supply will let through.",
        pic: pic("a"),
      },
      {
        title: "Plug in the leads",
        text: "Red lead into the red + post, black lead into the black − post. Leave the green GND post empty: it is the case's earth, not your circuit's ground.",
        pic: pic("leads"),
      },
    );
  }
  return steps;
}

// A picture for a lesson's own setup line or reading task, when it names a
// supply action. Lessons that use USB only get none.
export function linePic(n: number, line: string): Pic | undefined {
  const c = course[n - 1];
  if (!c.supply) return undefined;
  const [v, a] = c.supply;
  // A sentence warning what CC would mean ("CC lit instead means a short")
  // is not the state to draw.
  const said = line
    .split(/(?<=[.:;])\s+/)
    .filter((x) => !/means a short/i.test(x))
    .join(" ");
  const cc = /CC (lights|lit|is lit)|in CC/.test(said);
  // "Read the middle display… Then press OUT" is about the reading.
  const reading = /^Read the (middle|top) display/i.exec(line);
  if (reading)
    return { kind: "supply", v, a, out: true, focus: reading[1].toLowerCase() === "top" ? "vdisplay" : "adisplay", cc };
  if (/If OUT is lit, press it|press OUT so it goes dark|output off\b/i.test(line))
    return { kind: "supply", v, a, out: false, focus: "outoff", leads: true };
  if (/If OUT is dark, press it/i.test(line)) return { kind: "supply", v, a, out: true, focus: "out", cc };
  const knob = line.match(/\b([VA])-(COARSE|FINE)\b/);
  if (knob) {
    const turn = /counterclockwise/i.test(line) ? "ccw" : /clockwise/i.test(line) ? "cw" : undefined;
    const focus = (knob[1].toLowerCase() + knob[2].toLowerCase()) as SupplyFocus;
    // The display shows the new setting: "…to 7" on a V knob, "…: 0.020" on an A knob.
    const toV = knob[1] === "V" ? /to (\d+)\b/.exec(line) : null;
    const toA = knob[1] === "A" ? /(\d\.\d{3})\.?\s*$/.exec(line.trim()) : null;
    return {
      kind: "supply",
      v: toV ? Number(toV[1]) + (v % 1) : v,
      a: toA ? Number(toA[1]) : a,
      out: false,
      focus,
      turn,
      leads: true,
    };
  }
  if (supplyDisplay(line) || /middle display/i.test(line))
    return { kind: "supply", v, a, out: true, focus: "adisplay", cc };
  if (/top display/i.test(line)) return { kind: "supply", v, a, out: true, focus: "vdisplay", cc };
  if (/If OUT is dark, press it|(output|power) on\b|turn the output on/i.test(line))
    return { kind: "supply", v, a, out: true, focus: "out", cc };
  return undefined;
}

export const outHint =
  "Press OUT. CV lights: the supply is holding your voltage. CC lights: the circuit wants more current than the limit, so the supply holds the current and lets the voltage drop.";

// One action per step, with a picture, for the guided bench (Guide.tsx).
export type SetupStep = { do: string; why?: string; see?: string; pic?: Pic };

// Lesson 55 only: things you check once, the first time.
export function firstTimeSteps(n: number): SetupStep[] {
  const c = course[n - 1];
  if (n !== 55 || !c.supply) return [];
  const [v, a] = c.supply;
  const pic = (focus: SupplyFocus): Pic => ({ kind: "supply", v, a, out: false, focus });
  return [
    {
      do: "Look at the back of the supply. If it has a small 110V / 220V switch, make sure it is set to 110V.",
      why: "US wall outlets give about 120 V. The wrong setting can damage the supply.",
    },
    {
      do: "Plug the power cord into the back of the supply, then into a wall outlet.",
    },
    {
      do: "Pick up one of the two leads. One end has a banana plug, a metal pin with springy sides. The other end has a crocodile clip.",
      why: "The banana plug goes into the supply. The crocodile clip grabs your circuit.",
    },
    {
      do: "Press the green POWER button. Then find the small OPN letters under the middle display. Dark is right: skip the next step.",
      why: "OPN lit means the output switches itself on at power-up, before you have wired anything.",
      pic: pic("opn"),
    },
    {
      do: "Only if OPN is lit: hold OUT for 3 seconds, tap OUT once so the display shows 0, then hold OUT for 3 seconds again.",
      see: "The OPN letters go dark. The supply remembers this, so you only do it once.",
      pic: pic("opn"),
    },
  ];
}

// The bench supply routine, every lesson that uses it: knob by knob.
export function supplySteps(n: number): SetupStep[] {
  const c = course[n - 1];
  if (!c.supply) return [];
  const [v, a] = c.supply;
  const ma = Math.round(a * 1000);
  const pic = (focus: SupplyFocus, turn?: "cw" | "ccw"): Pic => ({
    kind: "supply",
    v,
    a,
    out: false,
    focus,
    turn,
  });
  // The displays have four digits. Each knob is also a button: pressing it
  // picks which digit blinks, turning changes that digit, and 3 s untouched
  // saves it. COARSE owns the first two digits, FINE the last two.
  const vs = (v < 10 ? "0" : "") + volts(v); // "05.00"
  const as = amps(a); // "0.020"
  const vHead = String(Math.floor(v)),
    vTail = vs.slice(3);
  const aHead = as.slice(0, 3),
    aTail = as.slice(3);
  return [
    {
      do: "If the displays are dark, press the green POWER button at the bottom left.",
      see: "The three displays light up: volts (V) on top, amps (A) in the middle, watts (W) at the bottom.",
      pic: pic("power"),
    },
    {
      do: "Look at the OUT button. If it is lit, press it once so it goes dark.",
      why: "Dark OUT means nothing comes out of the posts. The displays now show your settings, not live readings.",
      pic: pic("outoff"),
    },
    {
      do: "Look at the red OCP letters under the middle display. Dark is right: skip the next step.",
      why: "With OCP on, the supply cuts the power instead of holding your current limit. These lessons need the limit.",
      pic: pic("ocp"),
    },
    {
      do: "Only if OCP is lit: press the OCP button, turn V-COARSE (the top knob) left until the display shows 0, then press OCP again.",
      see: "The OCP letters go dark and the normal displays come back.",
      pic: pic("ocp"),
    },
    {
      do: "Press the top knob, V-COARSE, like a button. A digit before the dot on the top display starts blinking.",
      why: "Every knob is also a button. Pressing picks a digit; turning changes it. V-COARSE owns the two digits before the dot.",
      pic: pic("vcoarse"),
    },
    {
      do: `Turn V-COARSE until the volts before the dot read ${vHead}. If the other digit is blinking, press the knob again to switch.`,
      why: "Clockwise counts up, counterclockwise counts down.",
      see: `Top display: ${vHead}. and then two more digits`,
      pic: pic("vcoarse", "cw"),
    },
    {
      do: `Press the second knob, V-FINE, then turn it until the two digits after the dot read ${vTail}. Press it again to switch digits.`,
      why: "V-FINE owns the two digits after the dot: tenths and hundredths of a volt.",
      see: `Top display: ${volts(v)}`,
      pic: pic("vfine", "cw"),
    },
    {
      do: "Take your hands off the knobs and wait 3 seconds.",
      see: "The blinking stops. Your voltage is saved, even after POWER off.",
      pic: pic("v"),
    },
    {
      do: `Press the third knob, A-COARSE, then turn it until the middle display starts with ${aHead}. Press it again to switch digits.`,
      why: "A-COARSE owns the first two digits of the current limit. Start low: a small limit is the safety net.",
      pic: pic("acoarse", "ccw"),
    },
    {
      do: `Press the bottom knob, A-FINE, then turn it until the last two digits read ${aTail}. Press it again to switch digits.`,
      why: `${amps(a)} A is ${ma} mA (milliamps): move the dot three places right. It is the most current the supply will push, so a mistake only gets ${ma} mA.`,
      see: `Middle display: ${amps(a)}`,
      pic: pic("afine", "cw"),
    },
    {
      do: "Take your hands off the knobs and wait 3 seconds.",
      see: `The blinking stops. The display shows ${volts(v)} V and ${amps(a)} A.`,
      pic: pic("a"),
    },
    {
      do: "Push the red lead's banana plug into the red + post on the right, until it stops.",
      pic: pic("red"),
    },
    {
      do: "Push the black lead's banana plug into the black − post on the left.",
      pic: pic("black"),
    },
    {
      do: "Leave the green GND post in the middle empty.",
      why: "GND connects to the earth wire of the wall plug, not to your circuit. Your circuit's ground is the black − post.",
      pic: pic("gnd"),
    },
    {
      do: "Lay the two crocodile clips apart on the table so they cannot touch.",
      why: "If the clips touch while the output is on, that is a short circuit.",
      pic: pic("clips"),
    },
  ];
}

const dialStep: Record<MeterMode, SetupStep[]> = {
  dcv: [
    {
      do: "Turn the dial one click clockwise from OFF, to ⎓V: the V with a straight line and dashes.",
      why: "That is DC volts. The next stop, ~V, is for AC wall power: not that one.",
      see: "The screen shows DC and V.",
    },
  ],
  beep: [
    {
      do: "Turn the dial three clicks clockwise from OFF, to the stop marked Ω.",
      why: "The meter sends its own tiny current, so the board must have no power.",
    },
    {
      do: "Press FUNC until the beep symbol (a little speaker) shows. Touch the two probe tips together.",
      see: "A beep and a reading near 0 Ω: a joined path beeps.",
    },
  ],
  ohm: [
    {
      do: "Turn the dial three clicks clockwise from OFF, to the stop marked Ω.",
      why: "Ω (ohms) measures resistance. The meter sends its own tiny current, so the part must have no power.",
    },
    {
      do: "Press FUNC until the screen shows Ω with no diode or beep symbol next to it.",
      why: "That one dial stop holds three jobs; FUNC switches between them.",
    },
  ],
  diode: [
    {
      do: "Turn the dial three clicks clockwise from OFF, to the stop marked Ω.",
    },
    {
      do: "Press FUNC until the diode symbol (→|) shows on the screen.",
    },
  ],
  ma: [
    {
      do: "Turn the dial seven clicks clockwise from OFF, to mA.",
      why: "mA (milliamps) measures current. On mA the meter is almost a plain wire, so it always goes inside the loop, never across a part.",
    },
    {
      do: "If the screen shows AC, press FUNC once so it shows DC.",
    },
  ],
};

// Meter setup for lessons that use the real meter.
export function meterSteps(n: number): SetupStep[] {
  const c = course[n - 1];
  if (c.virtual || c.capture || c.source === "wokwi") return [];
  const mode = meterMode(n);
  if (!mode) return [];
  return [
    {
      do: "Plug the black probe into the middle jack, marked COM.",
      pic: { kind: "meter", mode, focus: "com" },
    },
    {
      do: "Plug the red probe into the right jack, marked VΩHz mAµA.",
      why: "Never the left 10A jack in these lessons. It is for big currents only: a probe in it is almost a plain wire, so touching anything with it makes a short.",
      pic: { kind: "meter", mode, focus: "red" },
    },
    ...dialStep[mode].map((s, i) => ({
      ...s,
      pic: { kind: "meter", mode, focus: i ? "func" : "dial" } as Pic,
    })),
  ];
}
