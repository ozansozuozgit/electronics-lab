// Unit 5: power. Budget a supply, regulate it, steady it with capacitors,
// and protect it. Lesson 81 (protection and batteries) is required.
import type { Unit } from "./index.ts";
import * as L from "../sim/library.ts";
import {
  amps,
  brownout,
  burnt,
  burntKind,
  find,
  nothingBurnt,
  volts,
} from "../sim/goals.ts";

const BENCH =
  "Real power: bench supply with a low current limit and OCP off. Switch OUT off before you move a wire.";

export const u5: Unit = {
  title: "Power",
  line: "Budget a supply, pick a regulator, place the capacitors that matter, and protect a build and its battery.",
  scene: "power",
  skip: [
    [
      "A build has an ESP32 (about 500 mA at its peaks) and two small servos (about 0.7 A each when they stall). Which supply fits?",
      "5 V, 3 A",
      "5 V, 1 A",
      "A USB 2.0 port",
      "Peaks that can happen together add to about 1.9 A. 3 A leaves margin; the others brown out.",
    ],
    [
      "An AI powers a 3.3 V sensor board taking 200 mA from a 12 V battery through an LDO. What happens?",
      "It turns about 1.7 W into heat",
      "It sends 12 V to the sensor",
      "It runs cool at 90% efficiency",
      "An LDO burns the dropped volts times the current: 8.7 V at 200 mA. A small LDO overheats. A buck converter fits.",
    ],
    [
      "An AI's breadboard plan puts a servo on the same 5 V rail as the ESP32, with no capacitor near it. The board resets whenever the servo moves. Best first fix?",
      "Bulk capacitor at the servo, or own supply",
      "A 100 nF ceramic at the far end of rail",
      "A larger resistor in the servo's signal wire",
      "The servo's bursts sag the shared rail. A bulk capacitor at the servo covers short dips; a separate supply with a joined ground fixes it for good.",
    ],
    [
      "You fit a 16 V electrolytic across a 12 V rail with its stripe on the + side. What happens?",
      "It heats and may bulge or pop",
      "It works but stores less charge",
      "Nothing, since it is rated 16 V",
      "The stripe marks −. Reversed, an electrolytic heats inside and can vent, whatever its rating.",
    ],
    [
      "A battery build normally takes 400 mA. Which fuse, and where?",
      "About 750 mA, at battery +",
      "About 5 A, at battery +",
      "About 400 mA, at the load",
      "Rate it a bit above normal so it does not blow in use, and put it first so every wire after it is protected.",
    ],
    [
      "You find a small lithium pouch cell with no label in a drawer. What do you do with it?",
      "Leave it unconnected and recycle it",
      "Charge it slowly to find its size",
      "Check it with a quick short to GND",
      "Unknown capacity and no known protection means an unknown safe charge rate and a real fire risk. Never connect, charge or puncture it.",
    ],
  ],
  lessons: [
    {
      id: 78,
      lesson: {
        title: "Power budgets and brownouts",
        minutes: 20,
        pre: [60, 77],
        kit: "Bench supply, two 330 Ω resistors, breadboard, jumpers",
        aim: "Add up what a build takes, pick a supply with room to spare, and recognise a brownout.",
        idea: "A supply's rating is the most it can give, not what it forces into your parts. Each part takes its own current, and the supply gives the sum. When the parts want more than the supply can give, its voltage sags for everything on it. A board that sags below its minimum resets: a brownout.",
        example:
          "An ESP32 board idles near 80 mA but takes bursts of a few hundred mA when Wi-Fi transmits. A small servo takes 100–250 mA moving and up to about 0.7 A when it stalls. Budget 0.5 A for the board and 1 A for the servo, then add a third for margin: a 5 V, 2 A supply. A USB 2.0 port gives 500 mA, which is not enough.",
        later:
          "When an AI says \"power it from USB\", ask for its budget: every part's peak current, summed for the parts that can peak together, plus margin. Resets that happen when a motor or Wi-Fi starts are brownouts until proven otherwise.",
        predict:
          "The limit is 20 mA and two 330 Ω loads want about 30 mA. Will the supply give 30 mA, or hold 20 mA and lower its voltage?",
        setup:
          "Output off. Check that OCP is off, so the supply limits current instead of cutting out. Set 5.00 V and a 50 mA limit. Put one 330 Ω resistor across two breadboard rows. Run a lead from supply + to one row and from supply − to the other. Output on.",
        readings: [
          [
            "One 330 Ω load",
            "Read the supply's A display. CV should be lit.",
            "About 15 mA",
            "0.012..0.018",
            ["mA", "A"],
          ],
          [
            "Two loads, 20 mA limit",
            "Output off. Press A-FINE until the 5 in 0.050 blinks, turn it down to 2, and wait 3 seconds: a 20 mA limit. Add a second 330 Ω across the same two rows. Output on. Read the V display; CC should be lit.",
            "About 3.3 V, with CC lit",
            "2.5..4.2",
            ["V"],
          ],
        ],
        fix: "Current near zero: a loose lead, or the resistor is not in the rows you wired. Current at the limit with one resistor: a short across the rows; output off at once. Output switches itself off at the second reading: OCP is on, so turn it off. Still 5 V with CC dark: the limit is above 30 mA.",
        apply:
          "Size a supply from the peaks that can happen together, plus about a third more.",
        quiz: [
          [
            "An AI powers an ESP32, a servo and an LED strip from a laptop USB port. The board resets when the servo moves. What do you fix first?",
            "Give the servo its own supply",
            "Rewrite the servo's sweep code",
            "Add a bigger resistor to the LEDs",
            "The servo's bursts sag the shared 5 V below what the board needs. A separate supply with a joined ground, or one big enough for everything, fixes it.",
          ],
          [
            "Your bench supply shows CC and 3.1 V, though you set 5 V. What does that tell you?",
            "The load wants more than the limit",
            "The supply has developed a fault",
            "The 5 V setting has drifted low",
            "CC means the supply is holding the current limit and letting the voltage fall. Raise the limit, or find out why the load takes so much.",
          ],
        ],
        powered: true,
        supply: [5, 0.05],
        meter: "none",
        video: [
          {
            id: "XOkTazqKFQE",
            title: "ESP32 Keeps Restarting - Explained & Fixed!",
            channel: "Rolling Bob",
          },
          {
            id: "hkpH-JPDAik",
            title: "Power testing a bunch of ESP32 boards (with ESPHome)",
            channel: "Tech Dregs",
            start: 281,
            end: 380,
          },
        ],
        notice: [
          'At 1:34, "Brownout detector was triggered" means the supply dipped below the chip\'s limit. It often shows the moment Wi-Fi starts transmitting.',
          "At 2:29: a 2 A rating is what the supply can give, not what it forces into the board.",
          "At 3:41: a meter can miss a brief dip. Measure on ⎓V across 3V3 and GND, never in current mode.",
          "Tech Dregs, 4:58: a generic ESP32 dev board peaks at 576 mA during a Wi-Fi upload.",
        ],
      },
      card: {
        scene: "budget",
        see: "Every part takes its own current and the supply gives the sum, up to its limit. Past the limit, the supply holds the current and lowers the voltage for everyone. A board below its minimum voltage resets.",
        play: {
          build: L.budget,
          text: "Switch loads on and off. Start the motor. Change the supply's limit.",
          goals: [
            {
              text: "Turn everything on and hit the limit",
              test: (b) => !!b.live.cc.src,
            },
            {
              text: "Brown out the board by starting the motor",
              test: (b) => brownout(b, "board"),
            },
            {
              text: "Raise the limit so the motor runs and the board stays above 4.5 V",
              test: (b) => amps(b, "motor") > 0.1 && volts(b, "a1") >= 4.5,
            },
          ],
        },
        safety: BENCH,
        check: ["seed-2"],
      },
    },
    {
      id: 79,
      lesson: {
        title: "Regulators: LDO vs buck",
        minutes: 20,
        pre: [78],
        kit: "ELEGOO breadboard power module, a barrel plug with screw terminals (check your barrel accessories), bench supply, breadboard, meter",
        aim: "Choose between an LDO and a buck converter, and check any regulator's output before a board touches it.",
        idea: "A regulator holds its output steady while the input and the load change. An LDO (linear regulator) turns the extra volts into heat, and needs its input above its output by its dropout: a few tenths of a volt on good ones, about 1.2 V on the common AMS1117. Read it on the datasheet. A buck converter steps the voltage down by switching fast, and wastes little. A boost converter steps it up.",
        example:
          "From 5 V to 3.3 V at 100 mA, an LDO wastes about 0.17 W: fine. From 12 V to 5 V at 1 A it wastes 7 W and cooks. A buck does the same job at about 90% efficiency, wasting well under 1 W. The AMS1117-3.3 on most ESP32 boards and on your power module needs about 4.5 V in for a steady 3.3 V out.",
        later:
          "When an AI picks a regulator, check the input range, the dropout and the current it can give. Adjustable buck modules arrive set to any voltage, so set and measure the output before a board goes on it.",
        predict:
          "Your module's 3.3 V rail comes from an LDO fed with 7 V. How close to 3.3 V will it read?",
        setup:
          "Output off. Feed the module through its barrel jack, not its USB socket: on ELEGOO modules the USB socket is an output. No barrel plug with screw terminals? Do this lesson on the live bench only. Seat the module on one end of the breadboard so its + and − pins land on the rails with matching marks. Set one side's jumper to 5 V and the other side's to 3.3 V. Leave the breadboard empty. Screw a short red jumper into the plug's + terminal and a black one into −, then clip the red lead onto the red jumper and the black lead onto the black one. Plug it into the module's barrel jack. Press OUT, then the module's power button.",
        readings: [
          [
            "5 V rail",
            "Meter on ⎓V. Black on the 5 V side's − rail, red on its + rail.",
            "About 5 V",
            "4.6..5.25",
            ["V"],
          ],
          [
            "3.3 V rail",
            "Move both probes to the other side: black on its − rail, red on its + rail.",
            "About 3.3 V",
            "3.2..3.45",
            ["V"],
          ],
        ],
        fix: "Both sides read the same: check each jumper. 0 V: the module is switched off, or the plug's + and − are swapped (output off and check). The 3.3 V side reads near 5 V: its jumper is on 5 V, which would harm a 3.3 V-only part. The module's LED is lit but the rails read 0 V: it is not seated on the rails.",
        apply:
          "Small drop and small current: LDO. Big drop or big current: buck. Measure every regulator's output before a board goes on it.",
        quiz: [
          [
            "An AI feeds one Li-ion cell (3.0–4.2 V) into a board's 5V pin, which feeds its AMS1117-3.3. What goes wrong?",
            "The 3.3 V sags as the cell drains",
            "The cell gets charged backwards",
            "The regulator raises it to 5 V",
            "An AMS1117 needs about 1 V more in than out. Below about 4.4 V in, its output falls and the board browns out. Use a regulator made for one cell.",
          ],
          [
            "You need 5 V at 2 A from a 12 V battery for a servo board. Which part fits?",
            "A buck converter rated 3 A",
            "An LDO regulator rated 2 A",
            "A dropping resistor of 3.5 Ω",
            "An LDO would turn 14 W into heat. A resistor's drop changes with the load, so the servos would sag the board. A buck rated above the load wastes little.",
          ],
        ],
        powered: true,
        supply: [7, 0.1],
        dial: "dcv",
        video: [
          {
            id: "IT19dg73nKU",
            title: "Power For Your Electronics Projects - Voltage Regulators and Converters",
            channel: "DroneBot Workshop",
            start: 1187,
            end: 1606,
          },
          {
            id: "CEhBN5_fO5o",
            title: "Switch mode power supply tutorial: DC-DC buck converters",
            channel: "Afrotechmods",
            end: 230,
          },
        ],
        notice: [
          "Afrotechmods, 0:25: a linear regulator taking 28 V down to 5 V at 3 A turns 69 W into heat.",
          "Afrotechmods, 1:10–2:50: a buck is a fast switch, an inductor and a capacitor that average the pulses, plus a diode that carries the inductor's current when the switch opens.",
          "DroneBot, 20:34: his AMS1117 needs 6–6.5 V in to give 5 V out, while the L4931 at 21:43 needs only 0.4 V of headroom.",
          "DroneBot, 25:44: set an adjustable buck's output with the meter before connecting anything to it.",
        ],
      },
      card: {
        scene: "power",
        see: "An LDO holds its output by turning the extra volts into heat. A buck holds it by switching fast, so little is wasted. A plain resistor holds nothing: its drop changes with the load.",
        play: {
          build: L.dropper,
          text: "A resistor is the worst regulator. Turn the servo on and watch the board.",
          goals: [
            {
              text: "Turn on the servo and brown out the board",
              test: (b) => brownout(b, "board"),
            },
            {
              text: "Leave the servo on until the dropping resistor burns: it wastes the extra volts as heat",
              test: (b) => burnt(b, (p) => p.id === "drop"),
            },
          ],
        },
        safety:
          "Real power: the bench supply feeds the module through its barrel jack, limit 0.1 A. Output off before you move a wire. Never use the old 5 V barrel adapter.",
        check: ["seed-3", "seed-36"],
      },
    },
    {
      id: 80,
      lesson: {
        title: "Capacitors that matter",
        minutes: 20,
        pre: [79],
        kit: "Bench supply, electrolytic capacitor (100–470 µF, rated 10 V or more), rectifier diode, 10 kΩ resistor, breadboard, jumpers",
        aim: "Place decoupling and bulk capacitors where a build needs them, wire electrolytics the right way round, and expect stored charge.",
        idea: "A capacitor stores charge right next to a part and gives it back fast, so it covers short dips in the supply. A 100 nF ceramic at each chip's power pins covers fast, tiny gulps. A large electrolytic near motors, servos and LED strips covers bigger bursts. Electrolytics have a − side and a voltage rating; reversed or run above their rating, they bulge, vent or pop. A capacitor keeps its charge after the supply is gone, so empty it before you touch it.",
        example:
          "A servo starting on a breadboard rail dips it for a few milliseconds; 470 µF across the servo's supply covers that dip. A ceramic marked 104 is 100 nF. An electrolytic's stripe marks its − leg, and on a 5 V rail you pick one rated 10 V or more. A capacitor cannot hold up a rail through a long overload: that needs a stronger supply.",
        later:
          "AI schematics often leave out decoupling or bulk capacitors, or place them far from the part. Most modules already carry their own 100 nF; bare chips and motor supplies need yours.",
        predict:
          "You charge a capacitor to about 4.5 V through a diode, then switch the supply off. What will it read 20 seconds later?",
        setup:
          "Output off. Check that OCP is off. Set 5.00 V and a 20 mA limit. Check that the capacitor's printed rating is 10 V or more. Put the capacitor across two rows, stripe (−) side on the row that goes to supply −. Put the 10 kΩ from the capacitor's + row to an empty row. Put the diode from a third row to that row, band toward the resistor. Run supply + to the diode's plain end and supply − to the capacitor's − row. Output on and wait 30 seconds.",
        readings: [
          [
            "Charged",
            "Meter on ⎓V. Red on the capacitor's + leg, black on its − leg.",
            "About 4.5 V",
            "4.0..4.9",
            ["V"],
          ],
          [
            "20 s after output off",
            "Output off. Wait 20 seconds, then measure across the capacitor again.",
            "Still above 4 V",
            "3.5..4.9",
            ["V"],
          ],
        ],
        cleanup:
          "Hold the 10 kΩ across the capacitor's legs for 30 seconds, then check it reads under 0.1 V on ⎓V before you pull it.",
        fix: "Reads near 0 V: the diode is backwards (its band must face the capacitor side) or a lead is loose. The second reading falls fast: the diode is missing, shorted or bypassed by a jumper in its row. Capacitor warm or bulging: it is reversed; output off at once and replace it. To empty the capacitor afterwards, hold the 10 kΩ across its legs for 30 seconds.",
        apply:
          "100 nF at every chip, a big electrolytic at every motor or servo supply, stripe to −, rating well above the rail, and expect big ones to stay charged.",
        quiz: [
          [
            "An AI's breadboard plan puts the ESP32's 100 nF decoupling capacitor at the far end of the rail. What's wrong?",
            "It belongs right at the power pins",
            "It should be a 100 µF part instead",
            "Ceramics need a series resistor",
            "Decoupling covers fast, tiny gulps. Long wires between it and the chip undo most of its help.",
          ],
          [
            "A 470 µF electrolytic on your 12 V motor rail is warm and its top is domed. Most likely cause?",
            "Reversed, or rated below 12 V",
            "Too much capacitance for 12 V",
            "A failed ceramic beside it",
            "A domed top means damage inside: wrong way round or above its voltage rating. Power off and fit one rated 25 V, stripe to −.",
          ],
        ],
        powered: true,
        supply: [5, 0.02],
        dial: "dcv",
        video: [
          {
            id: "X4EUwTwZ110",
            title: "Capacitors Explained",
            channel: "The Engineering Mindset",
          },
          {
            id: "u40kX1DYKdA",
            title: "Decoupling Capacitors - And why they are important",
            channel: "Lalo Solo",
          },
        ],
        notice: [
          "At 4:20 the charged capacitor lights the lamp on its own after the battery is gone, then runs flat: stored charge, given back.",
          "At 2:08 the stripe marks the − leg; at 5:28 the can shows µF and a voltage rating, and at 6:04 one pushed past its rating bursts.",
          "At 7:33 he reads the leftover voltage on DC volts and drains it through a resistor before touching it, like your 10 kΩ step.",
          "In the second video at 3:49, two capacitors go right beside the 555's power pins (a 104 = 100 nF ceramic at 5:26) and the noise on the scope shrinks.",
        ],
      },
      card: {
        scene: "capacitor",
        see: "A capacitor is a small store of charge right beside the part. It fills from the supply and covers short gulps faster than long wires can. It keeps its charge after the supply is gone.",
        play: {
          build: L.play.capacitor,
          text: "Close the switch and watch it fill. Open it and see the charge stay. Then turn the capacitor around.",
          goals: [
            {
              text: "Fill it above 5 V",
              test: (b) => (b.live.cap.cap ?? 0) > 5,
            },
            {
              text: "Open the switch and see it hold its charge",
              test: (b) =>
                !find(b, "sw")?.closed && (b.live.cap.cap ?? 0) > 5,
            },
            {
              text: "Turn it around and pop it",
              test: (b) => burntKind(b, "capacitor"),
            },
          ],
        },
        safety:
          "Real power: bench supply, 20 mA limit, output off before you move a wire. Stripe to −: a reversed electrolytic can pop.",
        check: ["seed-27", "seed-28", "seed-29"],
      },
    },
    {
      id: 81,
      lesson: {
        title: "Protection and batteries",
        minutes: 25,
        pre: [80],
        kit: "Bench supply, rectifier diode (probably 1N400x), 330 Ω resistor, LED, breadboard, jumpers",
        aim: "Fuse a build, guard it against reversed power, and handle lithium cells by the rules.",
        idea: "A fuse is a weak link that opens before your wires or battery overheat. It goes as close to battery + as you can, rated a bit above normal current. A diode in series blocks reversed power, at the cost of about 0.7 V. Lithium cells (LiPo pouches and 18650s) have almost no internal resistance, so a short can deliver tens of amps and start a fire.",
        example:
          "A build taking 300 mA gets a 500 mA fuse right at the battery. A 1N4007 in series drops about 0.7 V, so 5 V in reaches the board as about 4.3 V; a Schottky drops about 0.3 V and a P-channel MOSFET almost nothing. A lithium cell reads 4.2 V full, about 3.7 V nominal and about 3.0 V empty. Until you own a protected cell and a proper charger, the bench supply at 3.7 V with a low limit stands in for one.",
        later:
          "AI plans often skip the fuse, put it far from the battery, or show a bare cell with no protection board. Check for a fuse at battery +, reverse protection, a protected cell or BMS, and a charger made for that chemistry.",
        predict:
          "With the diode in series, you swap the supply leads. Will the LED glow dimly, normally, or not at all?",
        setup:
          "Output off. Check that OCP is off. Set 5.00 V and a 20 mA limit. Place the diode across two rows, band facing away from where supply + will go. Wire supply + to the diode's plain end. Wire the band end to the 330 Ω, the 330 Ω to the LED's long leg, and the LED's short leg to supply −. Output on. The LED lights.",
        readings: [
          [
            "Across the diode",
            "Meter on ⎓V. Red on the diode's plain end, black on its band end.",
            "About 0.7 V",
            "0.5..0.9",
            ["V", "mV"],
          ],
          [
            "Leads swapped",
            "Output off. Swap the two supply leads where they meet the breadboard. Output on. Read the supply's A display.",
            "0 mA, LED dark",
            "0..0.001",
            ["mA", "A"],
          ],
        ],
        fix: "LED dark the right way round: the diode is backwards; its band faces the load. LED lit with the leads swapped: a jumper in the diode's row bypasses it. The diode reads 0 V: both its legs sit in one row, or the LED is backwards so nothing conducts.",
        apply:
          "Every battery build: fuse at battery +, reverse protection, a protected cell or BMS, the right charger. Never the unknown pouch battery.",
        quiz: [
          [
            "An AI's robot plan runs a 2S LiPo through a power switch and the motor driver, with the fuse at the motors. What do you change?",
            "Move the fuse to battery +",
            "Fit a bigger fuse at the motors",
            "Add a second switch after it",
            "Every wire between the pack and the fuse is unprotected. A short there gets the pack's full current, so the fuse goes first, at battery +.",
          ],
          [
            "An 18650 in your parts box has a torn wrap near its + end. What do you do?",
            "Rewrap it or retire it before use",
            "Use it if it still reads 3.7 V",
            "Tape it into a holder and test it",
            "The whole metal can is the − terminal. A torn wrap near + lets one touch of metal short the cell.",
          ],
        ],
        powered: true,
        supply: [5, 0.02],
        dial: "dcv",
        required: true,
        video: [
          {
            id: "IrB-FPcv1Dc",
            title: "How to protect circuits from reversed voltage polarity!",
            channel: "Afrotechmods",
          },
          {
            id: "osfgkFyq7lA",
            title: "How dangerous are LiPo batteries? || Overcharge, Overdischarge, Short Circuit",
            channel: "GreatScott!",
            start: 225,
            end: 305,
          },
        ],
        notice: [
          "At 0:34 the plain diode turns 0.85 V × 2 A into 1.7 W of heat; the Schottky at 0:58 cuts that, and the P-channel MOSFET at 1:43 wastes almost nothing (0.1 W at 5:05).",
          "At 3:57 in the second video, cells with no protection board are shorted outdoors: within a minute they swell until the pouch splits and vents hot gas. No flame this time, but this is how lithium fires start, which is why you never short one.",
          "At 3:45 cells with a protection board cut the current at 2.5 A, and at 4:29 multi-cell packs have none on their terminals: that's why a build needs a protected cell or BMS plus a fuse at battery +.",
        ],
      },
      card: {
        scene: "power",
        see: "A fuse is the weak link you choose. A series diode lets current through only the right way round. A lithium cell has almost nothing inside to limit a short, so the fuse is the only thing that will.",
        play: {
          build: L.fuseReverse,
          text: "Turn the battery around. Then short the load.",
          goals: [
            {
              text: "Turn the battery around and see no current",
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
        safety:
          "Never connect, charge or puncture the small lithium pouch battery. No LiPo or 18650 on the bench until you own a protected cell and a charger made for it. Never short, bend or solder to a cell, never leave one charging unattended, and retire any puffy pack.",
        check: ["seed-29", "seed-34"],
      },
    },
  ],
};
