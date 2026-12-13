// Unit 8: building with AI. Brief it precisely, review its plan against a
// fixed pre-power checklist, prove the code in Wokwi, bring the build up one
// part at a time, and debug by sending measurements back. Know where its
// answers must never be trusted.
import type { Unit } from "./index.ts";
import * as L from "../sim/library.ts";
import { amps, burntKind, find, kick, removed } from "../sim/goals.ts";

// A board pin driving an LED. The "program" is a switch: closed means the
// sketch set the pin high. The pin is 3.3 V behind about 25 Ω.
const pinLed = () =>
  L.make(
    [
      ["p", 80, 80, "Inside the board"],
      ["g", 200, 80, "GPIO 4"],
      ["t", 320, 80, "Row 12"],
      ["out", 440, 80, "LED +"],
      ["low", 440, 300],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "pin",
        kind: "battery",
        a: "p",
        b: "gnd",
        volts: 3.3,
        internal: 25,
        label: "Pin driver 3.3 V",
      },
      {
        id: "prog",
        kind: "switch",
        a: "p",
        b: "g",
        closed: false,
        label: "Sketch: pin high",
      },
      { id: "jumper", kind: "wire", a: "g", b: "t", label: "Jumper" },
      { id: "r1", kind: "resistor", a: "t", b: "out", ohms: 330, label: "R1" },
      { id: "led", kind: "led", a: "out", b: "low" },
      { id: "ground", kind: "wire", a: "low", b: "gnd", label: "Ground wire" },
    ],
    { ground: "gnd", red: "g" },
  );

const USB =
  "Real power: board on USB. Unplug it before you move a wire, and keep the probe on one pin; a slipped probe can short two pins.";

export const u8: Unit = {
  title: "Building with AI",
  line: "Brief an AI precisely, catch its wiring mistakes before power, and debug with it using measurements.",
  scene: "module",
  skip: [
    [
      "An AI's plan: SG90 servo red wire to the ESP32's 3V3 pin, signal to GPIO 0. Which checks fail?",
      "Motor power and pin choice",
      "Signal levels and pull-ups",
      "Nothing; servos take 3.3 V",
      "A servo wants its own 5–6 V supply and can pull hundreds of mA. GPIO 0 is a strapping pin that decides how the board starts.",
    ],
    [
      "The AI drives a small DC motor straight from GPIO 18 'because it only needs 100 mA'. What do you change?",
      "Add a driver; a pin gives about 10 mA",
      "Nothing: 100 mA is fine for one pin",
      "Add a 1 kΩ resistor in series",
      "A GPIO should stay under about 10–12 mA. A motor needs a transistor or driver with its own supply, and a flyback path.",
    ],
    [
      "The AI's plan runs a 12 V LED strip through an IRFZ44N, gate on GPIO 5, strip ground on the 12 V adapter only. What is wrong?",
      "Non-logic-level MOSFET and no shared ground",
      "The gate needs a 5 V level shifter only",
      "Nothing, IRFZ44N is a common choice",
      "The IRFZ44N is specified at 10 V on the gate and barely opens at 3.3 V. And without a shared ground, the gate voltage has no reference.",
    ],
    [
      "Your sketch works perfectly in Wokwi. On the bench the board resets each time the motor starts. What do you conclude?",
      "A power problem Wokwi doesn't model",
      "A bug in the sketch that Wokwi hid",
      "A pin numbering mismatch on the board",
      "Wokwi checks code and pin logic. Sag, missing grounds and overloaded regulators only show on the real bench.",
    ],
    [
      "The LED stays dark. Which message gets the most useful answer from the AI?",
      "'GPIO 4 reads 3.29 V; the LED side of R1 reads 3.29 V'",
      "'The LED doesn't work at all, please fix the code'",
      "'I think the board is broken, what should I buy now?'",
      "Numbers at named points let it reason: equal voltages on both ends of R1 mean no current, so the LED is backwards or the loop is open.",
    ],
    [
      "The AI suggests an HC-05 module to add Bluetooth to your ESP32 project. What do you ask?",
      "Why not use the ESP32's built-in Bluetooth?",
      "Which HC-05 pins take 3.3 V logic levels?",
      "How many HC-05 modules the project needs",
      "The ESP32 already has Bluetooth; the S3 has Bluetooth LE. An add-on module is an outdated habit from older boards.",
    ],
  ],
  lessons: [
    {
      id: 87,
      lesson: {
        title: "Brief the AI",
        minutes: 30,
        pre: [86],
        kit: "ESP32 board on USB, breadboard, jumpers, meter, your AI chat open on the laptop",
        aim: "Write a brief that gives the AI your exact board, parts, pins and power, and get back a parts list, a wiring table and a measurement plan.",
        idea: "The AI only knows what you tell it, and it fills gaps with guesses that sound sure. A good brief names the exact board variant and every module by part number. It adds a pin map (which part on which pin) and a power map (what feeds what, at what voltage and current, and where the grounds join). Then ask for three things back: a BOM with part numbers, a wiring table you can check row by row, and a measurement plan that says what the meter should read at each step.",
        example:
          "'Board: ESP32-DevKitC V4, module ESP32-WROOM-32E, Arduino IDE 2, ESP32 core 3.x. Parts: HC-SR04 (5 V supply, Echo outputs 5 V), red LED with 330 Ω. Pins: Trig GPIO 4; Echo GPIO 18 through 2.2 kΩ, with 3.3 kΩ from GPIO 18 to GND; LED GPIO 19. Power: USB into the board; HC-SR04 VCC from the 5V pin, about 15 mA; all grounds joined at the board's GND. Reply with a BOM, a wiring table (from, to, wire colour) and what I should measure before and after first power.'",
        later:
          "Keep the brief as a file and paste it at the top of every new chat; update it whenever a wire moves. Most AI wiring mistakes start as a line missing from the power map.",
        predict:
          "With only USB plugged in, what will the 3V3 pin and the 5V pin read?",
        setup:
          "Unplug USB. Read the metal can on your board: it names the module, such as ESP32-WROOM-32E or ESP32-S3-WROOM-1. Read the board's silkscreen and the seller's listing for the board name, such as DevKitC V4. Find that exact board's pinout image and save it. Write your brief in five parts: board, parts by part number, pin map, power map, and the three things you want back. Plug in USB. Measure the two power pins so the power map holds real numbers.",
        readings: [
          [
            "3V3 pin",
            "Dial on ⎓V. Black on a GND pin, red on the 3V3 pin. Keep the tip on that one pin.",
            "About 3.3 V",
            "3.2..3.4",
            ["V", "mV"],
          ],
          [
            "5V pin",
            "Black on GND, red on the pin marked 5V or VIN.",
            "About 4.7–5.1 V",
            "4.4..5.3",
            ["V", "mV"],
          ],
        ],
        fix: "3V3 reads 0 V: wrong pin, or the board isn't powered; check its power LED. 5V reads about 4.5–4.7 V: normal on boards with a protection diode after USB; write that number in the power map. Can't find the module name: photograph the board and ask the AI to identify it, then confirm against the maker's or seller's pinout before trusting any pin it names.",
        apply:
          "No brief, no wiring: board variant, part numbers, pin map, power map, then ask for a BOM, a wiring table and a measurement plan.",
        quiz: [
          [
            "You ask: 'wire an ultrasonic sensor to my ESP32'. The AI picks GPIO 23. Your board is an S3. What went wrong first?",
            "Your brief never named the exact board",
            "The AI is broken; switch to another model",
            "Ultrasonic sensors only work on GPIO 23",
            "GPIO 23 exists on a classic ESP32, not on an S3. Name the exact board and the AI can choose pins that exist.",
          ],
          [
            "Your brief says 'servo on GPIO 5' and nothing about power. The AI powers the servo from 3V3. Which brief line would have stopped that?",
            "Power map: servo on its own 5 V supply, grounds joined",
            "Pin map: servo moved to a different GPIO number",
            "A request for shorter code with more comments",
            "The power map says what feeds what. Without it, the AI picks the nearest pin that looks like power.",
          ],
        ],
        powered: true,
        dial: "dcv",
        video: [
          {
            id: "UpwsQrc2Jls",
            title: "ChatGPT with Arduino and ESP32 | C++ and MicroPython coding",
            channel: "DroneBot Workshop",
            start: 991,
            end: 1872,
          },
        ],
        notice: [
          "At 16:41 his prompt names the board and every pin (LED on pin 9, pot on A0, PWM), and the code works first time.",
          "At 20:26 he asked for PWM on pin 13, which can't do it: once the AI quietly moved to pin 9, later it wrote pin-13 code that couldn't work. The same prompt can give different answers, so check pins against the pinout.",
          'At 22:01 he says it plainly: the results aren\'t necessarily accurate, check them yourself. Ignore his claim that it "learned" from others.',
          "At 29:22 the button only works when held; he reads the code and finds the 2-second sensor delay blocking it.",
        ],
        sim: {
          tool: "Wokwi",
          url: "https://wokwi.com/projects/new/esp32",
          task: "Ask the AI for a Wokwi diagram.json and sketch from your brief, using Wokwi's ESP32 board, an HC-SR04 and an LED. Paste the JSON into the diagram.json tab and the code into sketch.ino, then press play. Check each wire in the drawing against your pin map, row by row. Wokwi will not warn about the 5 V Echo; only your power map does.",
        },
      },
      card: {
        scene: "module",
        see: "The AI can only be as right as your brief. Name the exact board and part numbers, then give a pin map and a power map with voltages, currents and where the grounds join. Ask for a BOM, a wiring table and a measurement plan you can check line by line.",
        play: {
          build: () => L.twoSupplies(false),
          text: "The AI's plan used two supplies and never said where the grounds join. Make the LED work.",
          goals: [
            {
              text: "Join the grounds: the LED lights",
              test: (b) => !removed(b, "share") && amps(b, "led") > 0.002,
            },
            {
              text: "Grounds joined, open Board A's pin: now the pin controls the LED",
              test: (b) =>
                !removed(b, "share") &&
                !find(b, "sw")?.closed &&
                amps(b, "led") < 1e-5,
            },
          ],
        },
        safety: USB,
        check: ["seed-36", "seed-37"],
      },
    },
    {
      id: 88,
      lesson: {
        title: "Review the AI's plan",
        minutes: 30,
        pre: [87],
        kit: "ESP32 board (USB unplugged), HC-SR04, 2.2 kΩ and 3.3 kΩ resistors, breadboard, jumpers, meter",
        aim: "Run any AI wiring plan through a pre-power checklist and catch the classic mistakes before they burn a part.",
        idea: "Read the AI's plan like a stranger's pull request: assume there is a bug. Most AI wiring bugs are power bugs that look fine on paper and burn parts at first power. A fixed ten-point checklist catches them in minutes, and two meter checks confirm the build matches the plan before USB goes in.",
        example:
          "The AI's plan: 'SG90 servo red to 3V3, signal to GPIO 0. HC-SR04 Echo to GPIO 4. 12 V LED strip through an IRFZ44N, gate on GPIO 5, strip ground to the 12 V adapter.' Five checks fail: the servo on 3V3 (motor power) and on GPIO 0 (pin choice), the 5 V Echo straight into a pin (levels), the IRFZ44N, which needs about 10 V on its gate (MOSFET), and a strip ground never joined to the board (ground).",
        later:
          "When a check fails, send the AI the check's name and your exact parts, and ask for a corrected wiring table. Then run all ten checks again on the new plan.",
        predict:
          "The AI's plan puts an SG90 servo on the 3V3 pin. Which check fails, and what will you see when it moves?",
        setup:
          "Unplug USB. Run the ten checks above on any plan before you build it. Now build the safe version: HC-SR04 VCC to the 5V pin, GND to GND, Trig to GPIO 4. Join Echo to a free row through 2.2 kΩ, and put 3.3 kΩ from that row to GND. Leave that row unconnected to any GPIO for now. Turn the dial to Ω and take both readings before USB goes in.",
        readings: [
          [
            "5V to GND",
            "USB unplugged. Red on the board's 5V pin, black on GND. Let the reading settle.",
            "Not a short: over 50 Ω, often kΩ and climbing",
            "notshort",
            ["Ω", "kΩ", "MΩ", "OL"],
          ],
          [
            "Sensor GND to board GND",
            "Red on the HC-SR04's GND pin, black on a board GND pin. After this reading, test the divider: unplug USB, move the 2.2 kΩ's top leg from the Echo row to the 5V row, plug in USB, and check the divider's middle reads about 3.0 V on ⎓V, under 3.3 V. Unplug and move the leg back. Only then may the middle row go to GPIO 18.",
            "Under 2 Ω",
            "low",
            ["Ω", "kΩ", "OL"],
          ],
        ],
        fix: "5V to GND reads near 0 Ω: a jumper bridges 5V and GND, or a module sits backwards; find it before USB. Ground reads OL: the sensor's GND jumper is in the wrong row, or the ground rail is split. A plan that fails a check on paper: don't patch it by hand; get a corrected wiring table and check it again.",
        apply:
          "Ten checks on paper, two meter checks on the build, then power. Every time, even when the AI sounds sure.",
        quiz: [
          [
            "The AI's plan wires a bare 5 V relay coil between GPIO 18 and GND, 'no extra parts needed'. Which checks fail?",
            "Pin current and flyback: add a driver and diode",
            "None: small relays hang fine on any GPIO",
            "Levels only: add a resistor divider on it",
            "A bare 5 V coil draws about 70 mA and kicks back at switch-off. A transistor carries the coil current and a diode catches the kick.",
          ],
          [
            "The plan feeds 30 WS2812 LEDs from the 3V3 pin and puts a bare I2C sensor chip on SDA and SCL with no resistors. What fails?",
            "Regulator load and pull-ups",
            "Nothing; both are 3.3 V parts",
            "Only the signal levels",
            "30 RGB LEDs can draw well over 1 A at full white, far past the board's regulator. A bare I2C chip needs pull-ups; most breakout boards include them.",
          ],
        ],
        checklist: [
          [
            "Before the checks",
            [
              "Parts list: every part has an exact part number, its 3.3 V or 5 V version, a pinout photo and a current rating.",
            ],
          ],
          [
            "Power",
            [
              "Ground: every supply, board and module shares one ground.",
              "Motor power: servos and motors run from their own 5–6 V supply, never the 3V3 pin.",
              "Regulator load: add up each rail's current. A dev board's 3.3 V regulator has only a few hundred mA to spare beyond the ESP32.",
              "First power: a current-limited supply, or USB with your hand near the plug, and one new part at a time.",
            ],
          ],
          [
            "Pins",
            [
              "Levels: no signal above 3.3 V reaches an ESP32 pin. A 5 V output gets a divider or a level shifter.",
              "Pin current: a GPIO drives only an LED-sized load, about 10 mA. Motors, coils and servos go through a driver.",
              "Pin choice: nothing pulls a strapping pin at boot (classic 0, 2, 5, 12, 15; S3 0, 3, 45, 46). Flash pins stay free (classic 6–11; S3 26–32, and 33–37 on octal-PSRAM boards). Input-only pins (classic 34–39) never drive. Serial and USB pins stay free (classic 1 and 3; S3 19, 20, 43, 44). Analog inputs use ADC1 if Wi-Fi is on. A load must stay safe while pins float during boot.",
              "Pull-ups: I2C SDA and SCL have pull-ups to 3.3 V, on the module or added, about 4.7 kΩ.",
            ],
          ],
          [
            "Loads",
            [
              "Flyback: a relay coil, solenoid or one-way motor on a single transistor has a diode across it. H-bridge drivers handle this themselves.",
              "MOSFET: one driven from a 3.3 V pin is logic-level, with RDS(on) listed at VGS 2.5 V.",
            ],
          ],
        ],
        dial: "ohm",
        video: [
          {
            id: "PGfUa-MAhRQ",
            title: "Why You Shouldn't Use ChatGPT for PCB Design",
            channel: "Lazy Robotist",
            start: 264,
            end: 426,
          },
        ],
        notice: [
          "At 4:44 the board is dead at first power; at 5:00 his meter finds the 1.1 V core pin at almost 2 V.",
          'At 5:16 he asked ChatGPT whether the chip\'s power pins were joined inside, got a confident "yes", and built on it without checking the datasheet.',
          "At 5:32 a Raspberry Pi Pico shows the real design: a capacitor right beside every power pin. A reference design is what you check the AI against.",
          "At 6:51: check power pins first, then signals, and check more than once before anything gets power.",
        ],
      },
      card: {
        scene: "kick",
        see: "AI plans fail in the same few places: levels, pin current, grounds, flyback diodes, pin choice, motor power, MOSFET type, pull-ups and regulator load. Ten checks on paper and two meter checks on the build catch them before power.",
        play: {
          build: L.motorDriver,
          text: "Wire it as the AI drew it, then break it the ways AI plans do.",
          goals: [
            {
              text: "Use the GPIO to switch battery power to the motor through the MOSFET",
              test: (b) => amps(b, "motor") > 0.1,
            },
            {
              text: "The plan forgot the diode: take it out, switch off, see the kick",
              test: (b) => removed(b, "fly") && kick(b, "motor") > 12,
            },
            {
              text: "Remove the MOSFET's ground link: the motor stops with the pin on",
              test: (b) =>
                removed(b, "g1") &&
                !!find(b, "sw")?.closed &&
                amps(b, "motor") < 0.01,
            },
          ],
        },
        safety:
          "No power until both meter checks pass. USB stays unplugged while you build and measure.",
        check: ["seed-36", "seed-38"],
      },
    },
    {
      id: 89,
      lesson: {
        title: "Simulate first, build in steps",
        minutes: 35,
        pre: [88],
        kit: "Wokwi ESP32 project in the browser; then ESP32 board, blue potentiometer, LED, 330 Ω, breadboard",
        aim: "Prove the AI's code and wiring in Wokwi, then build for real one part at a time, testing each before adding the next.",
        idea: "Wokwi runs your ESP32 code against virtual parts, so wrong pins and buggy code cost nothing. It checks logic, not electricity: it won't warn about 5 V on a pin, a missing ground or an overloaded regulator. Once it works there, build on the bench one part at a time: add a part, run a short test sketch for just that part, measure, then add the next. When something breaks, you know which part did it.",
        example:
          "The pot on GPIO 4 goes first: its test sketch prints the reading, 0 at one end, 4095 at the other, about 2000 in the middle. Then the LED on GPIO 18 through 330 Ω, dimmed by PWM: the sketch prints the duty, about 50% with the knob centred. Two parts, two tests, and each fault has one place to hide.",
        later:
          "Ask the AI for one test sketch per part, each printing what it reads or sets. The serial monitor becomes your checklist. This sketch uses no Wi-Fi; for Wi-Fi builds on a classic ESP32, analog inputs must be on ADC1 pins (GPIO 32–39).",
        predict:
          "With the pot's knob in the middle, roughly what number will the ESP32 read on a 12-bit analog pin?",
        setup:
          "Open a new ESP32 project in Wokwi. Add a potentiometer: outer legs to 3V3 and GND, middle leg to GPIO 4. Ask the AI for a sketch that reads GPIO 4 and prints the value every half second. Paste it in and press play. Drag the knob to the middle and read the serial monitor. Stop the simulation. Add an LED with a 330 Ω resistor from GPIO 18 to GND. Ask the AI to extend the sketch: set the LED's PWM duty from the pot and print the duty in percent. Press play, centre the knob and read the duty. Later, build the same two steps on your real board, and unplug USB before you add each part.",
        readings: [
          [
            "Pot centred",
            "Wokwi serial monitor, knob dragged to the middle.",
            "About 2000 of 4095",
            "1600..2500",
            ["code"],
          ],
          [
            "LED duty, pot centred",
            "Wokwi serial monitor after adding the LED step, knob in the middle.",
            "About 50%",
            "40..60",
            ["%"],
          ],
        ],
        fix: "Stuck at 0: the middle leg isn't on GPIO 4, or the sketch reads another pin. Stuck at 4095: the middle leg is on 3V3. Duty changes but the LED stays dark: the LED is backwards or the resistor isn't in the loop. It won't compile: paste the full error, your board and your core version into the AI. Works in Wokwi but not on the bench: compare your wiring with the Wokwi drawing, then measure.",
        apply:
          "Wokwi proves the code and the pin map; the bench proves the power. One part, one test sketch, one measurement.",
        quiz: [
          [
            "Your build works in Wokwi. On the bench the ESP32 resets whenever the servo moves. Why didn't Wokwi catch it?",
            "Wokwi doesn't model supply sag",
            "Wokwi used other pin numbers",
            "Wokwi has no servo part",
            "Wokwi checks logic. Current, voltage sag and missing grounds only show on the real bench.",
          ],
          [
            "You wired a sensor, a display and a motor driver at once, and nothing works. What is the fastest next step?",
            "Strip back to one part and test it alone",
            "Ask the AI to rewrite all of the code",
            "Swap the ESP32 for a fresh board",
            "With one part at a time, each failure has one suspect.",
          ],
        ],
        source: "wokwi",
        video: [
          {
            id: "0jFgo7_d0y0",
            title: "Control LED Brightness with Potentiometer and ESP32",
            channel: "sm Tronics",
          },
        ],
        notice: [
          "At 0:47 he drags an ESP32 onto the canvas and adds a potentiometer; a wire is drawn by clicking one pin, then another.",
          "At 1:06 the pot's outer legs go to 3.3 V and GND and the middle leg to an analog pin (GPIO 34 here; the lesson uses GPIO 4).",
          "At 3:59 the serial monitor under the simulation prints the reading from 0 to 4095 as the knob turns. That number tracks the wiper's voltage, not resistance as he says at 2:53.",
        ],
      },
      card: {
        scene: "budget",
        see: "Wokwi proves code and pins for free, but not power. On the bench, add one part, run one test sketch, take one measurement, then add the next. A pin gives about 3.3 V and should stay under about 10–12 mA.",
        play: {
          build: pinLed,
          text: "One part on one pin. Light it, overload the pin, then break the loop.",
          goals: [
            {
              text: "Close 'Sketch: pin high': the LED takes 2 to 8 mA",
              test: (b) => amps(b, "led") > 0.002 && amps(b, "led") < 0.008,
            },
            {
              text: "Set R1 to 47 Ω: over 12 mA, more than a pin should give",
              test: (b) => amps(b, "r1") > 0.012 || burntKind(b, "led"),
            },
            {
              text: "Remove the ground wire: the LED stays dark with the pin high",
              test: (b) =>
                removed(b, "ground") &&
                !!find(b, "prog")?.closed &&
                amps(b, "led") < 1e-4,
            },
          ],
        },
        safety:
          "Wokwi first, at no risk. On the real board, unplug USB before you add each part.",
        check: ["seed-36", "seed-30"],
      },
    },
    {
      id: 90,
      lesson: {
        title: "Debug with the AI, and doubt it",
        minutes: 30,
        pre: [89],
        kit: "ESP32 board on USB, red LED, 330 Ω, breadboard, jumpers, meter",
        aim: "Debug a build by sending the AI measurements, and spot the answers you must check yourself.",
        idea: "'It doesn't work' gives the AI nothing to reason with. Send what you expected, what you measured and where: 'GPIO 4 reads 3.29 V, the LED side of the 330 Ω also reads 3.29 V, LED dark.' Numbers let it reason; descriptions let it guess. Distrust it most where code can't check it: invented pins, libraries or specs, outdated parts, mains wiring and lithium charging.",
        example:
          "Typical red flags: GPIO 23 on an S3, which has no GPIO 23; a library that doesn't appear in the Library Manager; 'ESP32 pins are 5 V tolerant'; an L298N for a small motor, an old driver that wastes about 2 V as heat where a DRV8833 or TB6612FNG does better; an HC-05 module for an ESP32 that already has Bluetooth. Check each against the datasheet, the board's pinout or the library's own page.",
        later:
          "Treat the AI as a fast junior who never says 'I don't know'. Test its code in seconds, its electrical claims with a datasheet and a meter. Mains and lithium charging you don't test at all: you buy a certified power supply and a proper charger module.",
        predict:
          "The LED is in backwards and the pin is high. What will the meter read on the LED side of the resistor?",
        setup:
          "Unplug USB. Check on your board's pinout that GPIO 4 is free. Wire GPIO 4 to the 330 Ω, the resistor's other end to the LED's short leg, and the long leg to GND: the LED is backwards on purpose. Plug in USB. Ask the AI for a sketch that sets GPIO 4 high and prints 'GPIO 4 high' every second, and upload it.",
        readings: [
          [
            "GPIO 4, set high",
            "Dial on ⎓V. Black on GND, red on the GPIO 4 pin.",
            "About 3.3 V",
            "3.0..3.4",
            ["V", "mV"],
          ],
          [
            "LED side of the 330 Ω",
            "Red on the resistor lead that meets the LED. After this reading, paste both readings into the AI with what you expected and see whether it finds the backwards LED. Then unplug USB, flip the LED, plug in, and confirm it lights.",
            "The same as the pin, about 3.3 V",
            "3.0..3.4",
            ["V", "mV"],
          ],
        ],
        fix: "Pin reads 0 V: the sketch isn't running or drives another pin; check the serial monitor. Both readings equal and the LED dark: no current, so the LED is backwards or the loop is open. After the flip, the resistor's LED side reads about 1.8–2 V. If the AI insists on a pin your board lacks, a library you can't find or a spec the datasheet doesn't show, stop and check the source before you wire anything.",
        apply:
          "Send numbers, not feelings. Trust its code after a test, its wiring after the checklist, and never its mains or lithium charging advice.",
        quiz: [
          [
            "The AI recommends an L298N to run a small 6 V motor from your ESP32. What do you ask back?",
            "Would a DRV8833 or TB6612FNG fit better?",
            "Nothing; the L298N is the standard pick",
            "Would two L298Ns in parallel be safer?",
            "The L298N is an old driver that loses about 2 V as heat. Modern MOSFET drivers waste far less, so the motor gets more of its 6 V.",
          ],
          [
            "The AI gives a wiring plan to charge a LiPo cell straight from your bench supply 'at 4.2 V'. What do you do?",
            "Use a proper charger module with protection",
            "Follow it, with the limit set to 1 A",
            "Follow it, and keep an eye on the cell",
            "Lithium cells need a charger chip that controls current and stops at full; mistakes can start a fire. And never use the small pouch battery in your drawer.",
          ],
        ],
        powered: true,
        dial: "dcv",
        video: [
          {
            id: "tqi6PU8U-W0",
            title:
              "I asked AI to design an electronic circuit and write software for it. Here is what happened",
            channel: "Robert Feranec",
            start: 66,
            end: 574,
          },
        ],
        notice: [
          "At 1:27 he checks the AI's wiring against the camera's real pinout: the AI assumed D0–D7, the module has D2–D9, so he makes it redo the pin map.",
          "At 6:05 the first run fails on line 48; he pastes back only that error, and it takes three rounds, to 7:47, before the code runs.",
          "At 8:28 he checks the result himself on the SD card: the first picture is bad, the later ones work.",
        ],
        sim: {
          tool: "Wokwi",
          url: "https://wokwi.com/projects/new/esp32-s3",
          task: "Open a new ESP32-S3 project and hover the board's pins: there is no GPIO 23. Ask the AI for a blink sketch on GPIO 23 for an ESP32-S3 and see whether it notices. Then tell it the board has no GPIO 23 and compare how it answers when you give it a fact.",
        },
      },
      card: {
        scene: "probe",
        see: "Measure, then report numbers at named points; the AI reasons well from data and badly from 'it doesn't work'. Check its pins, libraries and specs against real sources. Never take its word on mains wiring or lithium charging.",
        play: {
          build: L.powerPath,
          text: "Break the path and walk the probe, then read the supply's own display like a measurement.",
          goals: [
            {
              text: "Break the path anywhere and see the LED go dark",
              test: (b) =>
                b.circuit.parts.some((p) => p.removed) && amps(b, "led") < 1e-5,
            },
            {
              text: "Set the current limit to 10 mA: the supply holds 10 mA in CC",
              test: (b) =>
                (find(b, "src")?.limit ?? 1) <= 0.01 &&
                amps(b, "led") > 0.005 &&
                amps(b, "led") < 0.0105,
            },
          ],
        },
        safety: USB,
        check: ["seed-36", "seed-37"],
      },
    },
  ],
};
