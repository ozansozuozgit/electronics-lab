// Teen-level step guides for lessons 70–90: ESP32, power, capacitors,
// transistors, motors, relays, fault-finding and building with AI.
//
// ESP32 layout used in every USB lesson: the board sits at the row 1 end,
// USB socket pointing off the end, pins straddling the middle gap. Its pins
// fill rows 1 to about 22 (depending on the board), so parts go in rows
// 24–30 and the left blue rail beside those rows becomes the board's ground.
// A jumper whose one end is in a board pin's row is described in words only:
// that row differs from board to board.
import type { Guide, GuideStep } from "../steps.ts";

// ── Shared ESP32 steps ─────────────────────────────────────────────────────

const usbOff: GuideStep = {
  do: "Unplug the USB cable from the board.",
  why: "Never move a wire while the board has power.",
};

const seat: GuideStep[] = [
  {
    do: "Hold the board pins-down, with its USB socket pointing away from you, past the row 1 end of the breadboard.",
  },
  {
    do: "Lower it over the middle gap: one pin row above columns a–e, the other above f–j, top pins at row 1.",
    why: "Each pin needs its own row; straddling the gap keeps the two pin rows apart.",
  },
  {
    do: "Press both ends down evenly with your thumbs until the black pin strips sit flat on the breadboard.",
    see: "The pins fill rows 1 to about 22. Rows 24–30 stay free for parts.",
  },
];

const usbOn: GuideStep = {
  do: "Plug a USB data cable into the board's socket, then into the Mac. Two sockets? Use the one marked UART or COM.",
  why: "A charge-only cable lights the board but carries no data.",
  see: "The board's small power LED lights.",
};

const gnd = (hole: string): GuideStep => ({
  do: `Find a pin printed GND (or G). Push a jumper into a free hole in its row, and its other end into ${hole}.`,
  why: "That blue rail is now the board's ground, 0 V.",
});

const gpio4To = (hole: string): GuideStep => ({
  do: `Find the pin printed 4 (or D4, IO4, GPIO 4). Push a jumper into a free hole in its row, other end into ${hole}.`,
  why: "Check your own board's labels: pin positions differ between boards.",
});

const upload = (ask: string): GuideStep[] => [
  { do: "Ask your AI for " + ask },
  {
    do: "Paste the sketch into Arduino IDE over everything in the editor.",
  },
  {
    do: "Click Upload, the round right-arrow button at the top left.",
    see: "The bottom panel ends with 'Hard resetting'. Stuck at 'Connecting'? Hold BOOT, tap EN (or RST), let go of BOOT.",
  },
];

// Upload first, wire the pin after: the last lesson's sketch may still drive
// the pin, and a button or pot end would short it.
const afterUpload: GuideStep = {
  do: "Unplug the USB cable again before the next wire.",
  why: "The new sketch is saved on the board now, so the pin is an input before anything touches it.",
};

const monitor: GuideStep = {
  do: "Click Serial Monitor, the magnifier icon at the top right, and pick 115200 baud in its speed menu.",
};

const probes = (red: string, black: string, text: string): GuideStep => ({
  do: text,
  add: [
    { kind: "probe", lead: "black", pin: black },
    { kind: "probe", lead: "red", pin: red },
  ],
});

const usbFinish: GuideStep[] = [
  usbOff,
  { do: "Pull out the parts and jumpers you added, and put them back in their drawers." },
  {
    do: "Lift the board out by rocking it gently from end to end.",
    why: "Pulling one end hard bends the pins.",
  },
  { do: "Turn the meter dial to OFF." },
];

// ── Shared bench-supply steps ─────────────────────────────────────────────

const clips = (v: string): GuideStep[] => [
  {
    do: "Push one end of a short jumper into hole L+1 on the left red rail. Bend it so the other end sticks up.",
  },
  {
    do: "Clip the red crocodile clip onto that jumper's bare top end.",
    add: [{ kind: "clip", lead: "red", pin: "L+1" }],
  },
  {
    do: "Push another short jumper into hole L-1 on the left blue rail, bent upright the same way.",
  },
  {
    do: "Clip the black crocodile clip onto that jumper's top end.",
    why: `Once OUT is on, the whole red rail is +${v} V and the whole blue rail is 0 V, ground.`,
    see: "The two clips do not touch each other.",
    add: [{ kind: "clip", lead: "black", pin: "L-1" }],
  },
];

const outOn = (see?: string): GuideStep => ({ do: "If OUT is dark, press it so it lights.", ...(see ? { see } : {}) });
const outOff: GuideStep = { do: "If OUT is lit, press it so it goes dark." };

const benchFinish = (meter = true): GuideStep[] => [
  outOff,
  { do: "Unclip the red and black crocodile clips and lay them apart." },
  { do: "Pull out the parts and jumpers, and put them back in their drawers." },
  ...(meter ? [{ do: "Turn the meter dial to OFF." }] : []),
  { do: "Press POWER to switch the supply off." },
];

// ── The guides ─────────────────────────────────────────────────────────────

export const guides: Record<number, Guide> = {
  // 70 ── What a microcontroller is
  70: {
    big: "Pins are not all alike: check your exact board's pinout before you wire anything.",
    idea: "A microcontroller is a tiny computer on one chip. It runs one program forever and has pins instead of a screen. A pin can put out 3.3 V or 0 V, read a voltage, or talk to a module. Not every pin is free: strapping pins decide how the board starts, some run the flash memory, and some can only read. Classic ESP32 (metal can says ESP32-WROOM-32): GPIO 6–11 run the flash, 34–39 only read, and 0, 2, 5, 12 and 15 are strapping pins. ESP32-S3: no GPIO 22–25, strapping pins 0, 3, 45 and 46, and 26–32 (often 33–37) run flash and extra memory. GPIO 4 is a plain pin on both.",
    parts: [
      "ESP32 dev board (the one with a USB socket)",
      "USB data cable: micro-USB or USB-C to fit the board, other end to fit your Mac",
      "Full-size breadboard",
      "3 jumper wires (male-to-male)",
      "A few male-to-female jumpers, only if your board turns out too wide",
      "Multimeter",
    ],
    build: [
      usbOff,
      {
        do: "Read the metal can on the board: ESP32-WROOM-32 (or similar) means classic; ESP32-S3 means S3.",
      },
      {
        do: "If your S3-labeled item has no USB socket, set it aside and use the dev board.",
        why: "Without a socket it is a bare module or adapter, not a dev board.",
      },
      {
        do: "Search the web for your board's exact name plus 'pinout', and save the picture.",
        why: "Pin numbers belong to one board, not to every ESP32.",
      },
      {
        do: "On the board, find the pins printed GND, 3V3, 5V (or VIN) and 4 (may say D4, IO4 or GPIO 4).",
        why: "If the labels are printed only underneath, note where these pins are before you seat it.",
      },
      ...seat,
      {
        do: "Check that GND, 3V3 and 5V each have at least one free hole in their row.",
        see: "A narrow board leaves free holes on both sides. A wide board leaves free holes on one side only.",
      },
      {
        do: "If a pin you need has no free hole, pull the board out and shift it one column toward the other side.",
      },
      {
        do: "Still blocked? Leave the board off the breadboard and slide male-to-female jumpers onto its pins instead.",
        why: "The female end grips the pin; the male end goes into the breadboard.",
      },
      gnd("L-26"),
      {
        do: "Find the pin printed 3V3. Push a jumper into a free hole in its row, and its other end into hole a28.",
        why: "Row 28 becomes a safe test point for 3V3, away from the other pins.",
      },
      {
        do: "Find the pin printed 5V (or VIN). Push a jumper into a free hole in its row, other end into hole a30.",
      },
      { do: "Check that no jumper's metal end touches another jumper." },
      usbOn,
    ],
    measure: [
      [
        probes("d28", "L-30", "Slide the black probe tip into hole L-30 on the blue rail, and the red probe tip into hole d28."),
        { do: "Read the meter: about 3.3 V." },
      ],
      [
        probes("d30", "L-30", "Keep black in L-30. Move the red probe tip to hole d30, the 5V test row."),
        {
          do: "Read the meter: about 4.6–5.1 V.",
          why: "A little under 5 V is normal: a protection diode on the board drops a few tenths of a volt.",
        },
      ],
    ],
    finish: usbFinish,
  },

  // 71 ── Upload and the serial monitor
  71: {
    big: "The serial monitor shows what the sketch says it did; the meter shows what the pin did.",
    idea: "The AI writes a sketch, which is the program. Arduino IDE 2 turns it into machine code and sends it over USB. A charge-only USB cable powers the board but shows no port, because it has no data wires. The serial monitor is a text window where the board prints what it is doing, like console.log for hardware. Example: a sketch sets GPIO 4 HIGH for 5 s and prints 'GPIO 4 HIGH', then LOW for 5 s and prints 'GPIO 4 LOW', at 115200 baud (the text speed). The meter on GPIO 4 follows it: about 3.3 V, then about 0 V. When the monitor and the meter disagree, believe the meter.",
    parts: [
      "ESP32 dev board",
      "USB data cable that fits the board and your Mac",
      "Mac with internet, for Arduino IDE 2",
      "Full-size breadboard",
      "2 jumper wires",
      "Multimeter",
    ],
    build: [
      {
        do: "Download Arduino IDE 2 from arduino.cc/en/software and install it like any Mac app.",
      },
      {
        do: "Open Arduino IDE and click Boards Manager, the second icon in the left sidebar.",
      },
      {
        do: "Type esp32 in its search box and click Install under 'esp32 by Espressif Systems'.",
        see: "After a few minutes it says Installed.",
      },
      usbOff,
      ...seat,
      gpio4To("a25"),
      gnd("L-26"),
      usbOn,
      {
        do: "In Arduino IDE open Tools, then Port, and pick the new port: cu.usbserial, cu.SLAB_USBtoUART or cu.usbmodem, plus some numbers.",
        why: "No new port usually means a charge-only cable: try another one.",
      },
      {
        do: "Open Tools, then Board, then esp32, and pick ESP32 Dev Module (classic) or ESP32S3 Dev Module (S3).",
      },
      ...upload(
        "a sketch: GPIO 4 HIGH 5 s, printing 'GPIO 4 HIGH', then LOW 5 s, printing 'GPIO 4 LOW', at 115200 baud.",
      ),
      {
        ...monitor,
        see: "GPIO 4 HIGH and GPIO 4 LOW take turns every 5 seconds.",
      },
      {
        do: "On an S3 that prints nothing, set Tools, USB CDC On Boot, to Enabled and upload again.",
      },
    ],
    measure: [
      [
        probes("d25", "L-30", "Slide the black probe tip into L-30 and the red probe tip into d25, the GPIO 4 row."),
        { do: "When the monitor shows GPIO 4 HIGH, read the meter: about 3.3 V." },
      ],
      [
        { do: "Keep both probes still and wait for the monitor to print GPIO 4 LOW." },
        { do: "Read the meter: about 0 V (under 0.2 V)." },
      ],
    ],
    finish: usbFinish,
  },

  // 72 ── Digital output: drive an LED
  72: {
    big: "A pin is a signal, not a power source: a few mA for an LED, a transistor beyond.",
    idea: "A digital output is a switch inside the chip. HIGH joins the pin to 3.3 V; LOW joins it to ground, 0 V. The pin has a little resistance inside, so its voltage sags as you draw more current (the amount of electricity moving through). Keep each pin under about 10–12 mA; 40 mA is the damage limit, not a target. Example: GPIO 4 HIGH through 330 Ω and a red LED leaves about 1.3 V across the resistor, so about 4 mA. A blue or white LED needs nearly 3 V itself and only glows dimly. A small motor wants hundreds of mA, far past any pin: it needs a transistor or driver.",
    parts: [
      "ESP32 dev board and its USB data cable",
      "330 Ω resistor (bands orange, orange, brown; on 5-band ones orange, orange, black, black)",
      "Red LED (the longer leg is +)",
      "Full-size breadboard",
      "2 jumper wires",
      "Multimeter",
    ],
    build: [
      usbOff,
      ...seat,
      gpio4To("a25"),
      {
        do: "Put the 330 Ω resistor from hole b25 to hole b28.",
        add: [{ kind: "resistor", from: "b25", to: "b28", ohms: 330 }],
      },
      {
        do: "Put the red LED's long leg in hole a28 and its short leg in L-28 on the blue rail.",
        add: [{ kind: "led", long: "a28", short: "L-28", color: "red" }],
      },
      gnd("L-26"),
      usbOn,
      ...upload("a sketch that sets GPIO 4 HIGH and prints 'GPIO 4 HIGH' once a second, at 115200 baud."),
      { ...monitor, see: "The LED glows and the monitor prints GPIO 4 HIGH." },
    ],
    measure: [
      [
        probes("d25", "L-30", "Slide the black probe tip into L-30 and the red probe tip into d25, the GPIO 4 row."),
        { do: "Read the meter: about 3.2 V." },
      ],
      [
        probes("d25", "d28", "Move the red probe to d25 and the black probe to d28: the two ends of the resistor."),
        {
          do: "Read the meter: about 1.3 V.",
          why: "Current = voltage ÷ resistance: 1.3 V ÷ 330 Ω ≈ 0.004 A, about 4 mA. No need to break the loop with the meter.",
        },
      ],
    ],
    finish: [
      ...usbFinish,
    ],
  },

  // 73 ── Digital input and pull-ups
  73: {
    big: "Every button input needs a pull-up or pull-down, or it reads random noise.",
    idea: "An input pin only looks at voltage. Above about 2.5 V reads HIGH; below about 0.8 V reads LOW. A pin joined to nothing floats: it picks up noise and reads random values. A pull-up resistor holds it at 3.3 V, and a button joins it to ground when pressed. The ESP32 has a built-in pull-up of about 45 kΩ; the sketch turns it on with INPUT_PULLUP. With a button from GPIO 4 to GND, released reads about 3.3 V and prints 1. Pressed reads 0 V and prints 0. Pressed means LOW, which surprises people. While pressed, the pull-up wastes only about 0.07 mA.",
    parts: [
      "ESP32 dev board and its USB data cable",
      "Push button with four legs",
      "Full-size breadboard",
      "3 jumper wires",
      "Multimeter",
    ],
    build: [
      usbOff,
      ...seat,
      {
        do: "Push the button across the middle gap, its legs in holes e25, f25, e27 and f27.",
        why: "Diagonal legs, like e25 and f27, are always on opposite sides of the switch.",
        add: [{ kind: "button", rowA: 25, rowB: 27 }],
      },
      {
        do: "Put a jumper from hole j27 to R-27 on the right blue rail.",
        why: "Ground reaches row 27 on the right; GPIO 4 will reach row 25 on the left: diagonal.",
        add: [{ kind: "jumper", from: "j27", to: "R-27", color: "black" }],
      },
      {
        do: "Find a pin printed GND (or G). Push a jumper into a free hole in its row, and its other end into R-30.",
        why: "The right blue rail is now the board's ground.",
      },
      usbOn,
      ...upload("a sketch that sets GPIO 4 to INPUT_PULLUP and prints digitalRead(4) every 200 ms, at 115200 baud."),
      afterUpload,
      gpio4To("a25"),
      { ...usbOn, why: undefined },
      { ...monitor, see: "A column of 1s scrolls past." },
    ],
    measure: [
      [
        probes("c25", "R-29", "Slide the black probe tip into R-29 and the red probe tip into c25, the GPIO 4 row."),
        { do: "Without pressing the button, read the meter: about 3.3 V. The monitor prints 1." },
      ],
      [
        { do: "Hold the button down with one finger. Keep the probes where they are." },
        { do: "Read the meter: about 0 V. The monitor prints 0." },
      ],
    ],
    finish: usbFinish,
  },

  // 74 ── Analog input: read a voltage
  74: {
    big: "The ADC turns a pin's voltage into a number; feed it from 3V3 and trust millivolts.",
    idea: "An ADC (analog-to-digital converter) turns the voltage on a pin into a number. On an ESP32 that is 0 to 4095 for about 0 to 3.1 V. A pot (a knob that works as a voltage divider), or a resistive sensor in a divider, turns a knob, light or moisture into a voltage. Example: pot ends on 3V3 and GND, middle leg on GPIO 4. Halfway gives about 1.65 V and a raw number near 2000. Your capacitive soil sensor works the same way: its voltage falls as the soil gets wetter. The ESP32's ADC is a few percent off and squashed near both ends, so read millivolts with analogReadMilliVolts and keep signals in the middle.",
    parts: [
      "ESP32 dev board and its USB data cable",
      "Blue potentiometer (a knob with three legs; the middle leg is the wiper)",
      "Full-size breadboard",
      "4 jumper wires",
      "Multimeter",
    ],
    build: [
      usbOff,
      ...seat,
      {
        do: "Push the pot's three legs into holes c26, c27 and c28, middle leg in c27.",
        see: "Legs wider apart? Use c26, c28 and c30, with the wiper in c28. Then the ground jumper goes from a30 to L-28, the GPIO 4 jumper from a28, and you probe e28.",
        add: [{ kind: "pot", a: "c26", wiper: "c27", b: "c28", label: "Blue pot" }],
      },
      {
        do: "Find the pin printed 3V3. Push a jumper into a free hole in its row, and its other end into a26.",
        why: "Never use the 5V or VIN pin here: over about 3.6 V harms the input.",
      },
      {
        do: "Put a jumper from hole a28 to L-28 on the left blue rail. Wider pot (c26, c28, c30)? Use a30 to L-28 instead: a28 is its middle leg.",
        why: "This end of the pot goes to ground. Never ground the middle leg: turned all the way, that joins 3V3 straight to ground.",
        add: [{ kind: "jumper", from: "a28", to: "L-28", color: "black" }],
      },
      gnd("L-24"),
      usbOn,
      ...upload("a sketch printing analogRead(4) and analogReadMilliVolts(4) every 500 ms, at 115200 baud."),
      afterUpload,
      {
        do: "Push a jumper into hole a27, and its other end into a free hole in the row of the pin printed 4.",
        why: "The middle leg, the wiper, carries the knob's voltage to GPIO 4. Wider pot (c26, c28, c30)? Use a28 instead.",
      },
      { ...usbOn, why: undefined },
      monitor,
      {
        do: "Turn the knob slowly from one end to the other and watch both numbers.",
        see: "About 0 at one end, 4095 at the other.",
      },
    ],
    measure: [
      [
        probes("e27", "L-30", "Slide the black probe tip into L-30 and the red probe tip into e27, the wiper row (e28 for a wider pot)."),
        { do: "Turn the knob slowly until the meter shows 1.00 V." },
        { do: "Read the meter: about 1.00 V (0.95 to 1.05 is fine)." },
      ],
      [
        { do: "Leave the knob alone and take your hand away." },
        { do: "Read the millivolts the serial monitor prints: about 1000 mV, within a few percent." },
      ],
    ],
    finish: usbFinish,
  },

  // 75 ── PWM: fast on and off
  75: {
    big: "PWM sets the average, not the peak: every pulse is still a full 3.3 V.",
    idea: "A pin can only be 3.3 V or 0 V. PWM (pulse-width modulation) switches it on and off fast, about 1,000 times a second, and sets the share of time it is on: the duty cycle. An LED or motor can't follow each pulse, so it responds to the average. The pulses are still a full 3.3 V tall. Example: 25% duty on GPIO 4 at 1 kHz is on for 0.25 ms of every 1 ms. A meter on ⎓V averages that to about 0.8 V. At 75% it reads about 2.4 V and the LED is brighter. Servos use PWM differently: 50 pulses a second, and the pulse length sets the angle.",
    parts: [
      "ESP32 dev board and its USB data cable",
      "330 Ω resistor (bands orange, orange, brown; on 5-band ones orange, orange, black, black)",
      "Red LED (the longer leg is +)",
      "Full-size breadboard",
      "2 jumper wires",
      "Multimeter",
    ],
    build: [
      usbOff,
      ...seat,
      gpio4To("a25"),
      {
        do: "Put the 330 Ω resistor from hole b25 to hole b28.",
        add: [{ kind: "resistor", from: "b25", to: "b28", ohms: 330 }],
      },
      {
        do: "Put the red LED's long leg in hole a28 and its short leg in L-28 on the blue rail.",
        add: [{ kind: "led", long: "a28", short: "L-28", color: "red" }],
      },
      gnd("L-26"),
      usbOn,
      ...upload("a sketch that runs analogWrite(4, 64), which is 25% duty, and prints the duty, at 115200 baud."),
      { ...monitor, see: "The LED glows dimly." },
    ],
    measure: [
      [
        probes("d25", "L-30", "Slide the black probe tip into L-30 and the red probe tip into d25, the GPIO 4 row."),
        { do: "Read the meter: about 0.8 V, with the LED dim." },
      ],
      [
        { do: "In the sketch, change analogWrite(4, 64) to analogWrite(4, 191)." },
        { do: "Click Upload again and wait for 'Hard resetting'.", see: "The LED gets brighter." },
        { do: "Keep the probes where they are and read the meter: about 2.4 V." },
      ],
    ],
    finish: usbFinish,
  },

  // 76 ── Logic levels: 3.3 V vs 5 V
  76: {
    big: "Never let more than 3.3 V reach an ESP32 pin; divide 5 V signals down first.",
    idea: "An ESP32 pin runs at 3.3 V and takes at most about 3.6 V. A 5 V signal drives current through the pin's protection diode into the 3.3 V rail, which can kill the pin or board. Going down, use a divider with margin, or a level shifter. Example: HC-SR04 Echo is 5 V. 2.2 kΩ from Echo to the pin and 3.3 kΩ from the pin to GND gives about 3.0 V, under 3.3 V even when USB runs at 5.3 V. A common 1 kΩ / 2 kΩ gives 3.3–3.5 V: too close. Going up, 3.3 V is HIGH for many 5 V inputs, like the HC-SR04's Trig, but a WS2812 strip wants about 3.5 V.",
    parts: [
      "ESP32 dev board and its USB data cable",
      "2.2 kΩ resistor (bands red, red, red; on 5-band ones red, red, black, brown)",
      "3.3 kΩ resistor (bands orange, orange, red; on 5-band ones orange, orange, black, brown)",
      "Full-size breadboard",
      "2 jumper wires",
      "Multimeter",
    ],
    build: [
      usbOff,
      ...seat,
      {
        do: "Find the pin printed 5V (or VIN). Push a jumper into a free hole in its row, and its other end into a25.",
      },
      {
        do: "Put the 2.2 kΩ resistor from hole b25 to hole b29.",
        add: [{ kind: "resistor", from: "b25", to: "b29", ohms: 2200 }],
      },
      {
        do: "Put the 3.3 kΩ resistor from hole a29 to L-29 on the left blue rail.",
        add: [{ kind: "resistor", from: "a29", to: "L-29", ohms: 3300 }],
      },
      gnd("L-26"),
      {
        do: "Leave row 29 unconnected to any GPIO.",
        why: "You measure it first; only a reading under 3.3 V may go near a pin.",
      },
      usbOn,
    ],
    measure: [
      [
        probes("d25", "L-30", "Slide the black probe tip into L-30 and the red probe tip into d25, the 5V row."),
        { do: "Read the meter: about 4.6–5.1 V." },
      ],
      [
        probes("d29", "L-30", "Keep black in L-30. Move the red probe tip to d29, the divider's middle."),
        { do: "Read the meter: about 2.8–3.1 V, under 3.3 V." },
      ],
    ],
    finish: usbFinish,
  },

  // 77 ── Modules, UART, I2C and SPI (Wokwi)
  77: {
    big: "Check each module's voltage, bus and pins, then prove it with a scanner first.",
    idea: "A module is a sensor or chip on a small board, with VCC, GND and signal pins. Power goes on VCC and GND only: swap them and the module's protection diode carries a short. UART is two wires, TX (send) and RX (receive), crossed between the two sides. I2C is two shared wires, SDA and SCL: each device answers to its own address, and pull-up resistors hold the lines high. SPI uses three shared wires plus one chip-select wire per device, and is fastest. Example: an OLED at 0x3C and a motion sensor at 0x68 share GPIO 21 (SDA) and 22 (SCL) on a classic ESP32; an S3 uses GPIO 8 and 9.",
    parts: [
      "Your laptop with this lesson and a web browser open",
      "Nothing on the bench: this runs in Wokwi until you own an I2C module",
    ],
    build: [
      {
        do: "In this lesson's Try it section, click Open Wokwi.",
        see: "A new ESP32 project opens in a new tab. No account needed.",
      },
      {
        do: "Click Copy sketch.ino. In Wokwi, click the sketch.ino tab, press Cmd+A, then Cmd+V.",
      },
      {
        do: "Click Copy diagram.json. In Wokwi, click the diagram.json tab, press Cmd+A, then Cmd+V.",
        see: "The drawing shows the ESP32, an OLED and an MPU6050 motion sensor.",
      },
      {
        do: "Trace the wires in the drawing: both VCC to 3V3, both GND to GND, both SDA to 21, both SCL to 22.",
      },
      {
        do: "Press the green play button above the drawing.",
        see: "The serial monitor opens under the drawing and prints each address the scanner finds.",
      },
    ],
    measure: [
      [{ do: "Read the last line of the serial monitor: Devices found: 2 (0x3C and 0x68)." }],
      [
        { do: "Press the stop button, the square where play was." },
        { do: "Click the blue wire on the OLED's SDA pin in the drawing, and press the Delete key." },
        { do: "Press the green play button again." },
        { do: "Read the last line: Devices found: 1 (only 0x68)." },
      ],
    ],
    finish: [
      { do: "Press stop and close the Wokwi tab." },
      { do: "Nothing to put away: no real parts were used." },
    ],
  },

  // 78 ── Power budgets and brownouts
  78: {
    big: "A supply gives what parts take, up to its limit; past that, its voltage sags.",
    idea: "A supply's rating is the most it can give, not what it forces in. Each part takes its own current, and the supply gives the sum. When the parts want more than the supply can give, its voltage sags for everything on it. A board that sags below its minimum voltage resets: a brownout. Example: an ESP32 board idles near 80 mA but takes bursts of a few hundred mA when Wi-Fi transmits. A small servo takes 100–250 mA moving and up to about 0.7 A stalled. Budget 0.5 A for the board and 1 A for the servo, add a third for margin: a 5 V, 2 A supply. A USB 2.0 port gives 500 mA: not enough.",
    parts: [
      "Two 330 Ω resistors (bands orange, orange, brown; on 5-band ones orange, orange, black, black)",
      "Full-size breadboard",
      "4 short jumper wires",
    ],
    build: [
      ...clips("5"),
      {
        do: "Put a jumper from L+10 on the red rail to hole a10.",
        add: [{ kind: "jumper", from: "L+10", to: "a10", color: "red" }],
      },
      {
        do: "Put one 330 Ω resistor from hole c10 to hole c15.",
        add: [{ kind: "resistor", from: "c10", to: "c15", ohms: 330 }],
      },
      {
        do: "Put a jumper from hole a15 to L-15 on the blue rail.",
        why: "Now the resistor sits between +5 V and ground.",
        add: [{ kind: "jumper", from: "a15", to: "L-15", color: "black" }],
      },
    ],
    measure: [
      [
        outOn("CV lights under the top display: the supply holds 5 V."),
        { do: "Read the middle display: about 0.015, which is 15 mA." },
      ],
      [
        outOff,
        {
          do: "Press A-FINE until the 5 in 0.050 blinks. Turn it counterclockwise to 2, then wait 3 seconds: 0.020.",
          why: "With OUT off, the middle display shows the limit you set: now 20 mA.",
        },
        {
          do: "Put the second 330 Ω resistor from hole d10 to hole d15, beside the first.",
          why: "Two loads side by side want about 30 mA, more than the limit.",
          add: [{ kind: "resistor", from: "d10", to: "d15", ohms: 330 }],
        },
        outOn("CC lights instead of CV: the supply holds 20 mA and lowers the voltage."),
        { do: "Read the top display: about 3.3 V, with CC lit." },
      ],
    ],
    finish: benchFinish(false),
  },

  // 79 ── Regulators: LDO vs buck
  79: {
    big: "LDOs burn extra volts as heat, bucks switch them away; measure any regulator's output first.",
    idea: "A regulator holds its output voltage steady while the input and the load change. An LDO (linear regulator) turns the extra volts into heat. It needs its input above its output by its dropout: a few tenths of a volt on good ones, about 1.2 V on the common AMS1117. A buck converter steps voltage down by switching fast, and wastes little. A boost converter steps it up. Example: 5 V to 3.3 V at 100 mA, an LDO wastes about 0.17 W: fine. 12 V to 5 V at 1 A wastes 7 W and cooks; a buck does it at about 90% efficiency. The AMS1117-3.3 on ESP32 boards and on your power module needs about 4.5 V in.",
    parts: [
      "ELEGOO breadboard power module (two jumper caps, a barrel jack and a power button)",
      "Barrel plug with screw terminals marked + and − (from your barrel adapter accessories)",
      "2 short jumper wires, to stand in the screw terminals",
      "Small flat screwdriver from the precision set",
      "Full-size breadboard",
      "Multimeter",
    ],
    build: [
      {
        do: "No barrel plug with screw terminals? Stop here and do this lesson on the live bench only.",
      },
      {
        do: "Turn the module over and find its two pin pairs, marked + and −, one pair per side.",
      },
      {
        do: "Push the module into the row 1 end of the breadboard: + pins into the red rails, − pins into the blue rails.",
        see: "Its barrel jack and USB socket face out past the end of the breadboard.",
      },
      {
        do: "Move the left side's yellow jumper cap onto the pins labelled 5V.",
        why: "Each cap sets the voltage on its own side's rails.",
      },
      { do: "Move the right side's jumper cap onto the pins labelled 3.3V." },
      { do: "Check the module is off: its LED is dark. If lit, press its power button once." },
      { do: "Loosen the barrel plug's + screw a few turns with the small flat screwdriver." },
      {
        do: "Push one end of a short jumper into the + terminal and tighten the screw.",
        see: "Tug it gently: it stays put.",
      },
      { do: "Do the same with a second jumper in the − terminal." },
      {
        do: "Clip the red crocodile clip onto the free end of the + jumper.",
        why: "A crocodile clip cannot go in a screw terminal, so the jumper stands in.",
      },
      {
        do: "Clip the black crocodile clip onto the free end of the − jumper.",
        see: "The two clips do not touch each other.",
      },
      {
        do: "Push the barrel plug into the module's round barrel jack, not its USB socket.",
        why: "On ELEGOO modules the USB socket is an output.",
      },
      { do: "Leave the rest of the breadboard empty." },
    ],
    measure: [
      [
        outOn(),
        { do: "Press the module's power button.", see: "The module's LED lights." },
        probes("L+20", "L-20", "Slide the black probe tip into L-20 and the red probe tip into L+20, on the 5V side."),
        { do: "Read the meter: about 5 V." },
      ],
      [
        probes("R+20", "R-20", "Move the black probe to R-20 and the red probe to R+20, on the 3.3V side."),
        { do: "Read the meter: about 3.3 V." },
      ],
    ],
    finish: [
      { do: "Press the module's power button so its LED goes dark." },
      outOff,
      { do: "Unclip both crocodile clips and lay them apart." },
      { do: "Pull the barrel plug out of the module's jack." },
      { do: "Lift the module straight up out of the breadboard." },
      { do: "Turn the meter dial to OFF." },
      { do: "Press POWER to switch the supply off." },
    ],
  },

  // 80 ── Capacitors that matter
  80: {
    big: "Capacitors cover short dips right beside a part, and they stay charged after power is gone.",
    idea: "A capacitor stores charge beside a part and gives it back fast, covering short supply dips. A 100 nF ceramic (marked 104) at each chip's power pins covers fast, tiny gulps. A big electrolytic near motors, servos and LED strips covers bigger bursts: 470 µF across a servo's supply covers its few-millisecond dip. Electrolytics have a − side, marked by a stripe, and a voltage rating: on a 5 V rail pick 10 V or more. Reversed or run above their rating, they bulge, vent or pop. It can't hold up a rail through a long overload; that needs a stronger supply. It stays charged after the supply is gone: empty it before touching.",
    parts: [
      "Electrolytic capacitor, 100–470 µF, printed rating 10 V or more (stripe marks the − leg; the longer leg is +)",
      "Black rectifier diode (a grey or white band at one end)",
      "10 kΩ resistor (bands brown, black, orange; on 5-band ones brown, black, black, red)",
      "Full-size breadboard",
      "4 short jumper wires",
      "Multimeter",
    ],
    build: [
      ...clips("5"),
      {
        do: "Read the voltage printed on the capacitor's side. It must say 10 V or more.",
        why: "A capacitor run above its rating can pop.",
      },
      {
        do: "Put a jumper from L+10 on the red rail to hole a10.",
        add: [{ kind: "jumper", from: "L+10", to: "a10", color: "red" }],
      },
      {
        do: "Put the diode from hole c10 to hole c14, its band end in c14.",
        why: "The band points away from the supply, so charge can go in but not back out.",
        add: [{ kind: "diode", plain: "c10", band: "c14" }],
      },
      {
        do: "Put the 10 kΩ resistor from hole d14 to hole d18.",
        add: [{ kind: "resistor", from: "d14", to: "d18", ohms: 10000 }],
      },
      {
        do: "Put the capacitor's long (+) leg in hole b18 and its stripe (−) leg in hole b19.",
        add: [{ kind: "cap", plus: "b18", minus: "b19", label: "100–470 µF" }],
      },
      {
        do: "Put a jumper from hole a19 to L-19 on the blue rail.",
        add: [{ kind: "jumper", from: "a19", to: "L-19", color: "black" }],
      },
    ],
    measure: [
      [
        outOn(),
        { do: "Wait 30 seconds while the capacitor charges." },
        probes("c18", "c19", "Slide the red probe tip into c18 (the + row) and the black probe tip into c19 (the − row)."),
        { do: "Read the meter: about 4.5 V." },
      ],
      [
        outOff,
        { do: "Keep both probes in place and wait 20 seconds." },
        { do: "Read the meter: still above 4 V.", why: "The diode stops the charge from leaking back to the supply." },
      ],
    ],
    finish: [
      { do: "Check OUT is dark. Unclip both crocodile clips and lay them apart." },
      {
        do: "Pull the 10 kΩ resistor out of d14 and d18.",
        add: [{ kind: "remove", pins: ["d14", "d18"] }],
      },
      {
        do: "Put the 10 kΩ across the capacitor, from e18 to e19, and leave it there for 30 seconds.",
        why: "The resistor empties the capacitor gently.",
        add: [{ kind: "resistor", from: "e18", to: "e19", ohms: 10000 }],
      },
      {
        do: "Measure across the capacitor again, red in c18 and black in c19: under 0.1 V.",
        why: "Only now is it safe to pull out.",
      },
      { do: "Pull out the parts and jumpers, and put them back in their drawers." },
      { do: "Turn the meter dial to OFF." },
      { do: "Press POWER to switch the supply off." },
    ],
  },

  // 81 ── Protection and batteries
  81: {
    big: "Fuse at battery +, a diode against reversed power, and lithium cells only by the rules.",
    idea: "A fuse is a weak link that opens before your wires or battery overheat. It goes as close to battery + as you can, rated a bit above normal current: a build taking 300 mA gets a 500 mA fuse at the battery. A diode in series blocks reversed power, at a cost: a 1N4007 drops about 0.7 V, so 5 V in reaches the board as about 4.3 V. A Schottky diode drops about 0.3 V, a P-channel MOSFET almost nothing. Lithium cells (LiPo pouches, 18650s) have almost no internal resistance, so a short can deliver tens of amps and start a fire. Full is 4.2 V, nominal about 3.7 V, empty about 3.0 V.",
    parts: [
      "Black rectifier diode, probably 1N400x (a grey or white band at one end)",
      "330 Ω resistor (bands orange, orange, brown; on 5-band ones orange, orange, black, black)",
      "Red LED (the longer leg is +)",
      "Full-size breadboard",
      "4 short jumper wires",
      "Multimeter",
    ],
    build: [
      {
        do: "Leave the small unlabelled lithium pouch battery in its drawer. Never connect, charge or puncture it.",
        why: "Unknown cell, unknown protection: a real fire risk.",
      },
      ...clips("5"),
      {
        do: "Put a jumper from L+10 on the red rail to hole a10.",
        add: [{ kind: "jumper", from: "L+10", to: "a10", color: "red" }],
      },
      {
        do: "Put the diode from hole b10 to hole b14, its band end in b14, away from the + side.",
        add: [{ kind: "diode", plain: "b10", band: "b14" }],
      },
      {
        do: "Put the 330 Ω resistor from hole c14 to hole c18.",
        add: [{ kind: "resistor", from: "c14", to: "c18", ohms: 330 }],
      },
      {
        do: "Put the LED's long leg in hole e18 and its short leg in hole e20.",
        add: [{ kind: "led", long: "e18", short: "e20", color: "red" }],
      },
      {
        do: "Put a jumper from hole a20 to L-20 on the blue rail.",
        add: [{ kind: "jumper", from: "a20", to: "L-20", color: "black" }],
      },
    ],
    measure: [
      [
        outOn("The LED lights."),
        probes("d10", "d14", "Slide the red probe tip into d10 (the diode's plain end) and the black into d14 (its band end)."),
        { do: "Read the meter: about 0.7 V." },
      ],
      [
        outOff,
        { do: "Take the probes off and lay them down." },
        { do: "Unclip both crocodile clips from their jumpers." },
        {
          do: "Clip the red crocodile clip onto the jumper in L-1.",
          add: [{ kind: "clip", lead: "red", pin: "L-1" }],
        },
        {
          do: "Clip the black crocodile clip onto the jumper in L+1.",
          see: "The leads are now swapped, like a battery put in backwards.",
          add: [{ kind: "clip", lead: "black", pin: "L+1" }],
        },
        outOn("The LED stays dark."),
        { do: "Read the middle display: 0.000, which is 0 mA." },
      ],
    ],
    finish: benchFinish(),
  },

  // 82 ── Transistor and MOSFET switches
  82: {
    big: "A transistor under the load lets a tiny pin current switch a much bigger one.",
    idea: "A transistor is a switch a pin can work. In an NPN, a small current into the base (B) lets a much larger current pass from collector (C) to emitter (E). A MOSFET's gate takes almost no current; its voltage opens the drain-to-source path. In a low-side switch the load sits between + and the transistor; E or source goes to the ground shared with the board. From a 3.3 V pin, a 1 kΩ base resistor gives about 2.6 mA, plenty for an LED's 10–20 mA. Fully on needs a tenth of the load current: 100 mA wants 10 mA, too much for a pin, so use a logic-level MOSFET, rated at a 2.5 V gate.",
    parts: [
      "2N2222 or 2N3904 transistor from the BJT kit (black, three legs, one flat face)",
      "330 Ω resistor (bands orange, orange, brown; on 5-band ones orange, orange, black, black)",
      "1 kΩ resistor (bands brown, black, red; on 5-band ones brown, black, black, brown)",
      "10 kΩ resistor (bands brown, black, orange; on 5-band ones brown, black, black, red)",
      "Red LED (the longer leg is +)",
      "Full-size breadboard",
      "5 short jumper wires",
      "Multimeter",
    ],
    build: [
      ...clips("5"),
      { do: "Read the exact part number printed on the transistor's flat face." },
      {
        do: "Search that number plus 'datasheet' and open its pinout drawing.",
        why: "A 2N3904 or PN2222A is E, B, C from the left, flat face toward you; many kit 2N2222s are C, B, E.",
      },
      {
        do: "Push the transistor into holes d18, d19 and d20: the C leg in d18, B in d19, E in d20.",
        why: "Turn it round until the drawing's C lands in d18. Wire to the drawing, not to memory.",
        add: [{ kind: "part", label: "transistor", pins: ["d18", "d19", "d20"], legs: ["C", "B", "E"] }],
      },
      {
        do: "Put a jumper from L+12 on the red rail to hole a12.",
        add: [{ kind: "jumper", from: "L+12", to: "a12", color: "red" }],
      },
      {
        do: "Put the 330 Ω resistor from hole b12 to hole b16.",
        add: [{ kind: "resistor", from: "b12", to: "b16", ohms: 330 }],
      },
      {
        do: "Put the LED's long leg in hole c16 and its short leg in hole c18, the C row.",
        add: [{ kind: "led", long: "c16", short: "c18", color: "red" }],
      },
      {
        do: "Put a jumper from hole a20 (the E row) to L-20 on the blue rail.",
        add: [{ kind: "jumper", from: "a20", to: "L-20", color: "black" }],
      },
      {
        do: "Put the 10 kΩ resistor from hole a19 (the B row) to L-19 on the blue rail.",
        why: "This pull-down keeps the transistor off when nothing drives the base.",
        add: [{ kind: "resistor", from: "a19", to: "L-19", ohms: 10000 }],
      },
      {
        do: "Put the 1 kΩ resistor from hole b19 to hole b24.",
        why: "Row 24 is your stand-in for a board pin.",
        add: [{ kind: "resistor", from: "b19", to: "b24", ohms: 1000 }],
      },
      {
        do: "Put a jumper from hole a24 to L-24 on the blue rail.",
        why: "The stand-in pin is now at 0 V: switched off.",
        add: [{ kind: "jumper", from: "a24", to: "L-24", color: "yellow" }],
      },
    ],
    measure: [
      [
        outOn("The LED stays dark: the stand-in pin is off."),
        outOff,
        {
          do: "Move that jumper's rail end from L-24 to L+24 on the red rail.",
          add: [
            { kind: "remove", pins: ["a24", "L-24"] },
            { kind: "jumper", from: "a24", to: "L+24", color: "yellow" },
          ],
        },
        outOn("The LED lights: the stand-in pin is on."),
        probes("e19", "e20", "Slide the black probe tip into e20 (the E row) and the red probe tip into e19 (the B row)."),
        { do: "Read the meter: about 0.7 V." },
      ],
      [
        probes("e18", "e20", "Keep black in e20. Move the red probe tip to e18, the C row."),
        { do: "Read the meter: under 0.3 V." },
      ],
    ],
    finish: benchFinish(),
  },

  // 83 ── Motors and drivers (live bench)
  83: {
    big: "Size the driver and supply for stall current, and give motors their own supply.",
    idea: "A DC motor spins when powered and reverses when you swap its leads; PWM sets its speed. Held still, it takes its stall current, often 5–10 times its running current: a small 6 V gear motor runs at about 200 mA and stalls at about 1 A. Switched off, its coil throws back a voltage spike. A driver chip does the switching and reversing and catches the spike. A DRV8833 gives about 0.5–1.5 A per channel, depending on package and board: check it against each motor's stall current. Give motors their own supply, 470 µF across the driver's supply pins, and its ground joined to the ESP32's. A servo turns to an angle; a stepper moves in fixed steps.",
    parts: [
      "Your laptop with this lesson open",
      "Nothing on the bench: the live bench stands in for the battery, motor and MOSFET",
    ],
    build: [
      {
        do: "Scroll to this lesson's live bench, in the Try it section (pinned on the right on a wide screen).",
      },
      { do: "On the meter bar under the live bench, press Volts." },
      {
        do: "In the Red probe menu under the bench, pick Motor −.",
        why: "You can also drag the red probe tip onto the Motor − dot.",
      },
      { do: "In the Black probe menu, pick Ground." },
      {
        do: "Check the Pin on switch is open. If it is closed, tap it once.",
        see: "The motor is still.",
      },
    ],
    measure: [
      [
        {
          do: "In the Bench section, press Capture this reading. The bench meter shows about 6 V.",
        },
      ],
      [
        { do: "Tap the Pin on switch to close it.", see: "The motor spins up." },
        { do: "Wait two seconds for the motor to reach speed." },
        { do: "Press Capture this reading. The bench meter shows near 0 V." },
      ],
    ],
    finish: [
      { do: "Tap Reset under the live bench to put everything back." },
      {
        do: "Keep real motors off the bench until you own a motor and a driver.",
        why: "Real motors pinch fingers and draw amps when stalled.",
      },
    ],
  },

  // 84 ── Relays (live bench)
  84: {
    big: "A relay is a magnet-worked switch; drive its coil through a transistor, with a diode.",
    idea: "A relay is a coil and a switch. Current in the coil makes a magnet that pulls a contact closed with a click. The coil side and the contact side share no wire, so it can switch AC, DC or a separate battery. A common blue 5 V relay's coil takes about 70 mA, about seven times what a pin should give. So a transistor drives the coil, and a diode across the coil catches its spike. Relay modules carry the transistor, the diode and an LED, and many switch on when IN goes low. The contacts are marked COM, NO (normally open) and NC (normally closed), rated about 10 A at 30 V DC.",
    parts: [
      "Your laptop with this lesson open",
      "Nothing on the bench: the live bench stands in for the relay, lamp and 12 V supply",
    ],
    build: [
      {
        do: "Scroll to this lesson's live bench, in the Try it section (pinned on the right on a wide screen).",
      },
      { do: "On the meter bar under the live bench, press Volts." },
      {
        do: "In the Red probe menu under the bench, pick Lamp +.",
        why: "You can also drag the red probe tip onto the Lamp + dot.",
      },
      { do: "In the Black probe menu, pick Ground." },
      {
        do: "Check the Board pin switch is open. If it is closed, tap it once.",
        why: "It stands in for a pin and the transistor it drives.",
      },
    ],
    measure: [
      [{ do: "In the Bench section, press Capture this reading. The bench meter shows near 0 V." }],
      [
        { do: "Tap the Board pin switch to close it.", see: "The relay contact clicks closed and the lamp lights." },
        { do: "Press Capture this reading. The bench meter shows about 12 V." },
      ],
    ],
    finish: [
      { do: "Tap Reset under the live bench to put everything back." },
      {
        do: "Never wire mains through a breadboard, a cheap relay module or anything in this course.",
      },
    ],
  },

  // 85 ── Datasheet key lines
  85: {
    big: "Search the exact part number, stay inside recommended conditions, and read every number's test conditions.",
    idea: "A datasheet is a part's API docs. Five places matter. Absolute maximum ratings: the cliff edge, never a target. Recommended operating conditions: where you design. Then the characteristics table, pinout and package. Every number holds only under the test conditions printed next to it. Search the exact part number on the body. Example: the ESP32 sheet puts the pin maximum at about 3.6 V and counts above about 2.5 V as high, so a 5 V signal needs a divider landing between, like 2.2 kΩ over 3.3 kΩ: about 3.0 V. Keep pins under about 10–12 mA; 40 mA is the maximum. A 1N4007 drops up to 1.1 V at 1 A, about 0.55 V at the meter's 1 mA.",
    parts: [
      "Black axial rectifier diode (a grey or white band at one end)",
      "2N3904 transistor from the BJT kit (black, three legs, one flat face)",
      "Phone light, to read the tiny printing",
      "Laptop for the datasheets",
      "Full-size breadboard, to hold the parts still",
      "Multimeter",
    ],
    build: [
      { do: "Shine a phone light on one black diode and read the number printed on it, such as 1N4007." },
      {
        do: "Search that number plus 'datasheet', and open a PDF from the maker: onsemi, Vishay or Diodes Inc.",
      },
      {
        do: "Find the maximum forward current, the maximum reverse voltage, and the forward voltage with its test current.",
        see: "A 1N4007 lists up to 1.1 V forward, at 1 A.",
      },
      { do: "Search '2N3904 datasheet', open the onsemi PDF, and find its pinout drawing." },
      {
        do: "Push the diode into the breadboard: plain end in hole c5, banded end in hole c10.",
        add: [{ kind: "diode", plain: "c5", band: "c10" }],
      },
      {
        do: "Hold the 2N3904 flat face toward you, legs down, and compare it with the drawing.",
        see: "onsemi's 2N3904: emitter, base, collector from left to right.",
      },
      {
        do: "Push its legs, left to right, into holes c20, c21 and c22: emitter in c20, base in c21, collector in c22.",
        add: [{ kind: "part", label: "2N3904", pins: ["c20", "c21", "c22"], legs: ["E", "B", "C"] }],
      },
    ],
    measure: [
      [
        probes("d5", "d10", "Slide the red probe tip into d5 (the plain end) and the black probe tip into d10 (the band end)."),
        { do: "Read the meter: about 0.5–0.7 V." },
      ],
      [
        probes("d21", "d20", "Slide the red probe tip into d21 (base) and the black probe tip into d20 (emitter)."),
        { do: "Read the meter: about 0.6–0.75 V." },
      ],
    ],
    finish: [
      { do: "Take the probes off and pull the diode and transistor out." },
      { do: "Put each part back in its own drawer." },
      { do: "Turn the meter dial to OFF." },
    ],
  },

  // 86 ── Measure it live
  86: {
    big: "Weak links hide at rest; measure while current flows, black on ground, red walking the path.",
    idea: "A part with no current through it drops no voltage, so a bad joint, thin wire or tired battery looks fine at rest. Load the circuit and the weak part takes volts. So measure while it runs: black stays on ground, red walks the path from the supply. An early fall in the reading marks the fault. The full supply voltage across a wire or switch means it is open. Example: a 100 Ω resistor plays a corroded joint. With nothing after it, its far end reads 5.0 V. Add a 220 Ω load: about 16 mA passes and the far end falls to about 3.4 V, because the 'joint' takes 1.6 V.",
    parts: [
      "100 Ω resistor, the 'bad joint' (bands brown, black, brown; on 5-band ones brown, black, black, black)",
      "220 Ω resistor, the load (bands red, red, brown; on 5-band ones red, red, black, black)",
      "Full-size breadboard",
      "3 short jumper wires",
      "Multimeter",
    ],
    build: [
      ...clips("5"),
      {
        do: "Put a jumper from L+10 on the red rail to hole a10.",
        add: [{ kind: "jumper", from: "L+10", to: "a10", color: "red" }],
      },
      {
        do: "Put the 100 Ω resistor from hole b10 to hole b15.",
        why: "It plays a corroded joint. Row 15 is now the far end.",
        add: [{ kind: "resistor", from: "b10", to: "b15", ohms: 100 }],
      },
    ],
    measure: [
      [
        outOn(),
        probes("e15", "L-20", "Slide the black probe tip into L-20 on the blue rail and the red probe tip into e15."),
        { do: "Read the meter: about 5 V." },
      ],
      [
        outOff,
        {
          do: "Put the 220 Ω resistor from hole a15 to L-15 on the blue rail.",
          add: [{ kind: "resistor", from: "a15", to: "L-15", ohms: 220 }],
        },
        outOn(),
        { do: "Keep the probes in L-20 and e15. Read the meter: about 3.4 V." },
      ],
    ],
    finish: [
      {
        do: "With OUT still on, move the red probe to e10 and the black probe to e15.",
        see: "About 1.6 V: the drop across the 'bad joint'.",
        add: [
          { kind: "probe", lead: "red", pin: "e10" },
          { kind: "probe", lead: "black", pin: "e15" },
        ],
      },
      ...benchFinish(),
    ],
  },

  // 87 ── Brief the AI
  87: {
    big: "The AI is only as right as your brief: exact board, part numbers, pin map, power map.",
    idea: "The AI only knows what you tell it, and it fills gaps with guesses that sound sure. A good brief names the exact board variant and every module by part number. It adds a pin map (which part goes on which pin) and a power map (what feeds what, at what voltage and current, and where the grounds join). Then ask for three things back: a BOM (bill of materials, the shopping list with part numbers), a wiring table you can check row by row, and a measurement plan that says what the meter should read at each step. Example board line: 'ESP32-DevKitC V4, module ESP32-WROOM-32E, Arduino IDE 2, ESP32 core 3.x.'",
    parts: [
      "ESP32 dev board and its USB data cable",
      "Your AI chat and a text file open on the laptop",
      "Full-size breadboard",
      "3 jumper wires",
      "Multimeter",
    ],
    build: [
      usbOff,
      { do: "Read the metal can on the board: it names the module, such as ESP32-WROOM-32E or ESP32-S3-WROOM-1." },
      { do: "Read the board's printed name, or the seller's listing, for the board name, such as DevKitC V4." },
      { do: "Search that exact board name plus 'pinout', and save the picture." },
      { do: "Write part 1 of your brief, Board: board name, module name, Arduino IDE 2 and your ESP32 core version." },
      { do: "Write part 2, Parts: every module by part number, with the voltage it runs on." },
      { do: "Write part 3, Pin map: which part's pin goes to which GPIO." },
      {
        do: "Write part 4, Power map: what feeds what, at what voltage and current, and where the grounds join.",
      },
      {
        do: "Write part 5: ask for a BOM, a wiring table (from, to, wire colour) and what to measure before and after first power.",
      },
      ...seat,
      gnd("L-26"),
      {
        do: "Find the pin printed 3V3. Push a jumper into a free hole in its row, and its other end into hole a28.",
      },
      {
        do: "Find the pin printed 5V (or VIN). Push a jumper into a free hole in its row, other end into hole a30.",
      },
      usbOn,
    ],
    measure: [
      [
        probes("d28", "L-30", "Slide the black probe tip into L-30 and the red probe tip into d28, the 3V3 test row."),
        { do: "Read the meter: about 3.3 V." },
      ],
      [
        probes("d30", "L-30", "Keep black in L-30. Move the red probe tip to d30, the 5V test row."),
        { do: "Read the meter: about 4.7–5.1 V." },
      ],
    ],
    finish: [
      {
        do: "Type both readings into your power map, such as '3V3 pin: 3.29 V; 5V pin: 4.85 V on USB'.",
        why: "Real numbers beat guesses, for you and for the AI.",
      },
      ...usbFinish,
    ],
  },

  // 88 ── Review the AI's plan
  88: {
    big: "Ten checks on paper and two meter checks on the build, before any power goes in.",
    idea: "Read the AI's plan like a stranger's pull request: assume a bug. Most AI wiring bugs are power bugs: fine on paper, burnt parts at first power. A ten-point checklist catches them in minutes; two meter checks confirm the build before USB goes in. Example plan: 'SG90 servo red to 3V3, signal to GPIO 0. HC-SR04 Echo to GPIO 4. 12 V LED strip through an IRFZ44N, gate on GPIO 5, strip ground to the 12 V adapter.' Five checks fail: servo on 3V3 (motor power), on GPIO 0 (pin choice), 5 V Echo into a pin (levels), an IRFZ44N needing about 10 V on its gate (MOSFET), and a strip ground never joined to the board (ground).",
    parts: [
      "ESP32 dev board and its USB data cable (stays unplugged until both checks pass)",
      "HC-SR04 ultrasonic sensor (two silver 'eyes', pins VCC, Trig, Echo, GND)",
      "2.2 kΩ resistor (bands red, red, red; on 5-band ones red, red, black, brown)",
      "3.3 kΩ resistor (bands orange, orange, red; on 5-band ones orange, orange, black, brown)",
      "Full-size breadboard",
      "4 jumper wires",
      "Multimeter",
    ],
    build: [
      {
        do: "Run the ten checks in this lesson's checklist against the AI's plan in the example, and note which fail.",
      },
      usbOff,
      ...seat,
      {
        do: "Push the HC-SR04's four pins into holes j24 to j27, turned so VCC lands in j24 and GND in j27.",
        see: "Trig sits in j25 and Echo in j26. The sensor's eyes face out past the right edge.",
        add: [{ kind: "part", label: "HC-SR04", pins: ["j24", "j25", "j26", "j27"], legs: ["V", "T", "E", "G"] }],
      },
      {
        do: "Find the pin printed 5V (or VIN). Push a jumper into a free hole in its row, other end into f24.",
        why: "Row 24 is the sensor's VCC.",
      },
      {
        do: "Find the pin printed 4. Push a jumper into a free hole in its row, other end into f25.",
        why: "Row 25 is Trig, which accepts 3.3 V as HIGH.",
      },
      {
        do: "Put a jumper from hole g27 to R-27 on the right blue rail.",
        add: [{ kind: "jumper", from: "g27", to: "R-27", color: "black" }],
      },
      {
        do: "Find a pin printed GND (or G). Push a jumper into a free hole in its row, other end into R-30.",
        why: "Sensor and board now share one ground.",
      },
      {
        do: "Put the 2.2 kΩ resistor from hole g26 (Echo) to hole g29.",
        add: [{ kind: "resistor", from: "g26", to: "g29", ohms: 2200 }],
      },
      {
        do: "Put the 3.3 kΩ resistor from hole h29 to R-29 on the right blue rail.",
        why: "Row 29 is the divider's middle: Echo's 5 V comes out near 3 V.",
        add: [{ kind: "resistor", from: "h29", to: "R-29", ohms: 3300 }],
      },
      { do: "Leave row 29 unconnected to any GPIO for now." },
      { do: "Check that the meter dial is on Ω and the USB cable is still unplugged." },
    ],
    measure: [
      [
        probes("h24", "R-28", "Slide the red probe tip into h24 (the 5V row) and the black probe tip into R-28."),
        { do: "Wait a few seconds for the number to settle." },
        { do: "Read the meter: over 50 Ω, often kΩ and climbing. Near 0 Ω means a short: find it before USB." },
      ],
      [
        {
          do: "Slide the red probe tip into h27, the sensor's GND row.",
          add: [{ kind: "probe", lead: "red", pin: "h27" }],
        },
        { do: "Hold the black probe tip in a free hole of a board GND pin's row." },
        { do: "Read the meter: under 2 Ω." },
      ],
    ],
    finish: [
      { do: "Take the probes off and turn the dial to ⎓V." },
      {
        do: "Move the 2.2 kΩ's top leg from g26 to h24, the 5V row.",
        why: "Echo sits at 0 V when idle, so feed the divider a steady 5 V to test it.",
        add: [
          { kind: "remove", pins: ["g26", "g29"] },
          { kind: "resistor", from: "h24", to: "g29", ohms: 2200 },
        ],
      },
      usbOn,
      {
        do: "Slide the black probe tip into R-28 and the red into i29: about 3.0 V, under 3.3 V.",
        add: [
          { kind: "probe", lead: "black", pin: "R-28" },
          { kind: "probe", lead: "red", pin: "i29" },
        ],
      },
      usbOff,
      {
        do: "Only now may row 29 go to GPIO 18, in a real build. Today, leave it unwired.",
      },
      ...usbFinish.slice(1),
    ],
  },

  // 89 ── Simulate first, build in steps (Wokwi)
  89: {
    big: "Wokwi proves the code and pins; the bench proves the power. Add one part at a time.",
    idea: "Wokwi, a free browser simulator, runs your ESP32 code against virtual parts, so wrong pins and buggy code cost nothing. It checks logic, not electricity: it won't warn about 5 V on a pin, a missing ground or an overloaded regulator. Once it works there, build on the bench one part at a time: add a part, run a short test sketch for just that part, measure, then add the next. When something breaks, you know which part. Example: the pot on GPIO 4 goes first; its test prints 0 at one end, 4095 at the other, about 2000 in the middle. Then the LED on GPIO 18 through 330 Ω, dimmed by PWM: about 50% duty, knob centred.",
    parts: [
      "Your laptop with this lesson and a web browser open",
      "Later, for the real build: ESP32 board, blue potentiometer, red LED, 330 Ω resistor, breadboard",
    ],
    build: [
      {
        do: "In this lesson's Try it section, click Open Wokwi.",
        see: "A new ESP32 project opens in a new tab. No account needed.",
      },
      {
        do: "Click Copy sketch.ino. In Wokwi, click the sketch.ino tab, press Cmd+A, then Cmd+V.",
      },
      {
        do: "Click Copy diagram.json. In Wokwi, click the diagram.json tab, press Cmd+A, then Cmd+V.",
        see: "A pot appears: outer legs on 3V3 and GND, middle leg on GPIO 4.",
      },
      {
        do: "Press the green play button above the drawing.",
        see: "The serial monitor under the drawing prints a number every half second.",
      },
    ],
    measure: [
      [
        { do: "Click the potentiometer in the drawing and drag its knob to the middle." },
        { do: "Read the serial monitor: about 2000 of 4095." },
      ],
      [
        { do: "Press the stop button, the square where play was." },
        { do: "Click the blue + button above the drawing, type LED, and click the LED to add it." },
        { do: "Add a Resistor the same way. Click it and set its resistance to 330 Ω." },
        { do: "Draw a wire: click the ESP32's pin 18, then click the resistor's left end." },
        { do: "Wire the resistor's right end to the LED's bent leg, the anode (A)." },
        { do: "Wire the LED's straight leg, the cathode (C), to a GND pin on the ESP32." },
        {
          do: "Ask your AI to extend the sketch: PWM duty on GPIO 18 set from the pot, printing the duty in percent.",
        },
        { do: "Paste the new sketch over everything in sketch.ino, and press play." },
        { do: "Drag the pot's knob to the middle again.", see: "The LED glows at about half brightness." },
        { do: "Read the serial monitor: about 50%." },
      ],
    ],
    finish: [
      { do: "Press stop. Wokwi keeps the project in this tab until you close it." },
      {
        do: "Later, build the same two steps on your real board: pot first, then LED, unplugging USB before each part.",
      },
    ],
  },

  // 90 ── Debug with the AI, and doubt it
  90: {
    big: "Send the AI numbers, not feelings, and check its pins, specs and safety claims yourself.",
    idea: "'It doesn't work' gives the AI nothing to reason with. Send what you expected, what you measured and where: 'GPIO 4 reads 3.29 V, the LED side of the 330 Ω also reads 3.29 V, LED dark.' Numbers let it reason; descriptions let it guess. Distrust it most where code can't check it: invented pins, libraries or specs, outdated parts, mains wiring and lithium charging. Red flags: GPIO 23 on an S3, which has none; a library missing from the Library Manager; 'ESP32 pins are 5 V tolerant'; an L298N for a small motor, an old driver that wastes about 2 V as heat; an HC-05 module for an ESP32 that already has Bluetooth.",
    parts: [
      "ESP32 dev board and its USB data cable",
      "330 Ω resistor (bands orange, orange, brown; on 5-band ones orange, orange, black, black)",
      "Red LED (the longer leg is +)",
      "Full-size breadboard",
      "2 jumper wires",
      "Multimeter",
    ],
    build: [
      usbOff,
      { do: "Check on your saved pinout that GPIO 4 is a plain, free pin on your board." },
      ...seat,
      gpio4To("a25"),
      {
        do: "Put the 330 Ω resistor from hole b25 to hole b28.",
        add: [{ kind: "resistor", from: "b25", to: "b28", ohms: 330 }],
      },
      {
        do: "Put the LED's short leg in hole a28 and its long leg in L-28 on the blue rail.",
        why: "The LED is backwards on purpose: you will debug it.",
        add: [{ kind: "led", long: "L-28", short: "a28", color: "red" }],
      },
      gnd("L-26"),
      usbOn,
      ...upload("a sketch that sets GPIO 4 high and prints 'GPIO 4 high' every second, at 115200 baud."),
      { ...monitor, see: "The monitor prints GPIO 4 high, but the LED stays dark." },
    ],
    measure: [
      [
        probes("d25", "L-30", "Slide the black probe tip into L-30 and the red probe tip into d25, the GPIO 4 row."),
        { do: "Read the meter: about 3.3 V." },
      ],
      [
        probes("d28", "L-30", "Keep black in L-30. Move the red probe tip to d28, where the resistor meets the LED."),
        { do: "Read the meter: the same as the pin, about 3.3 V." },
      ],
    ],
    finish: [
      {
        do: "Paste both readings into the AI with 'I expected the LED to light', and see whether it finds the backwards LED.",
      },
      usbOff,
      {
        do: "Flip the LED: long leg into a28, short leg into L-28.",
        add: [
          { kind: "remove", pins: ["a28", "L-28"] },
          { kind: "led", long: "a28", short: "L-28", color: "red" },
        ],
      },
      {
        do: "Plug the USB cable back in.",
        see: "The LED lights. Row 28 now reads about 1.8–2 V.",
      },
      ...usbFinish,
    ],
  },
};
