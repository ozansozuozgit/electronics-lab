// IDs are permanent. Add new lessons at the end and migrate old workspaces.
// Lessons 1–53 are the first course, now retired (their progress is kept).
// The current course starts at 54 and lives in src/basics/.
import { more } from "./course-more.ts";
import { basics } from "./basics/index.ts";
export type Reading = [
  label: string,
  instruction: string,
  expected: string,
  // A range like "0.002..0.007" is in base units (V, A, Ω), whatever the
  // meter shows.
  rule: string,
  // Units this reading accepts; the first is the default. Falls back to the
  // lesson's units.
  units?: string[],
];
export type Question = [
  prompt: string,
  correct: string,
  other: string,
  other2: string,
  reason: string,
];
// A YouTube video, checked to exist. start is in seconds.
// start/end in seconds: the part of the video that fits the lesson.
export type Video = { id: string; title: string; channel: string; start?: number; end?: number };
// A simulator outside the app, with what to do in it. A Falstad circuit
// opens preloaded inside the lesson; Wokwi files are copied into a new
// project, because Wokwi cannot open a project from a link without an account.
export type ExtSim = {
  tool: "Wokwi" | "Falstad";
  url: string;
  task: string;
  circuit?: string;
  files?: { diagram: string; sketch: string; libraries: string };
};
export type Lesson = {
  title: string;
  minutes: number;
  pre: number[];
  kit: string;
  aim: string;
  idea: string;
  example: string;
  later: string;
  predict: string;
  setup: string;
  readings: Reading[];
  fix: string;
  apply: string;
  quiz: [Question, Question];
  virtual?: boolean;
  units?: string[]; // meter units offered when recording; first is the default
  powered?: boolean; // uses the bench supply or USB
  capture?: boolean; // the reading is taken from the live bench
  supply?: [number, number]; // bench supply: volts, current limit in A
  meter?: "none"; // every reading comes off the supply's own display
  // Current course (54 and up):
  video?: Video[];
  notice?: string[]; // what to look for in the video, in a few short lines
  sim?: ExtSim;
  required?: boolean; // a unit's skip check never skips this lesson
  source?: "wokwi"; // readings are typed off the Wokwi simulator, not a meter
  dial?: "dcv" | "ohm" | "diode" | "ma"; // the meter stop, when not obvious
  checklist?: [group: string, items: string[]][]; // shown under the idea
  watch?: boolean; // the demo video is recommended and starts open
  cleanup?: string; // what to do after the readings, before the probes come off
};
const first: Lesson[] = [
  {
    title: "Voltage, current & resistance",
    minutes: 15,
    pre: [],
    kit: "330 Ω resistor",
    aim: "Explain where the energy goes in your indicator light.",
    idea: "Voltage compares two points, like a height difference. Ground is the point you call zero. Current counts how much charge passes each second. In a steady loop, charge keeps moving while the resistor transfers energy into heat.",
    example:
      "You measured 3.50 V at the supply and 2.41 V above ground at the LED. The resistor spans the difference, 1.09 V. Divide that by about 330 Ω to get 0.00330 A, or 3.30 milliamps. Multiply the resistor’s drop by that current to get 3.60 milliwatts of heating. Power is energy transferred each second.",
    later:
      "LED voltage changes with temperature and current. The simulator holds your measured drop fixed while conducting. Try 470 Ω and notice how the current changes.",
    predict:
      "Will reversing the probes change a loose resistor’s reading? What would a larger resistor do to LED current at the same supply?",
    setup:
      "Keep the original LED circuit disconnected. Pick a loose 330 Ω resistor and label its two ends A and C. The meter checks the part used in your earlier calculation.",
    readings: [
      [
        "Single 330",
        "Touch red to A and black to C. Keep fingers clear of bare metal.",
        "About 330 Ω",
        "330",
      ],
      [
        "Leads swapped",
        "Swap red and black on the same resistor. Record again.",
        "About 330 Ω",
        "330",
      ],
    ],
    fix: "If one direction differs, steady the contacts. A plain resistor has no polarity. Check that you picked a resistor rather than a diode. Treat a mismatch as a reason to investigate its actual tolerance.",
    apply:
      "For a status light, choose the series resistor using the voltage left after the LED drop. The measurement here verified resistance only.",
    quiz: [
      [
        "What flows past both sides of a resistor in a steady series loop?",
        "Equal current",
        "Less current on exit",
        "No current on exit",
        "Energy moves into heat. Charge does not disappear.",
      ],
      [
        "The same LED node is 2.41 V above ground. Move the imaginary black probe from ground to that same node as the red probe. What is displayed?",
        "0 V",
        "2.41 V",
        "3.50 V",
        "Voltage is a difference. Two probes on one node have no difference.",
      ],
    ],
  },
  {
    title: "Series & parallel circuits",
    minutes: 20,
    pre: [1],
    kit: "Two 470 Ω resistors",
    aim: "Find out why an end-to-end pair appeared to read only 1 Ω.",
    idea: "A node is a set of points joined by plain wire. A series pair shares one middle node. Current follows one route through both. Parallel parts share both ends. Current can split between them.",
    example:
      "Your single part measured 471 Ω and your parallel pair measured 235 Ω. Two nominal 470 Ω parts in series add to 940 Ω. In parallel each gets the full voltage and carries its own current, so two equal paths halve the resistance.",
    later:
      "With a hypothetical 2 V across equal series parts, each drops 1 V. Across the same two parallel parts each gets 2 V. Disconnect R2 in the model and follow the remaining route.",
    predict:
      "Compared with your single 471 Ω reading, what should the end-to-end pair read? Explain the path in a few words.",
    setup:
      "Join only one lead from each loose resistor at B. Keep the free ends A and C apart. If the joint will not stay in contact, put the two middle leads in separate holes of one verified connected strip. Use no other connections.",
    readings: [
      [
        "Series",
        "Hold red on free end A and black on free end C. Read the unit beside the number: 0.940 kΩ is 940 Ω.",
        "940 Ω",
        "940",
      ],
    ],
    fix: "A true 1 Ω points to a shared strip or a bypass. With OL, check the middle joint. About 470 Ω suggests one part is bypassed or a probe is at B. Check each part alone, then rebuild. A successful repeat does not establish the original cause.",
    apply:
      "When a sensor gives a surprising reading, trace which two nodes the instrument actually spans. A correct schematic can still be wired incorrectly.",
    quiz: [
      [
        "Two equal resistors are in parallel. Remove one branch. What happens to total resistance?",
        "It doubles",
        "It halves",
        "It stays the same",
        "One of two available paths has gone away.",
      ],
      [
        "Two 470 Ω parts are end to end. Which repeat reading fits?",
        "0.940 kΩ",
        "0.940 Ω",
        "OL",
        "Each kΩ is 1,000 Ω. OL would mean the joint at B is open.",
      ],
    ],
  },
  {
    title: "Testing a diode",
    minutes: 20,
    pre: [1],
    kit: "Identified loose axial silicon rectifier with a visible band",
    aim: "Tell one-way conduction from a bad contact or a short.",
    idea: "Think of a one-way valve. The meter tries to push a small test current and reports the voltage required. On a conventional axial rectifier, the band marks the cathode. A forward test puts red on the other end, the anode.",
    example:
      "A display of 630 mV is 0.630 V. In reverse, the meter may run out of test voltage before it can pass its tiny current. OL means the test limit was reached. An open clip can give the same display.",
    later:
      "The forward drop depends on current, material and temperature. This test cannot establish a part number, maximum current or safe reverse voltage.",
    predict:
      "Which clamp direction should give a number? What do you expect when you swap?",
    setup:
      "Confirm a loose silicon rectifier and the cathode band. The black parts in your inventory are only probable rectifiers. If uncertain, pause for identification. Keep the band visible and use insulated, compatible leads.",
    readings: [
      [
        "Forward",
        "Red on the unbanded anode. Black on the banded cathode. Record the displayed unit, even if the result surprises you.",
        "0.45–0.85 V",
        "junction",
      ],
      [
        "Reverse",
        "Check the diagram before moving anything. Red belongs on the band and black on the unbanded end. Choose OL when the display shows OL.",
        "OL",
        "open",
      ],
    ],
    fix: "OL both ways can mean poor contact, wrong mode or an open part. Near zero both ways suggests touching clips or a short. A number only in reverse calls for rechecking the band and lead polarity. A different diode family may fall outside this example.",
    apply:
      "A one-way path can protect an input against reversed polarity. A meter result alone cannot qualify the part for that job.",
    quiz: [
      [
        "With red on the unbanded end you see 630 mV. Swapping leads gives OL. What does this support?",
        "One-way conduction with the banded end as cathode",
        "The band marks the anode",
        "The meter needs an external supply for this test",
        "The meter supplies the test current. On this rectifier the band marks the cathode. These readings cannot tell you the exact model or current rating.",
      ],
      [
        "Both tests read OL. What should you rule out first?",
        "Poor contact or wrong test mode",
        "A definitely healthy diode",
        "Excessive operating current",
        "A loose probe looks like an open part in either direction.",
      ],
    ],
  },
  {
    title: "Trust your meter leads",
    minutes: 15,
    pre: [1],
    kit: "Intact multimeter leads only",
    aim: "Check the instrument before you blame a jumper.",
    idea: "A meter also sees its own wires and their contact. A closed path can read a little above zero. An open path gives no route for the test current.",
    example:
      "If touching tips read 0.4 Ω and a short jumper reads 0.6 Ω, the jumper adds about 0.2 Ω. Contact changes make that small difference uncertain.",
    later:
      "A beeper has a threshold that varies by meter. A beep alone cannot tell you whether a wire has acceptably low resistance for a heavy load.",
    predict: "How will touching tips differ from tips held apart?",
    setup:
      "Black lead in COM, red lead in VΩ. Turn the dial to Ω; the meter picks its own range. Hold only the insulated grips. Keep both tips away from every circuit.",
    readings: [
      [
        "Tips apart",
        "Hold the probes apart. The display shows OL.",
        "OL",
        "open",
      ],
      [
        "Tips touching",
        "Touch the two bare probe tips to each other, away from all components. Wait for a stable reading.",
        "Near zero",
        "low",
      ],
    ],
    fix: "If the reading jumps, stop and inspect the plugs and insulation. Recheck the mode and meter battery indicator. Stop using damaged leads.",
    apply:
      "Use this baseline before tracing any board connection. Keep the number in your journal for the next lesson.",
    quiz: [
      [
        "The tips read 0.3 Ω together. What does that include?",
        "Lead and contact resistance",
        "Only air resistance",
        "An external supply voltage",
        "Even the reference path has resistance.",
      ],
      [
        "A jumper reads 0.4 Ω and the leads alone read 0.3 Ω. What can you defend?",
        "A small added resistance, with uncertainty",
        "Exactly 0.400 Ω of wire resistance",
        "An open circuit",
        "The contact contribution is comparable to the difference.",
      ],
    ],
  },
  {
    title: "Map a breadboard row",
    minutes: 15,
    pre: [4],
    kit: "Empty solderless breadboard and two separate male jumpers",
    aim: "Choose holes that share a node without accidentally bypassing a component.",
    idea: "Under a typical board, spring clips join small groups of holes. The middle trench separates groups even when the row number is the same.",
    example:
      "On a standard A–J board, A10 and E10 share a clip. F10 is across the gap. Your meter decides whether your board matches the drawing.",
    later:
      "Place the two ends of a resistor on different nodes. If both leads share a clip, current can go around the resistor.",
    predict:
      "Which pair should behave like touching probe tips, A10–E10 or A10–F10?",
    setup:
      "Check the A–J markings. On an empty board put one jumper into A10 and another into E10. Touch probes to their free ends. Never force meter tips into the springs.",
    readings: [
      [
        "Same strip",
        "Measure between the free ends at A10 and E10.",
        "Near zero",
        "low",
      ],
      [
        "Across trench",
        "Move only the E10 jumper to F10. Leave A10 in place and measure the two free ends.",
        "OL",
        "open",
      ],
    ],
    fix: "Test each jumper alone. Count holes from the trench and check the printed row. A different internal layout is possible. Map it before using this drawing.",
    apply:
      "A pushbutton can straddle that trench. Confirm which legs share a connection before placing it.",
    quiz: [
      [
        "A resistor sits between A10 and D10 on a verified standard board. What happened?",
        "The strip bypasses it",
        "It spans two independent nodes",
        "It is in series with the trench",
        "Both holes share metal.",
      ],
      [
        "Which move separates its ends?",
        "Move D10 to D11",
        "Move D10 to E10",
        "Move A10 to B10",
        "An adjacent numbered row is a different clip on this board.",
      ],
    ],
  },
  {
    title: "Find a split power rail",
    minutes: 15,
    pre: [5],
    kit: "Empty breadboard and two male jumpers",
    aim: "Decide whether a long marked rail reaches the far end.",
    idea: "A printed line is a label. Metal underneath determines whether two holes connect. Some rails break at the center.",
    example:
      "A low reading over a short section but OL end-to-end suggests a break. Check each half before drawing that conclusion.",
    later:
      "Color does not create voltage. Only connect rail segments after mapping which ones belong together in a future design.",
    predict:
      "Does your rail run the full length? What reading would change your mind?",
    setup:
      "Use one marked rail of an empty board. Put short jumpers in its first two neighboring holes. Keep the neighboring rail completely clear.",
    readings: [
      [
        "Local rail",
        "Probe the two free ends within this first short segment.",
        "Near zero",
        "low",
      ],
      [
        "Far end",
        "Leave the first jumper. Move the other to the far end of that same printed rail and measure again.",
        "Low or OL",
        "rail",
      ],
    ],
    fix: "A midrange result may mean a loose contact. If open end-to-end, test each half locally. A deliberate split and a damaged clip can look alike.",
    apply:
      "Sketch the break in your journal. A sensor can appear dead when it sits on the isolated half.",
    quiz: [
      [
        "Local continuity but OL end-to-end means what?",
        "The full path is unverified",
        "The whole line is powered",
        "Both ends are one node",
        "Check both halves before diagnosing the cause.",
      ],
      [
        "Which is evidence of one continuous path?",
        "Low resistance end-to-end on the empty board",
        "Matching stripe colors",
        "Adjacent rails",
        "The metal matters more than the ink.",
      ],
    ],
  },
  {
    title: "Sort two close resistor values",
    minutes: 15,
    pre: [4],
    kit: "One 430 Ω and one 470 Ω resistor from the marked 1% packs",
    aim: "Decide whether two similar-looking parts are interchangeable.",
    idea: "Nominal means the target printed on the pack. Tolerance tells you how far an actual new part may vary under specified conditions. Meter error is separate.",
    example:
      "One percent of 430 Ω is 4.3 Ω. Its part interval is 425.7–434.3 Ω. The 470 Ω interval is 465.3–474.7 Ω. They do not overlap.",
    later:
      "A 0.25 W rating is a power limit under stated conditions, not the amount a resistor always consumes.",
    predict:
      "Could a 1% 430 Ω part actually measure like a 470 Ω part on an accurate meter?",
    setup:
      "Keep packs separate. Set one loose part from each on a dry surface. Compare the display with the pack labels without relying on stripe memory.",
    readings: [
      [
        "430 pack",
        "Probe the two ends of the part from the 430 Ω pack.",
        "430 Ω",
        "430",
      ],
      [
        "470 pack",
        "Release the first part and measure the part from the 470 Ω pack.",
        "470 Ω",
        "470",
      ],
    ],
    fix: "Check the original pack and units. A value just outside 1% does not by itself prove a bad part. The app’s wider review window is not a tolerance certificate.",
    apply:
      "For a divider, the ratio of the actual parts matters. Save close pairs for designs where matching matters.",
    quiz: [
      [
        "A 430 Ω part with 1% tolerance has what nominal allowance?",
        "4.3 Ω",
        "43 Ω",
        "1 Ω",
        "One percent is one hundredth of the nominal value.",
      ],
      [
        "The meter shows 435 Ω. Is the part definitely defective?",
        "Check meter uncertainty first",
        "Yes, definitely",
        "No, tolerance is always 10%",
        "Instrument uncertainty also affects the comparison.",
      ],
    ],
  },
  {
    title: "Unequal parallel paths",
    minutes: 20,
    pre: [2, 5, 7],
    kit: "430 Ω and 470 Ω resistors, empty breadboard and jumpers",
    aim: "Recognize a parallel path without memorizing a formula.",
    idea: "Both branches see the same push. Each adds a route for charge. The combined resistance must be lower than the smaller branch alone.",
    example:
      "430 Ω beside 470 Ω gives about 224.6 Ω. You can multiply the two resistances and divide by their sum. The result stays in ohms.",
    later:
      "At equal voltage the smaller resistance carries more current. Equal current sharing only follows from equal branches.",
    predict:
      "Will adding 470 Ω beside 430 Ω raise or lower the reading? Bound it before doing any arithmetic.",
    setup:
      "Use an empty mapped board. Put 430 Ω from A10 to A15. Probe row 10 and row 15 using separate free jumpers in E10 and E15.",
    readings: [
      [
        "First path",
        "Measure between the row 10 and row 15 jumpers.",
        "430 Ω",
        "430",
      ],
      [
        "Two paths",
        "Lift probes. Add 470 Ω from B10 to B15. Recheck the same two row jumpers.",
        "About 225 Ω",
        "224.55556",
      ],
    ],
    fix: "Around 430 Ω suggests a missing second path. Around 900 Ω suggests series wiring. Near zero suggests a jumper between rows.",
    apply:
      "A meter or sensor connected across two points can change the behavior it observes.",
    quiz: [
      [
        "What is impossible for two intact parallel branches of 430 and 470 Ω?",
        "A total of 450 Ω",
        "A total below 430 Ω",
        "A total near 225 Ω",
        "The second path adds conductance.",
      ],
      [
        "Which branch takes more current under equal voltage?",
        "430 Ω",
        "470 Ω",
        "They always share equally",
        "Less resistance at the same voltage permits more current.",
      ],
    ],
  },
  {
    title: "Locate a bypass",
    minutes: 20,
    pre: [2, 5],
    kit: "Two 470 Ω resistors, empty breadboard and jumpers",
    aim: "Reproduce a wiring mistake without connecting a supply.",
    idea: "A wire joining both ends of a resistor gives a much easier route. The meter sees the available paths, not a count of parts.",
    example:
      "Two 470 Ω parts in series give about 940 Ω. Bypassing just the second leaves about 470 Ω. Bypassing both could explain a near-zero result.",
    later:
      "The example is strictly unpowered. Never bridge supply terminals or apply this test to energized hardware.",
    predict:
      "If a jumper crosses only the second resistor, will the total fall to zero or keep one resistor?",
    setup:
      "On an isolated mapped board place 470 Ω from A10 to A15 and another from B15 to B20. Put probe jumpers in E10 and E20. No supply or USB connection.",
    readings: [
      ["Intact chain", "Measure from row 10 to row 20.", "940 Ω", "940"],
      [
        "One bypass",
        "Lift probes. Only on the empty, unpowered assembly add a jumper from C15 to C20. Remeasure rows 10 and 20, then remove that jumper.",
        "470 Ω",
        "470",
      ],
    ],
    fix: "Near zero suggests that the jumper reaches row 10. A steady 940 Ω suggests no contact at one end of the jumper. Trace both ends before moving it.",
    apply:
      "A one-part drop and a near-zero path are different clues. Use them to narrow down the original 1 Ω report.",
    quiz: [
      [
        "What is left after bypassing only the second part?",
        "The first 470 Ω",
        "Both resistors in parallel",
        "No resistance at all",
        "The first part is still in the only input path.",
      ],
      [
        "Would that single bypass explain a true 1 Ω across the chain?",
        "No, look for a path around both",
        "Yes, one jumper always gives zero",
        "Yes, because of 1% tolerance",
        "One remaining 470 Ω is far too large.",
      ],
    ],
  },
  {
    title: "Find the fixed ends of a knob",
    minutes: 20,
    pre: [4],
    kit: "Loose, identified three-terminal rotary potentiometer",
    aim: "Find two fixed ends without assuming a pin order.",
    idea: "A moving contact called the wiper slides along a resistive track. The whole track stays the same length as you turn the knob.",
    example:
      "A hypothetical 10 kΩ track might show 10 kΩ between its fixed ends at both settings. That number is illustrative. Your blue knob has no confirmed rating.",
    later:
      "Knob angle need not track resistance evenly. Audio controls often deliberately use a curved response.",
    predict: "Which pair would stay nearly constant as you turn the shaft?",
    setup:
      "Label the three terminals A, B and C in your notes. With the part loose, compare AB, AC and BC at different positions. Choose the pair with a finite, stable resistance. Start on the highest Ω range if unsure. Never force the stops.",
    readings: [
      [
        "Track left",
        "Measure that pair near one end of travel.",
        "Finite track",
        "positive",
      ],
      [
        "Track right",
        "Use the same pair near the other end of travel.",
        "Within 5% of first",
        "stable",
      ],
    ],
    fix: "If it changes substantially, the pair likely includes the wiper. If OL persists, check the contacts. Do not assume a module or encoder is a bare potentiometer.",
    apply:
      "Write down the fixed terminals. The remaining terminal is a candidate wiper. Verify it in the next lesson.",
    quiz: [
      [
        "Which pair identifies the whole track?",
        "Stable pair as the shaft turns",
        "Smallest pair at one stop",
        "Two nearest terminals",
        "Only the endpoints span the full track at every position.",
      ],
      [
        "If all pairs seem open, what next?",
        "Check contact and part type",
        "Assume a 10 kΩ rating",
        "Power it to see",
        "The measurement has not identified a resistive track.",
      ],
    ],
  },
  {
    title: "Turn a knob into a divider",
    minutes: 20,
    pre: [10],
    kit: "The mapped potentiometer",
    aim: "Predict an input voltage from the position of a contact.",
    idea: "Imagine the track as a ruler. The wiper divides it into two lengths. With almost no load, the fraction of resistance below the wiper is also the fraction of the applied voltage there.",
    example:
      "If the track is 10 kΩ and the lower part measures 2.5 kΩ, the fraction is one quarter. A simulated 4 V across it gives 1 V at the wiper.",
    later:
      "A real input can draw current. That changes the effective resistance below the wiper.",
    predict:
      "As the wiper leaves your chosen bottom end, does its resistance to that end rise or fall?",
    setup:
      "Use the verified fixed pair. Label one fixed end bottom and identify the remaining wiper. Leave the knob near the middle. No voltage is applied.",
    readings: [
      [
        "Whole track",
        "Measure between the two fixed terminals.",
        "Finite track",
        "positive",
      ],
      [
        "Bottom section",
        "Without moving the shaft, measure from bottom to wiper.",
        "Between zero and total",
        "partial",
      ],
    ],
    fix: "A larger section than the whole suggests wrong terminals or units. Recheck the fixed pair. Near an endpoint, move toward the middle and repeat.",
    apply:
      "The measured fraction is a useful prediction for an unloaded dial input. It is not a measured voltage.",
    quiz: [
      [
        "The bottom section is half of the total. With a simulated 3 V supply and negligible load, what appears there?",
        "1.5 V",
        "3 V",
        "6 V",
        "The fraction is one half.",
      ],
      [
        "You swap the two fixed ends. What changes?",
        "The direction of the output sweep",
        "The track’s total resistance doubles",
        "The wiper becomes a fixed terminal",
        "The reference end changed.",
      ],
    ],
  },
  {
    title: "When a load changes the answer",
    minutes: 25,
    pre: [8, 11],
    kit: "Two 470 Ω resistors, one 430 Ω resistor and a mapped breadboard",
    aim: "Recognize when a divider will sag under load.",
    idea: "An extra path from the middle to the bottom makes the lower part easier to cross. Its share of the voltage shrinks.",
    example:
      "Two 470 Ω parts split 3 V equally in the model. A 430 Ω load across the lower one makes it about 225 Ω. The middle falls to about 0.97 V.",
    later:
      "This is why a simple divider is usually a poor supply for a changing load. A high-resistance input disturbs it less.",
    predict: "Which way will the midpoint move when the extra path is added?",
    setup:
      "Use an isolated mapped board. Put 470 Ω from A10 to A15 and 470 Ω from B15 to B20. Leave row 10 floating, with no supply. Put probe jumpers in E15 and E20.",
    readings: [
      ["Lower leg", "Measure between rows 15 and 20 only.", "470 Ω", "470"],
      [
        "Loaded leg",
        "Lift probes. Add 430 Ω from C15 to C20. Measure the same two rows again.",
        "About 225 Ω",
        "224.55556",
      ],
    ],
    fix: "A reading around 695 Ω suggests you measured the whole network. Trace both probe points. The extra part must share both ends with the lower resistor.",
    apply:
      "Your resistance measurement predicts a change. Compare Loaded leg with Lower leg in the model. The voltage is a prediction based on those resistances.",
    quiz: [
      [
        "A load from midpoint to bottom makes the midpoint voltage…",
        "Lower",
        "Higher",
        "Independent of the load",
        "The lower resistance fell.",
      ],
      [
        "Which load disturbs a 470 Ω lower leg least?",
        "1 MΩ",
        "47 Ω",
        "470 Ω",
        "A million ohms adds very little current compared with 470 Ω.",
      ],
    ],
  },
  {
    title: "Map a pushbutton",
    minutes: 15,
    pre: [4],
    kit: "Identified loose, normally open momentary pushbutton",
    aim: "Choose two contacts that actually change when pressed.",
    idea: "A switch changes which metal pieces touch. On some four-leg buttons, two legs are connected internally even at rest.",
    example:
      "A pair reading low at rest and low when pressed can be one permanent connection. Look for a pair changing from open to low.",
    later:
      "Mechanical contacts can bounce rapidly during a press. A handheld meter is too slow to show every bounce.",
    predict:
      "What two readings would prove you picked a useful normally open pair?",
    setup:
      "Confirm a passive momentary switch first. Your exact switch type is unverified. Label its legs. Use clips on one candidate pair without letting the clips touch.",
    readings: [
      [
        "Released",
        "Leave the button untouched and check the pair.",
        "OL",
        "open",
      ],
      [
        "Pressed",
        "Hold the same button down and read the same pair.",
        "Near zero",
        "low",
      ],
    ],
    fix: "Low both times suggests a permanent pair. OL both times suggests no contact. A reversed pattern may be a normally closed switch. Identify it before proceeding.",
    apply:
      "Keep a note of the useful pair. It can serve as the input for a door or lid detector.",
    quiz: [
      [
        "A pair stays low in both positions. What is one explanation?",
        "Internally common legs",
        "A proven working normally open pair",
        "A voltage source",
        "Two physical legs can share one electrical node.",
      ],
      [
        "Why can a switch appear stable on the meter but trigger twice?",
        "Fast contact bounce",
        "A resistor used up the current",
        "The meter supplies a clock",
        "Brief transitions can occur between display updates.",
      ],
    ],
  },
  {
    title: "Give an input a default state",
    minutes: 20,
    pre: [5, 13],
    kit: "Mapped pushbutton, one 470 Ω resistor and isolated breadboard",
    aim: "Explain why an open button needs a default signal.",
    idea: "A disconnected input can drift. A pull-up is a resistor linking it to the positive reference. A pressed switch to return overrides that weak link.",
    example:
      "In a hypothetical powered circuit a released switch leaves the input high. Pressing pulls it low. A virtual 3.3 V across 470 Ω would draw about 7 mA. This is a demonstration, not a recommended board value.",
    later:
      "Some boards have internal pulls. Check their range and input thresholds before picking an external value.",
    predict:
      "Looking into the two disconnected supply ends, when should the meter see the resistor?",
    setup:
      "On an isolated board put 470 Ω from A10 to A15. Use separate leads to connect the verified button pair between B15 and B20. No board, USB or power source. Measure across E10 and E20.",
    readings: [
      [
        "Released path",
        "Measure rows 10 to 20 with the button released.",
        "OL",
        "open",
      ],
      [
        "Pressed path",
        "Hold the button down and measure the same rows.",
        "470 Ω",
        "470",
      ],
    ],
    fix: "Low when pressed means the resistor may have been bypassed. A finite reading at rest suggests the wrong contact pair. Stop and trace the row numbers.",
    apply:
      "The meter tests the complete path. In a future circuit the processor would sense the middle node, not the resistance across the ends.",
    quiz: [
      [
        "What does a pull-up give a released input?",
        "A defined high level",
        "A floating level",
        "A forced low level",
        "It provides a path to the positive reference.",
      ],
      [
        "Why include resistance between supply and switch?",
        "Limit current when pressed",
        "Increase switch bounce",
        "Store a charge indefinitely",
        "A direct connection could short the supply.",
      ],
    ],
  },
  {
    title: "Test a light-sensitive resistor",
    minutes: 15,
    pre: [4, 11],
    kit: "Confirmed passive photoresistor, not a powered sensor module",
    aim: "Turn a change in room light into a measurable signal.",
    idea: "Many photoresistors conduct more easily in brighter light. Shading one normally increases its resistance. A divider turns this change into a voltage.",
    example:
      "With the sensor below a fixed resistor, shade increases the lower share. The predicted midpoint voltage rises. Exchanging the two parts reverses the trend.",
    later:
      "Response varies by part, temperature and time. A relative change is useful for a night light, but it is not a calibrated light reading.",
    predict:
      "Cover the sensor in your imagination. What happens to resistance? What about the midpoint if the sensor is below?",
    setup:
      "Your photoresistors are only probable. Use a verified loose passive part or pause. Use room light only. Clip the leads across the two terminals without touching the metal.",
    readings: [
      [
        "Room light",
        "Let the display settle in room light and record a finite reading.",
        "Above zero",
        "positive",
      ],
      [
        "Shaded",
        "Shade the face with opaque paper. Keep the clips in place and allow the reading to settle.",
        "Higher than room light",
        "rise",
      ],
    ],
    fix: "If the shaded part reads OL, it is above what the meter measures: try partial shade. If the direction reverses, recheck the identification and keep heat from your hands away.",
    apply:
      "A light threshold should be based on your actual room, not someone else’s resistance value.",
    quiz: [
      [
        "With this sensor on the bottom, what does shade usually do to the midpoint?",
        "Raises it",
        "Lowers it",
        "Always makes it zero",
        "The lower part takes more of the voltage.",
      ],
      [
        "What can two readings establish?",
        "The direction in this setup",
        "An absolute lux calibration",
        "The exact part number",
        "Relative response does not identify a model.",
      ],
    ],
  },
  {
    title: "Recognize an NPN transistor",
    minutes: 25,
    pre: [3],
    kit: "Loose 2N3904 with confirmed marking, maker and package drawing",
    aim: "Recognize the two junctions sharing a transistor’s base.",
    idea: "An NPN bipolar transistor has two junctions that can look like diodes sharing an anode in a meter test. This limited picture does not explain amplification.",
    example:
      "With red on the base of an isolated NPN part, black on each other terminal can give two forward drops. This cannot reliably distinguish collector from emitter.",
    later:
      "A small base current can control a larger collector current. The allowable currents and pin order depend on the exact part.",
    predict:
      "Which probe can stay on the base while you test two forward paths?",
    setup:
      "Use only a verified loose 2N3904. Match manufacturer, part code, package and viewing direction in its datasheet. Label the base and both other leads. Do not infer pin order from the flat side. Pause if uncertain.",
    readings: [
      [
        "Base to first",
        "In diode mode place red on the documented base and black on one other lead. Avoid touching the third.",
        "0.45–0.85 V",
        "junction",
      ],
      [
        "Base to second",
        "Keep red on the base and move black to the remaining lead. Keep clips separate.",
        "0.45–0.85 V",
        "junction",
      ],
    ],
    fix: "If only one conducts, verify the package view and contact. Both open can mean the wrong common lead, polarity or device family. These readings alone do not qualify a transistor.",
    apply:
      "Confirm the pinout separately before reviewing an AI-drawn transistor driver. A diode check cannot verify gain.",
    quiz: [
      [
        "Which terminal is common to the two forward checks?",
        "Base",
        "A guaranteed leftmost pin",
        "Either outer lead",
        "Orientation comes from the datasheet.",
      ],
      [
        "Do two forward drops establish a working amplifier?",
        "No, gain was never tested",
        "Yes, including its gain",
        "Yes, including current limits",
        "The meter only supplied a small junction test current.",
      ],
    ],
  },
  {
    title: "Watch the current limit take over",
    minutes: 20,
    pre: [2, 9],
    powered: true,
    supply: [5, 0.05],
    units: ["V", "mV", "OL"],
    kit: "Bench supply, one 330 Ω resistor, breadboard, jumpers, meter",
    aim: "See the supply drop its push when the flow limit is lower than the part wants.",
    idea: "Imagine a faucet with a flow ceiling. The supply holds your push until the part wants more flow than the limit. Then it holds the flow and lets the push fall. CV means constant voltage, CC means constant current.",
    example:
      "5 V across 330 Ω wants about 15 mA. With a 5 mA limit the supply holds 5 mA, so the push falls to about 1.7 V. A limit caps flow. It never forces flow.",
    later:
      "Supplies are less exact at a few milliamps, so your low reading may be off by a few tenths of a volt. The drop is what matters.",
    predict:
      "If the limit falls below the 15 mA the resistor wants, what happens to the push across it?",
    setup:
      "Put the 330 Ω resistor in the breadboard. Supply + to one end, the other end to supply −. Turn the output on.",
    readings: [
      [
        "Limit 50 mA",
        "CV is lit. Black on the resistor end that goes to supply −, red on the end that goes to supply +.",
        "about 5 V",
        "4.8..5.2",
      ],
      [
        "Limit 5 mA",
        "Output off. Turn A-FINE down until the middle display reads 0.005. Output on: CC lights. Measure the same two ends.",
        "about 1.7 V, lower",
        "partial",
      ],
    ],
    fix: "No drop: with OUT off, check that the middle display read 0.005, and that CC lit. A reading near 0: check the dial is on ⎓V and the probes touch the resistor ends.",
    apply:
      "When a build reads low push, look at the supply first. CC lit means the circuit wants more flow than the limit allows, or something is shorted.",
    quiz: [
      [
        "Why can the push be below the setting?",
        "The part reached the current limit",
        "The limit always forces maximum voltage",
        "The resistor stores charge",
        "In CC the supply lowers the push to hold the flow.",
      ],
      [
        "Before changing real connections, what comes first?",
        "Turn the output off",
        "Raise the current limit",
        "Move the meter to its 10A jack",
        "A live supply can drive a wiring mistake.",
      ],
    ],
  },
  {
    title: "Budget current for an LED",
    minutes: 15,
    pre: [1, 17],
    powered: true,
    supply: [5, 0.02],
    meter: "none",
    units: ["mA", "A"],
    kit: "Bench supply, one red LED, 330 Ω and 470 Ω resistors, breadboard, jumpers",
    aim: "Catch an AI design that uses the whole supply push to size the LED resistor.",
    idea: "The resistor only sees the push left over after the LED takes its share. More resistance lets less flow through for the same leftover push.",
    example:
      "At 5 V a red LED takes about 2 to 2.5 V, leaving about 2.5 to 3 V for the resistor. Through 330 Ω that is about 8 mA. An AI that divides 5 V by 330 Ω says 15 mA: wrong.",
    later:
      "A real design checks the LED's maximum flow, the resistor's power and the worst-case supply. Colour alone does not tell you an LED's rating.",
    predict:
      "At the same supply, will 470 Ω let more or less flow than 330 Ω?",
    setup:
      "Build supply + to 330 Ω, 330 Ω to the LED's long leg, the short leg to supply −. Turn the output on.",
    readings: [
      [
        "With 330 Ω",
        "The LED glows and CV stays lit. Read the supply's current display.",
        "about 0.008 A",
        "0.004..0.014",
      ],
      [
        "With 470 Ω",
        "Output off. Swap the 330 Ω for the 470 Ω. Output on. Read the supply's current display again.",
        "about 0.005 A, less",
        "partial",
      ],
    ],
    fix: "Display shows 0.000 and the LED is dark: it may be backwards, so swap its legs. CC lit: something bypasses the resistor; check the rows.",
    apply:
      "When an AI sizes an LED resistor, check it used supply minus LED drop. Then read the real flow on the supply's display.",
    quiz: [
      [
        "Which push goes into the resistor flow estimate?",
        "Supply minus LED drop",
        "Supply plus LED drop",
        "LED drop alone",
        "Only the leftover push sits across the resistor.",
      ],
      [
        "Why is the estimate only close?",
        "The LED's drop changes with flow",
        "Flow differs at each point in a series loop",
        "Ohms are units of voltage",
        "An LED is not a fixed resistor.",
      ],
    ],
  },
  {
    title: "Watch a capacitor settle",
    minutes: 20,
    pre: [11, 17],
    virtual: true,
    kit: "Virtual 10 kΩ resistor and 100 µF capacitor",
    aim: "Estimate whether a sensor signal has had time to settle.",
    idea: "A capacitor stores separated charge. Through a resistor it fills fastest at first, then slows as the remaining voltage difference shrinks. Discharging also slows as it approaches zero.",
    example:
      "10,000 Ω and 100 microfarads give a one-second time constant. Starting empty, the capacitor reaches about 63% of 3 V after one second. Starting full, about 37% remains after one second of discharge.",
    later:
      "Micro means one millionth. Leakage, tolerance and source resistance change real timing. Never assume a real capacitor is discharged based on time alone.",
    predict:
      "After one second of charging, will the capacitor reach the full supply? What happens if you wait longer?",
    setup:
      "Use the graph only. Each change of direction starts a fresh ideal run, from 0 V for charge or 3 V for discharge. Leave physical capacitors untouched.",
    readings: [
      [
        "Charge",
        "Select Charge and set elapsed time to 1 second. Capture voltage.",
        "1.90 V",
        "1.90",
      ],
      [
        "Discharge",
        "Select Discharge from full at the same 1 second point. Capture voltage.",
        "1.10 V",
        "1.10",
      ],
    ],
    fix: "Read the curve at the cursor. The two runs start from opposite ends, not from the previous cursor position.",
    apply:
      "For a slowly changing input, waiting several time constants gives a more settled reading. Speed and noise rejection trade off.",
    quiz: [
      [
        "After one time constant of charging from empty, approximately how full is it?",
        "63%",
        "100%",
        "0%",
        "The final part of charging takes longer.",
      ],
      [
        "Double resistance at fixed capacitance. What happens to settling time?",
        "It roughly doubles",
        "It halves",
        "It is unchanged",
        "The path limits charging current more strongly.",
      ],
    ],
  },
  {
    title: "Read an analog input",
    minutes: 20,
    pre: [11, 12],
    virtual: true,
    kit: "Ideal 10-bit converter with a 3.3 V reference",
    aim: "Turn a sensor voltage into a digital reading and recognize clipping.",
    idea: "An analog-to-digital converter sorts voltage into numbered bins like a ruler with discrete marks. Ten bits give 1,024 bins numbered 0 through 1,023.",
    example:
      "An ideal input halfway to a 3.3 V reference produces code 512. Each bin is about 3.22 mV wide. The last code cannot distinguish every voltage near the top.",
    later:
      "This is a teaching converter. Check the actual board reference, safe input range and calibration separately. Clipping does not protect an input.",
    predict: "Will half the reference give a code near 50, 500 or 1,000?",
    setup:
      "Use the slider only. No physical pins are involved. This ideal model divides the reference span into equal bins and caps the code at 1,023.",
    readings: [
      [
        "Midscale",
        "Set the simulated input to 1.65 V and capture the integer code.",
        "512",
        "512",
      ],
      [
        "Full scale",
        "Move the input to 3.30 V and capture the highest code.",
        "1023",
        "1023",
      ],
    ],
    fix: "The first code is zero. There are 1,024 different codes but no code 1,024. Check the input voltage rather than a board supply label.",
    apply:
      "An AI-generated plant monitor should preserve raw readings and its reference assumptions. A maximum code can conceal further changes.",
    quiz: [
      [
        "What is the highest unsigned ten-bit code?",
        "1023",
        "1024",
        "1000",
        "Counting starts at zero.",
      ],
      [
        "Can software clipping make an overvoltage safe?",
        "No, verify electrical limits separately",
        "Yes, if the result stays at 1023",
        "Yes, with averaging",
        "The pin encounters the voltage before a reading exists.",
      ],
    ],
  },
  {
    title: "Control brightness with pulses",
    minutes: 15,
    pre: [18, 20],
    virtual: true,
    kit: "Simulated 3.3 V pulse train at 100 Hz",
    aim: "Distinguish a dimming command from a steady analog voltage.",
    idea: "Pulse-width modulation changes how much of each cycle is high. A light can look steady while it switches repeatedly. Duty cycle is the high fraction.",
    example:
      "At 100 cycles per second, one cycle lasts 10 milliseconds. At 25% duty the signal is high for 2.5 milliseconds. Its ideal average is 0.825 V but the high level is still 3.3 V.",
    later:
      "A real LED still needs peak-current limiting. Perceived brightness is not necessarily proportional to duty. A slow meter may miss the peaks.",
    predict:
      "If duty changes from 25% to 75%, does the pulse get taller or wider?",
    setup:
      "Use the virtual scope. The horizontal axis is time in milliseconds. The vertical axis is voltage. The dotted line represents the average.",
    readings: [
      [
        "Short pulse",
        "Choose 25% duty. Capture the high time in one cycle.",
        "2.5 ms",
        "2.5",
      ],
      [
        "Long pulse",
        "Choose 75% duty at the same frequency. Capture the high time.",
        "7.5 ms",
        "7.5",
      ],
    ],
    fix: "Count the width of one high plateau. Do not add high times across both cycles shown.",
    apply:
      "A PWM dimmer controls on-time. A low average alone cannot certify the peak signal safe for a sensor or LED.",
    quiz: [
      [
        "At 25% duty, what is the instantaneous high level here?",
        "3.3 V",
        "0.825 V",
        "0.25 V",
        "The peak and the average are different.",
      ],
      [
        "At unchanged frequency, increasing duty changes what?",
        "Time spent high",
        "The period",
        "The supply rating",
        "The high part widens within a fixed cycle.",
      ],
    ],
  },
  {
    title: "Calibrate a sensor stand-in",
    minutes: 20,
    pre: [11, 20],
    kit: "Mapped, isolated potentiometer",
    aim: "Define two reference points before trusting a moisture percentage.",
    idea: "Calibration attaches meaning to readings. A knob lets you rehearse two distinct conditions without putting electronics into water or soil.",
    example:
      "If the low reference is 2 kΩ and the high reference is 8 kΩ, halfway between them is 5 kΩ. Those endpoints represent a chosen span, not a measurement of water content.",
    later:
      "Real soil readings can run in the opposite direction and vary with material. Repeat with actual reference samples only after checking power and output compatibility.",
    predict:
      "If your two reference readings are almost identical, how dependable is a threshold between them?",
    setup:
      "Use only the loose mapped knob. Clip between wiper and the same fixed end throughout. Find a position with small but nonzero resistance and another with visibly larger resistance. Mark both positions.",
    readings: [
      [
        "Low reference",
        "At your lower mark, capture the steady resistance.",
        "Finite above zero",
        "positive",
      ],
      [
        "High reference",
        "Turn to the higher mark. Keep both clips unchanged. Use a separation of at least 50% for this exercise.",
        "At least 1.5× low",
        "span",
      ],
    ],
    fix: "If the reading stays flat, check for two fixed ends. If it falls, swap the labels of the two positions and repeat. The separation is a practice target, not a sensor specification.",
    apply:
      "Use the computed midpoint as an initial decision threshold. Reject a design that labels raw readings as moisture percentages without reference samples.",
    quiz: [
      [
        "Two readings are nearly identical. What is the risk?",
        "Noise can dominate the decision",
        "The sensor must be accurate",
        "The supply automatically compensates",
        "Small separation leaves little room for noise.",
      ],
      [
        "Does the knob prove real moisture accuracy?",
        "No, it tests the calibration method",
        "Yes, for all soils",
        "Yes, if code is precise",
        "A proxy cannot validate the real sensor.",
      ],
    ],
  },
  {
    title: "Build a two-state sensor prototype",
    minutes: 25,
    pre: [8, 13, 20, 22],
    kit: "Mapped button, 430 Ω and 470 Ω resistors, breadboard and jumpers",
    aim: "Build the passive input for a plant alert and defend a detection threshold.",
    idea: "Use a button to imitate two environmental states. One path stays present. The button adds a second path. A future divider and processor could distinguish the states without guessing a moisture percentage.",
    example:
      "A 470 Ω path alone becomes about 225 Ω when 430 Ω joins in parallel. A resistance threshold between those observations separates the two bench states.",
    later:
      "An actual analog input measures voltage, not resistance. You still need a suitable divider, safe voltage levels and a separate calibration. Add a dead band to reduce repeated switching near a threshold.",
    predict:
      "Which button state should give the smaller reading? Choose a provisional dividing line in ohms.",
    setup:
      "Use an isolated mapped board. Put 470 Ω from A10 to A20. Add 430 Ω from B10 to B15. Connect the verified normally open pair between C15 and C20 with separate jumpers. No processor or supply.",
    readings: [
      [
        "Rest state",
        "With the switch released, probe E10 and E20 via free jumpers.",
        "470 Ω",
        "470",
      ],
      [
        "Alert state",
        "Keep the same two probe points. Hold the button down and measure again.",
        "About 225 Ω",
        "224.55556",
      ],
    ],
    fix: "Both near 470 Ω means the added path never closes. Both near 225 Ω suggests permanently joined button legs. Near zero suggests a direct jumper across the meter points.",
    apply:
      "Record your threshold in a plant monitor project. A repeatable pair of distinct resistances validates the passive prototype only. A real sensor, power and firmware remain separate tests.",
    quiz: [
      [
        "For 470 Ω released and 225 Ω pressed, which threshold separates them?",
        "350 Ω",
        "500 Ω",
        "100 Ω",
        "The threshold belongs between the two readings.",
      ],
      [
        "Why does pressing the button lower the resistance?",
        "It adds another path between the same two rows",
        "It puts 430 Ω in series with 470 Ω",
        "It directly shorts the two probe rows",
        "The switch closes the 430 Ω branch in parallel. A series pair would read about 900 Ω and a direct short would read near zero. This test establishes only two passive states.",
      ],
    ],
  },
];
export const course: Lesson[] = [
  ...first,
  ...more,
  ...basics.map((b) => b.lesson),
];
if (basics[0] && basics[0].id !== first.length + more.length + 1)
  throw Error("The current course must start right after lesson 53.");
export const groups = [
  "Electrical fundamentals",
  "Controls & sensors",
  "Power & signals",
  "Plant monitor prototype",
];
export const group = (n: number) =>
  groups[n <= 9 ? 0 : n <= 16 ? 1 : n <= 21 ? 2 : 3];
export const titles = course.map((l) => l.title);
