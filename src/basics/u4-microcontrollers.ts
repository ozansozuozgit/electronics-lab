// Unit 4: microcontrollers. The ESP32 on USB, one pin at a time: what the
// pins are, uploading, output, input, analog, PWM, logic levels and buses.
// Lesson pins are GPIO 4 (and GPIO 18 for Echo in the Wokwi sim): both exist on the
// classic ESP32 and the S3. Never GPIO 23: the S3 has none.
import type { Unit } from "./index.ts";
import * as L from "../sim/library.ts";
import {
  amps,
  brownout,
  burntKind,
  duty,
  find,
  hot,
  ohms,
  removed,
  volts,
} from "../sim/goals.ts";

const USB =
  "Real power: board on USB. Unplug USB before you move a wire, and keep probes steady; a slipped probe can short two pins.";
const BOARDS = ["seed-36", "seed-37"];
const WOKWI = "https://wokwi.com/projects/new/esp32";
const WOKWI_S3 = "https://wokwi.com/projects/new/esp32-s3";

// GPIO 4 driving a 330 Ω and a red LED. The "program" is a switch: closed
// means the sketch set the pin HIGH. Give it a pulse and it becomes PWM.
// The pin driver is 3.3 V behind about 25 Ω.
const gpioLed = (pwm = false) =>
  L.make(
    [
      ["p", 80, 80, "Inside the chip"],
      ["g", 200, 80, "GPIO 4"],
      ["t", 320, 80, "Row 40"],
      ["out", 440, 80, "LED +"],
      ["low", 440, 300],
      ["gnd", 80, 300, "GND"],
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
      pwm
        ? {
            id: "prog",
            kind: "switch",
            a: "p",
            b: "g",
            pulse: { hz: 100, duty: 0.5 },
            label: "PWM: time on",
          }
        : {
            id: "prog",
            kind: "switch",
            a: "p",
            b: "g",
            closed: false,
            label: "Sketch: pin HIGH",
          },
      { id: "jumper", kind: "wire", a: "g", b: "t", label: "Jumper" },
      { id: "r1", kind: "resistor", a: "t", b: "out", ohms: 330, label: "R1" },
      { id: "led", kind: "led", a: "out", b: "low", color: "red" },
      { id: "ground", kind: "wire", a: "low", b: "gnd", label: "Ground wire" },
    ],
    { ground: "gnd", red: "g" },
  );

// GPIO 4 as an input: the chip's own pull-up to 3.3 V, and a button to GND.
const pullUp = () =>
  L.make(
    [
      ["rail", 80, 80, "3.3 V inside"],
      ["in", 320, 80, "GPIO 4"],
      ["bl", 320, 300],
      ["gnd", 80, 300, "GND"],
    ],
    [
      {
        id: "reg",
        kind: "battery",
        a: "rail",
        b: "gnd",
        volts: 3.3,
        internal: 0.2,
        label: "Board 3.3 V",
      },
      {
        id: "pull",
        kind: "resistor",
        a: "rail",
        b: "in",
        ohms: 45000,
        label: "Internal pull-up",
      },
      {
        id: "btn",
        kind: "switch",
        a: "in",
        b: "bl",
        closed: false,
        label: "Button",
      },
      { id: "ground", kind: "wire", a: "bl", b: "gnd", label: "Ground wire" },
    ],
    { ground: "gnd", red: "in" },
  );

// A knob fed from the board's 3V3 pin, its wiper on GPIO 4.
const knob33 = () =>
  L.make(
    [
      ["plus", 80, 80, "3V3 pin"],
      ["top", 300, 80, "Knob end"],
      ["mid", 440, 190, "GPIO 4"],
      ["bot", 300, 300, "Knob end"],
      ["gnd", 80, 300, "GND pin"],
    ],
    [
      {
        id: "src",
        kind: "battery",
        a: "plus",
        b: "gnd",
        volts: 3.3,
        internal: 0.2,
        label: "Board 3.3 V",
      },
      { id: "w1", kind: "wire", a: "plus", b: "top", label: "3V3 wire" },
      {
        id: "k",
        kind: "pot",
        a: "top",
        b: "bot",
        w: "mid",
        ohms: 10000,
        position: 0.5,
        label: "10 kΩ knob",
      },
      { id: "ground", kind: "wire", a: "bot", b: "gnd", label: "Ground wire" },
    ],
    { red: "mid" },
  );

export const u4: Unit = {
  title: "Microcontrollers",
  line: "Get an AI's sketch onto an ESP32, wire its pins safely, and check what it reports against the meter.",
  scene: "module",
  skip: [
    [
      "An AI's sketch for your ESP32-S3 blinks an LED on GPIO 23. The LED never lights. Why?",
      "The S3 has no GPIO 23",
      "GPIO 23 needs a pull-up",
      "The LED needs a 5 V pin",
      "Pin numbers are board-specific. The S3 has no GPIO 22–25. Give the AI your exact board.",
    ],
    [
      "An AI wires a red LED straight from GPIO 4 to GND, no resistor. What's wrong?",
      "Nothing limits the current",
      "The LED faces the wrong way",
      "Nothing: 3.3 V is too low to harm",
      "The pin and LED take as much current as they can. Add about 330 Ω to keep it near 4 mA.",
    ],
    [
      "A button input reads random 0s and 1s while nobody touches it. Best fix?",
      "Turn on INPUT_PULLUP",
      "Add 330 Ω in series",
      "Read it in a faster loop",
      "An input with no pull-up or pull-down floats and picks up noise.",
    ],
    [
      "A knob on GPIO 4 reads 4095 over half of its turn. Most likely?",
      "Its end is on 5 V, not 3V3",
      "The knob's track is worn out",
      "The ADC is working normally",
      "4095 is the ADC's ceiling. Feed the knob from 3V3: over about 3.6 V also harms the pin.",
    ],
    [
      "An AI wires an HC-SR04's Echo pin straight to GPIO 4, sensor on 5 V. What do you add?",
      "A 2.2 kΩ / 3.3 kΩ divider on Echo",
      "A 10 kΩ pull-up from Echo to 3V3",
      "A 1N4007 diode from Echo to GND",
      "Echo goes to 5 V. The divider brings it to about 3.3 V, under the pin's 3.6 V limit.",
    ],
    [
      "You plug the ESP32 into the Mac and no new port appears in Arduino IDE. Most likely?",
      "A charge-only USB cable",
      "A bug in the sketch",
      "The board needs the 5V pin fed",
      "Charge-only cables have no data wires. The board may light up but shows no port.",
    ],
  ],
  lessons: [
    // 70 ────────────────────────────────────────────────────────────────
    {
      id: 70,
      lesson: {
        title: "What a microcontroller is",
        minutes: 20,
        pre: [54, 63],
        kit: "ESP32 dev board, USB data cable, breadboard, jumpers, meter",
        aim: "Tell your board's pin kinds apart and pick safe pins on your exact board.",
        idea: "A microcontroller is a small computer on one chip that runs one program forever, with pins instead of a screen. A pin can output 3.3 V or 0 V, read a voltage, or talk to a module. Not every pin is free: some set how the board starts (strapping pins), some run the flash chip, and some can only read. Your exact board's pinout decides, not a generic diagram.",
        example:
          "Classic ESP32 (the metal can says ESP32-WROOM-32 or similar): GPIO 6–11 run the flash, 34–39 can only read, and 0, 2, 5, 12 and 15 are strapping pins that nothing may hold high or low at start-up. ESP32-S3 (ESP32-S3-WROOM-1): there is no GPIO 22–25, the strapping pins are 0, 3, 45 and 46, and 26–32 (often 33–37 too) run flash and PSRAM. GPIO 4 is a plain pin on both.",
        later:
          "Give the AI your exact board name and the list of pins it may use. Most 'board will not start' and 'upload fails' problems are a part hung on a strapping pin.",
        predict:
          "On USB, what will the 3V3 pin read? And the 5V (or VIN) pin: exactly 5 V, a bit less, or nothing?",
        setup:
          "Unplug USB. Read the metal can on the board: ESP32-WROOM-32 or similar means classic, ESP32-S3 means S3. If your S3 item has no USB socket, set it aside and use the dev board. Search for your board's exact name plus pinout, and save the image. Find GND, 3V3, 5V (or VIN) and GPIO 4 on the printed labels; GPIO 4 may say 4, D4 or IO4. Seat the board across the breadboard's centre gap. A wide board leaves free holes on one side only; that is normal. Plug a jumper into the row of a GND pin, one into the 3V3 row and one into the 5V (or VIN) row. Plug in USB with a data cable.",
        readings: [
          [
            "3V3 pin",
            "Meter on ⎓V. Black on the GND jumper, red on the 3V3 jumper.",
            "About 3.3 V",
            "3.1..3.5",
            ["V"],
          ],
          [
            "5V or VIN pin",
            "Same stop. Red on the 5V (or VIN) jumper.",
            "About 4.6–5.1 V",
            "4.3..5.3",
            ["V"],
          ],
        ],
        fix: "Both read 0 V: black is not on GND, or the board is off; check its power LED. 3V3 reads about 5 V: the jumper is in the wrong row; trace it back to the printed label. VIN reads about 4.7 V on USB: normal, a protection diode on the board drops a few tenths of a volt.",
        apply:
          "Save your board's pinout and list its free pins before you ask an AI for any wiring.",
        quiz: [
          [
            "An AI's sketch for your ESP32-S3 drives an LED on GPIO 23. What happens?",
            "Nothing lights: no GPIO 23",
            "It works: all ESP32 pins match",
            "The LED burns out from 5 V",
            "The S3 has no GPIO 22–25. Pin numbers belong to a board, not to 'ESP32'.",
          ],
          [
            "You wire a sensor output to GPIO 0 that sits low at power-up. The board stops running its program. Why?",
            "GPIO 0 low at start selects upload mode",
            "The sensor draws too much current from it",
            "GPIO 0 is an input-only pin on ESP32",
            "GPIO 0 is a strapping pin. Low at reset means 'wait for a new program'.",
          ],
        ],
        powered: true,
        dial: "dcv",
        video: [
          {
            id: "LY-1DHTxRAk",
            title: "#363 Which ESP32 pins are safe to use?",
            channel: "Andreas Spiess",
            start: 43,
            end: 418,
          },
          {
            id: "tC-DLeI6hjQ",
            title: "ESP32-S3 - Which Pins Are Safe To Use?",
            channel: "atomic14",
            start: 60,
            end: 305,
          },
        ],
        notice: [
          "At 1:50 he shows GPIO 34–39 can only read, and at 2:34 that GPIO 6–11 run the flash chip and are off limits.",
          "From 2:55, GPIO 0, 2, 5 and 15 decide how the board boots. The table on screen at 3:20 also lists MTDI: that is GPIO 12, a strapping pin too.",
          "On an S3 (atomic14, from 1:00) the strapping pins are 0, 3, 45 and 46. With 8 MB octal PSRAM, GPIO 35–37 are taken too.",
        ],
        sim: {
          tool: "Wokwi",
          url: WOKWI,
          task: `Open the ESP32 template and hover each header pin to see its name. Find 3V3, a GND, GPIO 0 and GPIO 4. Then open ${WOKWI_S3} and find GPIO 4 again: it sits somewhere else, and there is no GPIO 23. Note where the GND pins are on each board; you wire to them in every lesson.`,
        },
      },
      card: {
        scene: "module",
        see: "A microcontroller is a tiny computer whose outputs are pins. GPIO 0 is a start-up pin: a pull-up holds it at 3.3 V and BOOT joins it to 0 V. Hang your own part on it and it may sit in between, so the board can start in the wrong mode.",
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
        safety: USB,
        check: BOARDS,
      },
    },
    // 71 ────────────────────────────────────────────────────────────────
    {
      id: 71,
      lesson: {
        title: "Upload and the serial monitor",
        minutes: 30,
        pre: [70],
        kit: "ESP32 board, USB data cable, Mac with Arduino IDE 2, breadboard, jumpers, meter",
        aim: "Upload an AI's sketch and check what it prints against what the pin really does.",
        idea: "The AI writes a sketch; Arduino IDE 2 compiles it and sends it over USB. A charge-only cable powers the board but shows no port. The serial monitor is a text window where the board prints what it is doing, like console.log for hardware. When it disagrees with the meter, believe the meter.",
        example:
          "A sketch sets GPIO 4 HIGH for 5 s and prints 'GPIO 4 HIGH', then LOW for 5 s and prints 'GPIO 4 LOW', at 115200 baud. The meter on GPIO 4 follows it: about 3.3 V, then about 0 V.",
        later:
          "Always ask the AI to print each step and every sensor value. The serial log is how you and the AI see inside the board.",
        predict:
          "The monitor prints GPIO 4 HIGH. What should the meter read on GPIO 4? If the monitor shows random symbols instead, is the board broken?",
        setup:
          "Install Arduino IDE 2. In Boards Manager, install esp32 by Espressif Systems. Unplug USB. Plug a jumper into the GPIO 4 row and another into a GND row. Plug the board in with a data cable. Pick the new port: on a Mac it looks like /dev/cu.usbserial-something, /dev/cu.SLAB_USBtoUART or /dev/cu.usbmodem-something. Pick ESP32 Dev Module for a classic board, or ESP32S3 Dev Module for an S3. Ask the AI for the sketch in the example and upload it. Open the serial monitor and set it to 115200 baud. On an S3 plugged into its USB port rather than its UART port, set Tools, USB CDC On Boot, to Enabled and upload again if nothing prints.",
        readings: [
          [
            "Monitor says HIGH",
            "Meter on ⎓V. Black on the GND jumper, red on the GPIO 4 jumper, while the monitor shows HIGH.",
            "About 3.3 V",
            "3.0..3.5",
            ["V"],
          ],
          [
            "Monitor says LOW",
            "Keep the probes on and wait for LOW.",
            "About 0 V",
            "0..0.2",
            ["V", "mV"],
          ],
        ],
        fix: "No new port: try another cable; it is likely charge-only. Port appears but upload stops at Connecting: hold BOOT, tap EN (or RST), let go of BOOT, and retry. Random symbols: the monitor speed does not match Serial.begin. Nothing prints on an S3: wrong USB port, or USB CDC On Boot is off. Meter stays at 0 V while it prints HIGH: wrong pin; check your board labels GPIO 4 as 4, D4 or IO4.",
        apply:
          "Every sketch you take from an AI should print what it does. Then check one key line with the meter.",
        quiz: [
          [
            "The serial monitor shows random symbols after an upload. Most likely?",
            "Monitor speed differs from the sketch",
            "The ESP32 chip has been damaged inside",
            "The USB cable is a charge-only one",
            "Garbled text means mismatched baud. A charge-only cable shows no port at all.",
          ],
          [
            "The monitor prints GPIO 4 HIGH, but the meter reads 0 V on the pin you probed. What do you trust?",
            "The meter: check the pin and wiring",
            "The monitor: the meter must be off",
            "Neither: upload until they agree",
            "The sketch reports what it asked for. The meter shows what the pin did.",
          ],
        ],
        powered: true,
        dial: "dcv",
        video: [
          {
            id: "RyR4OEA7ESA",
            title: "ESP32 From Zero #1 — Setting Up Arduino IDE, Drivers & Your First Program",
            channel: "Pin by Pin Lab",
            start: 114,
            end: 560,
          },
        ],
        notice: [
          'At 3:40 he installs "esp32 by Espressif Systems". The Arduino-made package is only for the Nano ESP32.',
          "At 4:55: a charge-only cable lights the board but shows no port. His port is COM3 on Windows; on your Mac it is a /dev/cu.… name.",
          'At 8:00: if upload sits at "Connecting…", hold BOOT until the percentages start.',
          "At 8:26: the monitor speed must match Serial.begin(115200), or you get strange symbols.",
        ],
      },
      card: {
        scene: "probe",
        see: "The AI writes the sketch, the cable carries it, the serial monitor shows what the board says it did, and the meter shows what it really did. When they disagree, believe the meter.",
        play: {
          build: () => gpioLed(),
          text: "The switch is the sketch. Set the pin HIGH, then take the board's power away.",
          goals: [
            {
              text: "Close Sketch: pin HIGH: GPIO 4 reads about 3.3 V",
              test: (b) => !!find(b, "prog")?.closed && volts(b, "g") > 3,
            },
            {
              text: "Switch the pin driver off: GPIO 4 drops to 0 V, whatever the sketch says",
              test: (b) =>
                find(b, "pin")?.on === false &&
                !!find(b, "prog")?.closed &&
                volts(b, "g") < 0.05,
            },
          ],
        },
        safety: USB,
        check: BOARDS,
      },
    },
    // 72 ────────────────────────────────────────────────────────────────
    {
      id: 72,
      lesson: {
        title: "Digital output: drive an LED",
        minutes: 25,
        pre: [71, 59],
        kit: "ESP32 board on USB, red LED, 330 Ω resistor, breadboard, jumpers, meter",
        aim: "Drive an LED from a pin and keep the pin's current inside a safe limit.",
        idea: "A digital output is a switch inside the chip: HIGH joins the pin to 3.3 V, LOW joins it to ground. The pin has a little internal resistance, so its voltage sags as you draw current. Keep each pin under about 10–12 mA; 40 mA is the damage limit, not a target. Anything bigger, like a motor or relay coil, needs a transistor or driver.",
        example:
          "GPIO 4 HIGH, 330 Ω and a red LED to GND: about 1.3 V is left across the resistor, so about 4 mA. A blue or white LED needs nearly 3 V itself, leaves almost nothing for the resistor and only glows dimly. A small motor wants hundreds of mA, far past any pin.",
        later:
          "When an AI wires a load straight to a pin, ask how many mA it takes. Over about 10 mA, the answer is a transistor or driver (lesson 82).",
        predict:
          "GPIO 4 HIGH into 330 Ω and a red LED. Roughly 4 mA, 40 mA or 400 mA?",
        setup:
          "Unplug USB. Wire GPIO 4 to row 25 with a jumper. Put the 330 Ω from row 25 to row 28. Put the red LED's long leg in row 28 and its short leg in the ground rail. Join the ground rail to a GND pin. Plug in USB. Upload a sketch that sets GPIO 4 HIGH and prints that it did.",
        readings: [
          [
            "Pin voltage, LED lit",
            "Meter on ⎓V. Black on GND, red on a jumper in row 25.",
            "About 3.2 V",
            "2.9..3.4",
            ["V"],
          ],
          [
            "Across the 330 Ω",
            "Meter still on ⎓V. Red on the resistor's row 25 end, black on its row 28 end. The current is that voltage ÷ 330 Ω: about 1.3 V ÷ 330 Ω ≈ 4 mA, well under the pin's 10–12 mA.",
            "About 1.3 V, so about 4 mA",
            "0.9..1.7",
            ["V", "mV"],
          ],
        ],
        fix: "Dark with 0 V across the resistor: the LED is backwards, or the ground rail is not joined to GND. Over 3.3 V across the resistor is impossible: a probe is in the wrong row. Pin near 0 V: the sketch did not set it HIGH; read the serial monitor.",
        apply:
          "A pin is a signal, not a power source: a few mA for an LED, a transistor for anything more.",
        quiz: [
          [
            "An AI connects a small DC motor straight between GPIO 4 and GND. What's wrong?",
            "The motor needs far more than a pin",
            "Nothing: PWM will slow it down",
            "It only needs a 330 Ω in series",
            "A motor takes hundreds of mA. A pin gives about 10 mA safely. Use a transistor or driver.",
          ],
          [
            "Your LED is lit, but GPIO 4 measures 2.6 V instead of about 3.2 V. What does it mean?",
            "The pin is giving too much current",
            "The LED is wired in backwards",
            "The board is stuck in upload mode",
            "A pin's voltage sags as it delivers more current. Check the resistor value.",
          ],
        ],
        powered: true,
        video: [
          {
            id: "J3KIKH87Gk8",
            title: "ESP32 LED Blink: First Project for Beginners (Why You Need a Resistor)",
            channel: "letsBug",
          },
        ],
        notice: [
          "At 2:50: what is left of 3.3 V after a red LED's ~2 V sits across the resistor and sets the current. 220 Ω gives about 6 mA; your 330 Ω gives about 4 mA.",
          "At 3:38: a blue LED needs about 3 V, which leaves only 0.3 V for the resistor.",
          "At 4:40 he uses GPIO 23 to stay off the strapping pins 0, 2, 5 and 15.",
          "At 6:16: 40 mA per pin is a ceiling, never a target. Never drive a motor straight from a pin.",
        ],
      },
      card: {
        scene: "budget",
        see: "A HIGH pin is 3.3 V behind a small internal resistance. A 330 Ω resistor keeps a red LED near 4 mA. Keep each pin under about 10–12 mA; past that the pin sags and heats.",
        play: {
          build: () => gpioLed(),
          text: "Light the LED, overload the pin, then break the loop.",
          goals: [
            {
              text: "Close Sketch: pin HIGH: the LED takes a few mA",
              test: (b) => amps(b, "led") > 0.002 && amps(b, "led") < 0.008,
            },
            {
              text: "Lower R1 until the LED takes over 12 mA: past the per-pin rule",
              test: (b) => amps(b, "led") > 0.012 || burntKind(b, "led"),
            },
            {
              text: "Remove the ground wire: no loop, the LED stays dark with the pin HIGH",
              test: (b) =>
                removed(b, "ground") &&
                !!find(b, "prog")?.closed &&
                amps(b, "led") < 1e-4,
            },
          ],
        },
        safety: USB,
        check: [...BOARDS, "seed-26"],
      },
    },
    // 73 ────────────────────────────────────────────────────────────────
    {
      id: 73,
      lesson: {
        title: "Digital input and pull-ups",
        minutes: 20,
        pre: [72],
        kit: "ESP32 board on USB, button, breadboard, jumpers, meter",
        aim: "Wire a button so the pin always reads a clear HIGH or LOW.",
        idea: "An input pin only looks at voltage: above about 2.5 V reads HIGH, below about 0.8 V reads LOW. A pin joined to nothing floats, picks up noise and reads random values. A pull-up resistor holds it at 3.3 V, and the button joins it to GND when pressed. The ESP32 has a built-in pull-up of about 45 kΩ that the sketch turns on with INPUT_PULLUP.",
        example:
          "Button from GPIO 4 to GND with INPUT_PULLUP: released reads about 3.3 V and prints 1; pressed reads 0 V and prints 0. Pressed means LOW, which surprises people. While pressed, the pull-up wastes only about 0.07 mA.",
        later:
          "When an AI's button code fires at random, look for a missing pull-up. On a classic ESP32, GPIO 34–39 have no internal pull-ups, so they need an external 10 kΩ.",
        predict:
          "With INPUT_PULLUP, what does GPIO 4 read released, and what does it read pressed?",
        setup:
          "Unplug USB. Put the button across the breadboard's centre gap, clear of the board. A four-leg button joins its legs in pairs; diagonally opposite legs are always on different sides of the switch. Pick one leg and call it leg A. Wire the leg diagonally opposite A to the ground rail. Join the ground rail to a GND pin. Plug in USB and upload a sketch that sets GPIO 4 to INPUT_PULLUP and prints digitalRead every 200 ms. Unplug USB, then wire GPIO 4 to leg A and plug USB back in. Upload first, wire GPIO 4 second: the last sketch may still drive that pin.",
        readings: [
          [
            "Released",
            "Meter on ⎓V. Black on GND, red on a jumper in the GPIO 4 row. Do not press.",
            "About 3.3 V, monitor prints 1",
            "3.0..3.5",
            ["V"],
          ],
          [
            "Pressed",
            "Hold the button down and read.",
            "About 0 V, monitor prints 0",
            "0..0.2",
            ["V", "mV"],
          ],
        ],
        fix: "Always 0 V: the two legs you used are joined inside; use diagonal legs. Always 3.3 V: the button never reaches ground. Random 0s and 1s with nothing pressed: the sketch uses INPUT, not INPUT_PULLUP. One press counts several times: the contacts bounce for a few ms; ask the AI to debounce for about 20 ms.",
        apply:
          "Every button or switch input needs a pull-up or pull-down. The internal one is fine for short wires; long wires get an external 10 kΩ.",
        quiz: [
          [
            "An AI wires a button from GPIO 4 to 3V3 and sets INPUT_PULLUP. What happens?",
            "It reads HIGH, pressed or not",
            "It works: pressed reads HIGH",
            "It shorts 3.3 V to ground",
            "The pull-up already holds it high. Wire the button to GND, or use a pull-down.",
          ],
          [
            "Your input reads 1 and 0 at random with nothing touching it. Most likely?",
            "It floats: no pull-up or pull-down",
            "The ESP32 input pin is damaged",
            "The button needs a series resistor",
            "A floating input picks up noise from nearby wires and your hand.",
          ],
        ],
        powered: true,
        dial: "dcv",
        video: [
          {
            id: "5vnW4U5Vj0k",
            title: "Short and sweet:  pull up/pull down resistors explained",
            channel: "learnelectronics",
          },
          {
            id: "OaxUNwgLLbE",
            title: "ESP32 Pull-Up Resistors Explained | External vs INPUT_PULLUP",
            channel: "Spencer Baum",
          },
        ],
        notice: [
          "At 1:34, with nothing connected, the pin flicks between 0 and 1 on the little screen. That is a floating input.",
          "At 2:50, 10 kΩ to ground locks it at 0 (pull-down) and 10 kΩ to the supply locks it at 1 (pull-up). He uses 5 V; on your ESP32 the pull-up goes to 3V3.",
          "Spencer Baum, 3:13: on ESP32 GPIO 4, INPUT_PULLUP replaces the external 10 kΩ, and pressed still reads LOW.",
        ],
      },
      card: {
        scene: "divider",
        see: "An input only looks at voltage. A pull-up holds it at 3.3 V; the button joins it to ground and wins because it is far lower resistance. With no pull-up the pin floats and reads noise.",
        play: {
          build: pullUp,
          text: "Read the pin released and pressed. Then make the pull-up far too strong.",
          goals: [
            {
              text: "Released: GPIO 4 reads over 3 V",
              test: (b) => !find(b, "btn")?.closed && volts(b, "in") > 3,
            },
            {
              text: "Press the button: GPIO 4 drops near 0 V",
              test: (b) => !!find(b, "btn")?.closed && volts(b, "in") < 0.1,
            },
            {
              text: "Set the pull-up to 100 Ω and press: over 30 mA is wasted",
              test: (b) =>
                !!find(b, "btn")?.closed &&
                ohms(b, "pull") <= 110 &&
                amps(b, "pull") > 0.03,
            },
          ],
        },
        safety: USB,
        check: [...BOARDS, "seed-32"],
      },
    },
    // 74 ────────────────────────────────────────────────────────────────
    {
      id: 74,
      lesson: {
        title: "Analog input: read a voltage",
        minutes: 25,
        pre: [73, 61],
        kit: "ESP32 board on USB, blue potentiometer, breadboard, jumpers, meter",
        aim: "Read a sensor voltage as a number and know how far to trust it.",
        idea: "An ADC turns the voltage on a pin into a number: on an ESP32, 0 to 4095 for about 0 to 3.1 V. A pot, or a resistive sensor in a divider, turns a knob, light or moisture into that voltage. The ESP32's ADC is a few percent off and squashed near both ends, so read millivolts with analogReadMilliVolts and keep signals in the middle.",
        example:
          "Pot ends on 3V3 and GND, wiper on GPIO 4. Halfway gives about 1.65 V and a raw code near 2000. Your capacitive soil sensor works the same way: its output voltage falls as the soil gets wetter.",
        later:
          "For Wi-Fi builds, analog sensors must sit on ADC1: GPIO 32–39 on a classic ESP32, GPIO 1–10 on an S3. GPIO 4 is ADC2 on a classic board, and ADC2 stops working while Wi-Fi is on.",
        predict:
          "You turn the pot until the meter reads 1.00 V on GPIO 4. Roughly what will analogReadMilliVolts print?",
        setup:
          "Unplug USB. Put the pot in the breadboard, clear of the board. Wire one outer leg to 3V3 and the other outer leg to the ground rail. Never use the 5V or VIN pin here. Join the ground rail to a GND pin. Plug in USB and upload a sketch that prints analogRead and analogReadMilliVolts for GPIO 4 every 500 ms. Unplug USB, wire the middle leg to GPIO 4, and plug USB back in. Upload first, wire GPIO 4 second: the last sketch may still drive that pin. Turn the knob end to end and watch both numbers.",
        readings: [
          [
            "Wiper set to 1 V",
            "Meter on ⎓V. Black on GND, red on a jumper in the GPIO 4 row. Turn the knob until it reads about 1.00 V.",
            "About 1.00 V",
            "0.95..1.05",
            ["V", "mV"],
          ],
          [
            "ADC at the same spot",
            "Leave the knob alone. Read the millivolts the monitor prints.",
            "About 1000 mV, within a few percent",
            "0.9..1.1",
            ["mV", "V"],
          ],
        ],
        fix: "Stuck at 4095: the wiper sees more than about 3.1 V; check that the outer leg is on 3V3, not 5V. Stuck at 0: the middle leg is not on GPIO 4, or the 3V3 leg is loose. Reading stuck at one value whatever the knob does: the supply is on the middle leg. Unplug USB at once: at one end of the turn that shorts 3V3 to GND. Numbers jump by 20 or more: normal ADC noise; ask the AI to average 16 readings.",
        apply:
          "Read sensors in millivolts, average a few samples, and keep the signal between about 0.15 V and 2.5 V, where the ADC is most accurate.",
        quiz: [
          [
            "An AI puts your soil sensor on GPIO 4 of a classic ESP32 in a Wi-Fi sketch. Readings fail once Wi-Fi starts. Why?",
            "GPIO 4 is ADC2, which Wi-Fi blocks",
            "The soil sensor needs 5 V to work",
            "analogRead is too slow for Wi-Fi",
            "On a classic ESP32 use GPIO 32–39 (ADC1) with Wi-Fi. On an S3, GPIO 1–10.",
          ],
          [
            "Your sensor reads 4095 most of the time and barely changes. What does it mean?",
            "Its voltage is at or over the ADC top",
            "The sensor is reading perfectly well",
            "The ADC needs a longer delay first",
            "4095 is the ceiling: anything higher reads the same, and over 3.6 V harms the pin.",
          ],
        ],
        powered: true,
        dial: "dcv",
        video: [
          {
            id: "doEY6yi9src",
            title: "ESP32 ADC – Read Analog Values with Arduino IDE",
            channel: "Rui Santos",
            end: 170,
          },
          {
            id: "UAJMLTzrM9Q",
            title:
              "#340 How good are the ADCs inside Arduinos, ESP8266, and ESP32? And external ADCs (ADS1115)",
            channel: "Andreas Spiess",
            start: 864,
            end: 1300,
          },
        ],
        notice: [
          "Rui Santos, around 1:40: the pot's outer legs go to 3V3 and GND and the middle leg to GPIO 34. Turning it sweeps the reading across 0–4095.",
          "His slide maps 4095 to 3.3 V. A real ESP32 hits 4095 near 3.1 V, which is why you read millivolts.",
          "Spiess, 15:49: ADC2 pins stop working with Wi-Fi on; only GPIO 32–39 still read.",
          "Spiess, 21:12: at 1 V the ESP32 read 0.9 V, about 10% off near the low end. Keep signals mid-range.",
        ],
      },
      card: {
        scene: "divider",
        see: "A pot is a divider: the wiper picks off a share of 3.3 V, and the ADC turns that voltage into a number. Feed it from 3V3, never 5 V, so the pin can never see more than 3.3 V.",
        play: {
          build: knob33,
          text: "Set GPIO 4 to target voltages, then break the feed.",
          goals: [
            {
              text: "Set GPIO 4 to about 1.65 V (halfway)",
              test: (b) => volts(b, "mid") > 1.55 && volts(b, "mid") < 1.75,
            },
            {
              text: "Now about 1.0 V",
              test: (b) => volts(b, "mid") > 0.9 && volts(b, "mid") < 1.1,
            },
            {
              text: "Remove the 3V3 wire: GPIO 4 reads 0 V wherever the knob sits",
              test: (b) => removed(b, "w1") && volts(b, "mid") < 0.05,
            },
          ],
        },
        safety: USB,
        check: [...BOARDS, "seed-30"],
      },
    },
    // 75 ────────────────────────────────────────────────────────────────
    {
      id: 75,
      lesson: {
        title: "PWM: fast on and off",
        minutes: 20,
        pre: [74],
        kit: "ESP32 board on USB, red LED, 330 Ω resistor, breadboard, jumpers, meter",
        aim: "Dim an LED with PWM and know what a meter shows on a PWM pin.",
        idea: "A pin can only be 3.3 V or 0 V. PWM switches it on and off fast, about 1,000 times a second, and sets the share of time it is on: the duty cycle. An LED or motor can't follow each pulse, so it responds to the average. The pulses are still a full 3.3 V tall.",
        example:
          "25% duty on GPIO 4 at 1 kHz: on for 0.25 ms of every 1 ms. A meter on ⎓V averages that to about 0.8 V. At 75% it reads about 2.4 V and the LED is brighter. Servos use PWM differently: 50 pulses a second, and the pulse length sets the angle.",
        later:
          "ESP32 PWM code changed in Arduino core 3: ledcSetup and ledcAttachPin became ledcAttach. If an AI's sketch will not compile, ask which core it wrote for; analogWrite works on recent cores.",
        predict:
          "At 25% duty, will the meter on GPIO 4 read about 0.8 V, 1.65 V or 3.3 V?",
        setup:
          "Unplug USB. Wire GPIO 4 to row 25 with a jumper. Put the 330 Ω from row 25 to row 28. Put the red LED's long leg in row 28 and its short leg in the ground rail. Join the ground rail to a GND pin. Plug in USB. Upload a sketch that runs analogWrite(4, 64), which is 25% duty, and prints the duty.",
        readings: [
          [
            "25% duty",
            "Meter on ⎓V. Black on GND, red on a jumper in row 25.",
            "About 0.8 V, LED dim",
            "0.6..1.0",
            ["V", "mV"],
          ],
          [
            "75% duty",
            "Change the sketch to analogWrite(4, 191), upload, and read again.",
            "About 2.4 V, LED brighter",
            "2.1..2.7",
            ["V"],
          ],
        ],
        fix: "3.3 V at any duty: the sketch uses digitalWrite, or writes 255. Reading wanders: the PWM is too slow for the meter to average; ask for 1,000 Hz or more. LED flickers: the frequency is under about 100 Hz. Compile error on ledcSetup: the AI wrote for an older core.",
        apply:
          "PWM sets the average, not the peak. Anything on a PWM pin still sees full 3.3 V pulses.",
        quiz: [
          [
            "An AI feeds a 20% PWM pin into a part rated for 1 V max, since the average is 0.66 V. What's wrong?",
            "Each pulse is still a full 3.3 V",
            "PWM averages read higher than that",
            "Nothing: the part only sees 0.66 V",
            "The part sees 3.3 V for every pulse. The average is only what slow loads respond to.",
          ],
          [
            "You set 50% duty and the meter on the pin shows 1.6 V. What does that tell you?",
            "It works: half of 3.3 V on average",
            "The pin only makes 1.6 V pulses",
            "The pin is overloaded and sagging",
            "A meter on ⎓V averages the pulses. Half the time at 3.3 V averages about 1.65 V.",
          ],
        ],
        powered: true,
        dial: "dcv",
        video: [
          {
            id: "YmPziPfaByw",
            title: "What is PWM? Pulse Width Modulation tutorial!",
            channel: "Afrotechmods",
            end: 160,
          },
        ],
        notice: [
          "At 0:40 the scope's Mean reads 5.0 V at 50% duty, and at 0:50 it reads 1.0 V at 10%. That average is what your meter on ⎓V shows.",
          "The pulse top stays at 10 V at every duty; only the width changes.",
          "Skip the 555 build at 1:00; at 2:23 the LEDs dim and the motor slows as the duty drops.",
        ],
      },
      card: {
        scene: "valve",
        see: "PWM is a fast switch. The LED shows the share of time on, not a lower voltage. A meter on ⎓V shows the average; each pulse is still 3.3 V tall.",
        play: {
          build: () => gpioLed(true),
          text: "Change the PWM's time on and watch the LED.",
          goals: [
            {
              text: "Set it dim: 20–30% on",
              test: (b) => duty(b, "prog") >= 0.2 && duty(b, "prog") <= 0.3,
            },
            {
              text: "Set it fully on",
              test: (b) => duty(b, "prog") >= 0.99,
            },
          ],
        },
        safety: USB,
        check: [...BOARDS, "seed-26"],
      },
    },
    // 76 ────────────────────────────────────────────────────────────────
    {
      id: 76,
      lesson: {
        title: "Logic levels: 3.3 V vs 5 V",
        minutes: 25,
        pre: [75, 61],
        kit: "ESP32 board on USB, 2.2 kΩ and 3.3 kΩ resistors, breadboard, jumpers, meter",
        aim: "Connect 5 V and 3.3 V parts without damaging the 3.3 V side.",
        idea: "An ESP32 pin runs at 3.3 V and takes at most about 3.6 V. A 5 V signal drives current through the pin's protection diode into the 3.3 V rail, which can kill the pin or the board. Going down, use a divider with margin, such as 2.2 kΩ over 3.3 kΩ, or a level shifter. Going up, 3.3 V counts as HIGH for many 5 V inputs, but not all.",
        example:
          "HC-SR04 Echo is 5 V: 2.2 kΩ from Echo to the pin and 3.3 kΩ from the pin to GND gives about 3.0 V, still under 3.3 V when USB runs high at 5.3 V. The common 1 kΩ / 2 kΩ gives 3.3–3.5 V: too close. Its Trig input accepts 3.3 V as HIGH, so the ESP32 can drive it directly. A 5 V WS2812 LED strip wants about 3.5 V for HIGH, so it needs a level shifter.",
        later:
          "Check every module's signal voltage before wiring. A common AI mistake is a 5 V sensor output wired straight to a GPIO.",
        predict:
          "2.2 kΩ on top, 3.3 kΩ below, the board's 5V pin at the top. What does the middle read?",
        setup:
          "Unplug USB. Wire the 5V (or VIN) pin to row 25 with a jumper. Put 2.2 kΩ from row 25 to row 29. Put 3.3 kΩ from row 29 to the ground rail. Join the ground rail to a GND pin. Do not connect row 29 to any GPIO yet. Plug in USB.",
        readings: [
          [
            "5V pin",
            "Meter on ⎓V. Black on GND, red on a jumper in row 25.",
            "About 4.6–5.1 V",
            "4.3..5.3",
            ["V"],
          ],
          [
            "Divider middle",
            "Red on a jumper in row 29.",
            "About 2.8–3.1 V, under 3.3 V",
            "2.5..3.25",
            ["V"],
          ],
        ],
        fix: "Middle reads the full 5 V: the 3.3 kΩ does not reach ground. Middle reads about 2.5 V: the two resistors are equal. Middle over 3.3 V: unplug USB and check both values with the meter on Ω before anything goes near a GPIO.",
        apply:
          "Measure a divided signal under 3.3 V before it touches a GPIO. Only then wire it to the pin.",
        quiz: [
          [
            "An AI powers an HC-SR04 from 5V and wires Echo straight to GPIO 4. What's wrong?",
            "5 V Echo goes into a 3.3 V pin",
            "Trig and Echo are swapped",
            "The sensor needs 3.3 V power",
            "Echo goes to 5 V when HIGH. Add a 2.2 kΩ / 3.3 kΩ divider or a level shifter.",
          ],
          [
            "A divider's middle reads 3.9 V before you connect it to a GPIO. What now?",
            "Change values: it's over 3.6 V",
            "Connect it: close to 3.3 V",
            "Add a capacitor to lower it",
            "3.6 V is the pin's limit. Make the bottom resistor smaller, or the top one larger.",
          ],
        ],
        powered: true,
        dial: "dcv",
        video: [
          {
            id: "_Vbv7X8gNzE",
            title: "How to Connect 3.3V and 5V Logic Safely | Level Shifter Circuits Explained",
            channel: "lazyisme",
          },
        ],
        notice: [
          "At 0:19: 5 V on a 3.3 V pin turns on its protection diode and pushes current into the 3.3 V rail, which can rise and stress every chip on it.",
          "At 0:57 the divider is 1 kΩ over 2 kΩ, giving 3.33 V: too close. Use 2.2 kΩ over 3.3 kΩ for about 3.0 V.",
          "At 2:16: I2C needs a two-way shifter, one MOSFET with a pull-up on each side.",
        ],
      },
      card: {
        scene: "divider",
        see: "2.2 kΩ on top and 3.3 kΩ below keep 60% of the 5 V: the middle sits near 3.0 V, with margin. That makes a 5 V sensor's signal safe for a 3.3 V pin. Without it, the pin's clamp diode carries the extra into the 3.3 V rail.",
        play: {
          build: () => L.echoPin(true),
          text: "Tune the divider for the ESP32 pin. Then see what happens without it.",
          goals: [
            {
              text: "Make the ESP32 pin read 3.0–3.4 V",
              test: (b) => volts(b, "m") >= 3 && volts(b, "m") <= 3.4,
            },
            {
              text: "Take out the bottom resistor and watch the clamp diode carry current",
              test: (b) => removed(b, "rb") && amps(b, "clamp") > 0.0005,
            },
            {
              text: "Find a way to burn the clamp diode: that is how 5 V kills a pin",
              test: (b) => burntKind(b, "diode"),
            },
          ],
        },
        safety: USB,
        check: [...BOARDS, "seed-38", "seed-21"],
      },
    },
    // 77 ────────────────────────────────────────────────────────────────
    {
      id: 77,
      lesson: {
        title: "Modules, UART, I2C and SPI",
        minutes: 25,
        pre: [76, 62],
        kit: "Wokwi in a browser (sim only until you own an I2C module)",
        aim: "Tell which bus a module uses, wire it right, and spot the AI's usual bus mistakes.",
        idea: "A module is a sensor or chip on a small board, with VCC, GND and signal pins. Power goes on VCC and GND only: swap them and the module's protection diode carries a short. UART is two wires, TX and RX, crossed between the two sides. I2C is two shared wires, SDA and SCL: each device answers to its own address, and pull-up resistors hold the lines high. SPI uses three shared wires plus one chip-select per device, and is the fastest.",
        example:
          "An OLED at address 0x3C and a motion sensor at 0x68 share GPIO 21 (SDA) and 22 (SCL) on a classic ESP32; an I2C scanner finds both. On an S3 the Arduino default pins are GPIO 8 and 9. A GPS module uses UART: its TX goes to the ESP32's RX.",
        later:
          "Tell the AI each module's exact name, its supply voltage and your free pins. Check its pin map for crossed UART lines and for I2C pull-ups tied to 5 V.",
        predict:
          "Two I2C modules share the same two wires. How many will a scanner find? And with one module's SDA wire unplugged?",
        setup:
          "Open the ESP32 template in Wokwi. Add an SSD1306 OLED and an MPU6050. Wire both VCC pins to 3V3 and both GND pins to GND. Wire both SDA pins to GPIO 21 and both SCL pins to GPIO 22. Ask an AI for an I2C scanner sketch on GPIO 21 and 22 that prints each address it finds, then the count. Paste it into sketch.ino and press play.",
        readings: [
          [
            "Devices found",
            "Read the count the serial monitor prints.",
            "2 (0x3C and 0x68)",
            "2..2",
            ["code"],
          ],
          [
            "OLED's SDA removed",
            "Stop the simulation. Delete the wire on the OLED's SDA pin. Press play and read the count.",
            "1 (only 0x68)",
            "1..1",
            ["code"],
          ],
        ],
        fix: "0 found: SDA and SCL are swapped, or the sketch uses other pins than 21 and 22. Wokwi finds it but a real board does not: the module may lack pull-ups; add 4.7 kΩ from SDA and from SCL to 3V3. Two modules with the same address: only one answers; set its address pin or pick another module. UART prints garbage: the speeds differ, or TX is wired to TX.",
        apply:
          "For any new module: confirm its voltage, its bus and its pins, then run a scanner or a minimal test sketch before the AI's full code.",
        quiz: [
          [
            "An AI wires a GPS module's TX to the ESP32's TX, and RX to RX. What happens?",
            "No data: TX must go to RX",
            "It works: the names match",
            "The GPS burns out at 3.3 V",
            "TX is an output. Two outputs face each other and nothing is listening.",
          ],
          [
            "A 5 V-powered I2C module has its pull-ups to 5 V. You wire SDA and SCL to an ESP32. The risk?",
            "The lines idle at 5 V, over the pin limit",
            "I2C cannot run at 3.3 V on any module",
            "The module's address shifts to a new one",
            "Power the module from 3V3 if it allows, or use an I2C level shifter.",
          ],
        ],
        source: "wokwi",
        video: [
          {
            id: "IyGwvGzrqp8",
            title: "Serial Communications Explained: UART, I2C, and SPI",
            channel: "Electronoobs",
            start: 194,
            end: 676,
          },
          {
            id: "6IAkYpmA1DQ",
            title: "How I2C Communication Works and How To Use It with Arduino",
            channel: "How To Mechatronics",
            end: 430,
          },
        ],
        notice: [
          "Electronoobs, 4:01–5:35: UART has no clock, so both sides must use the same speed. One side's TX feeds the other's RX.",
          "Electronoobs, 9:48: SPI shares clock and data wires but needs one chip-select wire per device.",
          "HowToMechatronics, 1:19: SDA and SCL only pull low, so pull-up resistors hold them high. At 6:42 a scanner lists each device's address.",
          "At 5:49 he powers the modules from 5 V. On your ESP32 use 3V3, so the pull-ups never sit at 5 V.",
        ],
      },
      card: {
        scene: "buses",
        see: "Every module has VCC, GND and signal pins. Power goes on VCC and GND only; swap them and the module's protection diode carries a short. The signal pins then join a bus: UART, I2C or SPI.",
        play: {
          build: L.moduleRail,
          text: "Power the module. Then swap VCC and GND and watch its protection diode carry the short. The buses themselves run in Wokwi, below.",
          goals: [
            {
              text: "Swap VCC and GND (turn the supply around)",
              test: (b) =>
                !!find(b, "src")?.reversed &&
                (hot(b, "esd") || burntKind(b, "diode")),
            },
            {
              text: "Brown out the module with too little voltage",
              test: (b) => brownout(b, "mod"),
            },
          ],
        },
        safety:
          "Sim only. When you own a real module, check VCC to GND with the meter on Ω before first power: under 50 Ω means a short.",
        check: ["seed-38", "seed-44"],
      },
    },
  ],
};
