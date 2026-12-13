// Unit 6: switching loads a pin can't drive. He owns BJTs but no MOSFET,
// motor, driver or relay, so lesson 82 has a real BJT bench step and the
// rest take their readings off the live bench.
import type { Unit } from "./index.ts";
import * as L from "../sim/library.ts";
import {
  across,
  amps,
  burntKind,
  find,
  hot,
  kick,
  removed,
} from "../sim/goals.ts";

export const u6: Unit = {
  title: "Switching bigger loads",
  line: "Switch motors, LED strips and other loads a pin can't drive, with transistors, MOSFETs, drivers and relays.",
  scene: "valve",
  skip: [
    [
      "An AI wires an ESP32 pin straight to a 6 V DC motor's +, with the motor's − on GND. What's wrong?",
      "A pin can't supply motor current",
      "The motor should run on 3.3 V",
      "It only lacks a flyback diode",
      "A pin should give about 10 mA; a small motor takes hundreds of mA and far more when it stalls. A transistor or driver switches the motor's own supply.",
    ],
    [
      "An AI picks an IRF520 MOSFET to switch a 2 A LED strip from a 3.3 V pin, noting its 2–4 V gate threshold. Problem?",
      "Threshold is where it starts, not fully on",
      "Its gate takes too much current from the pin",
      "MOSFETs can't switch LED strips at all",
      "At 3.3 V it is only partly on and heats up. Pick a logic-level part whose on-resistance is listed at a 2.5 V gate.",
    ],
    [
      "A one-transistor motor switch keeps failing just as the motor turns off. What's missing?",
      "A diode across the motor",
      "A larger base resistor",
      "A capacitor on the base",
      "The motor's coil throws back a spike when switched off. A diode across the motor, band to +, gives it a safe loop.",
    ],
    [
      "An AI adds a 1N4007 across each output of a DRV8833 driving two reversible motors. Needed?",
      "No: in reverse it shorts the output",
      "Yes: every motor needs its own one",
      "Yes: drivers have no diodes inside",
      "An H-bridge reverses the motor's polarity, so a diode across it would conduct and short the driver. The driver already handles the kick.",
    ],
    [
      "Your 5 V relay module clicks on when the ESP32 pin goes low and off when it goes high. Is it broken?",
      "No: many modules switch on low",
      "Yes: its coil is wired backwards",
      "Yes: the ESP32 pin is damaged",
      "Many relay modules are active-low: IN pulled low turns the relay on. Plan for it, because the pin's state at boot can click it.",
    ],
    [
      "You want to know your new motor's stall current. How do you find it?",
      "Datasheet, or the supply's A display briefly",
      "Through the meter's 10A jack, held stalled",
      "Through the meter's mA jack, held stalled",
      "A stall can take amps. Read the datasheet, or set a limit on the bench supply and read its display for a second or two. Keep motor stalls away from the meter's jacks.",
    ],
  ],
  lessons: [
    {
      id: 82,
      lesson: {
        title: "Transistor and MOSFET switches",
        minutes: 25,
        pre: [81, 72],
        kit: "Bench supply, 2N2222 or 2N3904, 1 kΩ, 10 kΩ and 330 Ω resistors, LED, breadboard, jumpers",
        aim: "Switch a load bigger than a pin can drive with an NPN transistor or an N-channel MOSFET, and check an AI's choice of part.",
        idea: "A transistor is a switch a pin can work. A small current into an NPN's base lets a much larger current pass from collector to emitter. A MOSFET's gate takes almost no current; voltage on it opens the path from drain to source. In a low-side switch the load sits between + and the transistor, and the emitter or source goes to ground, shared with the board.",
        example:
          "From a 3.3 V pin, a 1 kΩ base resistor gives about 2.6 mA: plenty for an LED's 10–20 mA. To switch fully on, give the base about a tenth of the load current, so 100 mA wants about 10 mA, more than a pin should give: that is MOSFET territory. A 2 A LED strip needs a logic-level MOSFET: one whose datasheet lists its on-resistance at a 2.5 V gate. Its gate gets about 100 Ω in series and a 10 kΩ pull-down to ground, so it stays off while the board boots.",
        later:
          "AI often picks a MOSFET by its gate threshold. That is where it starts to turn on, not where it is fully on; at 3.3 V a part like the IRFZ44N runs half on and hot. Ask for the on-resistance at your pin's voltage.",
        predict:
          "With the transistor on, how many volts are left across it, collector to emitter: near 0 V, about half, or nearly 5 V?",
        setup:
          "Output off. Check that OCP is off. Set 5.00 V and a 30 mA limit. Read the exact part number printed on your transistor and open that datasheet's pinout drawing. A 2N3904 or PN2222A is E, B, C from the left with the flat face toward you and legs down, but a P2N2222A and many kit 2N2222s are C, B, E. Wire to the drawing, not to memory. Put the transistor across three rows. Wire supply + to the 330 Ω, the 330 Ω to the LED's long leg, and the LED's short leg to C. Wire E to supply −. Put the 10 kΩ from B to E. Put the 1 kΩ from B to an empty row: that row is your stand-in pin. Run a jumper from the stand-in pin to supply −. Output on. The LED stays dark.",
        readings: [
          [
            "Base, switched on",
            "Output off. Move the stand-in pin's jumper from supply − to supply +. Output on; the LED lights. Meter on ⎓V: black on E, red on B.",
            "About 0.7 V",
            "0.55..0.85",
            ["V", "mV"],
          ],
          [
            "Collector to emitter, on",
            "Keep black on E and move red to C.",
            "Under 0.3 V",
            "0..0.3",
            ["V", "mV"],
          ],
        ],
        fix: "LED dark or dim when on: E and C are swapped, or the LED is backwards. LED lit while the stand-in pin is on supply −: B is not the middle leg on your part; check its pinout. Base reads above 1 V: B is not connected, or you picked a PNP such as the 2N2907 or 2N3906. Collector to emitter reads 1–3 V: too little base current; check that the base resistor is 1 kΩ, not 10 kΩ.",
        apply:
          "Pin, resistor, base or gate; load between + and the transistor; emitter or source to the shared ground; a pull-down so it boots off.",
        quiz: [
          [
            "An AI puts an N-channel MOSFET between 12 V and an LED strip's +, with the strip's − on ground and a 3.3 V pin on the gate. What's wrong?",
            "N-channel belongs below the load",
            "The gate resistor must be 10 kΩ",
            "The strip needs a flyback diode",
            "An N-channel MOSFET is a low-side switch: load on top, source to ground. Above the load its source rises toward 12 V, and a 3.3 V gate can't turn it on.",
          ],
          [
            "With the pin on, your NPN switch measures 2.1 V collector to emitter and feels warm. What does it mean?",
            "It's half on; give it more base current",
            "It's fully on; this is normal for NPN",
            "It's reversed; swap its B and C legs",
            "A fully on transistor drops well under 0.3 V. 2 V across it at load current is wasted heat, usually from too little base current.",
          ],
        ],
        powered: true,
        supply: [5, 0.03],
        dial: "dcv",
        video: [
          {
            id: "sRVvUkK0U80",
            title: "BJTs as Transistor Switches | AddOhms #10",
            channel: "AddOhms",
          },
          {
            id: "PkfwYok4c0U",
            title: "IRFZ44N vs IRLZ44N with Arduino: Why Is My MOSFET Getting Hot?",
            channel: "Datasheet Decoded",
          },
        ],
        notice: [
          "At 3:05 he sizes the base resistor for a 3.3 V pin: about 0.7 V across the base, the rest across the resistor, which sets the base current.",
          "At 3:23 the motor sits between + and the collector, emitter to ground: low-side. He sizes the base current from beta; to switch fully on, give about a tenth of the load current instead.",
          "In the second video at 0:48, the IRFZ44N's 17.5 mΩ holds only with 10 V on the gate, and at 1:04 the 2–4 V threshold is measured at just 250 µA: where it starts to turn on, not where it's fully on.",
          "At 3:55: from a 3.3 V ESP32 pin, choose a MOSFET whose table lists RDS(on) at 3.3 V or lower, such as 2.5 V; even the IRLZ44N stops at 4 V.",
        ],
      },
      card: {
        scene: "valve",
        see: "A transistor is a switch a pin can work. An NPN needs a little base current; a MOSFET needs only voltage on its gate. Either one sits under the load and connects it to ground.",
        play: {
          build: () => L.valve(1.6),
          text: "Switch the lamp from the pin. Then set the MOSFET to standard and switch it again.",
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
        safety:
          "Real power: bench supply, 30 mA limit, output off before you move a wire.",
        check: ["seed-25"],
      },
    },
    {
      id: 83,
      lesson: {
        title: "Motors and drivers",
        minutes: 25,
        pre: [82],
        kit: "Live bench: battery, DC motor, MOSFET and flyback diode. Wokwi: ESP32 and a servo",
        aim: "Pick the right motor and driver, size the supply for stall current, and catch an AI's motor wiring mistakes.",
        idea: "A DC motor spins when powered and reverses when you swap its leads; PWM sets its speed. Held still, it takes its stall current, often 5–10 times its running current. Switched off, its coil throws back a voltage spike. A driver chip does the switching and reversing and catches the spike; a servo turns to an angle you ask for, and a stepper moves in fixed steps.",
        example:
          "A small 6 V gear motor runs at about 200 mA and stalls at about 1 A. A DRV8833 driver chip is rated about 0.5 A per channel continuous in some packages and up to about 1.5 A in others, and a breakout board's cooling sets what it really gives. So check the exact module's continuous and peak ratings against each motor's stall current, here about 1 A. A suitable driver runs two of them from a 6 V supply, with 470 µF across its supply pins and its ground joined to the ESP32's. A servo's red wire takes 5–6 V from its own supply; the pin only sends the signal.",
        later:
          "Check that the AI sized the driver and supply for stall current, gave motors their own supply with a shared ground, and did not add diodes across an H-bridge's outputs. Old L298N boards lose about 2 V and run hot; a DRV8833 or TB6612FNG suits small motors better.",
        predict:
          "On the live bench, the MOSFET sits below the motor. With the pin off, will Motor − read near 6 V or near 0 V?",
        setup:
          "You don't own a motor or driver yet, so this runs on the live bench. Put the red probe on Motor − and the black probe on Ground. Leave the pin switch open.",
        readings: [
          [
            "Motor −, pin off",
            "Capture with the pin switch open and the motor still.",
            "About 6 V",
            "5.5..6.2",
            ["V"],
          ],
          [
            "Motor −, pin on",
            "Close the pin switch, let the motor spin up, then capture.",
            "Near 0 V",
            "0..0.6",
            ["V"],
          ],
        ],
        fix: "Motor − stays near 6 V with the pin on: the gate isn't getting the pin; check the pin switch. On a real build the same symptom points to a MOSFET that isn't logic-level, or no ground link between the board and the motor supply. Motor twitches and the board resets: a brownout; give the motor its own supply.",
        apply:
          "Driver rated for stall current, a separate motor supply with a shared ground, a bulk capacitor at the driver. Read motor current on the supply's display, never through the meter.",
        quiz: [
          [
            "An AI's plan adds a 1N4007 across each output of a DRV8833 driving two reversible motors. What do you tell it?",
            "Remove them; reverse shorts them",
            "Keep them; every motor needs one",
            "Swap in bigger 1N5408 diodes",
            "An H-bridge reverses the motor's polarity. A diode across the motor then conducts and shorts the driver. The driver already catches the kick.",
          ],
          [
            "You want to see how much current your new motor takes when stalled. What do you do?",
            "Read the supply's A display, briefly",
            "Use the meter's 10A jack, held still",
            "Use the meter's mA jack, held still",
            "A stall can take amps. Set a current limit, stall the motor briefly with a clamp or by blocking a wheel, never your fingers, and read the bench supply. The meter's jacks and fuses are not for motor stalls.",
          ],
        ],
        capture: true,
        video: [
          {
            id: "3N_4VpzmKY0",
            title: "What is an H-Bridge?",
            channel: "CircuitBread",
            end: 328,
          },
          {
            id: "NY6g7slq1FE",
            title: "DRV8833 Tutorial As Easily As Possible",
            channel: "Simple Electronics",
          },
        ],
        notice: [
          "At 1:50 closing switches 1 and 4 spins the motor one way; at 2:09, 2 and 3 reverse it with no wires moved.",
          "At 3:58 closing both switches on one side shorts the supply straight to ground: shoot-through.",
          "In the DRV8833 video, at 1:19 and 2:37 one input high turns the motor one way, the other input reverses it, and pulsing just one input sets the speed.",
          "At 1:37 motor power goes to the module's own VCC, never the board's regulator. He quotes 1.5 A per channel at 0:19; check your module's continuous rating against each motor's stall current.",
        ],
      },
      card: {
        scene: "motor",
        see: "A motor takes little current while spinning and a lot when held still. Its coil throws back a spike when switched off. A driver sits between the pin and the motor and handles both.",
        play: {
          build: L.motorDriver,
          text: "Run the motor from the pin. Hold the shaft. Then take the diode out and switch off.",
          goals: [
            {
              text: "Run the motor from the board pin",
              test: (b) => amps(b, "motor") > 0.1,
            },
            {
              text: "Hold the shaft and see the current jump past 1 A",
              test: (b) => !!find(b, "motor")?.jammed && amps(b, "motor") > 1,
            },
            {
              text: "Take out the flyback diode, switch off, see the kick",
              test: (b) => removed(b, "fly") && kick(b, "motor") > 12,
            },
          ],
        },
        safety:
          "Real motors pinch fingers and draw amps when stalled. This lesson stays on the live bench until you own a motor and a driver.",
      },
    },
    {
      id: 84,
      lesson: {
        title: "Relays",
        minutes: 15,
        pre: [83],
        kit: "Live bench: 5 V relay and a lamp on its own 12 V supply. Wokwi: ESP32 and a relay module",
        aim: "Know when a relay is the right switch, drive one safely from a board, and read a module's labels.",
        idea: "A relay is a coil and a switch. Current in the coil makes a magnet that pulls the contact closed with a click. The coil side and the contact side share no wire, so it can switch AC, DC or a separate battery. Its coil needs more current than a pin should give, so a transistor drives it and a diode across the coil catches the spike.",
        example:
          "A common blue 5 V relay's coil takes about 70 mA, about seven times what a pin should give. Relay modules carry the transistor, the diode and an LED, and many switch on when IN goes low. The contacts are marked COM, NO (normally open) and NC (normally closed), rated about 10 A at 30 V DC.",
        later:
          "For DC loads under about 30 V, a MOSFET is usually better: silent, fast and no wear. Mains wiring is out of scope for this course; leave it to rated, enclosed products.",
        predict:
          "With the coil off, what will the lamp's + terminal read: near 0 V or near 12 V?",
        setup:
          "You don't own a relay yet, so this runs on the live bench. The board-pin switch stands in for a pin and the transistor it drives. Put the red probe on Lamp + and the black probe on Ground.",
        readings: [
          [
            "Lamp +, coil off",
            "Capture with the board-pin switch open.",
            "Near 0 V",
            "0..0.5",
            ["V"],
          ],
          [
            "Lamp +, coil on",
            "Close the board-pin switch; the contact clicks closed. Capture.",
            "About 12 V",
            "11..12.2",
            ["V"],
          ],
        ],
        fix: "Lamp + stays near 0 V with the coil on: the coil gets no current, or the lamp is wired to NC. On a real module, an LED that lights with no click means a weak 5 V supply or a 3.3 V signal the module can't use. A relay that clicks on at boot is active-low: while the ESP32 boots, its pins float or sit low, so the module turns on until the sketch sets the pin high.",
        apply:
          "Relay for separate circuits or AC; MOSFET for DC under 30 V. Drive the coil through a transistor, with a diode across it.",
        quiz: [
          [
            "An AI wires a bare 5 V relay coil straight from an ESP32 pin to GND. What's wrong?",
            "The coil needs about 70 mA",
            "The coil needs 12 V instead",
            "Relays only switch AC loads",
            "A pin should give about 10 mA. Drive the coil through a transistor with a diode across it, or use a relay module.",
          ],
          [
            "Your 12 V pump must stop if the ESP32 loses power. Which two contacts carry the pump's supply?",
            "COM and NO",
            "COM and NC",
            "NO and NC",
            "NO is open until the coil pulls in. With no power on the coil, the pump stops.",
          ],
        ],
        capture: true,
        video: [
          {
            id: "n594CkrP6xE",
            title:
              "How Relays Work - Basic working principle  electronics engineering  electrician amp",
            channel: "The Engineering Mindset",
            start: 106,
            end: 294,
          },
          {
            id: "c6I7Ycbv8B8",
            title:
              "#183: Why diodes are used around relay coils: Back to Basics on flyback or snubber diodes",
            channel: "w2aew",
            start: 90,
            end: 815,
          },
        ],
        notice: [
          "At 3:07 current in the coil pulls the pivoting armature, which carries the moving contact onto the fixed one; a spring pulls it back when the coil lets go.",
          "At 4:00 a normally open contact is apart at rest and closes when the coil is on; normally closed is the reverse. On a module, COM and NC are the pair joined at rest.",
          "In the w2aew video at 5:10 the scope is set to 100 V per division: switching off a 5 V relay coil with no diode throws over 250 V onto the transistor.",
          "At 9:18 a diode across the coil clamps that spike to about 5.8 V, and at 13:15 a plain 1N4004 works as well as a fast diode.",
        ],
      },
      card: {
        scene: "valve",
        see: "A relay is a switch worked by a magnet. The coil side and the contact side share no wire. The coil throws back a spike when it lets go.",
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
            {
              text: "Add a diode across the coil",
              test: (b) => across(b, "coil"),
            },
          ],
        },
        safety:
          "Live bench only. Never wire mains through a breadboard, a cheap relay module or anything in this course.",
      },
    },
  ],
};
