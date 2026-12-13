// Unit 1: how circuits work. Voltage, current, the loop and ground, then the
// patterns every build reuses: series, parallel, LEDs, heat, dividers and
// shared grounds.
import type { Unit } from "./index.ts";
import type { BenchState } from "../LiveBench.tsx";
import * as L from "../sim/library.ts";
import {
  amps,
  burnt,
  burntKind,
  find,
  hot,
  nothingBurnt,
  ohms,
  removed,
  shorted,
  volts,
} from "../sim/goals.ts";

const POWER =
  "Real power. Bench supply with a low current limit and OCP off. Switch the output off before you move a wire.";

// True when the meter is in volts mode with its probes on these two nodes,
// in either order. Each side may name several points that are one node.
const probing = (b: BenchState, x: string[], y: string[]) => {
  const p = b.live.probe;
  return (
    !!p &&
    ((x.includes(p[0]) && y.includes(p[1])) ||
      (y.includes(p[0]) && x.includes(p[1])))
  );
};

// The schematic from lesson 57: supply, switch, R1 and an LED, with every
// node labeled.
const schematic = () =>
  L.make(
    [
      ["plus", 80, 80, "Supply +"],
      ["sw1", 250, 80, "After switch"],
      ["out", 420, 80, "LED +"],
      ["low", 420, 300, "LED −"],
      ["gnd", 80, 300, "Supply −"],
    ],
    [
      {
        id: "src",
        kind: "supply",
        a: "plus",
        b: "gnd",
        volts: 5,
        limit: 0.02,
        label: "Bench supply",
      },
      {
        id: "sw",
        kind: "switch",
        a: "plus",
        b: "sw1",
        closed: true,
        label: "Switch",
      },
      { id: "r1", kind: "resistor", a: "sw1", b: "out", ohms: 330, label: "R1" },
      { id: "led", kind: "led", a: "out", b: "low", color: "red", label: "LED" },
      { id: "ground", kind: "wire", a: "low", b: "gnd", label: "Ground wire" },
    ],
    { red: "out" },
  );

// One resistor straight across 6 V, to heat on purpose. Heat goes as the
// square of the load, so 100 Ω overheats without burning and 47 Ω burns.
const heater = () =>
  L.make(
    [
      ["plus", 80, 80, "Supply +"],
      ["top", 400, 80, "R1 top"],
      ["low", 400, 300],
      ["gnd", 80, 300, "Supply −"],
    ],
    [
      {
        id: "src",
        kind: "supply",
        a: "plus",
        b: "gnd",
        volts: 6,
        limit: 0.5,
        label: "Bench supply",
      },
      { id: "w1", kind: "wire", a: "plus", b: "top" },
      {
        id: "r1",
        kind: "resistor",
        a: "top",
        b: "low",
        ohms: 330,
        watts: 0.25,
        label: "R1",
      },
      { id: "ground", kind: "wire", a: "low", b: "gnd", label: "Ground wire" },
    ],
    { red: "top" },
  );

export const u1: Unit = {
  title: "How circuits work",
  line: "Read a schematic, predict roughly what voltage and current each part gets, and spot shorts, missing resistors and missing grounds.",
  scene: "loop",
  skip: [
    [
      "An LED loop runs from the supply's + through a resistor and the LED. The wire from the LED back to − falls out. You probe the LED's + leg against −. What do you read?",
      "The full supply voltage",
      "0 V, nothing is connected",
      "About 2 V, the LED's drop",
      "With no current, the resistor drops nothing, so the full voltage reaches the break.",
    ],
    [
      "An AI's wiring list for a status light: 5 V pin to the LED's long leg, short leg to GND. What's wrong?",
      "No resistor sets the current",
      "The LED is wired in backwards",
      "LEDs need 3.3 V, never 5 V",
      "Once lit, an LED barely limits its own current. Without a resistor it takes far too much and fails.",
    ],
    [
      "Two 1 kΩ resistors share both ends. What does the meter read across the pair?",
      "About 500 Ω",
      "About 2 kΩ",
      "About 1 kΩ",
      "Side by side, each is a separate path, so together they pass more current: half the resistance.",
    ],
    [
      "A 100 Ω, 0.25 W resistor sits across 5 V. It takes 50 mA. Is it OK?",
      "No, it runs at its full rating",
      "Yes, 50 mA is a small current",
      "Yes, resistors don't heat at 5 V",
      "5 V × 50 mA is 0.25 W: right at the limit, too hot to touch. Aim for half the rating or less.",
    ],
    [
      "An AI powers a 5 V sensor module from the middle of a 10 kΩ / 10 kΩ divider on 10 V. What happens?",
      "The voltage sags far below 5 V",
      "The sensor gets a steady 5 V",
      "The divider overheats at once",
      "A divider only holds its ratio while almost nothing draws from its middle. Use it for signals, never to power a load.",
    ],
    [
      "A sensor runs from the bench supply and its signal wire goes to an ESP32 on USB. The readings are random. What do you check first?",
      "The two grounds are joined",
      "The signal wire is longer",
      "The ESP32 has a newer USB cable",
      "A signal is a voltage measured from ground. With separate grounds, the ESP32 has no shared zero to measure from.",
    ],
  ],
  lessons: [
    {
      id: 56,
      lesson: {
        title: "Voltage, current and ground",
        minutes: 20,
        pre: [55],
        kit: "Bench supply, red LED, 330 Ω resistor, breadboard, jumpers, meter",
        aim: "Explain a circuit as a closed loop, measure voltage between two points, and predict what a broken loop reads.",
        idea: "Voltage is a difference between two points, like height. Ground is the point you call 0 V, usually the supply's −. Current is how much charge passes a point each second, and it only moves around a closed loop. Break the loop anywhere and the current stops everywhere at once.",
        example:
          "5 V supply, 330 Ω, red LED. The LED's + leg reads about 1.9 V from ground and about 9 mA goes round. Pull the wire from the LED back to −: the current stops, the resistor drops nothing, and the LED's + leg reads the full 5 V.",
        later:
          "Most dead circuits are an open loop: a jumper one row off, a missing ground wire, a cracked joint. When the AI says check continuity, it means find where the loop is open.",
        predict:
          "You pull the ground jumper. Will the LED's + leg read 0 V, about 2 V, or 5 V?",
        setup:
          "Output off. On the breadboard, each row of five holes is one connection point, and the middle gap splits rows in two. Put the 330 Ω from row 10 to row 15 on the left half. Put the red LED from row 15 to row 20, long leg in row 15. Put a jumper from row 20 to the blue − rail. Clip the red lead to a jumper in row 10. Clip the black lead to a jumper in the blue rail. Output on: CV lights and the LED glows.",
        readings: [
          [
            "LED + leg, loop closed",
            "Meter on ⎓V. Black probe on the blue rail, red probe in row 15.",
            "About 1.9 V",
            "1.6..2.4",
            ["V", "mV"],
          ],
          [
            "LED + leg, ground pulled",
            "Output off. Pull the row 20 jumper out of the blue rail. Output on. Probe row 15 again, black still on the blue rail.",
            "About 5 V",
            "4.6..5.2",
            ["V", "mV"],
          ],
        ],
        fix: "LED dark with the loop closed: it is backwards, or a leg is in the wrong row. Turn it round with the output off. First reading near 5 V: the LED is not in the loop. Reading near 0 V: the black probe is not on the blue rail, or the supply's black lead is loose. CC lit: something bypasses the resistor.",
        apply:
          "Voltage is always between two points. Current needs the whole loop. An open loop shows the full voltage at the gap.",
        quiz: [
          [
            "A breadboard LED is dark. LED + reads 5 V and LED − reads about 3.5 V from ground. Where is the loop open?",
            "Between LED − and ground",
            "Between the supply and R1",
            "Inside the supply itself",
            "LED − still reads well above 0 V, so it never reaches ground: the meter's tiny current lets the dark LED drop only about 1.5 V. The break is after the LED, on the way back to −.",
          ],
          [
            "Red probe on LED +, black probe on LED −, instead of on ground. The LED is lit. What do you read?",
            "The LED's own drop, about 2 V",
            "The full 5 V from the supply",
            "0 V, both legs are connected",
            "A meter shows the difference between its two probes. Across the LED, that is only the LED's share.",
          ],
        ],
        powered: true,
        supply: [5, 0.02],
        units: ["V", "mV"],
        dial: "dcv",
        video: [
          {
            id: "Qn9lwFMfO2c",
            title: 'What is "Ground" in a Circuit?',
            channel: "Ben Finio",
          },
          {
            id: "FCxk8ANwN3w",
            title: "Intro to Circuits 29: What's the Voltage Drop Across an Open Switch?",
            channel: "Ben Finio",
          },
        ],
        notice: [
          'Ground video, 0:55: "the voltage at A" always means A measured from the battery\'s minus.',
          "Ground video, 1:33: sea level is a zero we choose. Moving it changes the numbers, not the 11,000 ft difference.",
          "Open switch video, 4:10: with the loop open, no current flows, each resistor drops nothing, and the full 12 V sits across the gap. That is your LED's + leg reading 5 V with the ground jumper pulled.",
        ],
      },
      card: {
        scene: "loop",
        see: "A circuit is a loop. The supply makes a voltage difference, the parts share it out, and current goes round the whole loop. Open it anywhere and the current stops everywhere. The full voltage then appears across the gap.",
        play: {
          build: L.groundReturn,
          text: "Take out the ground wire, probe LED +, then put the wire back.",
          goals: [
            {
              text: "Take out the ground wire and stop the current",
              test: (b) => removed(b, "ground") && amps(b, "led") < 1e-5,
            },
            {
              text: "With the ground wire out, see LED + read the full 5 V",
              test: (b) => removed(b, "ground") && volts(b, "out") > 4.8,
            },
            {
              text: "Put it back and light the LED",
              test: (b) => !removed(b, "ground") && amps(b, "led") > 0.005,
            },
          ],
        },
        safety: POWER,
        check: ["seed-26"],
      },
    },
    {
      id: 57,
      lesson: {
        title: "Read a schematic",
        minutes: 20,
        pre: [56],
        kit: "Bench supply, red LED, 330 Ω resistor, breadboard, jumpers, meter",
        aim: "Turn a schematic into breadboard rows, and know which two points to probe for any part.",
        idea: "A schematic shows connections, not layout. Every line joined by a dot is one node, which becomes one breadboard row. Labels like 5V or GND join points without a drawn line, and every ground symbol is the same node. The LED symbol's triangle points from + (anode) to − (cathode, the bar).",
        example:
          "The schematic: a 5V label, a line to R1 (330 Ω), a line to an LED with its triangle pointing down, and a ground symbol under it. That is three nodes: 5V, the R1–LED junction, and GND. On the board: row 10, row 15, and the blue rail. Across R1 you read about 3.1 V, across the LED about 1.9 V. They add up to the 5 V supply.",
        later:
          "The AI will hand you schematics and netlists. Reading nodes, not pictures, is how you check its wiring list against its drawing, and how you tell it exactly where you probed.",
        predict:
          "R1 and the LED share the 5 V. Which one gets the bigger share?",
        setup:
          "Output off. Draw three boxes on paper: 5V, middle, GND. Give each a breadboard place: row 10, row 15, the blue rail. Put R1 from row 10 to row 15. Put the LED from row 15 to row 20, long leg in row 15. Jumper row 20 to the blue rail. Clip the red lead to row 10 and the black lead to the blue rail. Output on.",
        readings: [
          [
            "Across R1",
            "Meter on ⎓V. Red probe in row 10, black probe in row 15.",
            "About 3.1 V",
            "2.5..3.4",
            ["V", "mV"],
          ],
          [
            "Across the LED",
            "Meter on ⎓V. Red probe in row 15, black probe on the blue rail.",
            "About 1.9 V",
            "1.6..2.4",
            ["V", "mV"],
          ],
        ],
        fix: "A negative number: the probes are swapped; the meter shows a minus sign. The two readings don't add to about 5 V: one probe is in the wrong row. Both near 0 V with the LED dark: the loop is open or the LED is backwards.",
        apply:
          "One node is one row. Probe across a part by putting one tip on each of its two nodes.",
        quiz: [
          [
            "An AI's schematic shows the LED's triangle pointing up, toward the 5V label, with ground below. You build it as drawn. What happens?",
            "The LED stays dark: it's reversed",
            "It lights, direction doesn't matter",
            "It lights but at half brightness",
            "The triangle points from anode to cathode. Pointing toward 5V means its cathode faces +, so it blocks.",
          ],
          [
            "A schematic has three ground symbols in different corners and no line between them. How do you wire them?",
            "All three to the same rail",
            "Three separate rails",
            "Only the two nearest joined",
            "Every ground symbol is the same node. The drawing just saves lines.",
          ],
        ],
        powered: true,
        supply: [5, 0.02],
        units: ["V", "mV"],
        dial: "dcv",
        video: [
          {
            id: "_HZ-EQ8Hc8E",
            title: "How to Read a Schematic",
            channel: "RimstarOrg",
          },
          {
            id: "Zxx2DBQqBu8",
            title: "Intro to Circuits 14: Voltage is Measured Between Two Points!",
            channel: "Ben Finio",
          },
        ],
        notice: [
          "Rimstar, 0:45: the same LED circuit as a photo and as symbols. The layout differs, the connections match.",
          'Rimstar, 1:48 and 2:04: crossing lines without a dot are not joined, and every ground symbol is one node, wired together in the real circuit. He calls it "earth ground"; in your circuits it is the supply\'s −.',
          "Ben Finio, 1:20: points joined by a line are one node. Two resistors in series make three nodes, and each part is measured between its own two nodes.",
        ],
      },
      card: {
        scene: "breadboard",
        see: "A schematic is a map of nodes. Every point joined by a line is one node, and every ground symbol is the same node. To measure a part, put one probe on each of its two nodes.",
        play: {
          build: schematic,
          text: "Move the probes to each part's two nodes. Then open the switch.",
          goals: [
            {
              text: "Probe across R1: one tip on each of its ends",
              test: (b) => probing(b, ["sw1", "plus"], ["out"]),
            },
            {
              text: "Probe across the LED",
              test: (b) => probing(b, ["out"], ["low", "gnd"]),
            },
            {
              text: "Open the switch: LED + falls to 0 V",
              test: (b) =>
                !find(b, "sw")?.closed && Math.abs(volts(b, "out")) < 0.1,
            },
          ],
        },
        safety: POWER,
      },
    },
    {
      id: 58,
      lesson: {
        title: "Series, parallel and shorts",
        minutes: 20,
        pre: [57],
        kit: "330 Ω and 470 Ω resistors, breadboard, meter",
        aim: "Predict roughly what series and parallel parts do, and recognize a short.",
        idea: "Series parts sit end to end in one path: the same current goes through each, and their resistances add. Parallel parts share both nodes: each gets the same voltage and its own current, so together they pass more and read less than the smallest one. A short is a near-zero path across something: almost all the current takes it, and the part beside it gets almost none.",
        example:
          "330 Ω and 470 Ω end to end read about 800 Ω. Side by side they read about 194 Ω, less than 330 Ω. A stray jumper across the supply rails is a short: the supply sees almost 0 Ω and goes straight to its current limit.",
        later:
          "Every extra LED or module you hang on a 3.3 V rail is a parallel load: the current adds up. A short is the first thing to suspect when CC lights or a board gets hot the moment you power it.",
        predict:
          "In parallel, will the 330 Ω and 470 Ω pair read more than 330 Ω or less?",
        setup:
          "No power in this lesson. Put the 330 Ω from row 10 to row 15. Put the 470 Ω from row 15 to row 20. That is series: they share only row 15.",
        readings: [
          [
            "Series pair",
            "Meter on Ω. One probe in row 10, the other in row 20.",
            "About 800 Ω",
            "760..840",
            ["Ω", "kΩ", "OL"],
          ],
          [
            "Parallel pair",
            "Move the 470 Ω to rows 10 and 15. Meter on Ω. One probe in row 10, the other in row 15.",
            "About 194 Ω",
            "184..204",
            ["Ω", "kΩ", "OL"],
          ],
        ],
        fix: "Series reads about 330 Ω or 470 Ω: one resistor is bypassed, or both its legs are in one row. OL: a leg missed its hole. Parallel reads near 0 Ω: a jumper or both legs of a part share one row.",
        apply:
          "Series: resistances add. Parallel: less than the smallest. Short: near 0 Ω, and the supply goes to its limit.",
        quiz: [
          [
            "You add a second LED with its own resistor beside the first, on the same 5 V rails. What does the supply's current do?",
            "Roughly doubles",
            "Stays the same",
            "Roughly halves",
            "Each parallel branch takes its own current. The supply provides the sum.",
          ],
          [
            "With power off, the meter reads 0.3 Ω between a board's 3.3 V and GND pins. What does it mean?",
            "A short: don't power it",
            "Normal for a working board",
            "The meter needs a new battery",
            "Rails should read hundreds of ohms or more. Near zero means something joins them, and power would go straight into that path.",
          ],
        ],
        units: ["Ω", "kΩ", "MΩ", "OL"],
        dial: "ohm",
        video: [
          {
            id: "bTnQUZ4Hi-E",
            title: "Resistors in Series and Parallel",
            channel: "Ben Finio",
            start: 60,
            end: 446,
          },
          {
            id: "yfGi7hvO9l8",
            title: "Intro to Circuits 4: Open, Closed, and Short Circuits",
            channel: "Ben Finio",
            start: 124,
          },
        ],
        notice: [
          "At 1:01, series resistances simply add. At 3:09, two 100 Ω in parallel give 50 Ω, less than either, because the current gets a second path.",
          "At 5:43, on a breadboard series parts share one row, while parallel parts have both ends in the same two rows. These are your row 10/15/20 moves.",
          "Short circuits video, 2:19: a wire across the supply shorts out the resistor. Its current drops to zero and almost everything takes the wire.",
        ],
      },
      card: {
        scene: "loop",
        see: "End to end, parts share one path: the same current, and the voltage splits. Side by side, each gets the full voltage and its own current. A short gives the current a path with almost no resistance, so it skips everything beside it.",
        play: {
          build: L.seriesParallel,
          text: "Two resistors in series feed the LED. Short one, take one out, or short both.",
          goals: [
            {
              text: "Short R2 with a wire and see the current jump",
              test: (b) => shorted(b, "r2") && amps(b, "led") > 0.014,
            },
            {
              text: "Take R1 out and stop the loop",
              test: (b) => removed(b, "r1") && amps(b, "led") < 1e-5,
            },
            {
              text: "Short both resistors: with nothing to limit it, the LED burns",
              test: (b) => burntKind(b, "led"),
            },
          ],
        },
        check: ["seed-22", "seed-24"],
      },
    },
    {
      id: 59,
      lesson: {
        title: "LEDs need a current limit",
        minutes: 20,
        pre: [58],
        kit: "Bench supply, red LED, 330 Ω and 470 Ω resistors, breadboard, jumpers",
        aim: "Pick an LED resistor by rule of thumb, and catch a design that has none or sizes it wrong.",
        idea: "An LED takes a nearly fixed voltage (about 2 V for red, about 3 V for blue or white) and then barely resists, so it can't limit its own current. A resistor in series sets the current from the voltage left over. An LED wants about 5–15 mA; modern ones are bright at 2–5 mA. Rule of thumb: 330 Ω to 1 kΩ at 5 V, 220 Ω to 1 kΩ at 3.3 V.",
        example:
          "5 V supply, red LED at about 1.9 V: 3.1 V is left for the resistor. Through 330 Ω that is about 9 mA; through 470 Ω, about 6.6 mA. An AI that divides the full 5 V by 330 Ω gets 15 mA: it forgot the LED's share.",
        later:
          "A GPIO pin should stay under about 10–12 mA. When the AI picks an LED resistor for a pin, check it used the pin voltage minus the LED drop, and that the result is a few mA.",
        predict:
          "Swap 330 Ω for 470 Ω at the same 5 V. Will the current go up or down, and by about how much?",
        setup:
          "Output off. Put the 330 Ω from row 10 to row 15. Put the red LED from row 15 to row 20, long leg in row 15. Jumper row 20 to the blue rail. Clip the red lead to row 10 and the black lead to the blue rail. Output on: CV stays lit and the LED glows.",
        readings: [
          [
            "With 330 Ω",
            "Read the supply's current display.",
            "About 9 mA (0.009 A)",
            "0.005..0.013",
            ["mA", "A"],
          ],
          [
            "With 470 Ω",
            "Output off. Swap the 330 Ω for the 470 Ω in the same rows. Output on. Read the supply's current display again.",
            "About 6.5 mA, lower",
            "partial",
            ["mA", "A"],
          ],
        ],
        fix: "Display shows 0.000 and the LED is dark: the LED is backwards; turn it round with the output off. CC lit at 0.020 A: the resistor is bypassed, so check that no leg shares a row it shouldn't. Much brighter than expected: you picked a lower-value resistor; read it with the meter.",
        apply:
          "Every LED gets a series resistor. Current comes from the leftover voltage, not the supply voltage.",
        quiz: [
          [
            "An AI wires a blue LED to a 3.3 V pin with a 330 Ω resistor and promises 10 mA. What do you expect?",
            "Almost nothing: blue needs about 3 V",
            "Exactly the 10 mA that it promised",
            "Too much current, and the pin burns",
            "Only about 0.3 V is left for the resistor, so roughly 1 mA. Dim or dark. The AI used 3.3 V, not 3.3 V minus the LED.",
          ],
          [
            "An AI's plan: one 100 Ω resistor, then three LEDs in parallel to ground. What's wrong?",
            "The LEDs share current unevenly",
            "Parallel LEDs need no resistor",
            "100 Ω is far too large for three",
            "LEDs with slightly different drops share badly: one takes most of the current. Give each LED its own resistor.",
          ],
        ],
        powered: true,
        supply: [5, 0.02],
        meter: "none",
        units: ["mA", "A"],
        video: [
          {
            id: "Yo6JI_bzUzo",
            title: "LED Basics",
            channel: "Afrotechmods",
          },
          {
            id: "NfcgA1axPLo",
            title: "Basic Electricity - Resistance and Ohm's law",
            channel: "Afrotechmods",
            start: 361,
            end: 490,
          },
        ],
        notice: [
          "LED Basics, 1:55: the long leg is the anode (+), and the flat edge of the rim marks the cathode (−).",
          "LED Basics, 3:11: forward voltage depends on colour: red about 2 V, blue and white above 3 V.",
          "LED Basics, 3:27: his supply's current limit is the only brake. At 7.5 V with no limit the LED dies. Your series resistor is that brake.",
          "Ohm's law video, 6:14: only the leftover 6 V (9 V minus the LED's 3 V) sets the resistor. He aims for 20 mA; your lesson aims for 5–15 mA.",
        ],
      },
      card: {
        scene: "heat",
        see: "Once an LED lights, it holds about the same voltage and barely resists, so the current climbs until something else stops it. The series resistor is that something. Take it away and the LED overheats in seconds.",
        play: {
          build: () => L.ledSupply(1, 330),
          text: "Set a good current, break the LED, then let the supply's limit protect a new one.",
          goals: [
            {
              text: "Run the LED between 5 and 15 mA",
              test: (b) =>
                amps(b, "led") > 0.005 &&
                amps(b, "led") < 0.015 &&
                nothingBurnt(b),
            },
            { text: "Short R1: without its resistor, the LED burns", test: (b) => burntKind(b, "led") },
          ],
        },
        safety:
          POWER + " Never put an LED straight across a supply or a pin to test it. Keep its resistor in.",
        check: ["seed-26", "seed-22", "seed-24"],
      },
    },
    {
      id: 60,
      lesson: {
        title: "Power and heat",
        minutes: 15,
        pre: [59],
        kit: "Bench supply, 330 Ω resistor, breadboard, jumpers",
        aim: "Estimate how much heat a part makes, and check it against the part's watt rating.",
        idea: "Watts are volts across a part times amps through it, and in a resistor all of it becomes heat. Small through-hole resistors are rated 0.25 W. Run any part at under half its rating so it stays cool. The same rule explains hot regulators, warm wires and melted connectors.",
        example:
          "5 V across 330 Ω: about 15 mA, so 5 V × 0.015 A is about 0.075 W, a third of a 0.25 W rating. Cool. At 7 V it is about 21 mA and 0.15 W: 1.4 times the volts gave twice the heat, now past the half-rating rule.",
        later:
          "When the AI picks a resistor, a regulator or a wire, ask what it dissipates and what it is rated for. A linear regulator dropping 12 V to 3.3 V at 200 mA turns about 1.7 W into heat: too much for a small part with no heatsink.",
        predict:
          "You raise the supply from 5 V to 7 V across the same resistor. Does the heat go up by 40%, or by more?",
        setup:
          "Output off. Put the 330 Ω from row 10 to row 15. Clip the red lead to row 10 and the black lead to row 15. Output on: CV lights.",
        readings: [
          [
            "Current at 5 V",
            "Read the supply's current display. Note the W display too.",
            "About 15 mA (W shows about 0.07 or 0.08)",
            "0.012..0.018",
            ["mA", "A"],
          ],
          [
            "Current at 7 V",
            "Output off. Press V-COARSE until the digit before the dot blinks, turn it to 7, and wait 3 seconds: the top display reads 7.00. Output on. Read the supply's current display, note the W display, then switch the output off.",
            "About 21 mA (W shows about 0.15)",
            "rise",
            ["mA", "A"],
          ],
        ],
        fix: "Current near 0: a lead is not clipped to its row. CC lit: the limit is below what 330 Ω takes, or the leads touch. W display stays at 0.00: it may not resolve such small power; multiply volts by amps yourself.",
        apply:
          "Volts across it × amps through it = watts of heat. Keep every part under half its rating.",
        quiz: [
          [
            "An AI drops 12 V to 5 V for a 100 mA module with a single resistor. The resistor drops 7 V. Which resistor rating works?",
            "2 W: it makes 0.7 W",
            "0.25 W: it is a small current",
            "0.5 W: it only drops 7 V",
            "7 V × 0.1 A is 0.7 W. Under half the rating means 2 W. Better still, use a regulator.",
          ],
          [
            "A jumper wire carrying 2 A to a motor gets warm. Its connector gets hot. Why the connector?",
            "Its contact resistance turns current into heat",
            "Connectors store charge at high current",
            "The connector raises the motor's voltage",
            "A loose contact is a small resistor. At high current even a fraction of an ohm makes real heat.",
          ],
        ],
        powered: true,
        supply: [5, 0.05],
        meter: "none",
        units: ["mA", "A"],
        video: [
          {
            id: "VSpB3HivkhY",
            title: "Basic Electricity - Power and watts",
            channel: "Afrotechmods",
            start: 160,
            end: 300,
          },
        ],
        notice: [
          "At 2:46: 137 V across 6.8 kΩ is about 2.8 W in a part rated 0.25 W, and it smokes.",
          "At 3:53: the 5 W resistor is much bigger, because more surface sheds more heat.",
          "At 4:29: at 12 V or less and a few mA, ordinary ¼ W resistors are fine. Still check volts × amps against the rating.",
        ],
      },
      card: {
        scene: "heat",
        see: "Every part turns volts × amps into heat. A 0.25 W resistor at its full rating is too hot to touch, and well past it, it burns. Pick parts with room to spare: half the rating or less.",
        play: {
          build: heater,
          text: "Lower R1 and watch it warm up. Then pick a part that can take the heat.",
          goals: [
            {
              text: "Lower R1 until it overheats, but before it burns",
              test: (b) => hot(b, "r1") && !burnt(b, (p) => p.id === "r1"),
            },
            {
              text: "Go lower still until R1 burns: more current, more heat",
              test: (b) => burnt(b, (p) => p.id === "r1"),
            },
            {
              text: "Run R1 at 100 Ω or less and keep it cool: give it a bigger watt rating",
              test: (b) =>
                ohms(b, "r1") <= 100 &&
                (find(b, "r1")?.watts ?? 0.25) >= 1 &&
                amps(b, "r1") > 0.04 &&
                !hot(b, "r1") &&
                !burnt(b, (p) => p.id === "r1"),
            },
          ],
        },
        safety:
          POWER + " Don't touch a resistor while it is powered. Switch the output off as soon as you have the reading.",
        check: ["seed-22"],
      },
    },
    {
      id: 61,
      lesson: {
        title: "Dividers, pots and sensors",
        minutes: 25,
        pre: [60],
        kit: "Bench supply, photoresistor, blue potentiometer, breadboard, jumpers, meter",
        aim: "Turn a changing resistance into a changing voltage a board can read, and know why a divider can't power anything.",
        idea: "Two resistors in series split the voltage by their ratio: the middle sits closer to the end with the smaller resistor. A potentiometer is a divider with a slider. A photoresistor or thermistor changes resistance with light or heat, so put it in a divider with a fixed or adjustable resistor and the middle voltage follows it. A divider is for signals only: draw current from its middle and the voltage sags.",
        example:
          "Photoresistor on top, pot below, 5 V across both. In room light the photoresistor is a few kΩ; set the pot to match and the middle reads about 2.5 V. Cover the photoresistor: it rises to hundreds of kΩ and the middle falls toward 0 V.",
        later:
          "Most simple analog sensors arrive as a resistance. The AI will draw a divider into an analog pin. Check the top of the divider goes to the board's own 3.3 V, not 5 V, and that nothing else draws current from the middle.",
        predict:
          "You cover the photoresistor with a finger. Does the middle voltage rise or fall?",
        setup:
          "Output off. Read the pot's marking: 103 means 10 kΩ. Put the photoresistor from row 10 to row 15. Put the pot's three legs in rows 20, 21 and 22. Jumper row 15 to row 20, one end leg of the pot. Jumper row 21, the middle leg, to the blue rail. Clip the red lead to row 10 and the black lead to the blue rail. Output on.",
        readings: [
          [
            "Middle in room light",
            "Meter on ⎓V. Black probe on the blue rail, red probe in row 15. Turn the pot until the meter reads about 2.5 V.",
            "About 2.5 V (anything from 1 to 4 V is fine)",
            "1..4",
            ["V", "mV"],
          ],
          [
            "Middle, sensor covered",
            "Keep the probes where they are. Cup a finger tightly over the photoresistor and read again.",
            "Lower, toward 0 V",
            "partial",
            ["V", "mV"],
          ],
        ],
        fix: "Stuck near 5 V whatever the knob does: the pot is not connected, so check row 15 reaches row 20 and row 21 reaches the rail. Stuck near 0 V: the photoresistor is not in row 10 or row 15. Can't reach 2.5 V: the room is dark; add a lamp, or accept any reading between 1 and 4 V. The reading rises when covered: the photoresistor and pot are swapped.",
        apply:
          "A resistive sensor plus a resistor makes a voltage. Use a divider for signals, never to power a part.",
        quiz: [
          [
            "A 5 V sensor output must go into a 3.3 V ESP32 pin. An AI suggests 1 kΩ on top and 2 kΩ below. What does the pin see?",
            "About 3.3 V: safe",
            "About 1.7 V: too low",
            "About 5 V: unsafe",
            "The bottom has two of the three shares of resistance, so it gets two thirds of 5 V.",
          ],
          [
            "Your light sensor divider reads 2.5 V. You power a small buzzer module from the middle so it beeps in the dark. The reading drops to 0.4 V. Why?",
            "The buzzer draws current from it",
            "The photoresistor has failed",
            "The buzzer adds light to the sensor",
            "The buzzer sits in parallel with the bottom half and takes current, so the middle sags. Power loads from a supply rail, never from a divider.",
          ],
        ],
        powered: true,
        supply: [5, 0.02],
        units: ["V", "mV"],
        dial: "dcv",
        video: [
          {
            id: "XxLKfAZrhbM",
            title: "Voltage divider tutorial",
            channel: "Afrotechmods",
          },
          {
            id: "K6lprHFFcj4",
            title:
              "Light dependent resistor LDR variable resistance and as a voltage divider for how to DIY electronics",
            channel: "electronzap",
          },
        ],
        notice: [
          "Divider tutorial, 1:28: ohms or megohms, the middle voltage depends only on the ratio of the two resistors.",
          "Divider tutorial, 2:17: a 1 mA load pulls the middle down a little, and a 100 mA motor pulls it nearly to zero. A divider makes a signal, not a supply.",
          "LDR video, 1:30: with the photoresistor on top, covering it sends the middle toward 0 V. On the bottom (2:05), covering makes it rise.",
        ],
      },
      card: {
        scene: "divider",
        see: "Two resistors split the voltage by their ratio. Change one, with a knob, light or heat, and the middle moves. That is how most simple sensors become a voltage a board can read. Anything that draws current from the middle drags it down.",
        play: {
          build: L.loadedDivider,
          text: "Close the load switch. Then make the load gentler.",
          goals: [
            {
              text: "Close the load and see the middle drop below 2 V",
              test: (b) => volts(b, "mid") < 2 && volts(b, "mid") > 0.5,
            },
            {
              text: "Make the load 10 times bigger so the middle barely moves",
              test: (b) =>
                ohms(b, "load") >= 4700 &&
                !!find(b, "sw")?.closed &&
                volts(b, "mid") > 2.3,
            },
          ],
        },
        safety: POWER,
        check: ["seed-30", "seed-41"],
      },
    },
    {
      id: 62,
      lesson: {
        title: "Two supplies, one ground",
        minutes: 20,
        pre: [61],
        kit: "Bench supply, ESP32 board on USB, red LED, 330 Ω resistor, breadboard, male-to-female jumper, jumpers, meter",
        aim: "Join the grounds whenever two power sources share a signal or a load.",
        idea: "Each supply's voltage is measured from its own −. Current that leaves one supply must come back to that same supply. When a board on USB reads a sensor on the bench supply, or drives a motor on its own power, the two grounds must be joined, or the signal has no shared zero and the current has no way home. Join grounds only: never join two + outputs.",
        example:
          "The bench supply's + feeds 330 Ω and a red LED. The LED's − goes to the ESP32's GND, not to the supply's −. The LED stays dark. Add one jumper from the supply's − to the ESP32's GND: about 9 mA goes round and the LED lights.",
        later:
          "Almost every build with a separate motor, LED strip or sensor supply needs this wire. When the AI's wiring list has two power sources, check for the line that joins their grounds.",
        predict:
          "Grounds not joined: will the LED light? Then join them: what will the LED read?",
        setup:
          "Unplug USB. Output off. Put the 330 Ω from row 10 to row 15. Put the red LED from row 15 to row 20, long leg in row 15. Run a male-to-female jumper from row 20 to a GND pin on the ESP32. Clip the red lead to row 10. Leave the supply's black lead unclipped. Plug in USB. Output on.",
        readings: [
          [
            "Across LED, grounds apart",
            "Meter on ⎓V. Red probe in row 15, black probe in row 20.",
            "Near 0 V, LED dark",
            "0..0.5",
            ["V", "mV"],
          ],
          [
            "Across LED, grounds joined",
            "Output off. Unplug USB. Clip the supply's black lead to a jumper in row 20. Plug in USB. Output on. Measure again.",
            "About 1.9 V, LED lit",
            "1.6..2.4",
            ["V", "mV"],
          ],
        ],
        fix: "LED lit with the grounds apart: the two are already joined somewhere, through the meter or the green earth post. Leave that post empty. Dark when joined: the LED is backwards, or the black lead is on the wrong row. Never move the red lead toward the ESP32's pins.",
        apply:
          "Two power sources that share a signal or a load get one wire between their grounds. Never between their + outputs.",
        quiz: [
          [
            "An AI wires a servo to its own 5 V supply, and the signal to an ESP32 pin. The ESP32 is on USB. The servo twitches randomly. What is missing?",
            "A wire joining the two grounds",
            "A wire joining the two 5 V lines",
            "A bigger resistor on the signal",
            "The servo measures the signal from its own ground. Without a shared ground, the ESP32's 3.3 V means nothing to it.",
          ],
          [
            "An AI suggests joining the bench supply's + to the ESP32's 5 V pin as well, so they share power. What's wrong?",
            "Two outputs fight each other",
            "Nothing, it adds more current",
            "The ESP32 would run at 10 V",
            "Two outputs at slightly different voltages, joined, drive current into each other. Join grounds only.",
          ],
        ],
        powered: true,
        supply: [5, 0.02],
        units: ["V", "mV"],
        dial: "dcv",
        video: [
          {
            id: "Qn9lwFMfO2c",
            title: 'What is "Ground" in a Circuit?',
            channel: "Ben Finio",
          },
          {
            id: "xHXVufb5AkQ",
            title:
              "How to Power a Servo with Arduino and an External Supply (SG90 Wiring Tutorial)",
            channel: "Garage Geek Guy",
          },
        ],
        notice: [
          'Ground video, 0:55: "the voltage at A" means A measured from its own supply\'s minus. A signal has no meaning without that zero.',
          "Ground video, 4:27: several ground symbols in a drawing are one connected node. On your bench, two supplies only share that node once you add the wire.",
          "Servo video, 2:00: the servo's + and − come from the separate supply, and only the signal wire goes to the board.",
          "Servo video, 2:20: one extra wire joins the supply's ground to the board's GND, and the servo won't work without it. The two + lines are never connected.",
        ],
      },
      card: {
        scene: "ground",
        see: "Two supplies, two zeros. Current from supply A has to return to supply A, and a signal from board A is a voltage measured from A's ground. One wire between the grounds gives both a common zero.",
        play: {
          build: () => L.twoSupplies(false),
          text: "The shared ground wire is out. Put it back, then take it out again.",
          goals: [
            {
              text: "Join the grounds and light the LED",
              test: (b) => !removed(b, "share") && amps(b, "led") > 0.005,
            },
            {
              text: "Take the shared ground out again: the LED goes dark",
              test: (b) => removed(b, "share") && amps(b, "led") < 1e-5,
            },
          ],
        },
        safety:
          POWER + " Unplug USB before you move a wire. Join grounds only: never connect the supply's + to the ESP32.",
        check: ["seed-36", "seed-2"],
      },
    },
  ],
};
