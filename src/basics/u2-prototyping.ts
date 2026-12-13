import type { Unit } from "./index.ts";
import * as L from "../sim/library.ts";
import { amps, burnt, ohms, removed } from "../sim/goals.ts";

const OHM = ["Ω", "kΩ", "OL"];

// A breadboard LED circuit with two classic layout mistakes: the + rail is
// split before the part that needs it, and R1 has both legs in one strip.
const breadboardLed = () =>
  L.make(
    [
      ["plus", 80, 80, "Supply +"],
      ["railA", 200, 80, "Rail, left half"],
      ["railB", 310, 80, "Rail, right half"],
      ["top", 440, 80, "R1 top strip"],
      ["mid", 440, 190, "LED +"],
      ["low", 440, 300, "LED −"],
      ["gnd", 80, 300, "Ground"],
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
      { id: "railL", kind: "wire", a: "plus", b: "railA", label: "Left rail" },
      {
        id: "gap",
        kind: "wire",
        a: "railA",
        b: "railB",
        label: "Jumper across the rail gap",
        removed: true,
      },
      { id: "railR", kind: "wire", a: "railB", b: "top", label: "Right rail" },
      { id: "r1", kind: "resistor", a: "top", b: "mid", ohms: 330, label: "R1" },
      {
        id: "same",
        kind: "wire",
        a: "top",
        b: "mid",
        label: "Strip metal under both R1 legs",
        via: [
          [390, 110],
          [390, 160],
        ],
      },
      { id: "led", kind: "led", a: "mid", b: "low" },
      { id: "ground", kind: "wire", a: "low", b: "gnd", label: "− rail" },
    ],
    { red: "mid" },
  );

export const u2: Unit = {
  title: "Prototyping",
  line: "Lay out a breadboard that matches the plan, and pick wires and connectors that stay connected.",
  scene: "connector",
  skip: [
    [
      "An AI's breadboard plan says: LED anode in F20, LED cathode in G20, resistor from E20 to the + rail. What is wrong?",
      "The LED's legs share one strip",
      "The resistor belongs on the − side",
      "F and G are on different rails",
      "F20 and G20 sit in the same 5-hole strip, so the strip shorts the LED and it never lights. A resistor works on either side of an LED.",
    ],
    [
      "Half your circuit works. A sensor further along the same + rail reads 0 V at its VCC pin. Most likely?",
      "The + rail is split halfway",
      "The sensor draws too much",
      "The rail needs a resistor",
      "Many full-size boards break each rail in the middle. Feed one half and the other stays dead until you add a jumper across the gap.",
    ],
    [
      "Two legs of a 4-leg button read near 0 Ω whether you press it or not. What does that tell you?",
      "Those two legs are joined inside",
      "The button is welded shut",
      "Those two are the switched pair",
      "Each 4-leg button has two pairs of legs joined inside. The switched pair changes from OL to near 0 Ω when pressed. Diagonal legs are always a switched pair.",
    ],
    [
      "A jumper reads 0.4 Ω when still and flicks to OL when you bend it. What do you do with it?",
      "Cut it in half and bin it",
      "Keep it for signal wires",
      "Add a second jumper beside it",
      "Its crimp is failing. An intermittent jumper causes the worst faults to find, so make sure it can never return to the box.",
    ],
    [
      "You need to feed a 2 A motor from the bench supply. Which connection fits?",
      "Thick wire into screw terminals",
      "Two Dupont jumpers side by side",
      "The breadboard's + and − rails",
      "Breadboard clips and Dupont jumpers suit signals and small loads, up to about 1 A. Amps need thick wire and a clamped or locking connection.",
    ],
    [
      "You tin a stranded wire's end with solder, then clamp it in a screw terminal. What happens over months?",
      "The solder creeps and the clamp loosens",
      "The joint gets tighter as it warms",
      "Nothing; tinning always helps",
      "Solder slowly deforms under the screw's pressure, so the clamp loosens and can heat up. Clamp bare twisted strands or a crimped ferrule.",
    ],
  ],
  lessons: [
    {
      id: 63,
      lesson: {
        title: "Breadboards done right",
        minutes: 25,
        pre: [62],
        kit: "Full-size breadboard, two male jumpers, a 4-leg button, meter",
        aim: "Place every part leg in the strip you meant, and prove the board's hidden metal with the meter.",
        idea: "Each numbered row has two 5-hole strips, one each side of the centre trench, and the five holes of a strip are one node. Two legs of one part in the same strip are shorted together. The long rails along the edges carry + and −, and on many full-size boards they stop halfway. Chips, modules and buttons sit across the trench so each leg gets its own strip.",
        example:
          "A 330 Ω resistor from E10 to E14 spans two strips, so current has to pass through it. Put it from A10 to E10 instead and both ends sit in one strip: the metal bypasses it and the LED after it gets whatever the supply allows.",
        later:
          "AI wiring plans often say \"row 10\" without the side of the trench, or assume a rail runs the full length. You check the real board, not the picture. Keep breadboard currents under about 1 A, and don't force thick leads in: a spread clip stays loose for good.",
        predict:
          "Jumpers in A10 and E10, then A10 and F10. Which pair beeps on continuity, and which reads OL?",
        setup:
          "Use an empty breadboard with no power anywhere. Set the meter to Ω and press FUNC until the beep symbol shows. Insert one jumper in A10 and another in E10. Touch the probe tips to the jumpers' free metal ends. A tip may go into a hole only if it slides in easily: never force one, or it bends the clips inside. Take reading 1.",
        readings: [
          [
            "Same strip",
            "Ω with the beep. Probes on the free ends of the A10 and E10 jumpers.",
            "Near 0 Ω, beeps",
            "low",
            OHM,
          ],
          [
            "Across the trench",
            "Move the E10 jumper to F10. Probe the two free ends again. After this reading, test one long rail end to end: OL while two close holes beep means a split rail, so mark the gap. Then map your 4-leg button: find the pair that reads OL at rest and beeps only when pressed.",
            "OL",
            "open",
            OHM,
          ],
        ],
        fix: "Same strip reads OL: a jumper isn't seated or its pin is bent; try another jumper. Across the trench beeps: a stray wire bridges it, or your board's layout differs, so map it before use. A reading that wanders is a worn clip; avoid that row. Rail beeps locally but OL end to end: it's split, so add a jumper across the gap whenever you use both halves.",
        apply:
          "Every leg in its own planned strip, rails mapped, chips and buttons across the trench, red for +, black for −.",
        quiz: [
          [
            "An AI layout puts a 330 Ω resistor from C12 to E12, in series with an LED. The LED is very bright and the supply sits at its limit. Why?",
            "R1's legs share one strip",
            "330 Ω is far too high",
            "The LED is wired in backwards",
            "C12 and E12 are in one 5-hole strip. The metal joins R1's ends, so nothing limits the LED. Move one leg to another strip.",
          ],
          [
            "Your ESP32 dev board covers every hole on one side of the trench. You still need to wire its pins. What works?",
            "Two breadboards side by side",
            "Turn it 90° to sit across the trench",
            "Bend the pins on one side up",
            "Wide dev boards leave no free holes on one side. Put one row of pins on each of two boards. Turned 90°, each 5-hole strip would short several pins together.",
          ],
        ],
        dial: "ohm",
        watch: true,
        video: [
          {
            id: "MtiJz7gh1VU",
            title: "How to Use a Breadboard",
            channel: "Science Buddies",
            start: 108,
          },
          {
            id: "QerwqYASMLg",
            title: "Mind the Breadboard Gap - Collin's Lab Notes",
            channel: "Adafruit Industries",
          },
        ],
        notice: [
          "At 2:04 he pops out one metal strip: five springy clips in a row, so the five holes are one node.",
          "The diagram at 4:38: each half-row of five is joined, and nothing crosses the centre gap.",
          "At 11:12 a chip straddles the gap so each pin gets its own strip. At 11:28 he shows the wrong way, which shorts the two pins in each row.",
          "Second video: a break in the rail's coloured line means the rail is split. At 0:16 a short jumper joins the halves.",
        ],
      },
      card: {
        scene: "breadboard",
        see: "Under each 5-hole strip is one springy metal clip, so the five holes are one node. The trench splits each numbered row into two separate strips. Rails are long clips that can stop halfway along the board.",
        play: {
          build: breadboardLed,
          text: "R1 went in with both legs in one strip, and the rail feeding it is split. Fix the board and watch the current.",
          goals: [
            {
              text: "Join the split rail: reconnect the jumper across the gap",
              test: (b) => !removed(b, "gap") && amps(b, "led") > 0.001,
            },
            {
              text: "See the supply's 20 mA limit catch the bypassed R1",
              test: (b) =>
                !removed(b, "gap") &&
                !removed(b, "same") &&
                amps(b, "led") > 0.018,
            },
            {
              text: "Give R1 its own strips: cut the strip metal, about 9 mA",
              test: (b) =>
                !removed(b, "gap") &&
                removed(b, "same") &&
                amps(b, "led") > 0.006 &&
                amps(b, "led") < 0.012,
            },
          ],
        },
        safety:
          "No power for the mapping. When you power a breadboard later, set the supply with OUT off, and switch OUT off before you move any wire.",
        check: ["seed-11", "seed-32"],
      },
    },
    {
      id: 64,
      lesson: {
        title: "Wires and connectors",
        minutes: 20,
        pre: [63],
        kit: "Male and female jumpers, hookup wire, flush cutters, meter",
        aim: "Pick the right wire and connector for a job, and prove a connection stays solid when it moves.",
        idea: "Every connection is two pieces of metal pressed together. Pressed well, it measures a fraction of an ohm; loose, it adds resistance or opens when the wire moves. Solid wire suits breadboards; stranded wire suits anything that bends or moves. More amps need thicker wire and a clamped or locking connector.",
        example:
          "A good jumper reads under 1 Ω and stays there while you wiggle it. A loose crimp of 1 Ω carrying 2 A turns 4 W into heat, enough to melt its plastic housing.",
        later:
          "AI parts lists happily say \"use jumpers\" for motors and batteries. Jumpers are fine for signals and small loads; anything over about 1 A gets thick wire and screw terminals or a locking connector like JST or XT30. JST colours are not a standard: meter which pin is + before plugging a battery lead into a board.",
        predict:
          "You wiggle a cheap female-to-female jumper while measuring through it. Will it stay under 2 Ω?",
        setup:
          "No power anywhere. Set the meter to Ω with the beep. Plug a male jumper's pin into each end of a female-to-female jumper. Hold the probes on those two male pins. Take reading 1 while you wiggle the female ends, and note the highest value. Test five more jumpers from your bundle the same way, wiggling each. Cut any jumper that jumps or shows OL, and bin both halves. If your barrel accessories include a screw-terminal adapter, strip 6 mm of stranded wire, twist the strands, clamp it, and tug hard: it must not move.",
        readings: [
          [
            "F-F jumper, wiggled",
            "Ω. Probes on the two male pins in its ends while you wiggle the female ends. Record the highest.",
            "Under 2 Ω",
            "low",
            OHM,
          ],
          [
            "Worst of five",
            "Test five more jumpers end to end, wiggling each. Record the highest reading.",
            "Under 2 Ω",
            "low",
            OHM,
          ],
        ],
        fix: "Jumps or OL when wiggled: the crimp inside the plastic is loose, or the socket has spread. Cut that jumper so it never comes back. Every jumper reads 1–3 Ω: touch the probe tips together first; that is your leads' own resistance. A screw-terminal wire that slides out was clamped on insulation or sat beside the clamp: strip, twist and redo. Don't tin wire for a screw terminal; use bare strands or a ferrule.",
        apply:
          "Wiggle-test every connection that will move, and match the wire and connector to the current.",
        quiz: [
          [
            "Your ESP32 project resets whenever you bump the desk. Everything is on female jumpers. First suspect?",
            "A loose jumper on 3.3 V or GND",
            "A wrong resistor on a sensor",
            "The Wi-Fi signal dropping out",
            "A moment without power or ground resets the board. Wiggle-test the power and ground jumpers first.",
          ],
          [
            "You buy a battery with a JST plug that fits your board's JST socket. Which check comes first?",
            "Meter which pin is + on each side",
            "Measure the wire gauge with a ruler",
            "Count the pins on both connectors",
            "Makers wire red and black both ways on the same JST plug. A reversed battery can kill a board in a moment. Never use the small lithium pouch battery.",
          ],
        ],
        dial: "ohm",
        video: [
          {
            id: "KE3CjZ0BUFo",
            title:
              "Connectors are more important than you might think! So which one is the best? (Experiment)",
            channel: "GreatScott!",
            start: 97,
            end: 395,
          },
          {
            id: "GZOh1NzqzzU",
            title: "Guide to crimp connectors on 3D printers - Take your wiring to the next level!",
            channel: "Teaching Tech",
            start: 80,
            end: 726,
          },
        ],
        notice: [
          "At 2:34 he shows stranded wire in a screw terminal slowly losing its grip. Contact resistance rises, and the lost power becomes heat.",
          "At 4:00: tinning the strands doesn't fix it, because solder creeps under the screw too. A crimped ferrule (4:16) does.",
          "Second video, 1:20: the front crimp wings crush the bare strands and the rear wings grip the insulation. 10:00 shows a good one.",
          "At 10:47: a JST-XH plug only fits one way, and its terminals lock into the housing with a small raised tang. DuPont (9:00) can go in backwards.",
        ],
      },
      card: {
        scene: "connector",
        see: "A connector is a pressed contact. A good one is a fraction of an ohm. A bad one is a small resistor that heats up at high current, or an open that comes and goes as the wire moves.",
        play: {
          build: L.connectors,
          text: "A 12 V lamp runs through a crimp and a connector pin. Make the crimp bad.",
          goals: [
            {
              text: "Loosen the crimp to 10 Ω and see the lamp dim",
              test: (b) => ohms(b, "crimp") >= 10 && amps(b, "lamp") < 2,
            },
            {
              text: "Leave it on until the crimp burns: a bad joint heats up, the wire does not",
              test: (b) => burnt(b, (p) => p.id === "crimp"),
            },
          ],
        },
        safety:
          "Unpowered checks only. Never connect or charge the small lithium pouch battery.",
        check: ["seed-13", "seed-14", "seed-15", "seed-18", "seed-19"],
      },
    },
  ],
};
