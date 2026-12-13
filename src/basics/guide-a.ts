// Teen-level guides for lessons 54–69: meter, bench supply, circuits,
// breadboards, wires and soldering. Build steps start after the generated
// supply and meter setup (see the Guide type in ../steps.ts).
import type { Guide, GuideStep } from "../steps.ts";

// The supply's leads end in crocodile clips, which can't go into a hole:
// each clips onto a short jumper standing in a rail.
const redClip: GuideStep[] = [
  {
    do: "Push one end of a short red jumper into hole L+1 on the left red rail. Bend it so the other end sticks up.",
    why: "A crocodile clip can't go into a hole, so it grabs this wire instead.",
  },
  {
    do: "Clip the red crocodile clip onto that jumper's bare top end.",
    add: [{ kind: "clip", lead: "red", pin: "L+1" }],
  },
];
const blackJumper: GuideStep = {
  do: "Push one end of a short black jumper into hole L-1 on the left blue rail. Bend it up the same way.",
};
const blackClip: GuideStep = {
  do: "Clip the black crocodile clip onto that jumper's bare top end.",
  why: "Once OUT is on, the whole red rail is +5 V and the whole blue rail is 0 V, ground.",
  add: [{ kind: "clip", lead: "black", pin: "L-1" }],
};
const rails: GuideStep[] = [...redClip, blackJumper, blackClip];

const railToRow10: GuideStep = {
  do: "Put a red jumper from hole L+10 on the red rail to hole a10.",
  why: "Row 10 now gets +5 V from the rail.",
  add: [{ kind: "jumper", from: "L+10", to: "a10", color: "red" }],
};
const r330: GuideStep = {
  do: "Put the 330 Ω resistor (bands: orange, orange, brown) from hole c10 to hole c15.",
  add: [{ kind: "resistor", from: "c10", to: "c15", ohms: 330 }],
};
const led: GuideStep = {
  do: "Put the red LED's long leg in hole d15 and its short leg in hole d20. Bend the legs to reach.",
  why: "The long leg is +, so it faces the + side of the loop.",
  add: [{ kind: "led", long: "d15", short: "d20", color: "red" }],
};
const row20ToGround: GuideStep = {
  do: "Put a black jumper from hole a20 to hole L-20 on the blue rail.",
  why: "This closes the loop back to ground.",
  add: [{ kind: "jumper", from: "a20", to: "L-20", color: "black" }],
};
// Rail clips, then 330 Ω and a red LED from row 10 down to ground.
const ledLoop: GuideStep[] = [...rails, railToRow10, r330, led, row20ToGround];

const outOff: GuideStep = { do: "If OUT is lit, press it so it goes dark." };
const outOn = (see?: string): GuideStep => ({ do: "If OUT is dark, press it so it lights. The CV letters light.", see });
const probe = (lead: "red" | "black", pin: string, text: string): GuideStep => ({
  do: text,
  add: [{ kind: "probe", lead, pin }],
});
const meterOff: GuideStep = { do: "Turn the meter dial to OFF." };

const finishPowered = (meter: boolean): GuideStep[] => [
  { ...outOff, why: "Never unclip or move a wire with OUT on." },
  { do: "Unclip the red and black crocodile clips and lay them apart on the bench." },
  { do: "Pull every part and jumper out of the breadboard and put them back in their bags." },
  ...(meter ? [meterOff] : []),
  { do: "Press POWER to switch the supply off." },
];

const glasses: GuideStep = {
  do: "Put on your safety glasses and start the fan blowing the smoke away from your face.",
  why: "Clipped legs and spitting flux fly; the smoke is burning flux, which irritates lungs.",
};
const heat: GuideStep = {
  do: "Switch the station on and set your solder's temperature: 330 °C for leaded, 360 °C for lead-free.",
  see: "If the display is in °F, use 625 °F or 680 °F.",
};
const tin: GuideStep = {
  do: "When the display holds your number, wipe the tip on the brass wool and melt a little solder onto it.",
  see: "The tip turns shiny silver.",
};
const solderFinish: GuideStep[] = [
  { do: "Wipe the tip and melt fresh solder onto it before you switch off.", why: "The solder coat stops the tip going black." },
  { do: "Switch the station off and leave the iron in its stand to cool." },
  meterOff,
  { do: "Wash your hands with soap.", why: "Lead reaches you from your hands, not the air." },
];

export const guides: Record<number, Guide> = {
  54: {
    big: "Volts go across, milliamps go through in series, and ohms only on unpowered parts.",
    idea: "Your meter has three jobs. Volts: the push between two points. Probes go across two points, safe on a live circuit. Ohms: resistance, how hard a part resists current. Only measure it with the power off, because the meter sends its own small test current. Milliamps: current, the amount of electricity flowing. The meter goes inside the loop and acts almost like a wire, so across a battery or supply it is a short. Never use the 10A jack, and after any mA reading turn the dial back to ⎓V. On Ω, a 330 Ω resistor reads about 328.5 Ω. Tips touching read about 0.2 Ω: that is your leads. Tips apart read OL: open, nothing joins them.",
    parts: [
      "Crenova MS8233D meter (yellow, with a big dial)",
      "Red and black meter probes",
      "330 Ω resistor (bands: orange, orange, brown)",
    ],
    build: [
      {
        do: "Look at the meter's screen: check it shows Ω with no beep or diode symbol.",
        why: "If one shows, press FUNC until only Ω is left.",
      },
      {
        do: "Hold each probe by its plastic grip, behind the little finger guard.",
        why: "Your fingers stay off the metal tips, so they don't change the reading.",
      },
      {
        do: "Hold the two tips apart in the air.",
        see: "The screen shows OL. That means open: nothing joins the tips.",
      },
    ],
    measure: [
      [
        { do: "Press the two metal tips firmly together." },
        { do: "Keep pressing and wait about two seconds for the number to settle." },
        {
          do: "Read the screen: under 1 Ω, usually about 0.2 Ω.",
          why: "That small number is your leads' own resistance, not a part.",
        },
      ],
      [
        { do: "Lay the 330 Ω resistor flat on the mat." },
        {
          do: "Press the red tip on one leg and the black tip on the other. Keep your fingers off the legs.",
        },
        {
          do: "Read the screen: about 330 Ω, for example 328.5 Ω.",
          see: "If it shows 0.330 kΩ, that is the same 330 Ω. Always read the unit.",
        },
      ],
    ],
    finish: [
      { do: "Put the resistor back in its bag." },
      { do: "Turn the dial to OFF.", why: "Habit for later: after any mA reading, the dial goes straight back to ⎓V." },
    ],
  },

  55: {
    big: "CV holds your voltage; CC holds your current limit and lets the voltage drop. The limit saves mistakes.",
    idea: "A bench supply has two ceilings you set: volts and amps. CV, constant voltage, means it is holding the voltage you set, and your circuit takes whatever current it needs below the limit. CC, constant current, means the circuit wants more than your limit, so the supply holds the current at the limit and lets the voltage fall. That limit is your safety net: a wiring mistake gets a few milliamps instead of amps. Set 5.00 V and 0.020 A, touch the leads: CC lights, 0.020 A, the voltage falls near 0 V, nothing gets warm. A 330 Ω resistor takes about 15 mA, below the limit: CV. OCP is different: it switches the output off. Keep OCP off.",
    parts: [
      "Jesverty SPS-3010V bench supply, with its red and black leads (banana plug one end, crocodile clip the other)",
      "330 Ω resistor (bands: orange, orange, brown)",
      "Full-size breadboard",
      "4 short jumper wires: 2 red, 2 black",
    ],
    build: [
      {
        do: "Leave the USB-C and USB-A ports on the supply's front empty.",
        why: "They may stay live even with OUT off.",
      },
      {
        do: "Look at the top display. It shows 5.00.",
        why: "With OUT off, the top display shows the voltage you set, not a measurement.",
      },
      {
        do: "Look at the middle display. It shows 0.020.",
        why: "That is your current limit: 0.020 A, which is 20 mA.",
      },
      {
        do: "Look at the bottom display. It shows 0.000.",
        why: "That is watts, the power flowing. Nothing flows with OUT off.",
      },
      {
        do: "Find the small letters CV and CC between the top and middle displays. Both are dark now.",
        why: "With OUT on, CV lit means holding your volts; CC lit means holding your current limit while the volts drop.",
      },
      {
        do: "Check the green GND post in the middle of the three posts is still empty.",
        why: "It is earth, the case's safety wire, not your circuit's 0 V.",
      },
      {
        do: "Push one end of a short red jumper into hole L+1 on the left red rail. Bend it so the other end sticks up.",
        why: "Crocodile clips can't go into holes. Later the red clip grabs this wire.",
      },
      blackJumper,
      {
        ...railToRow10,
        why: "Row 10 will get +5 V from the rail once the red clip is on.",
      },
      {
        ...r330,
        why: "Row 15 is a dead end for now. Later the meter will close the loop.",
      },
    ],
    measure: [
      [
        { do: "Check OUT is dark." },
        {
          do: "Clip the red crocodile clip onto the black clip's metal jaws.",
          why: "This is a short: + joined straight to −, with nothing in between.",
        },
        {
          do: "If OUT is dark, press it so it lights.",
          see: "CV stays dark and CC lights: the supply is holding the current at your limit. If OUT goes dark by itself, OCP is on: go back to the setup step that turns OCP off.",
        },
        {
          do: "Look at the top display: it drops to near 0.00.",
          why: "In CC the supply gives up voltage to keep the current at the limit.",
        },
        {
          do: "Touch the two clips. They are cool.",
          why: "20 mA at almost no voltage makes almost no heat.",
        },
        {
          do: "Read the middle display: about 0.020, which is 20 mA. Remember the number.",
        },
        { ...outOff, why: "Switch off before you type the reading: never leave a short powered." },
      ],
      [
        outOff,
        { do: "Unclip the red clip from the black clip." },
        {
          do: "Clip the red crocodile clip onto the red jumper standing in hole L+1.",
          add: [{ kind: "clip", lead: "red", pin: "L+1" }],
        },
        {
          do: "Clip the black crocodile clip onto the black jumper standing in hole L-1.",
          why: "Once OUT is on, the whole red rail is +5 V and the whole blue rail is 0 V, ground.",
          add: [{ kind: "clip", lead: "black", pin: "L-1" }],
        },
        {
          do: "Put a black jumper from hole a15 to L-15 on the blue rail.",
          why: "Now the loop is closed: + rail, row 10, the resistor, row 15, back to the − rail.",
          add: [{ kind: "jumper", from: "a15", to: "L-15", color: "black" }],
        },
        {
          do: "If OUT is dark, press it so it lights.",
          see: "CV lights, not CC: the resistor wants about 15 mA, under your 20 mA limit.",
        },
        {
          do: "Read the middle display: about 0.015, which is 15 mA. Remember the number.",
          why: "The supply measures every milliamp it sends out, so you don't need the meter for the total current.",
        },
        { ...outOff, why: "Switch off before you type the reading." },
      ],
    ],
    finish: [
      outOff,
      { do: "Unclip the red and black crocodile clips and lay them apart on the bench." },
      { do: "Pull the resistor and the four jumpers out and put them away." },
      { do: "Press POWER to switch the supply off." },
    ],
  },

  56: {
    big: "Current needs a closed loop; break it anywhere and current stops everywhere.",
    idea: "Voltage is a difference between two points, like the height between two stairs. Ground is the point you call 0 V, usually the supply's − post. Current, the amount of electricity flowing past a point each second, only moves around a closed loop. Break the loop anywhere and the current stops everywhere at once. Example: a 5 V supply, a 330 Ω resistor and a red LED. The LED's + leg sits about 1.9 V above ground, and about 9 mA goes round. Pull the wire from the LED back to −: the current stops, the resistor uses up no voltage, and the LED's + leg reads the full 5 V.",
    parts: [
      "330 Ω resistor (bands: orange, orange, brown)",
      "Red LED (the longer leg is +)",
      "Full-size breadboard",
      "4 short jumper wires: 2 red, 2 black",
    ],
    build: ledLoop,
    measure: [
      [
        outOn("The LED glows. The middle display shows about 0.009, which is 9 mA."),
        probe("black", "L-25", "Slide the black probe tip into hole L-25 on the blue rail and hold it there."),
        probe("red", "e15", "Slide the red probe tip into hole e15, the LED's + row."),
        { do: "Read the meter: about 1.9 V." },
      ],
      [
        { do: "Lift both probes away." },
        outOff,
        {
          do: "Pull the black jumper out of holes a20 and L-20.",
          why: "This opens the loop between the LED and ground.",
          add: [{ kind: "remove", pins: ["a20", "L-20"] }],
        },
        { do: "If OUT is dark, press it so it lights.", see: "The LED stays dark and the middle display reads 0.000: no loop, no current." },
        probe("black", "L-25", "Slide the black probe tip into hole L-25 again and hold it there."),
        probe("red", "e15", "Slide the red probe tip into hole e15 again."),
        { do: "Read the meter: about 5 V, the full supply voltage." },
      ],
    ],
    finish: finishPowered(true),
  },

  57: {
    big: "Every joined line on a schematic is one node, and one node is one breadboard row.",
    idea: "A schematic is a map of connections, not of where things sit. Every line joined by a dot is one node, a single connection point, and on the breadboard that becomes one row. Labels like 5V or GND join points without a drawn line, and every ground symbol is the same node. The LED symbol's triangle points from + (the anode) to − (the cathode, the bar). Example: a 5V label, R1 (330 Ω), an LED pointing down, a ground symbol. Three nodes: 5V, the R1–LED junction, and GND. On the board: row 10, row 15 and the blue rail. R1 takes about 3.1 V and the LED about 1.9 V. Together they add up to the 5 V supply.",
    parts: [
      "330 Ω resistor, R1 (bands: orange, orange, brown)",
      "Red LED (the longer leg is +)",
      "Full-size breadboard",
      "4 short jumper wires: 2 red, 2 black",
      "Paper and a pen",
    ],
    build: [
      {
        do: "On paper, draw three boxes and label them 5V, middle and GND.",
        why: "Each box is one node of the schematic.",
      },
      { do: "Under them write row 10, row 15 and blue rail." },
      ...ledLoop,
    ],
    measure: [
      [
        outOn("The LED glows."),
        probe("red", "e10", "Slide the red probe tip into hole e10, the 5V row."),
        probe("black", "e15", "Slide the black probe tip into hole e15, the middle row."),
        {
          do: "Read the meter: about 3.1 V across R1.",
          see: "A minus sign means the probes are swapped.",
        },
      ],
      [
        { do: "Lift both probes away." },
        probe("red", "e15", "Slide the red probe tip into hole e15, the middle row."),
        probe("black", "L-25", "Slide the black probe tip into hole L-25 on the blue rail, the GND node."),
        {
          do: "Read the meter: about 1.9 V across the LED.",
          see: "3.1 V plus 1.9 V is 5.0 V, the supply voltage.",
        },
      ],
    ],
    finish: finishPowered(true),
  },

  58: {
    big: "Series resistances add; parallel parts together read less than the smallest one.",
    idea: "Series parts sit end to end in one path. The same current goes through each, and their resistances add. Parallel parts are joined at both ends. Each gets the same voltage and its own current, so together they let more through and read less than the smallest one. A short is a path of almost zero resistance across something: almost all the current takes it, and the part beside it gets almost none. A 330 Ω and a 470 Ω end to end read about 800 Ω. Side by side they read about 194 Ω, less than 330 Ω. A stray jumper across the supply rails is a short: the supply goes straight to its current limit.",
    parts: [
      "330 Ω resistor (bands: orange, orange, brown)",
      "470 Ω resistor (bands: yellow, violet, brown)",
      "Full-size breadboard",
    ],
    build: [
      { do: "Check nothing is connected to the breadboard: no supply in this lesson." },
      r330,
      {
        do: "Put the 470 Ω resistor (yellow, violet, brown) from hole d15 to hole d20.",
        why: "The two share only row 15: end to end, that is series.",
        add: [{ kind: "resistor", from: "d15", to: "d20", ohms: 470 }],
      },
    ],
    measure: [
      [
        probe("red", "e10", "Push one probe tip into hole e10."),
        probe("black", "e20", "Push the other probe tip into hole e20."),
        { do: "Read the meter: about 800 Ω." },
      ],
      [
        { do: "Lift both probes away." },
        {
          do: "Pull the 470 Ω out of holes d15 and d20.",
          add: [{ kind: "remove", pins: ["d15", "d20"] }],
        },
        {
          do: "Put the 470 Ω from hole d10 to hole d15.",
          why: "Now both resistors join row 10 to row 15: side by side, parallel.",
          add: [{ kind: "resistor", from: "d10", to: "d15", ohms: 470 }],
        },
        probe("red", "e10", "Push one probe tip into hole e10."),
        probe("black", "e15", "Push the other probe tip into hole e15."),
        { do: "Read the meter: about 194 Ω, less than the 330 Ω alone." },
      ],
    ],
    finish: [{ do: "Pull both resistors out and put them back in their bags." }, meterOff],
  },

  59: {
    big: "An LED can't limit its own current, so it always gets a series resistor.",
    idea: "An LED takes a nearly fixed voltage: about 2 V for red, 3 V for blue or white. Beyond that it barely resists, so it can't limit its own current. A series resistor sets the current from the voltage left over. An LED wants about 5–15 mA; modern ones are bright at 2–5 mA. Pick 330 Ω to 1 kΩ at 5 V, 220 Ω to 1 kΩ at 3.3 V. At 5 V, a red LED takes about 1.9 V, leaving 3.1 V for the resistor. Through 330 Ω that is about 9 mA; through 470 Ω, about 6.6 mA. An AI dividing the full 5 V by 330 Ω gets 15 mA: it forgot the LED's share.",
    parts: [
      "330 Ω resistor (bands: orange, orange, brown)",
      "470 Ω resistor (bands: yellow, violet, brown)",
      "Red LED (the longer leg is +)",
      "Full-size breadboard",
      "4 short jumper wires: 2 red, 2 black",
    ],
    build: [
      ...ledLoop.slice(0, -2),
      { ...led, why: "The long leg is +. Never put an LED straight across a supply: keep its resistor in." },
      row20ToGround,
    ],
    measure: [
      [
        outOn("The LED glows and CV stays lit."),
        { do: "Read the middle display: about 0.009, which is 9 mA." },
      ],
      [
        outOff,
        {
          do: "Pull the 330 Ω out of holes c10 and c15.",
          add: [{ kind: "remove", pins: ["c10", "c15"] }],
        },
        {
          do: "Put the 470 Ω resistor (yellow, violet, brown) from hole c10 to hole c15.",
          add: [{ kind: "resistor", from: "c10", to: "c15", ohms: 470 }],
        },
        outOn("The LED glows a little dimmer."),
        { do: "Read the middle display: about 0.006 or 0.007, which is about 6.5 mA, lower than before." },
      ],
    ],
    finish: finishPowered(false),
  },

  60: {
    big: "Watts are volts times amps, and in a resistor it all becomes heat. Stay under half the rating.",
    idea: "Watts measure power: volts across a part times amps through it. In a resistor, all of it turns into heat. Small through-hole resistors are rated 0.25 W. Run any part at under half its rating so it stays cool. The same rule explains hot regulators, warm wires and melted connectors. Example: 5 V across 330 Ω gives about 15 mA, so 5 V × 0.015 A is about 0.075 W, a third of the 0.25 W rating. Cool. At 7 V it is about 21 mA and 0.15 W. Only 1.4 times the volts gave twice the heat, now past the half-rating rule.",
    parts: [
      "330 Ω resistor (bands: orange, orange, brown)",
      "Full-size breadboard",
      "4 short jumper wires: 2 red, 2 black",
    ],
    build: [
      ...rails,
      railToRow10,
      r330,
      {
        do: "Put a black jumper from hole a15 to hole L-15 on the blue rail.",
        why: "Now the resistor sits straight between + and −.",
        add: [{ kind: "jumper", from: "a15", to: "L-15", color: "black" }],
      },
    ],
    measure: [
      [
        { ...outOn(), why: "Don't touch the resistor while it is powered." },
        {
          do: "Look at the bottom display: about 0.07 or 0.08.",
          why: "That is the watts the resistor turns into heat.",
        },
        { do: "Read the middle display: about 0.015, which is 15 mA." },
      ],
      [
        outOff,
        {
          do: "Press V-COARSE until the digit just before the dot blinks. Turn it clockwise to 7, then wait 3 seconds.",
          why: "With OUT off, the top display shows the voltage you are setting.",
        },
        outOn(),
        { do: "Look at the bottom display: about 0.15, twice the heat." },
        { do: "Read the middle display: about 0.021, which is 21 mA. Then press OUT so it goes dark." },
      ],
    ],
    finish: [
      { do: "Check OUT is dark.", why: "Switch it off as soon as you have the reading: the resistor is running warm." },
      ...finishPowered(false).slice(1),
    ],
  },

  61: {
    big: "A divider turns a changing resistance into a changing voltage, for signals only.",
    idea: "Two resistors in series split the voltage by their ratio. The middle point sits closer to the end with the smaller resistor. A potentiometer, or pot, is a divider with a slider you turn. A photoresistor or thermistor changes resistance with light or heat. In a divider, the middle voltage follows it, so a board can read it. A divider is for signals only: draw current from its middle and the voltage sags. Photoresistor on top, pot below, 5 V across both. In room light the photoresistor is a few kΩ. Set the pot to match and the middle reads about 2.5 V. Cover it: it rises to hundreds of kΩ and the middle falls toward 0 V.",
    parts: [
      "Photoresistor (a small disc with a wavy line on its face, two legs)",
      "Blue potentiometer marked 103, which means 10 kΩ (three legs)",
      "Full-size breadboard",
      "5 short jumper wires: 2 red, 2 black, 1 yellow",
    ],
    build: [
      ...rails,
      railToRow10,
      {
        do: "Put the photoresistor's legs in holes c10 and c15. Either way round is fine.",
        why: "It is the top half of the divider.",
        add: [{ kind: "part", label: "photoresistor", pins: ["c10", "c15"] }],
      },
      {
        do: "Put the pot's three legs in holes c20, c21 and c22.",
        why: "The middle leg, the wiper, is the slider.",
        add: [{ kind: "pot", a: "c20", wiper: "c21", b: "c22", label: "10 kΩ" }],
      },
      {
        do: "Put a yellow jumper from hole a15 to hole a20.",
        why: "This joins the photoresistor's bottom end to one end leg of the pot.",
        add: [{ kind: "jumper", from: "a15", to: "a20", color: "yellow" }],
      },
      {
        do: "Put a black jumper from hole a21 to hole L-21 on the blue rail.",
        why: "The pot's middle leg goes to ground.",
        add: [{ kind: "jumper", from: "a21", to: "L-21", color: "black" }],
      },
    ],
    measure: [
      [
        outOn(),
        {
          do: "Hold both probes in your right hand like chopsticks: black tip in hole L-15, red tip in hole e15.",
          why: "That leaves your left hand free for the knob.",
          add: [
            { kind: "probe", lead: "black", pin: "L-15" },
            { kind: "probe", lead: "red", pin: "e15" },
          ],
        },
        { do: "Turn the pot's knob slowly with your left hand. Stop when the meter shows about 2.5 V." },
        { do: "Read the meter: about 2.5 V. Anything from 1 to 4 V is fine." },
      ],
      [
        { do: "Keep both probes where they are." },
        { do: "Cup a finger of your left hand tightly over the photoresistor." },
        { do: "Read the meter: lower than before, falling toward 0 V." },
      ],
    ],
    finish: finishPowered(true),
  },

  62: {
    big: "Two power sources that share a signal or a load must share one ground.",
    idea: "Each supply measures its voltage from its own − terminal. Current that leaves one supply must come back to that same supply. So when a board on USB reads a sensor on the bench supply, or drives a motor on its own power, join the two grounds. Without that, the signal has no shared zero and the current has no way home. Join grounds only: never join two + outputs. Example: the bench supply's + feeds 330 Ω and a red LED. The LED's − goes to the ESP32's GND, not the supply's −. The LED stays dark. Add one jumper from the supply's − to the ESP32's GND: about 9 mA goes round and the LED lights.",
    parts: [
      "ESP32 board and its USB cable",
      "330 Ω resistor (bands: orange, orange, brown)",
      "Red LED (the longer leg is +)",
      "Full-size breadboard",
      "1 male-to-female jumper (a pin at one end, a socket at the other)",
      "4 short jumper wires: 2 red, 2 black",
    ],
    build: [
      {
        do: "Check the ESP32's USB cable is unplugged.",
        why: "Unplug USB before you move any wire.",
      },
      {
        do: "Lay the ESP32 board upside down on the mat beside the breadboard, pins pointing up.",
        why: "A jumper's socket end can then slide onto a pin.",
      },
      ...redClip,
      {
        ...blackJumper,
        why: "Lay the black clip at the far edge of the mat, away from the ESP32: the supply's ground stays disconnected for now, and a loose clip must not touch a pin.",
      },
      railToRow10,
      r330,
      led,
      { do: "Push the male end of the male-to-female jumper into hole a20." },
      {
        do: "Find a pin printed GND on the ESP32. Push the jumper's socket end onto it.",
        why: "The LED's − now goes to the ESP32's ground, not the supply's.",
      },
      {
        do: "Plug the USB cable into the ESP32 and into your computer.",
        why: "Never let the red clip or the red rail touch any ESP32 pin.",
      },
    ],
    measure: [
      [
        { do: "If OUT is dark, press it so it lights.", see: "The LED stays dark." },
        probe("red", "e15", "Slide the red probe tip into hole e15, the LED's + row."),
        probe("black", "e20", "Slide the black probe tip into hole e20, the LED's − row."),
        { do: "Read the meter: near 0 V." },
      ],
      [
        { do: "Lift both probes away." },
        outOff,
        { do: "Unplug the USB cable from the ESP32." },
        {
          do: "Put a black jumper from hole b20 to hole L-20 on the blue rail.",
          add: [{ kind: "jumper", from: "b20", to: "L-20", color: "black" }],
        },
        {
          do: "Clip the black crocodile clip onto the black jumper standing in hole L-1.",
          why: "Now the supply's − and the ESP32's GND are joined: one shared ground.",
          add: [{ kind: "clip", lead: "black", pin: "L-1" }],
        },
        { do: "Plug the USB cable back into the ESP32." },
        { do: "If OUT is dark, press it so it lights.", see: "The LED lights. The middle display shows about 0.009." },
        probe("red", "e15", "Slide the red probe tip into hole e15."),
        probe("black", "e20", "Slide the black probe tip into hole e20."),
        { do: "Read the meter: about 1.9 V." },
      ],
    ],
    finish: [
      { ...outOff, why: "Never unclip or move a wire with OUT on." },
      { do: "Unplug the USB cable from the ESP32." },
      { do: "Unclip the red and black crocodile clips and lay them apart on the bench." },
      { do: "Pull the jumper's socket off the ESP32's GND pin." },
      { do: "Pull every part and jumper out of the breadboard and put them away." },
      meterOff,
      { do: "Press POWER to switch the supply off." },
    ],
  },

  63: {
    big: "The five holes of a strip are one node; a part's legs must land in different strips.",
    idea: "Each numbered row has two strips of 5 holes, one each side of the middle gap, the trench. A strip's five holes are joined by hidden metal: one node, one connection point. Two legs of one part in the same strip are shorted together. The long rails along the edges carry + and −, and on many full-size boards they stop halfway. Chips, modules and buttons sit across the trench so each leg gets its own strip. A 330 Ω resistor from e10 to e14 spans two strips, so current must pass through it. From a10 to e10, both ends sit in one strip: the metal bypasses it, and the LED after it gets whatever the supply allows.",
    parts: [
      "Full-size breadboard, empty",
      "2 male jumper wires",
      "4-leg push button",
    ],
    build: [
      { do: "Clear the breadboard: no parts, no wires, and no power anywhere near it." },
      { do: "Touch the probe tips together to test it.", see: "It beeps and shows near 0." },
      { do: "Push one end of a jumper into hole a10. Leave the other end free." },
      { do: "Push one end of the second jumper into hole e10. Leave the other end free." },
    ],
    measure: [
      [
        probe("red", "a10", "Touch one probe tip to the free metal end of the a10 jumper."),
        {
          do: "Touch the other probe tip to the free metal end of the e10 jumper.",
          why: "A probe tip may go into a hole only if it slides in easily. Never force one: a fat tip bends the metal clips inside. Then touch a jumper or a leg instead.",
          add: [{ kind: "probe", lead: "black", pin: "e10" }],
        },
        { do: "Read the meter: near 0 Ω, and it beeps." },
      ],
      [
        { do: "Move the second jumper's end from hole e10 to hole f10, across the trench." },
        probe("red", "a10", "Touch one probe tip to the free end of the a10 jumper."),
        probe("black", "f10", "Touch the other probe tip to the free end of the f10 jumper."),
        { do: "Read the meter: OL, and no beep." },
      ],
    ],
    finish: [
      { do: "Move one jumper into the left red rail's first hole, and the other into its last hole at the far end." },
      {
        do: "Touch the probes to the two free ends.",
        see: "A beep means the rail runs the whole length. OL means it is split.",
      },
      {
        do: "If it read OL, probe pairs of nearby rail holes around the middle until a pair reads OL. Mark that gap.",
        why: "Whenever you use both halves of a split rail, add a jumper across the gap.",
      },
      { do: "Pull both jumpers out." },
      {
        do: "Push the button across the trench: two legs in holes e20 and e22, the other two in f20 and f22.",
        add: [{ kind: "button", rowA: 20, rowB: 22 }],
      },
      {
        do: "Hold both probes in one hand like chopsticks, tips in holes d20 and d22.",
        see: "OL at rest: these legs are switched.",
        add: [
          { kind: "probe", lead: "red", pin: "d20" },
          { kind: "probe", lead: "black", pin: "d22" },
        ],
      },
      {
        do: "Press the button with your other hand.",
        see: "It beeps only while pressed. If it beeped at rest, turn the button a quarter turn and test again.",
      },
      { do: "Pull the button out and put everything away." },
      meterOff,
    ],
  },

  64: {
    big: "A good connection reads a fraction of an ohm and stays there when you wiggle it.",
    idea: "Every connection is two pieces of metal pressed together. Pressed well, it measures a fraction of an ohm. Loose, it adds resistance, or opens when the wire moves. Solid wire, one thick strand, suits breadboards. Stranded wire, many thin strands, suits anything that bends or moves. More amps need thicker wire and a clamped or locking connector. A good jumper reads under 1 Ω and stays there while you wiggle it. A loose crimp of 1 Ω carrying 2 A turns 4 W into heat, enough to melt its plastic housing. These are unpowered checks only. Never connect or charge the small lithium pouch battery.",
    parts: [
      "Female-to-female jumpers (sockets at both ends), 6 of them",
      "2 male jumpers (pins at the ends)",
      "Flush cutters",
      "Optional: a screw-terminal adapter and a piece of stranded wire",
    ],
    build: [
      { do: "Check nothing on your bench is powered." },
      {
        do: "Touch the probe tips together and note the number, about 0.2 Ω.",
        why: "That is your leads' own resistance; take it off every reading.",
      },
      { do: "Pick a female-to-female jumper. Push one end of a male jumper into each of its sockets." },
    ],
    measure: [
      [
        { do: "Pinch the red probe tip against one male jumper's free pin with your left thumb and finger." },
        { do: "Pinch the black probe tip against the other male jumper's free pin with your right hand." },
        { do: "Keep pinching and flex each socket end back and forth by moving your hands. Watch the screen." },
        { do: "Read the highest number the screen showed: under 2 Ω." },
      ],
      [
        { do: "Move the two male jumpers into the sockets of the next female-to-female jumper." },
        { do: "Test it the same way, flexing both socket ends. Note the highest number." },
        { do: "Repeat for four more jumpers, five in all." },
        { do: "Read the highest number from all five: under 2 Ω." },
      ],
    ],
    finish: [
      {
        do: "Cut any jumper that jumped or showed OL in half, and bin both halves.",
        why: "Cut, it can never sneak back into a build.",
      },
      { do: "Optional, with a screw-terminal adapter: strip 6 mm of insulation off a stranded wire." },
      { do: "Twist the bare strands tight between your fingers.", why: "Don't tin them with solder for a screw terminal." },
      { do: "Push the strands fully into the terminal and turn the screw clockwise until tight." },
      { do: "Tug the wire hard.", see: "It must not move. If it slides out, the screw held insulation: strip, twist and redo." },
      meterOff,
    ],
  },

  65: {
    big: "A clean, tinned tip at the right temperature moves heat best.",
    idea: "The iron's job is to move heat into the joint, and a clean tip coated in solder, a tinned tip, moves heat best. Leaded solder melts at about 183 °C, lead-free at about 217–227 °C, so they need different settings. Leaded 63/37 or 60/40: start at 330 °C (about 625 °F). Lead-free SAC305 or Sn99.3Cu0.7: start at 360 °C (680 °F). If a joint takes longer than about 3 s to wet, to flow onto the metal, try a bigger chisel tip before raising the heat. The smoke is burning flux, which irritates lungs, so keep it out of your face. Lead reaches you from your hands, not the air.",
    parts: [
      "X-Tronic soldering station and iron",
      "Solder spool",
      "Brass wool, or a sponge",
      "Safety glasses",
      "A small fan",
      "EPLZON solderable board",
      "Meter with its probes",
    ],
    build: [
      { do: "Clear paper, cloth and anything that burns off the bench. Move food and drinks away." },
      { do: "Put on your safety glasses.", why: "Clipped legs and spitting flux fly." },
      {
        do: "Set the fan to blow across the bench, away from your face, or work beside an open window.",
        why: "The smoke is burning flux, which irritates lungs.",
      },
      {
        do: "Read the label on the solder spool.",
        see: "Sn63Pb37, 60/40 or Pb means leaded. SAC305, Sn99, Cu0.7 or lead-free means lead-free.",
      },
      { do: "With the station still off and cold, fit a chisel tip about 2 mm wide, if your kit has one." },
      {
        do: "Check the iron sits steady in its stand and the cord can't snag on anything.",
        why: "If the iron ever falls, step back and let it drop. Never catch it.",
      },
      { do: "Wet the sponge and squeeze it out until damp, not soaking, if you use a sponge." },
      heat,
      { do: "Wait until the display stops climbing and holds your number." },
      { do: "Wipe the tip across the brass wool or the damp sponge." },
      {
        do: "Right away, touch the solder to the tip's flat face.",
        see: "It melts in under a second and coats the tip shiny.",
      },
      { do: "Park the iron in its stand with a small blob of solder on the tip, and leave it there." },
      { do: "Turn the EPLZON board copper side up. Find row 10's five holes, a to e: one strip.", why: "The letters and numbers are printed on the other side. Count holes from the same edge you used when you looked at the front." },
    ],
    measure: [
      [
        probe("red", "a10", "Touch one probe tip to the copper pad of hole a10."),
        probe("black", "e10", "Touch the other probe tip to the pad of hole e10, in the same strip."),
        { do: "Read the meter: near 0 Ω, and it beeps." },
      ],
      [
        { do: "Keep the first tip on pad a10." },
        probe("black", "a11", "Move the other tip to the pad of hole a11, in the next strip."),
        { do: "Read the meter: OL, and no beep." },
      ],
    ],
    finish: solderFinish,
  },

  66: {
    big: "Heat pad and lead together, feed solder into the joint, and hold still while it sets.",
    idea: "Heat the pad (the copper ring around the hole) and the lead (the part's leg) together. Then feed solder into the joint where they meet, not onto the iron. Molten solder runs toward the hottest metal, so a hot joint pulls it in. The flux in the solder only works for a second or two, so each joint takes 2–4 s. Nothing moves until the solder sets. Tip on pad and lead for 1 s, feed a few mm of solder for 1 s, lift the solder, then the iron. You get a small volcano-shaped cone showing the lead's outline. A good joint adds well under 1 Ω; a bad one adds ohms or opens when bent.",
    parts: [
      "Soldering station, solder, brass wool",
      "Safety glasses and fan",
      "Flush cutters",
      "EPLZON solderable board",
      "330 Ω resistor, R1 (bands: orange, orange, brown)",
      "5 spare resistors of any value, for practice",
      "Meter with its probes",
    ],
    build: [
      glasses,
      heat,
      tin,
      { do: "Bend both legs of the 330 Ω resistor down, so the legs are four holes apart." },
      {
        do: "Push the legs through holes c10 and c14 from the printed side.",
        why: "Row 10 and row 14 are different strips, so current has to pass through the resistor.",
      },
      { do: "On the back, bend both legs outward a little so the resistor can't fall out." },
      { do: "Flip the board and lay it flat on the mat, legs up." },
      { do: "Touch the tip to the c10 pad and leg at the same time. Count one second." },
      { do: "Feed solder into the far side of the joint, where pad meets leg, not onto the tip." },
      {
        do: "Stop feeding when the pad is covered and the solder forms a small cone.",
        see: "A cone like a little volcano, with the leg's outline showing.",
      },
      { do: "Lift the solder away first, then the iron." },
      { do: "Hold the board still for 2 seconds while the joint sets.", why: "A joint that moves while setting turns crinkly and weak." },
      { do: "Solder the c14 leg the same way." },
      {
        do: "Trim each leg just above its cone, flat side of the cutters toward the board. Hold the leg so it can't fly.",
      },
      {
        do: "Solder the five spare resistors on the right half, columns f to j, rows 16 to 28.",
        why: "Kept away from rows 10 and 14, they can't change R1's reading.",
      },
      { do: "Park the iron in its stand. Compare all your joints under a bright light." },
    ],
    measure: [
      [
        probe("red", "a10", "Touch one probe tip to the pad of hole a10, away from R1."),
        probe("black", "a14", "Touch the other probe tip to the pad of hole a14."),
        { do: "Read the meter: about 330 Ω." },
      ],
      [
        {
          do: "Stand the board on its long edge, copper side facing you. Hold both probes in one hand like chopsticks, tips on the pads of holes a10 and a14.",
          why: "Standing up, the copper faces you and R1's body is free on the far side. Or ask a helper to press while you probe.",
          add: [
            { kind: "probe", lead: "red", pin: "a10" },
            { kind: "probe", lead: "black", pin: "a14" },
          ],
        },
        { do: "With your other hand, press R1's body gently sideways with a fingertip." },
        { do: "Read the meter: still about 330 Ω, and steady." },
      ],
    ],
    finish: solderFinish,
  },

  67: {
    big: "Headers go across the strips, one pin per strip; slide heat-shrink on before you solder.",
    idea: "On a strip board each strip is one node, one connection point. So a header, a row of pins, must lie across the strips with every pin in its own strip. Lay it along a strip and every pin is shorted together. Tack one end pin, straighten the header, then solder the rest. Wires get tinned, coated with a thin layer of solder, then joined. Heat-shrink is a tube that shrinks tight when heated; slide it on before soldering. A 6-pin header across six strips: each pin reads near 0 Ω to its own strip and OL to its neighbour. A splice of two hookup wires reads under 1 Ω end to end and survives a firm tug.",
    parts: [
      "Soldering station, solder, brass wool",
      "Safety glasses and fan",
      "EPLZON board from last lesson",
      "Pin header strip (a row of pins in black plastic)",
      "2 pieces of hookup wire, about 10 cm each",
      "Heat-shrink tube, about 2 cm",
      "Flush cutters, wire stripper if you have one, tape",
      "Meter with its probes",
    ],
    build: [
      glasses,
      heat,
      tin,
      { do: "Snap a 6-pin piece off the header strip with your fingers, or cut it with the cutters." },
      {
        do: "Push its short pins through holes c20 to c25 from the printed side, one pin per row.",
        why: "Each row is its own strip, so every pin gets its own node. Never lay a header along a row.",
      },
      { do: "Tape over the header's plastic so it sits square, then flip the board." },
      { do: "Solder only the end pin in c20." },
      {
        do: "Look from the side. If the header leans, reheat c20 and push the plastic straight.",
        why: "Push the plastic, never the hot pin.",
      },
      { do: "Solder the other end pin, c25, then the four pins between." },
      { do: "Park the iron in its stand and peel the tape off." },
      {
        do: "Strip 5 mm of insulation from both ends of each hookup wire.",
        why: "No stripper: score the insulation lightly with the cutters and pull it off without nicking strands.",
      },
      { do: "If the wire is stranded, twist each bare end tight." },
      {
        do: "Tin one end of each wire: heat the strands and feed a little solder until it soaks in.",
        why: "Stop before solder wicks up under the insulation, or the wire turns stiff.",
      },
      {
        do: "Slide the heat-shrink onto one wire and push it far from the tinned end.",
        why: "Once the ends are joined, it can't go on anymore.",
      },
      { do: "Tape both wires to the mat so the tinned ends lie side by side, overlapping about 5 mm." },
      { do: "Heat the overlap and add a little solder until the two ends join." },
      { do: "Let it cool, untape it, and tug the two wires apart firmly." },
      { do: "Slide the heat-shrink over the joint." },
      {
        do: "Shrink it with a heat gun, or turn it just above the iron's tip without touching.",
        see: "The tube shrinks tight around the joint. It is hot for a moment.",
      },
    ],
    measure: [
      [
        probe("red", "c20", "Touch one probe tip to the header pin in c20."),
        probe("black", "c21", "Touch the other probe tip to its neighbour, the pin in c21."),
        { do: "Read the meter: OL, and no beep." },
      ],
      [
        { do: "Tug the splice firmly once more." },
        { do: "Touch one probe tip to each wire's free bare end." },
        { do: "Read the meter: under 2 Ω." },
      ],
    ],
    finish: [
      { do: "Put the heat gun down on its stand or a heat-proof spot.", why: "Its nozzle stays hot for a while." },
      ...solderFinish,
    ],
  },

  68: {
    big: "Inspect every joint zoomed in, and remove solder with wick or a pump using short heat.",
    idea: "Inspect every joint in good light, zoomed in with your phone camera. Wick is copper braid that soaks up molten solder. A pump sucks a melted joint clear in one go. Copper pads are only glued to the board, so use flux and short heat, and never pull a lead that is still held. Tiny surface-mount (SMD) parts need a fine tip, flux and tweezers, or are better bought on a ready-made board. Example: a bridge, a blob joining two header pins, beeps. Lay clean wick on it, press the iron on the wick for 2–3 s, and lift both together. The pins read OL again, and each still beeps to its own strip.",
    parts: [
      "Soldering station, solder, brass wool",
      "Safety glasses and fan",
      "Solder wick (copper braid on a spool)",
      "Solder pump, if your kit has one",
      "Flux, if you have it",
      "Isopropyl alcohol and an old toothbrush",
      "Practice board from the last two lessons",
      "Meter with its probes",
    ],
    build: [
      glasses,
      heat,
      tin,
      {
        do: "Zoom in on every joint you have made with your phone camera, in good light.",
        see: "Look for balls, bridges, spikes, cracks, holes and pads left bare.",
      },
      { do: "Pick one practice resistor on the right half to remove." },
      { do: "With a pump: push its plunger down until it clicks." },
      { do: "Melt one of the resistor's joints, set the pump nozzle over it, lift the iron and press the button." },
      { do: "With wick instead: add a little fresh solder to the joint first, then wick it." },
      { do: "Clear the resistor's second joint the same way." },
      {
        do: "Wiggle the leg only once it moves freely. If it sticks, add fresh solder and clear it again.",
        why: "Pads are only glued on: stop if a pad starts to move.",
      },
      { do: "Pull the resistor out from the printed side." },
      { do: "Solder the same resistor back into the same two holes." },
      {
        do: "Press FUNC until Ω shows with no beep symbol. Touch one probe to a pad in each of the resistor's two strips.",
        see: "It reads its value again, as its colour bands say. Then press FUNC until the beep symbol is back.",
      },
      { do: "Melt a blob of solder across two neighbouring header pins, c20 and c21, on the back." },
      { do: "Touch the probes to pins c20 and c21.", see: "It beeps: the bridge is real." },
      { do: "Add a dab of flux to the bridge, if you have it." },
      { do: "Lay clean wick across the bridge. Hold it by the spool.", why: "Wick gets as hot as the iron within a second." },
      {
        do: "Press the iron's flat face on top of the wick for 2 to 3 seconds.",
        see: "The solder soaks into the wick and turns it silver.",
      },
      { do: "Lift wick and iron together.", why: "If the wick cools first, it sticks to the board." },
      { do: "Park the iron. Cut off the used, silvered end of the wick." },
    ],
    measure: [
      [
        probe("red", "c20", "Touch one probe tip to the pin in c20."),
        probe("black", "c21", "Touch the other probe tip to the pin in c21."),
        { do: "Read the meter: OL, and no beep." },
      ],
      [
        { do: "Touch one probe to pin c20 and the other to the pad of hole a20. Note the number." },
        { do: "Touch one probe to pin c21 and the other to the pad of hole a21. Note the number." },
        { do: "Read the higher of the two numbers: under 2 Ω." },
      ],
    ],
    finish: [
      { do: "Wipe the tip and melt fresh solder onto it." },
      { do: "Switch the station off and let the iron cool in its stand." },
      {
        do: "Only then, away from the iron, scrub sticky flux off with isopropyl alcohol and an old toothbrush.",
        why: "Isopropyl alcohol is flammable.",
      },
      meterOff,
      { do: "Wash your hands with soap.", why: "Lead reaches you from your hands, not the air." },
    ],
  },

  69: {
    big: "Plan every strip, check for shorts with the meter, then power it with a low limit.",
    idea: "Plan before you heat. Every node, every connection point, gets its own strip, and every leg lands in the right one. Check for shorts with the meter before power ever touches the board. A short is a path straight from + to −. Then power it from the bench supply with a low current limit, so a mistake shows as CC instead of smoke. Example: 5 V through 330 Ω and a red LED gives about 9 mA, with about 3 V across the resistor and 2 V across the LED. With a 20 mA limit, a short just puts the supply in CC and nothing burns.",
    parts: [
      "EPLZON mini board",
      "3-pin header strip",
      "330 Ω resistor, R1 (bands: orange, orange, brown)",
      "Red LED (the longer leg is +)",
      "4-leg push button",
      "Red and black hookup wire, heat-shrink tube",
      "2 male-to-female jumpers (a pin at one end, a socket at the other)",
      "Soldering station, solder, glasses, fan, cutters, tape",
      "Meter with its probes",
    ],
    build: [
      {
        do: "Leave the supply's two clips lying apart, well away from where the iron will be.",
        why: "You solder with the supply unclipped, and a hot iron melts lead insulation.",
      },
      {
        do: "Touch the probes to two of the button's legs at a time, trying every pair.",
        see: "A beep without pressing means those two legs are a joined pair. There are two such pairs.",
      },
      { do: "On paper, draw four boxes: − strip, + strip, button strip, LED strip." },
      {
        do: "Write rows under them, on the board's left half (holes a to e): − row 1, + row 3, button row 5, LED row 9.",
        why: "No mini-board letters? Count holes from the left edge as a, b, c, d, e.",
      },
      { do: "Pull the middle pin out of the 3-pin header with pliers, or snip it flush on both sides." },
      glasses,
      heat,
      tin,
      {
        do: "Push the header's two pins into holes a1 and a3 from the printed side.",
        why: "− in row 1, + in row 3: the empty row between keeps the two connections apart.",
      },
      { do: "Flip the board and solder both header pins. Flip it back." },
      {
        do: "Push the button in so one joined pair lands in holes b3 and e3, the other in b5 and e5.",
        why: "Pressing it joins row 3, the + strip, to row 5, the button strip.",
      },
      { do: "Flip the board and solder all four button legs. Flip it back." },
      { do: "Push R1's legs into holes a5 and a9.", why: "R1 runs from the button strip to the LED strip." },
      { do: "Solder both R1 legs on the back and trim them just above the cones." },
      { do: "Cut a red and a black hookup wire, each about 8 cm long." },
      { do: "Strip 5 mm from both ends of each wire and tin all four ends." },
      { do: "Slide a 2 cm piece of heat-shrink onto each wire, pushed far from the ends." },
      { do: "Tape the red wire's end alongside the LED's long leg and solder them together." },
      { do: "Solder the black wire's end to the LED's short leg the same way." },
      {
        do: "Slide each tube over its LED leg joint and shrink it.",
        why: "Now the two LED legs can't touch each other.",
      },
      { do: "Push the red wire's free end into hole c9 and solder it.", why: "Row 9 is the LED strip." },
      { do: "Push the black wire's free end into hole c1 and solder it.", why: "Row 1 is the − strip." },
      { do: "Zoom in on every joint with your phone camera, and wick away any bridge." },
      { do: "Tin the tip, switch the station off and leave the iron in its stand." },
      { do: "Check your paper plan against the board: no two boxes share a row." },
    ],
    measure: [
      [
        { do: "Check the supply's clips are still unclipped from the board." },
        { do: "Touch the probes to the − pin in a1 and the + pin in a3. Don't press the button." },
        {
          do: "Read the meter: OL, or well above 50 Ω.",
          see: "A beep means + touches −. Find it before any power.",
        },
      ],
      [
        { do: "Check OUT is dark." },
        { do: "Push a male-to-female jumper's socket end onto the + pin in a3." },
        { do: "Push the other jumper's socket end onto the − pin in a1." },
        { do: "Clip the red crocodile clip onto the + jumper's free pin end." },
        { do: "Clip the black crocodile clip onto the − jumper's free pin end.", why: "Keep the two clips from touching." },
        { do: "Turn the meter dial to ⎓V, the first stop after OFF." },
        {
          do: "If OUT is dark, press it so it lights. The CV letters light.",
          see: "LED dark, middle display 0.000: the button is open. CC lit instead means a short: press OUT off and inspect.",
        },
        { do: "Hold both probes in your right hand like chopsticks: red on R1's leg in a5, black on its leg in a9." },
        {
          do: "Hold the button down with your left thumb.",
          see: "The LED lights. The middle display shows about 0.009.",
        },
        { do: "Read the meter: about 3 V across R1." },
      ],
    ],
    finish: [
      { ...outOff, why: "OUT off before you unclip anything." },
      { do: "Unclip the red and black crocodile clips and lay them apart." },
      { do: "Pull both jumpers off the header pins." },
      meterOff,
      { do: "Press POWER to switch the supply off." },
      { do: "Wash your hands with soap.", why: "Lead reaches you from your hands, not the air." },
    ],
  },
};
