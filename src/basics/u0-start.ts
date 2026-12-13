// Unit 0: the two instruments every later lesson leans on. Both lessons are
// required: the skip check never skips them.
import type { Unit } from "./index.ts";
import type { BenchState } from "../LiveBench.tsx";
import * as L from "../sim/library.ts";
import { amps, burnt, find } from "../sim/goals.ts";

const POWER =
  "Real power. Set the volts and a low current limit with OUT off. Switch OUT off before you move a wire.";

// A powered loop on the left and a loose resistor on the right, so the meter
// can try volts and ohms on both.
const meterBench = () =>
  L.make(
    [
      ["plus", 80, 80, "Source +"],
      ["out", 300, 80, "LED +"],
      ["low", 300, 300, "LED −"],
      ["gnd", 80, 300, "Source −"],
      ["A", 420, 110, "Loose end A"],
      ["C", 420, 290, "Loose end C"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 4.5,
        internal: 0.3,
        label: "4.5 V source",
      },
      { id: "r1", kind: "resistor", a: "plus", b: "out", ohms: 330, label: "R1" },
      { id: "led", kind: "led", a: "out", b: "low", label: "LED" },
      { id: "ground", kind: "wire", a: "low", b: "gnd", label: "Ground wire" },
      {
        id: "p1",
        kind: "resistor",
        a: "A",
        b: "C",
        ohms: 330,
        label: "Loose 330 Ω",
      },
    ],
    { red: null, black: null },
  );

const reads = (b: BenchState, mode: string, lo: number, hi: number) =>
  b.reading.mode === mode &&
  b.reading.value !== null &&
  b.reading.value >= lo &&
  b.reading.value <= hi;

export const u0: Unit = {
  title: "Start: meter and supply",
  line: "Measure volts, ohms and milliamps safely, and power a circuit with a current limit that catches your mistakes.",
  scene: "meter",
  skip: [
    [
      "You just measured an LED's current on the mA stop. Next you want the supply's voltage. What do you do first?",
      "Turn the dial back to ⎓V",
      "Move red to the 10A jack",
      "Press FUNC once for DC",
      "On mA the right jack goes through a near-zero shunt. Probing a supply there shorts it through the fuse.",
    ],
    [
      "The meter shows OL on the Ω stop with the probes on a resistor. What is most likely?",
      "An open path or a loose probe",
      "A resistor of exactly 0 Ω",
      "The resistor is still powered",
      "OL means open or over range. A powered part gives a wrong number, not a reliable OL.",
    ],
    [
      "An AI's test plan says: measure the LED's current by touching the mA probes across the LED. What's wrong?",
      "Current needs the meter in series",
      "The LED needs the 10A jack",
      "Nothing, that is how it works",
      "In mA the meter is nearly a wire. Across a part it becomes a short. Break the loop and put the meter in the gap.",
    ],
    [
      "You set 5 V and 0.020 A, then the leads touch by accident. What does the supply show?",
      "CC, about 20 mA, near 0 V",
      "CV, 5 V, current climbing",
      "CV, 5 V, then it switches off",
      "In CC it holds the current at the limit and lets the voltage drop. Only OCP would switch the output off.",
    ],
    [
      "A 10 A supply powers a board that needs 80 mA. How much current does the board get?",
      "About 80 mA",
      "10 A, the supply's rating",
      "Whatever the limit is set to",
      "The board takes what its resistance allows. The rating and the limit are ceilings, not targets.",
    ],
    [
      "You turned OCP on, then a jumper shorted the output. What happens?",
      "The output switches off",
      "The display shows CC and holds",
      "The voltage climbs to 32 V",
      "OCP cuts the output instead of limiting it. Turn it off for the CC demos in this course.",
    ],
  ],
  lessons: [
    {
      id: 54,
      lesson: {
        title: "Your multimeter",
        minutes: 20,
        pre: [],
        kit: "Crenova MS8233D meter, its leads, one 330 Ω resistor",
        aim: "Pick the right dial stop and jack for volts, ohms or milliamps, check your leads, and read a resistor.",
        idea: "The meter has three jobs you will use every evening. Volts: probes across two points, safe on a live circuit. Ohms and beep: only on parts with the power off, because the meter sends its own small test current. Milliamps: the meter goes in series, inside the loop, and is almost a wire while it measures.",
        example:
          "Dial on Ω, probes on a 330 Ω resistor: the screen shows 328.5 Ω, well inside its tolerance. Tips touching read about 0.2 Ω: that is your leads, not the part. Tips apart read OL: open, nothing connects them.",
        later:
          "The AI cannot see your board. Every claim it makes about your circuit, you check with this meter: is 3.3 V really there, is that wire really connected, is the LED really taking 8 mA.",
        predict:
          "With the dial on Ω, what will tips touching show, and what will tips apart show?",
        setup:
          "Plug the black lead into COM. Plug the red lead into the right-hand jack, marked VΩ and mA. Leave the 10A jack empty. Turn the dial to Ω, the third stop after OFF. Press FUNC until no diode or beep symbol shows. Hold the probes by their insulated grips only.",
        readings: [
          [
            "Tips touching",
            "Ω stop. Press the two metal tips firmly together and wait for the number to settle.",
            "Under 1 Ω",
            "low",
            ["Ω", "OL"],
          ],
          [
            "330 Ω resistor",
            "Ω stop. Lay the resistor on the mat. One tip on each leg. Keep your fingers off the legs.",
            "About 330 Ω",
            "314..346",
            ["Ω", "kΩ", "OL"],
          ],
        ],
        fix: "Tips touching jump around or read several ohms: a plug is half out or a lead is broken; wiggle each lead while the tips touch. 0.330 kΩ is the same as 330 Ω: read the unit. OL on the resistor: a tip slipped off a leg. A number that drifts on a high value: your fingers are across the legs.",
        apply:
          "Before trusting any reading, touch the tips together. After every mA reading, turn the dial back to ⎓V.",
        quiz: [
          [
            "The screen shows 0.468 kΩ on a resistor from the 470 Ω bag. What is it?",
            "A 470 Ω part, read in kΩ",
            "A 0.47 Ω part, mislabeled",
            "A short across its legs",
            "The meter picks its own range. 0.468 kΩ is 468 Ω, within 1% of 470 Ω.",
          ],
          [
            "Your last reading was 12 mA on the mA stop. You now touch the probes across a 5 V supply without turning the dial. What happens?",
            "The meter shorts it and the fuse blows",
            "It shows 5 V, since the jack is shared",
            "It shows OL, since the range is wrong",
            "On mA the meter is a near-zero resistance. Across a supply that is a short. Dial back to ⎓V every time.",
          ],
        ],
        required: true,
        units: ["Ω", "kΩ", "MΩ", "OL"],
        dial: "ohm",
        watch: true,
        video: [
          {
            id: "SLkPtmnglOI",
            title: "How to Use a Multimeter",
            channel: "SparkFun Electronics",
            start: 37,
            end: 244,
          },
          {
            id: "0Kdas77paY4",
            title: "10 Common Beginner Circuit Mistakes",
            channel: "Ben Finio",
            start: 804,
            end: 1045,
          },
        ],
        notice: [
          "SparkFun, 1:13: his meter has COM plus one jack for volts, ohms and milliamps, the same as yours. The clip stops at 4:04, before he probes a wall outlet: never do that.",
          "SparkFun, 3:44: a 5 V supply, resistor and red LED read about 3 V across the resistor, with the probes simply touching both ends.",
          "Ben Finio, 16:00: both probes in one breadboard row read 0 mA while the LED stays lit. The meter only counts current once the loop is broken and goes through it (15.4 mA at 17:22).",
        ],
      },
      card: {
        scene: "meterways",
        see: "Volts are read across two points and are safe on a live circuit. Ohms send the meter's own test current, so the part must be unpowered. Milliamps put the meter inside the loop, where it is almost a wire: across a supply on mA, it is a short.",
        play: {
          build: meterBench,
          text: "Put the probes on the loose resistor, then across the source and the LED. Switch between volts and ohms, and switch the source on and off.",
          goals: [
            {
              text: "Ohms on the loose resistor: about 330 Ω",
              test: (b) => reads(b, "Ω", 300, 360),
            },
            {
              text: "Volts across the source: about 4.5 V",
              test: (b) => reads(b, "V", 4.2, 4.7),
            },
            {
              text: "Try ohms on the live loop and see the meter refuse",
              test: (b) =>
                b.reading.mode === "Ω" &&
                b.reading.value === null &&
                find(b, "src")?.on !== false,
            },
          ],
        },
        safety:
          "On mA the meter is almost a wire: across a supply or battery it is a short, so it only ever goes in series. Never use the 10A jack in these lessons. After any mA reading, turn the dial back to ⎓V before you probe anything else.",
        check: ["seed-1"],
      },
    },
    {
      id: 55,
      lesson: {
        title: "Your bench supply",
        minutes: 20,
        pre: [54],
        kit: "Jesverty SPS-3010V supply, its red and black leads, 330 Ω resistor, breadboard, jumpers",
        aim: "Set volts and a current limit, prove the limit works, and read a real circuit's current off the supply.",
        idea: "The supply holds the voltage you set (CV) until the circuit asks for more current than your limit. Then it holds the current at the limit and lets the voltage fall (CC). The limit is your safety net: a wiring mistake gets a few milliamps instead of amps. OCP is different: it switches the output off instead of limiting, so keep OCP off for these lessons.",
        example:
          "Set 5.00 V and 0.020 A with OUT off. Touch the leads together and press OUT: CC lights, the current display shows 0.020 A and the voltage drops to near 0 V. Nothing gets warm. A 330 Ω resistor across the same 5 V takes about 15 mA, below the limit, so the supply stays in CV.",
        later:
          "Every new build the AI designs starts here: OUT off, set the volts, set a limit a little above what the circuit should take, wire, then OUT. If CC lights when it shouldn't, the circuit takes more than the plan said. Stop and look.",
        predict:
          "Leads touching at 5 V with a 0.020 A limit: what will the current display show, and what happens to the voltage?",
        setup:
          "Leave the front USB ports empty: they may stay live with OUT off. Check that OCP is off. Output off. Set 5.00 V and a 0.020 A limit. Plug the red lead into the + post and the black lead into the − post. Leave the green GND post empty: it is earth, not your circuit's ground.",
        readings: [
          [
            "Leads touching",
            "Output off. Clip the red and black leads together. Output on: CC lights. Read the supply's current display, then press OUT to switch off.",
            "About 20 mA (the display shows 0.020)",
            "0.018..0.022",
            ["mA", "A"],
          ],
          [
            "330 Ω on 5 V",
            "Output off. Put the 330 Ω from row 10 to row 15, with row 10 joined to the + rail and row 15 to the − rail. Clip red to the + rail and black to the − rail. Output on: CV stays lit. Read the supply's current display, then press OUT to switch off.",
            "About 15 mA",
            "0.013..0.017",
            ["mA", "A"],
          ],
        ],
        fix: "Leads touching show far more than 0.020 A: the limit was set too high; OUT off and set it again. The output switched off instead of showing CC: OCP is on; turn it off. The resistor reading shows 0.000: the loop is open, so check the jumper from row 15 to the − rail. CC lit on the resistor: the limit is under 0.015 A.",
        apply:
          "OUT off, set volts, set a low limit, wire, OUT on. The current display tells you what the whole circuit takes.",
        quiz: [
          [
            "You power a new sensor board at 5 V with a 0.050 A limit. CC lights at once and the voltage reads 0.4 V. What does it tell you?",
            "It takes over 50 mA: likely a short",
            "The board is working normally",
            "The supply is set to the wrong volts",
            "CC means the circuit asks for more than the limit. A small board near 0 V is almost always a short or a reversed part.",
          ],
          [
            "The supply is in CC with 0.020 A shown. You turn the voltage knob up from 5 V to 12 V. What does the current do?",
            "Stays at about 20 mA",
            "Rises to more than double",
            "Drops to about 8 mA",
            "In CC the limit decides the current. The voltage setting is only a ceiling the circuit never reaches.",
          ],
        ],
        required: true,
        powered: true,
        supply: [5, 0.02],
        units: ["mA", "A"],
        meter: "none",
        watch: true,
        video: [
          {
            id: "FfI3GRQbV0s",
            title: "Instrument Basics:  Bench Power Supplies - Workbench Wednesdays",
            channel: "element14 presents",
            start: 77,
            end: 471,
          },
        ],
        notice: [
          "At 2:32 he touches the leads together and turns the current knob to 100 mA. At 3:20 he says the output should be off while you connect them. Do it that way.",
          "At 3:50 his 12 V setting shows only 8.8 V on the resistor and the red CC light is on: the supply holds the current at the limit and gives up voltage.",
          "At 7:13: the green GND post is earth ground, not your circuit's minus. Leave it empty. (Skip 4:30–7:08.)",
        ],
      },
      card: {
        scene: "supply",
        see: "Two knobs, two ceilings: volts and amps. The circuit takes what its resistance allows, up to whichever ceiling it hits first. Hit the current ceiling and the supply holds the current and gives up voltage. That is CC, and it is what saves a mistake.",
        play: {
          build: L.supplyLeads,
          text: "Short the leads, raise the volts, then turn the limit up too far.",
          goals: [
            {
              text: "Short the leads: CC lights and the current holds near 50 mA",
              test: (b) => {
                const i = amps(b, "src");
                return !!b.live.cc.src && i > 0.04 && i < 0.06;
              },
            },
            {
              text: "Open the short, set 12 V or more: the limit keeps R1 safe",
              test: (b) =>
                (find(b, "src")?.volts ?? 0) >= 12 &&
                !!b.live.cc.src &&
                amps(b, "r1") > 0.04 &&
                !burnt(b, (p) => p.id === "r1"),
            },
            {
              text: "Raise the limit until R1 burns: the limit was protecting it",
              test: (b) => burnt(b, (p) => p.id === "r1"),
            },
          ],
        },
        safety: POWER + " Keep OCP off for CC demos. Leave the green GND post empty.",
        check: ["seed-2", "seed-1"],
      },
    },
  ],
};
