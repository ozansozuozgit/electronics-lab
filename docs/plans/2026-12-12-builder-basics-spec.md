# Builder basics: lesson writing spec

Branch `builder-basics`. This spec is for anyone writing lessons for the new course in `src/basics/`.

## The owner's goal

He wants to learn every concept he needs to start building his own devices with AI help. The AI does the prototyping, the coding and the shopping list. He wants to understand the basics first, so he can follow the AI, wire things safely, and catch it when it is wrong.

- **Concepts and intuition, not engineering.** No formulas to memorise and no deep physics. A number only appears when it matters in practice, for example "a GPIO pin gives a few mA; a motor needs hundreds".
- **Hands-on skills are taught properly, with no corners cut.** That means soldering, the meter, the bench supply, breadboarding, wiring and safety. AI cannot do these for him.
- **Every lesson has a short YouTube video and a simulation,** plus a real bench step whenever one is safe and possible with the parts he owns.
- **Fast:** no filler, no repeating without a reason, no cute detours. He is a full-time software engineer with limited evenings.
- **His analogy:** today's teens don't need to know if-statements to build state-of-the-art apps with AI. They do need to know what an app, a database and an API are.

## Words and style

- Say volts, amps, mA, ohms and watts. **Never** say "push" or "flow" for voltage and current.
- Write short, plain sentences. No hedging and no essay prose. Use the second person ("you").
- Prefer rules of thumb: "an LED wants about 5–15 mA", "pick 330 Ω to 1 kΩ at 5 V".
- Software analogies are welcome when they really help. Don't force them.
- No ellipses in UI strings, except inside a question that is clearly cut off on purpose. Avoid this when you can.
- Every number carries its unit. Use a space before the unit: `330 Ω`, `5 V`, `20 mA`.
- Safety lines are short and concrete.

## His real gear

Inventory lives in `src/seed.ts`. IDs are `seed-N`, by position.

**Instruments:**
- **Crenova MS8233D meter.** Auto-ranging, 6000 counts. Dial from OFF, clockwise: ⎓V, ~V, Ω (with diode and beep, chosen with FUNC), capacitance, Hz%, µA, mA, A, NCV. V and mA share the right-hand jack, and 10A has its own jack.
  - After any mA reading he **must turn the dial back to ⎓V**, or the next voltage probe shorts through the fuse.
  - The mA jack has a small fuse. Never use the 10A jack in these lessons.
  - OL means open, or over range.
- **Jesverty SPS-3010V bench supply.** 0–32 V, 0–10 A. Knobs: V-COARSE, V-FINE, A-COARSE, A-FINE. Buttons: POWER, OUT and OCP. Posts: + and − for the circuit; the green GND post is earth, not circuit ground. Displays show V, A and W.
  - **CV:** it holds your voltage.
  - **CC:** the circuit wants more current than the limit, so it holds the current and lets the voltage drop.
  - **OCP:** cuts the output instead of limiting. It must be **off** for CC demos. Tell him what a trip looks like: the output switches off.
  - With OUT off, the displays show the set V and the limit.
  - **Always:** set V and a low limit with OUT off, wire up, then press OUT. Switch OUT off before moving a wire.

**Owned parts:**
- **Passives:** resistor assortment (330, 430 and 470 Ω confirmed), coloured LEDs, ceramic and electrolytic capacitors, black axial rectifier diodes (probably 1N400x), blue potentiometer, photoresistors, thermistor, buzzers, buttons, small bulbs (voltage unknown).
- **Transistors:** BJT kit with 2N2222, 2N3904, 2N2907, 2N3906, S8050 and others.
- **Boards and modules:** ESP32 dev board, an "ESP32-S3-labeled board or adapter" (unidentified), Uno-style board, HC-SR04, capacitive soil sensor, IR receivers and transmitters, unidentified modules, ELEGOO breadboard power module.
- **Prototyping:** full-size breadboard, EPLZON solderable breadboards (strip pattern like a breadboard) and mini boards, jumpers, pin headers, hookup wire, a heat-shrink kit.
- **Soldering:** X-Tronic soldering station, mat, solder, tips, wick, flush cutters.

**Not owned:** no MOSFET, no motor, no motor driver, no relay module, no I2C module he knows of, no 18650 or LiPo he may use.
- Lessons on these use the live bench or Wokwi, and the bench step says "sim only until you own one".
- **Never use the small lithium pouch battery.** Say so wherever batteries come up.
- Don't use the old 5 V barrel adapter.

## Board pins

ESP32 boards differ, and a pin list that is right for one board is wrong for another.

- Never hard-code GPIO 23. It does not exist on an ESP32-S3.
- For a digital lesson pin, use **GPIO 4**, and tell him to check that it is free on his board. GPIO 5 is a strapping pin on the classic ESP32. For analog input, GPIO 4 is ADC1 on the S3 but ADC2 on a classic ESP32, which stops working while Wi-Fi is on: ADC1 is GPIO 32–39 on a classic board and GPIO 1–10 on an S3.
- The classic ESP32 and the S3 have different strapping, flash and input-only pins. Teach "look up your exact board's pinout". Name the S3 facts when relevant: there is no GPIO 22–25, the strapping pins are 0, 3, 45 and 46, flash and PSRAM use 26–32 and often 33–37, and ADC1 is GPIO 1–10.
- For Wi-Fi builds, use ADC1 pins.
- **GPIO current rule of thumb:** keep each pin under about 10–12 mA. 40 mA is the absolute maximum, not a target.

## Format

Each unit file exports one `Unit`; see `src/basics/index.ts`. Lesson IDs are fixed:

| Unit | File | IDs |
| --- | --- | --- |
| 0 Start | `u0-start.ts` | 54 meter, 55 bench supply (both `required: true`) |
| 1 How circuits work | `u1-circuits.ts` | 56 voltage, current, the loop and ground · 57 read a schematic · 58 series, parallel and shorts · 59 LEDs need a current limit · 60 power and heat · 61 dividers, pots and resistive sensors · 62 shared ground between supplies |
| 2 Prototyping | `u2-prototyping.ts` | 63 breadboards done right · 64 wires and connectors |
| 3 Soldering (all `required: true`) | `u3-soldering.ts` | 65 station, safety and tip care · 66 through-hole joints · 67 headers, wires and heat-shrink · 68 inspect, fix and desolder (plus SMD awareness) · 69 graduation board |
| 4 Microcontrollers | `u4-microcontrollers.ts` | 70 what a microcontroller is · 71 upload and the serial monitor · 72 digital output · 73 digital input and pull-ups · 74 analog input · 75 PWM · 76 logic levels · 77 modules and buses (UART, I2C, SPI) |
| 5 Power | `u5-power.ts` | 78 power sources and budgets (with brownouts) · 79 regulators: LDO vs buck · 80 capacitors that matter · 81 protection and batteries (`required: true`) |
| 6 Switching bigger loads | `u6-loads.ts` | 82 transistor and MOSFET switches · 83 motors and drivers · 84 relays |
| 7 Fault-finding | `u7-faults.ts` | 85 datasheet key lines · 86 measure it live |
| 8 Building with AI | `u8-ai.ts` | 87 brief the AI · 88 review the AI's plan · 89 simulate first, then one part at a time · 90 debug with the AI, and when not to trust it |

Each lesson is a `{ id, lesson, card }` entry.

### `lesson` (type `Lesson` in `src/course.ts`)

**Basics:**
- `title`: at most about 32 characters.
- `minutes`: a realistic estimate.
- `pre`: IDs of earlier lessons in the new course, usually the previous lesson. Never point forward.
- `kit`: one line listing the parts used.
- `aim`: one sentence saying what he can do afterwards.

**Teaching text:**
- `idea`: the concept in 2–4 short sentences.
- `example`: one concrete example with real numbers.
- `later`: why this matters when building with AI. One or two sentences.
- `predict`: the question he answers before measuring. It can be answered roughly.
- `setup`: the bench steps as sentences, one action per sentence. This is split on sentence ends. Powered lessons: "Output off." before any wiring change. USB lessons: "Unplug USB." before any wiring change.

**`readings`:** **exactly 2**, each `[label, instruction, expected, rule, units?]`.
- `instruction` says where the probes go and which meter stop to use.
- `expected` is a human string, for example "About 3.3 V".
- `rule` is one of:
  - a range in **base units**: `"0.002..0.007"` for 2–7 mA, `"3.1..3.5"` for volts, `"300..360"` for ohms
  - `"low"` (≤ 2), `"open"` (OL)
  - `"positive"`, `"rise"` (higher than the first reading), `"partial"` (lower than the first)
  - `"notshort"` (> 50 Ω)
- `units` is that reading's own unit list. Give it **always**, for example `["mA"]`, `["V", "mV"]`, `["Ω", "kΩ", "OL"]`. For Wokwi readings, use `["code"]`, `["%"]` or `["ms"]`.

**After the readings:**
- `fix`: troubleshooting, mapping a symptom to its likely cause.
- `apply`: one-line takeaway.
- `quiz`: 2 questions `[prompt, correct, wrong1, wrong2, reason]`. These are **transfer** questions, not definitions. Prefer the form "an AI wired X: what's wrong?" or "you measure Y: what does it mean?". Keep the three answers about the same length, so the right one is not the longest.

**Flags:**
- `powered: true` with `supply: [volts, limitAmps]` when the bench supply is used. Use a low limit, for example `[5, 0.02]`.
- `powered: true` alone, with "USB" in the kit, for ESP32 lessons.
- `source: "wokwi"` when the readings are typed off Wokwi. Then don't set `powered`, and give `sim`.
- `dial` when the meter stop isn't obvious: `"dcv"`, `"ohm"`, `"diode"` or `"ma"`.
- `required: true` for safety-critical lessons and every soldering lesson.

**Media:**
- `video`: 1 or 2 videos `{ id, title, channel, start? }`, where `id` is the YouTube video ID. **Only use IDs that were checked.** The list below is checked. If you add one, check it with `python3 -I docs/plans/yt-check.py <id>` and copy the title and channel it prints.
- `notice`: 2–4 short lines on what to look for while watching.
- `sim` (optional): an outside simulator `{ tool, url, task }`.
  - URLs: `https://wokwi.com/projects/new/esp32`, `https://wokwi.com/projects/new/esp32-s3`, `https://www.falstad.com/circuit/circuitjs.html`, `https://www.tinkercad.com/circuits`.
  - `task` says exactly what to build and what to watch, in 2–4 sentences.
  - Microcontroller lessons should use Wokwi.

### `card` (type `Card` in `src/curriculum.ts`)

- `scene`: one of the existing animations: loop, ground, heat, budget, divider, valve, motor, kick, power, connector, solder, module, probe, meter, supply.
- `see`: the mental model in 2–3 sentences, shown under the video.
- `play` (optional, but most lessons should have one): the in-app live bench `{ build, text, goals }`.
  - Reuse circuits from `src/sim/library.ts` (`L.*`). Read the existing cards in `src/curriculum.ts`, which show the goal tests for each circuit.
  - Goal helpers are in `src/sim/goals.ts`: amps, volts, burnt, burntKind, hot, removed, ohms, across, shorted, brownout, kick, duty, nothingBurnt, find.
  - You may build a new circuit with `L.make` inside your unit file. Keep parts left of x 470 near the bottom of the 640 × 400 stage.
- `fault` (optional): a hidden broken part. Only in fault-finding lessons (unit 7), or where finding a fault *is* the lesson.
- `safety`: the short safety line, shown in an amber box.
- `check`: inventory IDs whose facts depend on his exact part.

### Unit

- `title`, and `line` (what you can do after this unit, one sentence).
- `scene`.
- `skip`: **6** scenario questions. All six right skips the unit, except lessons marked `required`. Make at least one a "spot the AI's wiring mistake" question. The wording must not give the answer away.

## Old lessons to mine

Old lessons are 1–53 in `src/course.ts`, `src/course-more.ts` and `src/curriculum.ts`. They are retired but you can reuse their good parts:

| New lesson | Old lessons to draw from |
| --- | --- |
| Meter | 4, 3 |
| Supply | 48, 17 |
| Loop | 1, 24 |
| Series and parallel | 2, 8, 9 |
| LED | 18, 26 |
| Power and heat | 27 |
| Dividers | 10, 11, 12, 15, 29 |
| Shared ground | 25 |
| Breadboard | 5, 6, 13 |
| Connectors | 39, 40 |
| Soldering | 41, 42, 43 |
| Pins | 49 |
| Upload | 51 |
| Digital output | 52 |
| Input | 14 |
| PWM | 21 |
| Levels | 45, 29 |
| Modules | 44 |
| Power sources | 27, 28, 35 |
| Regulators | 36 |
| Capacitors | 19, 28 |
| Protection | 37, 38 |
| MOSFET | 30 |
| Motors | 32, 33, 34 |
| Relays | 31 |
| Faults | 46, 47 |
| AI | 50, 52, 53 |

### Known bugs: don't copy them

- "Test every unknown LED with no resistor."
- A 1 A limit on milliamp circuits.
- OCP never mentioned.
- No dial-back after mA.
- GPIO 23.
- "Pin mistakes only confuse."
- "20–40 mA per pin."
- The Lesson 53 claim that a floating MOSFET source reads the full battery voltage.
- "Dull = cold joint." Lead-free solder is naturally duller.
- A neighbour-pin "OL" check on a strip-pattern solderable board. Place headers **across** strips, or check neighbours on different strips.
- A divider used to power a load.
- "A diode across every motor": that is wrong for an H-bridge, where the driver handles it.

## Checked videos

These were checked on 2026-12-12 with YouTube oEmbed. Format: `id | title | channel`.

```
bF3OyQ3HwfU | THE BEST Multimeter tutorial (HD) | Afrotechmods
52w3xeXrMU8 | EEVblog 1636 - Ultimate Multimeter Beginners Guide! | EEVblog
NfcgA1axPLo | Basic Electricity - Resistance and Ohm's law | Afrotechmods
HsLLq6Rm5tU | Ohms Law Explained - The basics circuit theory | The Engineering Mindset
5uyJezQNSHw | DC parallel circuits explained | The Engineering Mindset
9cps7Q_IrX0 | Collin's Lab: Schematics | Make:
XxLKfAZrhbM | Voltage divider tutorial | Afrotechmods
6WReFkfrUIk | How to Use a Breadboard | Science Buddies
w0c3t0fJhXU | Collin's Lab: Breadboards & Perfboards | Adafruit Industries
QerwqYASMLg | Mind the Breadboard Gap - Collin's Lab Notes | Adafruit Industries
X4EUwTwZ110 | Capacitors Explained | The Engineering Mindset
u40kX1DYKdA | Decoupling Capacitors - And why they are important | Lalo Solo
Fwj_d3uO5g8 | Diodes Explained | The Engineering Mindset
sRVvUkK0U80 | BJTs as Transistor Switches | AddOhms #10 | AddOhms
6IAkYpmA1DQ | How I2C Communication Works and How To Use It with Arduino | How To Mechatronics
IyGwvGzrqp8 | Serial Communications Explained: UART, I2C, and SPI | Electronoobs
PnG4fO5_vU4 | I2C Part 1 - Using 2 Arduinos | DroneBot Workshop
J5Sb21qbpEQ | EEVblog #180 - Soldering Tutorial Part 1 - Tools | EEVblog
fYz5nIHH0iY | EEVblog #183 - Soldering Tutorial Part 2 | EEVblog
vIT4ra6Mo0s | Basic Soldering Lesson 1 - "Solder & Flux" | paceworldwide
I_NU2ruzyc4 | How to Solder Electronics | CuriousInventor
QKbJxytERvg | Collin's Lab: Soldering | Adafruit Industries
FkK-jgZ_aZo | Lead vs Lead Free Solder - Collin's Lab Notes | Adafruit Industries
ZwZ93rNy1ks | Solder Those Headers - Collin's Lab Notes | Adafruit Industries
LTQsP5CPmRM | Desoldering Header Pins - Collin's Lab Notes | Adafruit Industries
99brs5IBr0o | Flux Removal - Collin's Lab Notes | Adafruit Industries
CfIjInYch7U | ESP32 Guide 2026 | DroneBot Workshop
xPlN_Tk3VLQ | Introduction to ESP32 - Getting Started | DroneBot Workshop
IT19dg73nKU | Power For Your Electronics Projects - Voltage Regulators and Converters | DroneBot Workshop
CEhBN5_fO5o | Switch mode power supply tutorial: DC-DC buck converters | Afrotechmods
IrB-FPcv1Dc | How to protect circuits from reversed voltage polarity! | Afrotechmods
NY6g7slq1FE | DRV8833 Tutorial As Easily As Possible | Simple Electronics
0qwrnUeSpYQ | Stepper Motors with Arduino | DroneBot Workshop
1wBRGBUDn78 | Lecture 2: Schematics and Datasheets | FSE elearning
```

If a lesson still has no fitting video, search for one with WebSearch, check it, and add it. Every lesson must have at least one checked video.

### More checked videos (added from the Sol audit)

| ID | Title | Channel | Use for |
| --- | --- | --- | --- |
| `bF3OyQ3HwfU` | THE BEST Multimeter tutorial (HD) | Afrotechmods | Meter |
| `MtiJz7gh1VU` | How to Use a Breadboard | Science Buddies | Breadboards |
| `mkjDTCnz4s8` | Understanding Constant Voltage and Constant Current | Rohde & Schwarz | Supply CV/CC |
| `Yo6JI_bzUzo` | LED Basics | Afrotechmods | LEDs |
| `1xicZF9glH0` | EEVblog #1085 - Bypass Capacitors Visualised! | EEVblog | Capacitors |
| `7Gh1f-hBLOU` | Safely Using LiPo Batteries | DroneBot Workshop | Batteries (storage section from 27:28) |
| `xExCNGKIgiw` | ESP32 Arduino Tutorial | 03b Digital I/O — Input · Waveshare Electronics | Digital input |
| `XxLKfAZrhbM` | Voltage divider tutorial | Afrotechmods | Dividers |
| `IyGwvGzrqp8` | Serial Communications Explained: UART, I2C, and SPI | Electronoobs | Buses: UART, I2C, SPI |
| `YmPziPfaByw` | What is PWM? Pulse Width Modulation tutorial! | Afrotechmods | PWM |
| `ygrsIqWOh3Y` | Driving DC Motors with Microcontrollers | DroneBot Workshop | Motors and drivers (1:17–8:05) |
| `XFGJf0av0yI` | How to Strip and Crimp Wires Easily | DigiKey Standard · DigiKey Product Discovery | Crimps |
| `IpkkfK937mU` | How to Solder Electronics | CuriousInventor | Through-hole soldering |
| `b8go1ZMkFRU` | Desoldering Tools and Techniques | HTM Workshop | Desoldering |
| `miMaEWh48o4` | Using Your Voltmeter As a Voltage Drop Detector | HVAC School | Voltage drop under load |
| `v2d5H5k_SAc` | How To Read A Datasheet - Electronics with Becky Stern | DigiKey · DigiKey | Datasheets |
| `0FggBVl3nGk` | ESP32-S3 + Arduino IDE: Setup from Zero (Beginner Guide) | Buildpcb | ESP32-S3 upload setup |

### Soldering points to include (Sol audit)

- Eye protection and fume extraction (or a fan pulling the fumes away from your face) at the point of use, not only in an intro.
- Judge a joint by wetting and fillet shape on both the pin and the pad. Lead-free solder looks duller, so a matte finish alone does not mean a cold joint.
- Pad checks need a known connected point on the same practice board. Check neighbour isolation on strips that are actually separate.
- Rework includes removing and replacing a through-hole part (wick or pump), then retesting. Stop if a pad starts to move.

## Done means

- `npx tsc --noEmit` passes.
- Your unit file exports its `Unit`, with the exact IDs above.
- No "push" or "flow" for voltage or current anywhere in your file. Check with grep.
- Every powered lesson's setup says the output is off (or USB unplugged) before wiring.
