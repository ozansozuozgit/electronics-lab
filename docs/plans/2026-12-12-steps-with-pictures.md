# Steps with pictures, the Crenova meter, real-supply lessons 17 and 18

Owner decisions on 2026-12-12:
- The AstroAI AM33D is gone. The meter is a Crenova MS8233D (auto-ranging, TRMS, 6000 counts, NCV). Lessons must reflect it.
- Every hands-on lesson gets "steps with pictures": one action per step, each with a picture of what to set or plug in (supply panel, meter dial and jacks, breadboard with the new wire lit).
- Lessons 17 and 18 move off the simulator onto the real bench supply.

Known facts (readable sources only):
- MS8233D: auto-ranging; black lead in COM, red in the V/Ω/Hz jack for volts, ohms, continuity, diode; the manual's control list names a "V/Ω/HZ/uA/mA" jack and a separate "10A" jack; FUNC switches DC/AC and diode/continuity (source: the Crenova operating instruction on manuals.plus, an older 2000-count revision); HOLD; backlight; OL means open or over range. Dial, clockwise from OFF (owner photo): ⎓V, ~V, Ω/diode/beep, capacitance, Hz%, µA, mA, A, NCV/Live. Buttons FUNC, RANGE, MAX, HOLD. Jacks 10A, COM, VΩHzLive mAµA.
- SPS-3010V: separate voltage and current knobs with coarse and fine steps; a 4-digit V and A display; an OCP button (cuts the output instead of limiting); output button; CV/CC indicator; USB-A and Type-C ports. Layout from owner photo: V/A/W displays, knobs V-COARSE, V-FINE, A-COARSE, A-FINE, buttons OCP and OUT, POWER, posts −, GND, +. With OUT off it shows the preset V and limit (owner, from the Jesverty manual).
- Reference photos: docs/reference/ (added by the owner 2026-12-12).

Tasks:
- [x] Inventory: AstroAI marked Gone, no longer owned (not deleted); Crenova confirmed as MS8233D. Migration v8 + test.
- [x] Remove manual-range wording (AM33D, "lowest range", "2 kΩ range") from lessons, hints and the diagnosis panel.
- [x] Lessons 17 and 18 on the real supply (powered, readings, cards), with a test.
- [x] Step data model + picture components: supply panel and meter (src/instruments.ts, src/Instruments.tsx). Every hands-on lesson gets a meter step; every bench-supply lesson gets POWER, push, limit and leads steps, plus an OUT picture on "output on" lines and an A-display picture on "supply's current display" readings.
- [x] Instrument picture steps for all hands-on lessons (generated, not per lesson)
- [x] Breadboard wiring pictures, one step per part (src/wiring.ts, src/WireBoard.tsx): lessons 17, 18, 24, 26, 27, 29, 37, 46, 47
- [ ] Lessons 25 and 35 (bench supply plus the USB power module) still have text-only wiring
- [ ] Pictures for reading steps that change the circuit (for example 46 "add 220 Ω", 27 "add the second resistor", 37 "swap the supply leads")
- [x] Pictures drawn from the owner's reference photos (docs/reference/). Voltage steps use the separate ⎓V stop; with OUT off the supply shows preset V and limit.
