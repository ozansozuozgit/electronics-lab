// Course structure. Builder basics (lessons 54 on) live in src/basics and
// run Watch → Try it → Bench → Find the fault → Check. The first course
// (lessons 1–53) is retired from the path but its cards stay here so the
// Break it tool and old progress keep working. Lesson IDs never change.
import { course, type Question } from "./course.ts";
import { basics, units } from "./basics/index.ts";
import { complete, type State } from "./state.ts";
import type { BenchState } from "./LiveBench.tsx";
import * as L from "./sim/library.ts";
import type { Circuit } from "./sim/types.ts";

export type Scene =
  | "loop"
  | "ground"
  | "heat"
  | "budget"
  | "divider"
  | "valve"
  | "motor"
  | "kick"
  | "power"
  | "connector"
  | "solder"
  | "module"
  | "probe"
  | "meter"
  | "supply"
  | "meterways"
  | "capacitor"
  | "buses"
  | "joints"
  | "breadboard";

export type Goal = { text: string; test: (b: BenchState) => boolean };
export type Fault = {
  build: () => Circuit;
  part: string;
  how: "open" | "short" | "reversed" | "value";
  ohms?: number;
  why: string;
};
export type Card = {
  scene: Scene;
  see: string;
  guess?: Question; // first course only
  // The in-app live bench: a circuit to play with and goals that tick.
  play?: { build: () => Circuit; text: string; goals: Goal[] };
  // A hidden broken part to find. Current course: fault-finding lessons only.
  fault?: Fault;
  safety?: string;
  check?: string[]; // inventory IDs whose facts depend on the owner's part
};
export type Module = {
  id: number;
  title: string;
  line: string;
  scene: Scene;
  lessons: number[];
  skip: Question[];
};

// The first course (lessons 1–53) is retired. Its progress stays in the data.
export const retired = Array.from({ length: 53 }, (_, i) => i + 1);
// Taken before module 1: the meter, then the bench supply.
export const startLessons = units[0].lessons.map((l) => l.id);

import {
  across,
  amps,
  brownout,
  burnt,
  burntKind,
  duty,
  find,
  hot,
  kick,
  nothingBurnt,
  ohms,
  removed,
  shorted,
  volts,
} from "./sim/goals.ts";

// Put a hidden fault into a fresh copy of a circuit.
export function withHiddenFault(f: Fault): Circuit {
  const c = f.build();
  return {
    ...c,
    parts: c.parts.map((p) =>
      p.id !== f.part
        ? p
        : f.how === "reversed"
          ? { ...p, reversed: true }
          : f.how === "value"
            ? { ...p, ohms: f.ohms }
            : { ...p, fault: f.how, removed: false },
    ),
  };
}

const POWER =
  "Real power. Bench supply with a low current limit. Switch the output off before you move a wire.";
const USB =
  "Real power: board on USB. Unplug it before you move a wire, and keep probes steady; a slipped probe can short two pins.";
const HEAT =
  "Hot iron at about 330 °C. Keep it in its stand, work on the mat, and wash your hands after handling solder.";

export const cards: Record<number, Card> = {
  ...Object.fromEntries(basics.map((b) => [b.id, b.card])),
  1: {
    scene: "loop",
    see: "A battery is a push. Flow is charge moving round the loop. A resistor holds flow back and turns the extra push into heat. Break the loop anywhere and every dot stops at once.",
    guess: [
      "You open the switch in an LED loop. Where does the flow stop?",
      "Everywhere at once",
      "Only after the switch",
      "Only at the LED",
      "Flow is a loop. One gap stops all of it, like a chain.",
    ],
    play: {
      build: L.play.ledLoop,
      text: "Change the resistor, open the switch, short things out. Watch the dots and the colors.",
      goals: [
        {
          text: "Open the loop and stop every dot",
          test: (b) => amps(b, "led") < 1e-5 && nothingBurnt(b),
        },
        {
          text: "Make the LED brighter by lowering R1",
          test: (b) => ohms(b, "r1") < 220 && amps(b, "led") > 0.012,
        },
        { text: "Burn the LED out", test: (b) => burntKind(b, "led") },
      ],
    },
    fault: {
      build: L.play.ledLoop,
      part: "r1",
      how: "open",
      why: "R1 was open inside. Push reached its top end, but nothing flowed, so the LED stayed dark and dropped nothing.",
    },
  },
  2: {
    scene: "loop",
    see: "Parts end to end share one road: the same flow passes both, and the push splits between them. Side by side, each gets the full push and its own flow, so together they let more through.",
    guess: [
      "Two equal resistors side by side. Compared with one, the total flow is…",
      "Double",
      "Half",
      "The same",
      "Two roads carry twice the traffic.",
    ],
    play: {
      build: L.seriesParallel,
      text: "Two resistors in a row feed the LED. Short one, take one out, or add one across.",
      goals: [
        {
          text: "Short R2 with a wire and see the flow jump",
          test: (b) => shorted(b, "r2") && amps(b, "led") > 0.014,
        },
        {
          text: "Take R1 out and stop the loop",
          test: (b) => removed(b, "r1") && amps(b, "led") < 1e-5,
        },
      ],
    },
    fault: {
      build: L.seriesParallel,
      part: "r2",
      how: "value",
      ohms: 2200,
      why: "R2 was 2.2 kΩ, not 220 Ω. Most of the push dropped across it and the LED barely lit. Its bands give it away.",
    },
  },
  3: {
    scene: "probe",
    see: "A diode is a one-way valve. In diode mode the meter pushes a little flow through it: forward reads about 0.6 V, backward reads OL. You need both directions to trust it.",
    guess: [
      "Diode mode reads 0.00 V in both directions. The diode is…",
      "Shorted",
      "Good",
      "Open",
      "A good diode blocks one way. Zero both ways means it conducts both ways.",
    ],
    play: {
      build: L.fuseReverse,
      text: "A protection diode guards this LED. Turn it, or the battery, around.",
      goals: [
        {
          text: "Turn the protection diode around and see it block",
          test: (b) => !!find(b, "prot")?.reversed && amps(b, "led") < 1e-4,
        },
        {
          text: "Turn the battery around instead, diode the right way",
          test: (b) =>
            !!find(b, "src")?.reversed &&
            !find(b, "prot")?.reversed &&
            amps(b, "led") < 1e-4,
        },
      ],
    },
    fault: {
      build: L.fuseReverse,
      part: "prot",
      how: "short",
      why: "The diode had failed shorted. It conducted both ways, so a backwards battery would no longer be blocked. In diode mode it reads near 0 both ways.",
    },
    check: ["seed-29"],
  },
  4: {
    scene: "meter",
    see: "Black lead in COM, red in VΩ. Touch the tips together: a low reading. Apart: OL. Do this before trusting any reading. If it fails, the lead or the setting is wrong, not your circuit.",
    guess: [
      "Tips apart on ohms. The meter shows…",
      "OL",
      "0 Ω",
      "1 kΩ",
      "Air is an open path, so the meter reads OL.",
    ],
    play: {
      build: () => L.lessonPlay(4),
      text: "Close and open the tips. Switch the meter between ohms and volts.",
      goals: [],
    },
    fault: {
      build: () => L.lessonPlay(4),
      part: "tips",
      how: "open",
      why: "A lead was broken inside its insulation. Touching the tips still read OL. Wiggle each lead while the tips touch to find it.",
    },
    check: ["seed-1"],
  },
  5: {
    scene: "connector",
    see: "A breadboard row of five holes shares one hidden metal strip, so all five are one point. The trench down the middle splits each row into two separate points.",
    guess: [
      "Two jumpers in the same row of five, same side of the trench. Between them the meter reads…",
      "Near 0 Ω",
      "OL",
      "About 470 Ω",
      "One strip is one point.",
    ],
    play: {
      build: () => L.lessonPlay(5),
      text: "Tap the metal strips. Move the probes between holes and see which share a strip.",
      goals: [],
    },
    fault: {
      build: L.groundReturn,
      part: "ground",
      how: "open",
      why: "The ground jumper sat one row off, so it touched nothing. The loop stayed open and the LED top read the full push.",
    },
  },
  6: {
    scene: "connector",
    see: "Long power rails on many breadboards are split halfway. Feed one end and the far half stays dead until you bridge the gap with a jumper.",
    guess: [
      "Power goes into the left half of a split rail. The far right end reads…",
      "Nothing",
      "Full push",
      "Half push",
      "The halves are not joined inside.",
    ],
    play: {
      build: () => L.lessonPlay(6),
      text: "Tap the rail pieces. Find where the metal stops.",
      goals: [],
    },
    fault: {
      build: L.powerPath,
      part: "ground",
      how: "open",
      why: "The ground rail was split. The return never reached the supply, so nothing flowed.",
    },
    check: ["seed-11"],
  },
  7: {
    scene: "probe",
    see: "Close values look alike. The bands and the meter tell them apart. A 1% part sits within 1% of its value, so a 430 Ω and a 470 Ω never overlap.",
    guess: [
      "A resistor reads 466 Ω. Which pack is it from?",
      "470 Ω",
      "430 Ω",
      "You cannot tell",
      "466 is within 1% of 470 and far from 430.",
    ],
    play: {
      build: () => L.lessonPlay(7),
      text: "Change the resistor's value and compare its bands and reading.",
      goals: [
        {
          text: "Swap it for a 470 Ω",
          test: (b) => ohms(b, "p1") === 470,
        },
      ],
    },
    fault: {
      build: L.seriesParallel,
      part: "r1",
      how: "value",
      ohms: 470,
      why: "R1 was 470 Ω where 220 Ω belonged: yellow-violet bands instead of red-red. The LED ran dimmer.",
    },
    check: ["seed-23", "seed-24"],
  },
  8: {
    scene: "loop",
    see: "Unequal side-by-side paths each carry flow by their own resistance. The smaller one carries more. Together they always let more through than either alone.",
    guess: [
      "430 Ω and 470 Ω side by side read about…",
      "225 Ω",
      "900 Ω",
      "450 Ω",
      "Two paths always read less than the smaller one.",
    ],
    play: {
      build: L.twoPaths,
      text: "Two paths from one battery. Change them, open them, overload them.",
      goals: [
        {
          text: "Open Path 2 and see Path 1 keep working",
          test: (b) => removed(b, "r2") && amps(b, "r1") > 0.01,
        },
        {
          text: "Burn Path 1 by making it 10 Ω",
          test: (b) => burnt(b, (p) => p.id === "r1"),
        },
      ],
    },
    fault: {
      build: L.twoPaths,
      part: "r2",
      how: "open",
      why: "Path 2 was open. All the flow went through Path 1, so the pair read like 430 Ω instead of 225 Ω.",
    },
  },
  9: {
    scene: "loop",
    see: "A bypass is a wire that skips a part. Flow takes the easy road, so the skipped part carries almost nothing and drops no push.",
    guess: [
      "A stray jumper joins both ends of R2. R2 now carries…",
      "Almost nothing",
      "Double the flow",
      "The same flow",
      "Flow takes the road with almost no resistance.",
    ],
    play: {
      build: L.bypassChain,
      text: "A stray jumper is waiting to be put back across R2.",
      goals: [
        {
          text: "Put the stray jumper back and see R2 go idle",
          test: (b) => !removed(b, "by") && amps(b, "r2") < 1e-3,
        },
        {
          text: "Bypass both resistors and burn the LED",
          test: (b) => burntKind(b, "led"),
        },
      ],
    },
    fault: {
      build: L.bypassChain,
      part: "r2",
      how: "short",
      why: "R2 was bypassed under the board. It dropped no push, so Middle and LED + read the same.",
    },
  },
  10: {
    scene: "divider",
    see: "A knob is one long resistor with a slider. The two end legs always read the whole track. The middle leg is the slider: turning it moves resistance from one side to the other.",
    guess: [
      "A 10 kΩ knob, end leg to end leg, reads…",
      "10 kΩ wherever it is turned",
      "0 Ω at one end",
      "It changes as you turn",
      "Only the slider moves. The track stays whole.",
    ],
    play: {
      build: L.knobDivider,
      text: "Turn the knob and watch the slider's push follow it.",
      goals: [
        {
          text: "Turn it all the way to one end",
          test: (b) => {
            const x = find(b, "k")?.position ?? 0.5;
            return x <= 0.02 || x >= 0.98;
          },
        },
      ],
    },
    fault: {
      build: L.knobDivider,
      part: "ground",
      how: "open",
      why: "The knob's bottom end was open. With no flow through the track, the slider read the full push wherever it sat.",
    },
    check: ["seed-30"],
  },
  11: {
    scene: "divider",
    see: "Feed push into a knob's two ends and the slider picks off a share. Halfway round, half the push. This is how a knob sets a level.",
    guess: [
      "5 V across a knob, slider 25% up from ground. It reads…",
      "1.25 V",
      "3.75 V",
      "2.5 V",
      "A quarter of the track, a quarter of the push.",
    ],
    play: {
      build: L.knobDivider,
      text: "Set the slider to a target push.",
      goals: [
        {
          text: "Set the slider to about 2.5 V",
          test: (b) => volts(b, "mid") > 2.3 && volts(b, "mid") < 2.7,
        },
        {
          text: "Now about 1 V",
          test: (b) => volts(b, "mid") > 0.8 && volts(b, "mid") < 1.2,
        },
      ],
    },
    fault: {
      build: L.knobDivider,
      part: "w1",
      how: "open",
      why: "The wire to the knob's top was open. No push entered the track, so the slider read 0 V everywhere.",
    },
  },
  12: {
    scene: "divider",
    see: "A split only holds while nothing takes flow from its middle. Hang a load on it and the bottom half gets a side road, so its share of push drops.",
    guess: [
      "An equal 470 Ω split from 5 V, then a 470 Ω load on the middle. The middle falls to about…",
      "1.7 V",
      "2.5 V",
      "0 V",
      "The bottom half becomes 235 Ω, a third of the total.",
    ],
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
    fault: {
      build: L.loadedDivider,
      part: "rb",
      how: "open",
      why: "The bottom resistor was open. With no lower half, the middle sat at the full push until the load closed.",
    },
  },
  13: {
    scene: "connector",
    see: "A pushbutton's four legs are two pairs. Each pair is always joined. Pressing joins one pair to the other.",
    guess: [
      "Two legs of a button read 0 Ω, pressed or not. They are…",
      "A pair joined inside",
      "Broken",
      "The switching contacts",
      "The legs on one side are one piece of metal.",
    ],
    play: {
      build: () => L.lessonPlay(13),
      text: "Press the button and see which legs join.",
      goals: [
        {
          text: "Press the button",
          test: (b) => !!find(b, "button")?.closed,
        },
      ],
    },
    fault: {
      build: L.play.ledLoop,
      part: "sw",
      how: "open",
      why: "The button's contacts never touched. Pressing did nothing and the loop stayed open.",
    },
    check: ["seed-32"],
  },
  14: {
    scene: "module",
    see: "An input left unconnected floats and reads noise. A pull-down resistor gives it a quiet default of 0 V until something pushes it high. The same trick keeps a MOSFET gate shut.",
    guess: [
      "A button joins a pin to 3.3 V. Released, with no resistor, the pin reads…",
      "Anything: it floats",
      "0 V",
      "3.3 V",
      "With no path to ground, nothing sets its push.",
    ],
    play: {
      build: () => L.valve(1.6),
      text: "A pull-down holds this gate at 0 V until the pin pushes it.",
      goals: [
        {
          text: "Push the gate high with the pin",
          test: (b) => amps(b, "lamp") > 1,
        },
      ],
    },
    fault: {
      build: () => L.valve(1.6),
      part: "pd",
      how: "open",
      why: "The pull-down was open. Here nothing changes, but on a real gate it floats and the lamp can flicker on by itself. With power off, it reads OL.",
    },
  },
  15: {
    scene: "divider",
    see: "A light sensor is a resistor that holds back less flow in bright light. Put it in a split with a fixed resistor and the middle push follows the light.",
    guess: [
      "In bright light a light sensor's resistance…",
      "Falls",
      "Rises",
      "Stays the same",
      "Light frees more charge to carry flow.",
    ],
    play: {
      build: L.play.lightDivider,
      text: "Change the light on the sensor and watch the middle push.",
      goals: [
        {
          text: "Make the middle push high with bright light",
          test: (b) => volts(b, "out") > 0.8 * volts(b, "plus"),
        },
        {
          text: "Make it low in the dark",
          test: (b) => volts(b, "out") < 0.2 * volts(b, "plus"),
        },
      ],
    },
    fault: {
      build: L.play.lightDivider,
      part: "r1",
      how: "open",
      why: "The fixed resistor was open, so the middle read the full push whatever the light did.",
    },
    check: ["seed-41"],
  },
  16: {
    scene: "valve",
    see: "A transistor is a valve with a handle. A small flow into its base lets a big flow pass through. This bench uses its cousin, the MOSFET, worked by push on its gate.",
    guess: [
      "Diode mode, red on an NPN's base. Each other leg reads…",
      "About 0.6–0.7 V",
      "OL",
      "0 V",
      "Base to each leg is a junction, like a diode.",
    ],
    play: {
      build: () => L.valve(1.6),
      text: "A board pin works the valve. Try both MOSFET types.",
      goals: [
        {
          text: "Open the valve with the pin",
          test: (b) => amps(b, "lamp") > 1,
        },
        {
          text: "Use a standard type and overheat it",
          test: (b) => hot(b, "q") || burntKind(b, "mosfet"),
        },
      ],
    },
    fault: {
      build: () => L.valve(1.6),
      part: "q",
      how: "open",
      why: "The MOSFET was open inside. The gate got its push but the valve never let flow through.",
    },
    check: ["seed-25"],
  },
  17: {
    scene: "heat",
    see: "A bench supply holds the push you set until flow reaches its limit. Then it holds the flow and lets push fall. That limit is your safety net while testing.",
    guess: [
      "Limit 10 mA, and the load wants 50 mA. The supply…",
      "Gives 10 mA and lowers its push",
      "Gives 50 mA",
      "Switches off",
      "In current limit it holds the flow.",
    ],
    play: {
      build: L.play.supplyLed,
      text: "Change the supply's push and limit. Short the resistor.",
      goals: [
        {
          text: "Make the supply hit its limit (CC)",
          test: (b) => !!b.live.cc.src,
        },
        {
          text: "Short the resistor while the limit keeps the LED alive",
          test: (b) =>
            shorted(b, "r1") && !burntKind(b, "led") && amps(b, "led") > 0.001,
        },
      ],
    },
    fault: {
      build: L.play.supplyLed,
      part: "r1",
      how: "short",
      why: "R1 was shorted. Only the supply's limit stood between the LED and burnout.",
    },
    safety: POWER,
    check: ["seed-2"],
  },
  18: {
    scene: "heat",
    see: "An LED takes what push is left after its own drop. The resistor sets the flow from that leftover. Too small a resistor and the LED cooks.",
    guess: [
      "5 V supply, 2.4 V LED, 330 Ω. The flow is about…",
      "8 mA",
      "15 mA",
      "80 mA",
      "2.6 V left over across 330 Ω.",
    ],
    play: {
      build: L.play.ledLoop,
      text: "Pick a resistor that runs the LED well.",
      goals: [
        {
          text: "Run the LED between 8 and 15 mA",
          test: (b) => amps(b, "led") > 0.008 && amps(b, "led") < 0.015,
        },
        {
          text: "Pick a resistor small enough to burn something",
          test: (b) => !nothingBurnt(b),
        },
      ],
    },
    fault: {
      build: L.play.ledLoop,
      part: "led",
      how: "reversed",
      why: "The LED was in backwards. It blocks that way, so nothing lit and the resistor dropped nothing.",
    },
    safety: POWER,
    check: ["seed-26"],
  },
  19: {
    scene: "power",
    see: "A capacitor is a small tank of push. It fills through a resistor and empties the same way, fast at first, then slower. Near a board it covers short gulps, like a motor starting.",
    guess: [
      "10 kΩ and 100 µF from 9 V. After one second it holds about…",
      "Two thirds of the push",
      "All of it",
      "A tenth",
      "One resistance-times-size time fills about 63%.",
    ],
    play: {
      build: L.play.capacitor,
      text: "Close the switch and watch it fill. Change sizes. Turn it around.",
      goals: [
        { text: "Fill it above 5 V", test: (b) => (b.live.cap.cap ?? 0) > 5 },
        {
          text: "Turn it around and pop it",
          test: (b) => burntKind(b, "capacitor"),
        },
      ],
    },
    fault: {
      build: L.play.capacitor,
      part: "r1",
      how: "value",
      ohms: 1000000,
      why: "R1 was 1 MΩ, so the capacitor filled a hundred times slower.",
    },
    check: ["seed-28"],
  },
  21: {
    scene: "valve",
    see: "Switch fast enough and an LED or motor cannot follow each blink. It shows the average. More time on means brighter or faster: that is how boards dim lights and slow motors.",
    guess: [
      "A 3.3 V pulse that is on 25% of the time averages about…",
      "0.8 V",
      "3.3 V",
      "1.65 V",
      "A quarter of the time at full push.",
    ],
    play: {
      build: () => L.lessonPlay(21),
      text: "Change the time on of the fast switch.",
      goals: [
        {
          text: "Set the LED to about half (40–60% on)",
          test: (b) => duty(b, "sw") >= 0.4 && duty(b, "sw") <= 0.6,
        },
        { text: "Set it fully on", test: (b) => duty(b, "sw") >= 0.99 },
      ],
    },
    fault: {
      build: () => L.lessonPlay(21),
      part: "r1",
      how: "value",
      ohms: 10000,
      why: "R1 was 10 kΩ, not 100 Ω. The pulses were fine but almost no flow reached the LED.",
    },
  },
  23: {
    scene: "probe",
    see: "One path is always there. A button adds a second path side by side. Two clearly different readings mean two states a board can tell apart.",
    guess: [
      "470 Ω alone, then 430 Ω added beside it. The reading becomes…",
      "About 225 Ω",
      "About 900 Ω",
      "Still 470 Ω",
      "A second path always lowers the reading.",
    ],
    play: {
      build: () => L.lessonPlay(23),
      text: "Press the button and watch the second path join.",
      goals: [
        {
          text: "Press the button",
          test: (b) =>
            b.circuit.parts.some((p) => p.kind === "switch" && p.closed),
        },
      ],
    },
    fault: {
      build: () => L.lessonPlay(23),
      part: "bb1",
      how: "open",
      why: "The 430 Ω's leg never went into its hole. Pressing the button joined nothing, so the reading stayed at 470 Ω.",
    },
    check: ["seed-23", "seed-24"],
  },
  24: {
    scene: "ground",
    see: "Ground is the road back to the battery's minus side. Every push you measure is measured from it. Lift the ground wire and the loop is open: no flow anywhere.",
    guess: [
      "Lift the ground wire. The LED top now reads…",
      "The full battery push",
      "0 V",
      "About 2 V",
      "No flow means no drop in the resistor, so the full push reaches the LED top.",
    ],
    play: {
      build: L.groundReturn,
      text: "Take the ground wire out and put it back.",
      goals: [
        {
          text: "Take out the ground wire and stop the flow",
          test: (b) => removed(b, "ground") && amps(b, "led") < 1e-5,
        },
        {
          text: "Put it back and light the LED",
          test: (b) => !removed(b, "ground") && amps(b, "led") > 0.005,
        },
      ],
    },
    fault: {
      build: L.groundReturn,
      part: "ground",
      how: "open",
      why: "The ground wire was open. LED + read the full 5 V, because with no flow R1 dropped nothing.",
    },
    safety: POWER,
  },
  25: {
    scene: "ground",
    see: "Two supplies, two zeros. A signal from board A means nothing to board B until their grounds are joined. One wire gives the flow its road home.",
    guess: [
      "Supply A drives an LED that returns to supply B's ground. Grounds apart, the LED…",
      "Stays dark",
      "Lights at half",
      "Lights fully",
      "Flow out of A must return to A.",
    ],
    play: {
      build: () => L.twoSupplies(false),
      text: "The shared ground wire is out. Put it back.",
      goals: [
        {
          text: "Join the grounds and light the LED",
          test: (b) => !removed(b, "share") && amps(b, "led") > 0.005,
        },
      ],
    },
    fault: {
      build: () => L.twoSupplies(true),
      part: "share",
      how: "open",
      why: "The shared ground wire was open. Supply A had no road back, so the LED stayed dark.",
    },
    safety: POWER,
    check: ["seed-3"],
  },
  26: {
    scene: "heat",
    see: "Every part has a heat limit. Past it, the part warms, smokes, then fails. An LED with nothing limiting its flow fails in seconds.",
    guess: [
      "An LED straight on 5 V with no resistor will…",
      "Take too much flow and burn",
      "Glow gently",
      "Do nothing",
      "Once lit, it barely resists.",
    ],
    play: {
      build: () => L.ledSupply(1, 330),
      text: "Break it first. Then let the supply's limit protect it.",
      goals: [
        { text: "Burn the LED: short R1", test: (b) => burntKind(b, "led") },
        {
          text: "Fit a new LED and let the limit protect it (CC on, LED lit)",
          test: (b) =>
            !!b.live.cc.src && amps(b, "led") > 0.002 && !burntKind(b, "led"),
        },
      ],
    },
    fault: {
      build: () => L.ledSupply(1, 330),
      part: "r1",
      how: "short",
      why: "R1 was shorted. The LED took everything the supply allowed and ran hot.",
    },
    safety: POWER,
    check: ["seed-26"],
  },
  27: {
    scene: "budget",
    see: "A supply's rating is how much it can give, not how much it forces out. Each part takes what its resistance allows. Add parts side by side and the total rises until it hits the limit.",
    guess: [
      "A 3 A charger powers a board that takes 200 mA. How much flows?",
      "About 200 mA",
      "3 A",
      "3.2 A",
      "The board takes what it needs.",
    ],
    play: {
      build: L.budget,
      text: "Switch loads on and off. Change the supply's limit.",
      goals: [
        {
          text: "Turn everything on and hit the limit",
          test: (b) => !!b.live.cc.src,
        },
        {
          text: "Run the board and LED with the board above 4.5 V",
          test: (b) =>
            volts(b, "a1") >= 4.5 && amps(b, "led") > 0.005 && !b.live.cc.src,
        },
      ],
    },
    fault: {
      build: L.budget,
      part: "s3",
      how: "open",
      why: "The LED switch never closed inside. Its branch took nothing, so the LED stayed dark while the rest ran.",
    },
    safety: POWER,
  },
  28: {
    scene: "budget",
    see: "A motor starting takes a huge gulp. If the supply cannot give it, push sags for everyone. A board that dips below its minimum resets: a brownout.",
    guess: [
      "The motor starts on a 0.5 A supply. The board's push…",
      "Dips",
      "Rises",
      "Stays put",
      "The supply hits its limit and lowers its push.",
    ],
    play: {
      build: L.budget,
      text: "Start the motor. Then give the supply more room.",
      goals: [
        {
          text: "Brown out the board by starting the motor",
          test: (b) => brownout(b, "board"),
        },
        {
          text: "Raise the limit so the motor runs without a brownout",
          test: (b) => amps(b, "motor") > 0.1 && volts(b, "a1") >= 4.5,
        },
      ],
    },
    fault: {
      build: L.budget,
      part: "motor",
      how: "short",
      why: "The motor's winding had shorted. It took the supply's whole limit and the board browned out even before the motor could spin.",
    },
  },
  29: {
    scene: "divider",
    see: "1 kΩ on top and 2 kΩ below split 5 V into thirds: the middle sits near 3.3 V. That makes a 5 V sensor's signal safe for a 3.3 V board pin.",
    guess: [
      "1 kΩ on top, 2 kΩ below, 5 V in. The middle reads about…",
      "3.3 V",
      "1.7 V",
      "2.5 V",
      "The bottom resistor holds two of the three shares.",
    ],
    play: {
      build: () => L.echoPin(true),
      text: "Tune the split for the ESP32 pin. Then see what happens without it.",
      goals: [
        {
          text: "Make the ESP32 pin read 3.0–3.4 V",
          test: (b) => volts(b, "m") >= 3 && volts(b, "m") <= 3.4,
        },
        {
          text: "Take out the bottom resistor and watch the clamp diode carry flow",
          test: (b) => removed(b, "rb") && amps(b, "clamp") > 0.0005,
        },
        {
          text: "Burn the pin's clamp diode",
          test: (b) => burntKind(b, "diode"),
        },
      ],
    },
    fault: {
      build: () => L.echoPin(true),
      part: "rb",
      how: "open",
      why: "The bottom resistor was open. The pin's clamp diode carried the extra push into the 3.3 V rail.",
    },
    safety: POWER,
    check: ["seed-38", "seed-36"],
  },
  30: {
    scene: "valve",
    see: "A MOSFET is a valve between drain and source. Push on its gate opens it; none shuts it. The gate takes almost no flow, so a weak pin can switch a lamp or motor.",
    guess: [
      "What does the gate take from the board pin?",
      "Almost no flow, just push",
      "The full lamp flow",
      "Half the lamp flow",
      "The gate is a valve handle.",
    ],
    play: {
      build: () => L.valve(1.6),
      text: "Switch the lamp from the pin. Try a standard MOSFET.",
      goals: [
        {
          text: "Switch the lamp on from the board pin",
          test: (b) => amps(b, "lamp") > 1,
        },
        {
          text: "Swap to a standard MOSFET and overheat it",
          test: (b) => hot(b, "q") || burntKind(b, "mosfet"),
        },
      ],
    },
    fault: {
      build: () => L.valve(1.6),
      part: "sw",
      how: "open",
      why: "The pin's wire was open. The gate never got push and the pull-down held the valve shut.",
    },
  },
  31: {
    scene: "valve",
    see: "A relay is a coil and a switch. Flow in the coil makes a magnet that pulls the switch closed. The two circuits never touch, so 5 V can switch a 12 V lamp.",
    guess: [
      "Switch the coil off with no diode. For a moment its push is…",
      "Very large",
      "Zero",
      "Exactly 5 V",
      "A collapsing magnet throws back a spike.",
    ],
    play: {
      build: L.relay,
      text: "Click the relay with the board pin. Switch it off. Catch the kick.",
      goals: [
        {
          text: "Click the relay on and light the lamp",
          test: (b) => amps(b, "lamp") > 0.2,
        },
        {
          text: "Switch it off and get a coil kick",
          test: (b) => kick(b, "coil") > 12,
        },
        { text: "Add a diode across the coil", test: (b) => across(b, "coil") },
      ],
    },
    fault: {
      build: L.relay,
      part: "coil",
      how: "open",
      why: "The coil was open. The pin pushed, but no magnet formed, so the contact never moved.",
    },
  },
  32: {
    scene: "motor",
    see: "A DC motor spins when pushed; flip the push and it reverses. A servo turns to an angle. A stepper moves in fixed clicks. Fast pulses set a DC motor's speed.",
    guess: [
      "You need a joint that holds a set angle. Which motor?",
      "Servo",
      "Plain DC motor",
      "Stepper with no driver",
      "A servo has position feedback built in.",
    ],
    play: {
      build: L.motorPulse,
      text: "Change the fast switch's time on.",
      goals: [
        {
          text: "Run the motor at about half (40–60% on)",
          test: (b) =>
            duty(b, "sw") >= 0.4 &&
            duty(b, "sw") <= 0.6 &&
            amps(b, "motor") > 0.01,
        },
        { text: "Run it flat out", test: (b) => duty(b, "sw") >= 0.99 },
      ],
    },
    fault: {
      build: L.motorPulse,
      part: "fuse",
      how: "open",
      why: "The fuse had blown. Nothing reached the motor, whatever the pulses did.",
    },
    safety:
      "Motors on the real bench can pinch fingers and draw big flow. This lesson stays on the live bench.",
  },
  33: {
    scene: "kick",
    see: "A spinning motor pushes back, which keeps its flow low. Hold it still and that push-back vanishes: flow jumps and the winding heats. Switch it off and its magnet throws a spike back.",
    guess: [
      "Hold the shaft still. The motor's flow…",
      "Jumps up",
      "Drops",
      "Stays the same",
      "No spin, no push-back.",
    ],
    play: {
      build: L.motorStall,
      text: "Close the switch. Jam the motor. Switch off while it spins.",
      goals: [
        {
          text: "Stall the motor and see its flow jump",
          test: (b) => !!find(b, "motor")?.jammed && amps(b, "motor") > 1,
        },
        {
          text: "Switch off while spinning and see the kick",
          test: (b) => kick(b, "motor") > 12,
        },
        {
          text: "Catch the kick: add a diode across the motor",
          test: (b) => across(b, "motor"),
        },
      ],
    },
    fault: {
      build: L.motorStall,
      part: "sw",
      how: "open",
      why: "The switch was open inside. The motor never got push.",
    },
  },
  34: {
    scene: "kick",
    see: "A board pin cannot feed a motor. A MOSFET switches the motor's own supply; the pin only works the gate. A diode across the motor catches the kick before it hits the MOSFET.",
    guess: [
      "Which way does the flyback diode point?",
      "From motor − back to motor +",
      "From motor + to ground",
      "It does not matter",
      "It blocks normal push and gives the kick a loop.",
    ],
    play: {
      build: L.motorDriver,
      text: "Run the motor from the pin. Then take the diode out.",
      goals: [
        {
          text: "Run the motor from the board pin",
          test: (b) => amps(b, "motor") > 0.1,
        },
        {
          text: "Take out the flyback diode, switch off, see the kick",
          test: (b) => removed(b, "fly") && kick(b, "motor") > 12,
        },
      ],
    },
    fault: {
      build: L.motorDriver,
      part: "fly",
      how: "reversed",
      why: "The flyback diode was backwards. When the valve opened it shorted the motor supply.",
    },
  },
  35: {
    scene: "power",
    see: "USB gives about 5 V and a limited flow. The bench supply gives any push you set, up to its limit. Both are only as good as what reaches the board, so measure there.",
    guess: [
      "Where should you measure a board's supply push?",
      "At the board's own pins",
      "At the wall socket",
      "At the USB plug only",
      "Wires and connectors drop push.",
    ],
    play: {
      build: L.benchUsb,
      text: "Change the supply's push and limit.",
      goals: [
        {
          text: "Lower the limit until the board browns out",
          test: (b) => brownout(b, "board"),
        },
        {
          text: "Run everything with the board above 4.5 V",
          test: (b) => volts(b, "a") >= 4.5 && amps(b, "led") > 0.005,
        },
      ],
    },
    fault: {
      build: L.benchUsb,
      part: "w2",
      how: "open",
      why: "The wire to the LED branch was open. The board ran but the LED never lit.",
    },
    safety: POWER,
    check: ["seed-2", "seed-3"],
  },
  36: {
    scene: "power",
    see: "A resistor drops push by turning it into heat, and its drop changes with flow. A buck converter steps push down by switching, with little heat. A USB-C PD trigger asks a charger for a set push.",
    guess: [
      "Why does a dropping resistor waste power?",
      "Every volt it drops becomes heat",
      "It stores the power",
      "It sends power back",
      "Dropped push times flow is heat.",
    ],
    play: {
      build: L.dropper,
      text: "Turn on the servo. Watch the dropper and the board.",
      goals: [
        {
          text: "Turn on the servo and brown out the board",
          test: (b) => brownout(b, "board"),
        },
        {
          text: "Burn the dropper",
          test: (b) => burnt(b, (p) => p.id === "drop"),
        },
      ],
    },
    fault: {
      build: L.dropper,
      part: "drop",
      how: "value",
      ohms: 470,
      why: "The dropper was 470 Ω, not 47 Ω. It dropped almost everything, and the board never got enough push.",
    },
  },
  37: {
    scene: "power",
    see: "A fuse is a weak link that melts before your wires do. A diode in series only lets flow go the right way, so a backwards battery does nothing. It costs about 0.7 V.",
    guess: [
      "Where does the fuse go?",
      "As close to battery + as possible",
      "After the load",
      "On the far ground wire",
      "It protects every wire after it.",
    ],
    play: {
      build: L.fuseReverse,
      text: "Turn the battery around. Then short the load.",
      goals: [
        {
          text: "Turn the battery around and see nothing flow",
          test: (b) =>
            !!find(b, "src")?.reversed &&
            amps(b, "led") < 1e-4 &&
            nothingBurnt(b),
        },
        {
          text: "Blow the fuse with a short",
          test: (b) => burnt(b, (p) => p.kind === "fuse"),
        },
      ],
    },
    fault: {
      build: L.fuseReverse,
      part: "prot",
      how: "reversed",
      why: "The protection diode was backwards, so it blocked the right way round. The LED never lit.",
    },
    safety: POWER,
    check: ["seed-29"],
  },
  38: {
    scene: "power",
    see: "A LiPo has almost no inside resistance, so a short can push tens of amps. Fuse it, never short it, and never charge or puncture a pack you cannot identify.",
    guess: [
      "Why is a shorted LiPo so dangerous?",
      "Almost nothing limits its flow",
      "Its push rises",
      "It stores no energy",
      "Very low inside resistance means huge short flow.",
    ],
    play: {
      build: L.lipo,
      text: "Short things with and without the fuse.",
      goals: [
        {
          text: "Short the motor and let the fuse save the pack",
          test: (b) => burnt(b, (p) => p.kind === "fuse"),
        },
        {
          text: "Take the fuse out, short the pack, watch it heat",
          test: (b) => hot(b, "src"),
        },
      ],
    },
    fault: {
      build: L.lipo,
      part: "fuse",
      how: "open",
      why: "The fuse had blown earlier. The pack was fine, but nothing reached the motor.",
    },
    safety:
      "Never connect, charge or puncture your unknown pouch battery. This lesson stays on the live bench.",
    check: ["seed-34"],
  },
  39: {
    scene: "connector",
    see: "A connector is two bits of metal pressed together. Pressed well, it is a tiny resistance. Loose or bent, it adds resistance or opens when the wire moves.",
    guess: [
      "A robot works until it hits a bump. Most likely?",
      "A loose connector",
      "A wrong resistor value",
      "Too much push",
      "Movement opens a bad contact.",
    ],
    play: {
      build: L.connectors,
      text: "A 12 V lamp runs through a crimp and a connector pin. Make them bad.",
      goals: [
        {
          text: "Make a really bad crimp: give it 10 Ω",
          test: (b) => ohms(b, "crimp") >= 10,
        },
        {
          text: "Let the bad crimp burn",
          test: (b) => burnt(b, (p) => p.id === "crimp"),
        },
      ],
    },
    fault: {
      build: L.connectors,
      part: "pin",
      how: "open",
      why: "The connector pin had backed out of its housing. No loop, so the lamp stayed dark.",
    },
    check: ["seed-15"],
  },
  40: {
    scene: "connector",
    see: "A good crimp or screw joint squeezes metal hard against metal. A loose one is a small resistor, and big flow through a small resistor makes heat.",
    guess: [
      "Why does a loose crimp get hot at high flow?",
      "It is a small resistance, and flow makes heat in it",
      "It stores charge",
      "It raises the push",
      "Even a little resistance hurts at high flow.",
    ],
    play: {
      build: L.connectors,
      text: "Loosen the joint and watch the lamp and the heat.",
      goals: [
        {
          text: "Loosen it to 10 Ω and see the lamp dim",
          test: (b) => ohms(b, "crimp") >= 10 && amps(b, "lamp") < 2,
        },
        {
          text: "Let the loose joint burn",
          test: (b) => burnt(b, (p) => p.id === "crimp"),
        },
      ],
    },
    fault: {
      build: L.connectors,
      part: "crimp",
      how: "value",
      ohms: 22,
      why: "The crimp was 22 Ω: it had crushed insulation instead of metal. The lamp barely glowed.",
    },
    check: ["seed-18"],
  },
  41: {
    scene: "solder",
    see: "Solder flows to heat. Touch the iron to the pad and the pin together, then feed solder into the joint, not the iron. Flux cleans the metal so the solder wets it.",
    guess: [
      "Where do you feed the solder?",
      "Into the hot joint, opposite the iron",
      "Onto the iron tip",
      "Before heating",
      "Solder flows toward heat.",
    ],
    play: {
      build: L.joints,
      text: "Each joint is a tiny resistance. Make one cold.",
      goals: [
        {
          text: "Make a cold joint: give Joint 1 1 kΩ and see the LED dim",
          test: (b) => ohms(b, "j1") >= 1000 && amps(b, "led") < 0.004,
        },
      ],
    },
    fault: {
      build: L.joints,
      part: "j2",
      how: "value",
      ohms: 100000,
      why: "Joint 2 was cold: 100 kΩ of dull solder. The LED barely lit.",
    },
    safety: HEAT,
    check: ["seed-4"],
  },
  42: {
    scene: "solder",
    see: "Too little solder leaves a gap. Too much hides whether it wetted, or spills onto the next pin. A cold joint is dull and lumpy because it cooled before it flowed.",
    guess: [
      "A joint is dull, grainy and lumpy. What is it?",
      "A cold joint",
      "A perfect joint",
      "A bridge",
      "It cooled before it flowed.",
    ],
    play: {
      build: L.joints,
      text: "Bridge pads and lift them.",
      goals: [
        {
          text: "Bridge the LED's two pads",
          test: (b) => shorted(b, "led") && amps(b, "led") < 1e-4,
        },
        { text: "Lift a pad: take Joint 2 out", test: (b) => removed(b, "j2") },
      ],
    },
    fault: {
      build: L.joints,
      part: "led",
      how: "short",
      why: "A bridge shorted the LED's two pads. Flow went round it, so it stayed dark.",
    },
    safety: HEAT,
  },
  43: {
    scene: "solder",
    see: "A bridge joins two pins that should be apart. Lay wick on it, press the iron on top, and the wick drinks the solder. Too long or too hard and the copper pad lifts off.",
    guess: [
      "A bridge between 5 V and GND pins does what when powered?",
      "Shorts the supply",
      "Nothing",
      "Doubles the push",
      "A bridge is a wire.",
    ],
    play: {
      build: L.joints,
      text: "Lift pads and bridge parts.",
      goals: [
        {
          text: "Lift a pad and stop the flow",
          test: (b) => removed(b, "j2") && amps(b, "led") < 1e-5,
        },
        {
          text: "Bridge R1 and burn the LED",
          test: (b) => burntKind(b, "led"),
        },
      ],
    },
    fault: {
      build: L.joints,
      part: "j1",
      how: "open",
      why: "Joint 1's pad had lifted. The trace was broken, so nothing flowed.",
    },
    safety: HEAT,
  },
  44: {
    scene: "module",
    see: "Almost every module has VCC (its plus), GND (its zero) and signal pins. Power goes on VCC and GND only. Swap them and the module's inside protection diode carries a short.",
    guess: [
      "You swap VCC and GND on a module. What happens?",
      "Its inside diode conducts hard and can burn",
      "It runs backwards",
      "Nothing",
      "That diode only blocks the right way round.",
    ],
    play: {
      build: L.moduleRail,
      text: "Power the module. Then get it wrong.",
      goals: [
        {
          text: "Swap VCC and GND (turn the supply around)",
          test: (b) =>
            !!find(b, "src")?.reversed &&
            (hot(b, "esd") || burntKind(b, "diode")),
        },
        {
          text: "Brown out the module with too little push",
          test: (b) => brownout(b, "mod"),
        },
      ],
    },
    fault: {
      build: L.moduleRail,
      part: "w1",
      how: "open",
      why: "The VCC wire was open. The module had ground but no push.",
    },
    check: ["seed-38"],
  },
  45: {
    scene: "module",
    see: "An ESP32 runs at 3.3 V and its pins take about 3.6 V at most. More, and the pin's clamp diode carries the extra until it burns. The absolute maximum is a cliff edge, not a target.",
    guess: [
      "An ESP32 pin gets 5 V straight from a sensor. What carries the extra?",
      "The pin's clamp diode, until it burns",
      "Nothing, it is fine",
      "The USB cable",
      "Above about 3.6 V the clamp conducts.",
    ],
    play: {
      build: () => L.echoPin(false),
      text: "The echo pin is wired straight to the ESP32. Break it, then fix it.",
      goals: [
        {
          text: "Burn the clamp diode with a straight 5 V wire",
          test: (b) => burntKind(b, "diode"),
        },
        {
          text: "Fix it: put a resistor in the echo wire and the bottom resistor back",
          test: (b) =>
            find(b, "rt")?.kind === "resistor" &&
            !removed(b, "rb") &&
            volts(b, "m") >= 2.9 &&
            volts(b, "m") <= 3.6,
        },
      ],
    },
    fault: {
      build: () => L.echoPin(true),
      part: "rb",
      how: "value",
      ohms: 220,
      why: "The bottom resistor was 220 Ω. The pin only got about 0.9 V, too low to count as high.",
    },
    safety:
      "Real power: ESP32 on USB. Keep probes steady; a slipped probe can short two pins.",
    check: ["seed-36"],
  },
  46: {
    scene: "probe",
    see: "A weak source, thin wire or bad joint looks fine with nothing drawing flow. Add a load and flow drops push across the weak part. Measure while the circuit is working.",
    guess: [
      "A battery reads 7.4 V at rest, 5 V with motors on. That means…",
      "It or its wiring cannot give that flow",
      "The meter is broken",
      "The motors make push",
      "Push lost under load is lost in a weak part.",
    ],
    play: {
      build: L.loadSag,
      text: "Start the motor through a long thin wire. Then thicken the wire.",
      goals: [
        {
          text: "Start the motor and brown out the far end",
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
      why: "The 'wire' was 10 Ω, like a corroded joint. Even the board alone sagged.",
    },
    safety: POWER,
  },
  47: {
    scene: "probe",
    see: "Keep black on ground. Walk red along the path from the supply. Push stays high until a part uses it. Where it falls to zero too early, the break is just before.",
    guess: [
      "Push is 5 V before a jumper and 0 V after it. Where is the fault?",
      "In that jumper",
      "At the supply",
      "At the end of the circuit",
      "A good wire drops nothing.",
    ],
    play: {
      build: L.powerPath,
      text: "Break the path anywhere, then walk the red probe along it.",
      goals: [
        {
          text: "Break the path and see the LED go dark",
          test: (b) =>
            b.circuit.parts.some((p) => p.removed) && amps(b, "led") < 1e-5,
        },
        {
          text: "Blow the fuse",
          test: (b) => burnt(b, (p) => p.kind === "fuse"),
        },
      ],
    },
    fault: {
      build: L.powerPath,
      part: "sw",
      how: "open",
      why: "The switch was open inside: 5 V on one side, 0 V on the other.",
    },
    safety: POWER,
  },
  48: {
    scene: "supply",
    see: "Your supply has two settings: push (volts) and a flow limit (amps). Set both with the output off. Short the leads and the supply holds the flow at the limit, lowers its push, and lights CC. That limit is what protects a mistake on the bench.",
    guess: [
      "Set 5 V and 0.050 A, then short the leads. What does the flow display show?",
      "About 0.050 A",
      "Far more than 0.050 A",
      "0 A",
      "With CC lit, flow stays at the limit.",
    ],
    play: {
      build: L.supplyLeads,
      text: "Short the leads, push the volts up, then turn the limit up too far.",
      goals: [
        {
          text: "Short the leads: CC lights and flow holds near 50 mA",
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
          text: "Raise the limit and burn R1",
          test: (b) => burnt(b, (p) => p.id === "r1"),
        },
      ],
    },
    fault: {
      build: L.supplyLeads,
      part: "black",
      how: "open",
      why: "The black lead was broken inside its insulation. The supply showed its push, but no flow came back, and CC never lit with the leads shorted.",
    },
    safety: POWER,
    check: ["seed-2"],
  },
  49: {
    scene: "module",
    see: "Pins are not all equal. GPIO 0 decides how the board starts: a pull-up holds it high, BOOT pulls it low. Hang your own part on it and it may sit in between, and the board may not start your program.",
    guess: [
      "You hold BOOT. What does GPIO 0 read?",
      "About 0 V",
      "About 3.3 V",
      "About 5 V",
      "BOOT joins GPIO 0 to ground.",
    ],
    play: {
      build: L.bootPin,
      text: "Hold BOOT. Then hang an LED on GPIO 0 and watch the pin.",
      goals: [
        {
          text: "Hold BOOT: GPIO 0 drops to 0 V",
          test: (b) => !!find(b, "boot")?.closed && volts(b, "io0") < 0.1,
        },
        {
          text: "Connect your LED to GPIO 0: the pin sags below 2.5 V",
          test: (b) =>
            !!find(b, "yours")?.closed &&
            !find(b, "boot")?.closed &&
            volts(b, "io0") < 2.5 &&
            volts(b, "io0") > 0.3,
        },
      ],
    },
    fault: {
      build: L.bootPin,
      part: "pull",
      how: "open",
      why: "The pull-up was cracked. Nothing held GPIO 0 high, so the board started in upload mode and never ran its program.",
    },
    safety: USB,
    check: ["seed-36"],
  },
  50: {
    scene: "divider",
    see: "Before you ask an AI, write two maps. Pin map: which part on which pin. Power map: what feeds what, at what push, where grounds join. Leave the 5 V echo out of the power map and the AI may wire it straight in.",
    guess: [
      "The map says Echo is 5 V. The pin takes 3.6 V at most. What goes between?",
      "A resistor split down to about 3.3 V",
      "A plain jumper",
      "A bigger LED",
      "The split brings 5 V down to a safe push.",
    ],
    play: {
      build: () => L.echoPin(true),
      text: "Break the split the way a rushed wiring would, then set it right.",
      goals: [
        {
          text: "Take out the bottom resistor: the pin's clamp diode carries flow",
          test: (b) => removed(b, "rb") && amps(b, "clamp") > 0.0005,
        },
        {
          text: "Set the bottom to 2.2 kΩ: the pin reads about 3.4 V, under 3.6 V",
          test: (b) =>
            !removed(b, "rb") &&
            ohms(b, "rb") >= 2000 &&
            ohms(b, "rb") <= 2400 &&
            volts(b, "m") >= 3 &&
            volts(b, "m") <= 3.6,
        },
      ],
    },
    fault: {
      build: () => L.echoPin(true),
      part: "ground",
      how: "open",
      why: "The sensor's ground was never joined to the board's. The map listed it; the wiring missed it, so the echo had no road back.",
    },
    check: ["seed-38"],
  },
  51: {
    scene: "probe",
    see: "The AI writes the program. A data cable carries it to the board. The serial monitor shows what the board says it did. The meter shows what it really did. When they disagree, believe the meter.",
    guess: [
      "The monitor prints pin 23 on. What should GPIO 23 read?",
      "About 3.3 V",
      "About 5 V",
      "About 0 V",
      "An ESP32 pin that is on sits near its 3.3 V supply.",
    ],
    play: {
      build: L.pinLed,
      text: "The switch is the program. Upload pin on, then take the power away.",
      goals: [
        {
          text: "Close Program: pin on: GPIO 23 reads about 3.3 V",
          test: (b) => !!find(b, "prog")?.closed && volts(b, "g") > 3,
        },
        {
          text: "Switch the power off: the pin drops to 0 V, whatever the program says",
          test: (b) =>
            find(b, "pin")?.on === false &&
            !!find(b, "prog")?.closed &&
            volts(b, "g") < 0.05,
        },
      ],
    },
    fault: {
      build: L.pinLed,
      part: "jumper",
      how: "open",
      why: "The jumper had a broken wire inside. The program set the pin, the pin read 3.3 V, but the LED never saw it.",
    },
    safety: USB,
    check: ["seed-36"],
  },
  52: {
    scene: "budget",
    see: "One part at a time. A pin gives about 3.3 V and should give no more than about 20 to 40 mA. A 330 Ω resistor keeps an LED near 4 mA. Measure each part before you add the next.",
    guess: [
      "GPIO 23 on, 330 Ω and a red LED. About how much flow?",
      "About 4 mA",
      "About 40 mA",
      "About 0.4 A",
      "About 1.3 V left across 330 Ω gives about 4 mA.",
    ],
    play: {
      build: L.pinLed,
      text: "Light the LED, overload the pin, then break the loop.",
      goals: [
        {
          text: "Close Program: pin on: the LED takes a few mA",
          test: (b) => amps(b, "led") > 0.002 && amps(b, "led") < 0.008,
        },
        {
          text: "Set R1 to 1 Ω: flow passes 30 mA, more than a pin should give",
          test: (b) => amps(b, "r1") > 0.03 || burntKind(b, "led"),
        },
        {
          text: "Remove the ground wire: no loop, the LED stays dark with the pin on",
          test: (b) =>
            removed(b, "ground") &&
            !!find(b, "prog")?.closed &&
            amps(b, "led") < 1e-4,
        },
      ],
    },
    fault: {
      build: L.pinLed,
      part: "led",
      how: "reversed",
      why: "The LED was in backwards. The pin pushed 3.3 V, but the LED blocked the loop, so nothing lit.",
    },
    safety: USB,
    check: ["seed-36"],
  },
  53: {
    scene: "kick",
    see: "AIs sound sure even when wrong. Their usual wiring mistakes: 5 V straight into a 3.3 V pin, a motor on a pin, no flyback diode, grounds never joined. Check each answer against your power map, then measure.",
    guess: [
      "The AI left out the diode across the motor. At switch-off…",
      "A big kick hits the MOSFET",
      "Nothing changes",
      "The motor spins faster",
      "The coil's stored flow needs a road. Without the diode it makes one.",
    ],
    play: {
      build: L.motorDriver,
      text: "Wire it as the AI drew it, then catch its mistake.",
      goals: [
        {
          text: "Run the motor from the board pin through the MOSFET",
          test: (b) => amps(b, "motor") > 0.1,
        },
        {
          text: "The AI forgot the diode: take it out, switch off, see the kick",
          test: (b) => removed(b, "fly") && kick(b, "motor") > 12,
        },
      ],
    },
    fault: {
      build: L.motorDriver,
      part: "g1",
      how: "open",
      why: "The AI's diagram never joined the MOSFET's source to ground. The gate got 3.3 V, but the valve had no road back, so the motor never ran.",
    },
  },
};

const q = (
  prompt: string,
  right: string,
  a: string,
  b: string,
  why: string,
): Question => [prompt, right, a, b, why];

// Units of the current course become the modules the app shows. Unit 0 is
// the start. Module IDs start at 101 so they never match a skip saved by the
// first course (1–13).
export const modules: Module[] = units.slice(1).map((u, i) => ({
  id: 101 + i,
  title: u.title,
  line: u.line,
  scene: u.scene,
  lessons: u.lessons.map((l) => l.id),
  skip: u.skip,
}));

export const moduleOf = (n: number) =>
  modules.find((m) => m.lessons.includes(n));
// The order lessons are taken in: the start lessons first, then module by module.
export const order = [...startLessons, ...modules.flatMap((m) => m.lessons)];

// A lesson counts as covered when it is complete, or its module was skipped
// and the lesson is not required (safety and soldering practicals).
export const covered = (s: State, n: number) =>
  complete(s, n) ||
  (!course[n - 1].required && s.skips.includes(moduleOf(n)?.id ?? 0));
// The next lesson after n that still needs doing, in course order.
export function next(s: State, n: number) {
  const at = order.indexOf(n);
  return (
    order.slice(at + 1).find((x) => !covered(s, x)) ??
    order.find((x) => !covered(s, x))
  );
}
