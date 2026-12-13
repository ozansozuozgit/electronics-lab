// Unit 7: fault-finding. Read the datasheet lines that decide whether a part
// survives, then find faults by measuring a circuit while it works. Both
// lessons end in a hidden-fault hunt on the live bench.
import type { Unit } from "./index.ts";
import * as L from "../sim/library.ts";
import { amps, brownout, ohms, removed, volts } from "../sim/goals.ts";

// A 5 V sensor output brought down to an ESP32 pin by two resistors. The pin's
// clamp diode to the 3.3 V rail shows what happens above the datasheet's
// maximum. 1 kΩ on top and 2.2 kΩ below puts the pin near 3.4 V.
const echoDivider = (bottom = 2200) =>
  L.make(
    [
      ["e", 80, 80, "Echo 5 V"],
      ["m", 270, 80, "ESP32 pin"],
      ["rail", 440, 80, "3.3 V rail"],
      ["ml", 270, 300],
      ["rl", 440, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "echo",
        kind: "battery",
        a: "e",
        b: "gnd",
        volts: 5,
        internal: 0.05,
        label: "Sensor echo",
      },
      { id: "rt", kind: "resistor", a: "e", b: "m", ohms: 1000, label: "Top" },
      {
        id: "rb",
        kind: "resistor",
        a: "m",
        b: "ml",
        ohms: bottom,
        label: "Bottom",
      },
      {
        id: "clamp",
        kind: "diode",
        a: "m",
        b: "rail",
        amps: 0.005,
        label: "Pin clamp diode",
      },
      {
        id: "reg",
        kind: "battery",
        a: "rail",
        b: "rl",
        volts: 3.3,
        internal: 0.2,
        label: "ESP32 3.3 V",
      },
      { id: "g1", kind: "wire", a: "rl", b: "ml" },
      { id: "ground", kind: "wire", a: "ml", b: "gnd", label: "Ground wire" },
    ],
    { red: "m" },
  );

export const u7: Unit = {
  title: "Fault-finding",
  line: "Check a part against its datasheet and find a fault by measuring a working circuit.",
  scene: "probe",
  skip: [
    [
      "An AI wires an HC-SR04's Echo through a single 1 kΩ resistor into an ESP32 pin, nothing to ground, and says the resistor makes it safe. What do you say?",
      "Add a bottom resistor; the pin still sits over 3.6 V",
      "Fine: the resistor limits the current well enough",
      "Swap it for 10 Ω so the signal edge stays sharp",
      "With nothing to ground, the pin's clamp diode holds it near 3.8 V and carries current into the 3.3 V rail. A second resistor to ground makes a divider that lands near 3.3 V.",
    ],
    [
      "A battery pack reads 6.2 V at rest and 4.9 V while the robot drives. What does that tell you?",
      "The pack or its wiring can't give that current",
      "The meter is on the wrong range for 6 V",
      "The motors are adding voltage to the pack",
      "A weak part only drops volts when current passes through it. Measure under load to find which part.",
    ],
    [
      "Black on ground. Supply + reads 5 V, the near end of a jumper 5 V, its far end 0 V. Where is the fault?",
      "In that jumper or the holes it sits in",
      "In the supply's current limit setting",
      "In the last part before ground",
      "A good jumper drops almost nothing. The full 5 V across it means it is open.",
    ],
    [
      "A diode's datasheet says it drops up to 1.1 V. The meter's diode test reads 0.55 V. What does that mean?",
      "Normal: the 1.1 V is at 1 A, the meter uses about 1 mA",
      "The diode is half failed and should be binned",
      "It is a different diode from the one on the sheet",
      "Every datasheet number holds only at its printed test conditions.",
    ],
    [
      "Your kit's '2N2222' has three legs. The AI's diagram says E-B-C. How do you confirm it?",
      "Its datasheet's pinout, then the meter finds the base",
      "Trust the diagram, since the printed part name matches",
      "Measure the ohms between each pair of legs in turn",
      "Kits mix E-B-C and C-B-E parts. The diode test proves which leg is the base and that it is NPN, but not which end is E: the exact part's pinout drawing decides that."
    ],
    [
      "A sensor module's datasheet lists supply 3.0–5.5 V, absolute maximum 6 V. Its output swings to its supply. Which rail do you give it on an ESP32 build?",
      "3.3 V, so its output suits the pin",
      "6 V, the most it can safely take",
      "5.5 V, the top of its supply range",
      "Inside its range it works on either rail. Powered from 3.3 V, its output can never exceed what the ESP32 pin takes.",
    ],
  ],
  lessons: [
    {
      id: 85,
      lesson: {
        title: "Datasheet key lines",
        minutes: 25,
        pre: [84],
        kit: "Black axial diode, 2N3904 from the BJT kit, meter, datasheets on your laptop",
        aim: "Find the datasheet lines that decide whether a part survives your circuit, and check one against the real part.",
        idea: "A datasheet is the part's API docs, and five places matter: absolute maximum ratings (the cliff edge, never a target), recommended operating conditions (where you design), the electrical characteristics table, the pinout, and the package. Every number holds only under the test conditions printed next to it. Search the exact part number printed on the body, never a family name like 'ESP32' or 'diode'.",
        example:
          "The ESP32 datasheet puts the pin maximum at about 3.6 V, and counts an input as high above about 2.5 V. So a 5 V sensor output needs a divider that lands between those with margin: 2.2 kΩ on top and 3.3 kΩ below gives about 3.0 V. The same sheet's drive table is why you keep each pin under about 10–12 mA; 40 mA is the absolute maximum. The 1N4007 sheet says it drops up to 1.1 V, but at 1 A; at the 1 mA your meter uses it reads about 0.55 V.",
        later:
          "AI quotes specs from memory and mixes up similar parts. When it names a part, open the datasheet for that exact part number and check the maximum voltage, the operating range and the pinout yourself.",
        predict:
          "The 1N4007 datasheet says it drops up to 1.1 V. Will the meter's diode test read more, less or about the same, and why?",
        setup:
          "Read the printing on one black diode under a phone light. Search that number plus 'datasheet' and open a PDF from the maker, such as onsemi, Vishay or Diodes Inc. Find the maximum forward current, the maximum reverse voltage, and the forward voltage with its test current. Do the same for the 2N3904 and find its pinout drawing. Turn the meter dial to Ω and press FUNC until the diode symbol shows. Hold the 2N3904 flat face toward you, legs down, and match it to the pinout drawing you just found: for onsemi's 2N3904 that is emitter, base, collector from left to right.",
        readings: [
          [
            "Diode forward",
            "Diode stop. Red on the end without the band, black on the banded end.",
            "About 0.5–0.7 V",
            "0.45..0.8",
            ["V", "mV", "OL"],
          ],
          [
            "2N3904 base to emitter",
            "Diode stop. Red on the middle leg (base), black on the left leg (emitter), flat face toward you.",
            "About 0.6–0.75 V",
            "0.5..0.85",
            ["V", "mV", "OL"],
          ],
        ],
        fix: "OL both ways on the diode: wrong dial stop, or the probes aren't biting the leads. Near 0 V both ways: the diode is shorted; bin it. Base to emitter reads OL: your part's legs are in another order. Put red on each leg in turn: the leg that reads about 0.7 V to both others is the base. That finds the base only; which outer leg is E comes from the exact part's pinout drawing. Some kit '2N2222' parts are C-B-E, not E-B-C.",
        apply:
          "Design inside the recommended conditions, stay well clear of absolute maximum, and read the test conditions next to every number.",
        quiz: [
          [
            "An AI says ESP32 pins are 5 V tolerant and wires a 5 V sensor output straight in. What does the datasheet say?",
            "Maximum is about 3.6 V; it needs a divider",
            "Fine: ESP32 inputs are rated for 5 V",
            "Fine, as long as the wire stays short",
            "The absolute maximum table is the cliff edge. Above it the pin's clamp diode takes the excess until it fails.",
          ],
          [
            "A MOSFET datasheet shows RDS(on) 0.02 Ω at VGS 10 V. Your ESP32 pin gives 3.3 V. What does that tell you about 3.3 V?",
            "Nothing good: it may barely turn on",
            "It stays near 0.02 Ω, close enough",
            "It drops lower, since 3.3 V is gentler",
            "A number only holds at its test conditions. For a 3.3 V pin, look for RDS(on) listed at VGS 2.5 V.",
          ],
        ],
        dial: "diode",
        video: [
          {
            id: "v2d5H5k_SAc",
            title: "How To Read A Datasheet - Electronics with Becky Stern | DigiKey",
            channel: "DigiKey",
            start: 123,
            end: 537,
          },
        ],
        notice: [
          "At 2:52 one datasheet often covers a family of parts; find your exact variant before reading any number.",
          'At 3:07 the absolute maximum table is the "do not exceed" list; the recommended operating conditions beside it at 3:40 are where you design.',
          "At 5:38 each number in the LED table has a Condition column (If = 20 mA): the 2.1 V forward voltage holds only at that current, and at 6:33 that pair picks the resistor.",
          "At 8:37 the 28–40 mA pin figures are limits, not a working current; keep an ESP32 pin under about 10–12 mA.",
        ],
      },
      card: {
        scene: "module",
        see: "The absolute maximum table is the cliff edge; the recommended conditions are the road. Every number holds only at its printed test conditions. A 5 V signal into an ESP32 pin must land between the datasheet's 2.5 V high threshold and its 3.6 V maximum.",
        play: {
          build: () => echoDivider(4700),
          text: "The AI picked 1 kΩ on top and 4.7 kΩ below. Measure the pin, then make it fit the datasheet.",
          goals: [
            {
              text: "Bring the pin inside the datasheet window, 2.5 to 3.6 V",
              test: (b) =>
                !removed(b, "rb") && volts(b, "m") >= 2.5 && volts(b, "m") <= 3.6,
            },
            {
              text: "Drop the pin under 2.5 V: the ESP32 may read Echo as low",
              test: (b) => volts(b, "m") < 2.4 && volts(b, "m") > 0.5,
            },
            {
              text: "Take the bottom resistor out: the clamp diode carries current",
              test: (b) => removed(b, "rb") && amps(b, "clamp") > 0.0005,
            },
          ],
        },
        fault: {
          build: () => echoDivider(2200),
          part: "rb",
          how: "open",
          why: "The bottom resistor was open inside. Nothing pulled the pin down, so it rose past the datasheet's 3.6 V maximum and the clamp diode carried current into the 3.3 V rail. A working bottom resistor shows about 3.4 V across it and about 1.5 mA through it.",
        },
        safety:
          "Unpowered parts only. Diode test sends about 1 mA from the meter, which is safe for any diode or transistor.",
        check: ["seed-29", "seed-25", "seed-36"],
      },
    },
    {
      id: 86,
      lesson: {
        title: "Measure it live",
        minutes: 25,
        pre: [85],
        kit: "Bench supply at 5 V (limit 30 mA), 100 Ω and 220 Ω from the assortment, breadboard, jumpers, meter",
        aim: "Find a weak link by measuring a working circuit, with current passing, one point at a time.",
        idea: "A part with no current through it drops no voltage, so a bad joint, thin wire or tired battery reads fine at rest. Load the circuit and the weak part takes volts. So measure while it runs: black stays on ground, red walks the path from the supply. The reading stays high until a part that should use voltage; an early fall marks the fault, and the full supply voltage across a wire or switch means it is open.",
        example:
          "A 100 Ω resistor plays a corroded joint. With nothing after it, its far end reads 5.0 V. Add a 220 Ω load and about 16 mA passes; the far end falls to about 3.4 V, because the 'joint' now takes 1.6 V. An ESP32 behind a joint like that resets the moment Wi-Fi starts.",
        later:
          "An AI cannot see your bench. Two numbers taken under load, such as 'supply + reads 5.02 V, the board's 5V pin reads 4.1 V with Wi-Fi on', tell it more than any description.",
        predict:
          "The far end reads 5 V with nothing connected. Will it stay at 5 V when you add the 220 Ω load?",
        setup:
          "Output off. Set 5 V and a 30 mA limit on the displays, and leave OCP off. Put the 100 Ω from supply + to a free breadboard row: that row is the far end. Run a jumper from supply − to the ground rail. Press OUT.",
        readings: [
          [
            "Far end, no load",
            "Dial on ⎓V. Black on supply −, red on the far-end row.",
            "About 5 V",
            "4.8..5.2",
            ["V", "mV"],
          ],
          [
            "Far end, 220 Ω load",
            "Output off. Add the 220 Ω from the far-end row to the ground rail. Output on, same probes. Afterwards, put red on the supply end of the 100 Ω and black on its far end to see the drop across it. Output off when you finish.",
            "About 3.4 V",
            "3.1..3.7",
            ["V", "mV"],
          ],
        ],
        fix: "Still 5 V with the load: the 220 Ω isn't reaching the ground rail, or the rail is split halfway. Near 0 V: the 100 Ω isn't in the far-end row. The supply shows CC and the voltage sags: something is shorted, or the limit is below about 20 mA. Across a good jumper or closed switch you read under 0.1 V; the full supply voltage across one means it is open.",
        apply:
          "Measure rails with the load running and the black probe parked on ground. Write each number down as you walk the path.",
        quiz: [
          [
            "Your ESP32 resets when Wi-Fi starts. At rest its 5V pin reads 5.0 V. What do you measure next?",
            "The 5V pin while Wi-Fi is running",
            "The 5V pin again with USB unplugged",
            "The resistance of the USB cable alone",
            "The fault only shows under load. A meter averages, so even a small sag on screen hints at deeper, shorter dips.",
          ],
          [
            "Black on ground. One side of a switch reads 5.0 V, the other side 0 V, and the LED is dark. What is wrong?",
            "The switch is open or broken inside",
            "The LED has burnt out open inside",
            "The supply has gone into CC mode",
            "A closed switch drops almost nothing. The full voltage across it means there is no path through it.",
          ],
        ],
        powered: true,
        supply: [5, 0.03],
        dial: "dcv",
        video: [
          {
            id: "n9tZAbR78wI",
            title: "Always Load Your Circuits Appropriately!",
            channel: "Automotive Diagnostics & Programming",
          },
          {
            id: "qPpHRuddhh4",
            title: "The Best Way to Perform a Voltage Drop Test",
            channel: "Opus IVS",
          },
        ],
        notice: [
          "At 0:51 the meter shows a full 12 V with little load, so the ground looks fine.",
          "At 1:39 the probes go across the one connection: red on the module's ground pin, black on battery −.",
          "At 2:12 the 2 A bulb goes on and the drop across that connection jumps from 0.19 V to 12.4 V: the weak link only shows with current flowing.",
          "At 3:15 the fault was a bolt that looked tight; fixed, the drop is 0.15 V.",
        ],
      },
      card: {
        scene: "probe",
        see: "A part with no current through it drops no voltage, so a weak link hides at rest. Keep black on ground and walk red along the path while the circuit works. The fault sits where the reading falls too early.",
        play: {
          build: L.loadSag,
          text: "Start the motor and watch the board's end sag. Make the wire thinner until the board browns out, then fix it.",
          goals: [
            {
              text: "Motor on, raise the wire to 4.7 Ω: the board browns out",
              test: (b) => brownout(b, "board"),
            },
            {
              text: "Fix it: make the wire 0.1 Ω with the motor running",
              test: (b) =>
                ohms(b, "wireR") <= 0.1 &&
                amps(b, "motor") > 0.05 &&
                volts(b, "a") >= 4.5,
            },
          ],
        },
        fault: {
          build: L.loadSag,
          part: "wireR",
          how: "value",
          ohms: 10,
          why: "The 'long thin wire' was really 10 Ω, like a corroded joint. With only the board drawing current, about 0.8 V dropped across it and the far end sat near 4.2 V, under what the board needs. Across a good wire you read close to 0 V.",
        },
        safety:
          "Real power. Bench supply at 5 V with a 30 mA limit. Switch the output off before you move a wire. Both resistors stay under 0.1 W, so they stay cool.",
        check: ["seed-2", "seed-21"],
      },
    },
  ],
};
