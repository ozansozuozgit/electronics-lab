// These prompts teach direction and cause before the separate recorded experiment.
// The project drawing is a functional sketch, not a wiring diagram.
export const functions = ["Sense", "Measure", "Decide", "Indicate"] as const;
export type Guide = {
  question: string;
  now: string;
  stage: (typeof functions)[number];
  project: string;
  heading: string;
  reasoning: string;
  takeaway: string;
  // Change to try, two possible outcomes, index of the better prediction, explanation.
  tryIt: [string, string, string, 0 | 1, string];
  elsewhere: string;
};
export const guides: Guide[] = [
  {
    question: "Your LED lights up. Where did the other 1.09 volts go?",
    now: "Your supply measured 3.50 V and the light-emitting diode (LED) measured 2.41 V relative to ground. That difference lets you estimate the current through the light. Brightness alone cannot tell you whether an AI chose a sensible resistor.",
    stage: "Indicate",
    project:
      "The monitor needs a visible warning. In Lesson 18 you’ll use the voltage left across the resistor to choose how much current the light gets.",
    heading: "Follow the energy around one loop",
    reasoning:
      "Imagine two landings on a staircase. Their heights depend on where you put zero, but the step between them stays the same. A voltmeter gives you that step. Its red probe names one point and its black probe names the reference.\n\nIn your circuit the supply gives charge energy. The resistor limits the rate at which charge moves, and the LED converts some energy to light. Every second, the same amount of charge goes through both parts. If less came out of the resistor than went in, charge would keep piling up inside it.\n\nA resistor’s value in ohms (Ω) tells you how hard it is to drive current through it. For a fixed voltage across that resistor, twice the resistance means half the current. The loose resistor check lets you test one assumption behind the calculation without powering the LED.",
    takeaway: "Name both points before interpreting a voltage.",
    tryIt: [
      "Keep the LED lit in the model. Move the black probe to the same point as the red one. What will the meter show?",
      "0 V",
      "2.41 V",
      0,
      "Choose Same node, then Across R1. The first reading compares a point with itself. The second compares the two ends of the resistor. The light stays on through both changes because only your viewpoint moved.",
    ],
    elsewhere:
      "A flashlight can grow dim while the battery still looks fine on its own. The voltage across the lamp under load is the comparison that matters.",
  },
  {
    question: "How could two 470 Ω resistors give you a reading of 1?",
    now: "You just used one resistor to explain an LED. Now you need to tell which parts the meter can actually see. You recorded 471 Ω for one part, 235 Ω for two in parallel and just 1 Ω for two in series. The last reading is worth investigating before you trust a more complex circuit.",
    stage: "Measure",
    project:
      "The prototype uses a switch to add a second path. If you can trace that change here, you can tell a real alert from a wiring mistake in Lesson 23.",
    heading: "Read the route between the probes",
    reasoning:
      "Call the two free ends A and C, and the point where the parts meet B. Imagine walking from A to C. If the only route goes through the first resistor to B and then through the second to C, every bit of test current meets both obstacles. That is why the resistances add. Move the black probe to B and you have ended the measurement early. The second resistor can still be on the table without contributing to that reading.\n\nNow join both left ends at A and both right ends at C. Either resistor gets you all the way across. For the same voltage each path carries its own current. Two identical paths together carry twice as much, so they act like half the resistance.\n\nYour meter picks its own range, so always read the unit beside the number. OL means no path at all. A true 1 Ω would send you looking for a shortcut.",
    takeaway:
      "Trace every route between the two probe points before counting parts.",
    tryIt: [
      "In Series, move the black probe from C to B. Which reading do you expect?",
      "About 940 Ω",
      "About 470 Ω",
      1,
      "The model starts at C, so you see both parts and 940 Ω. Choose B · Just R1 to measure only the first 470 Ω. Switch back to C, then try Parallel. That is a different way to lower resistance, this time by changing the connections.",
    ],
    elsewhere:
      "A window sensor may look permanently closed if its cable is shorted. The wiring itself can supply the path you thought came through the switch.",
  },
  {
    question:
      "A meter shows OL. Is the diode broken, or did you turn it around?",
    now: "OL means the meter reached its test limit. With a resistor, swapping probes hardly changes anything. With a diode, swapping them can explain why your light stayed dark. That’s worth checking before you replace a good part.",
    stage: "Measure",
    project:
      "Your warning LED is a kind of diode. This lesson builds the habit of checking direction. Lesson 16 uses that same habit to examine two paths inside a transistor.",
    heading: "Why one reading can fool you",
    reasoning:
      "A diode has two ends with different jobs. Forward means the meter is trying to send current from the anode toward the cathode. Reverse means it is trying the opposite direction. If a valve stops flow in one direction, it might be working perfectly or stuck shut. Only a comparison can distinguish those cases.\n\nInside the part, the boundary between two kinds of semiconductor forms an electrical barrier. Forward voltage lowers that barrier and current rises rapidly. Reverse voltage raises the barrier. At the small test voltages here, very little reverse current flows. There is no single magic voltage where every diode suddenly turns on.\n\nIn diode mode the meter supplies a tiny test current and displays a voltage. If it cannot reach that current within its limits, it may display OL. An unconnected lead can produce exactly the same clue. Keep the part still so that changing direction is the only intended change.",
    takeaway:
      "Judge the pair of readings. A single OL leaves several explanations open.",
    tryIt: [
      "The virtual diode gives OL in reverse. Which comparison best separates a healthy part from an open one?",
      "Try Forward",
      "Repeat Reverse",
      0,
      "Compare Healthy with Open in both directions. Both can display OL in reverse. Only the healthy example gives a forward voltage. An actual loose clip could still imitate the open part.",
    ],
    elsewhere:
      "A polarity protection diode can keep a device dark when a plug is reversed. A dark display alone cannot tell you whether the power path is doing its job.",
  },
  {
    question: "When two metal tips touch, why might you still see 0.4 Ω?",
    now: "An open clip could imitate a faulty diode in Lesson 3. Before trusting a reading from a breadboard, find out what the meter shows when the only things in the path are its own leads.",
    stage: "Measure",
    project:
      "When the monitor seems silent, you’ll want a quick way to separate a bad lead from a missing connection. Use this check again in Lessons 5 and 6.",
    heading: "Give the meter two known situations",
    reasoning:
      "With the tips apart there is no complete route out through one lead and back through the other. When they touch, the route includes both wires, their plugs and the tiny contact patch at the tips. Each can contribute a little resistance.\n\nThe useful comparison is with your own stable baseline. If the last digit jumps every time your grip changes, that variation puts a limit on what you can infer about a tiny difference. A stable baseline checks the setup but cannot certify accuracy at every range.",
    takeaway:
      "Check what open and connected look like on your own meter first.",
    tryIt: [
      "In the example, what should change when the two tips meet?",
      "OL becomes a low value",
      "OL stays on screen",
      0,
      "Compare Tips apart with Tips touching. The model treats metal as ideal. A real lead can add a small, repeatable amount.",
    ],
    elsewhere:
      "Continuity checks on a spare audio cable need the same reference. A poor probe contact can make an intact conductor appear broken.",
  },
  {
    question: "Why can two holes side by side be on different circuits?",
    now: "Now that you can recognize a connection with the meter, use it to look through the plastic. Every later breadboard drawing assumes you know which holes secretly share metal.",
    stage: "Measure",
    project:
      "The button and two resistors in Lesson 23 rely on three distinct rows. Joining the wrong two can make the warning appear permanently active.",
    heading: "See the hidden metal strip",
    reasoning:
      "Picture a short metal comb under the board. Each tooth grips a separate wire, but the back of the comb joins the teeth together. Electrically you can replace that entire group with one dot on a drawing. That is the node from Lesson 2.\n\nThe trench is a break between combs. A wire in E10 can be very close to F10 and still have no route to it. Putting both ends of a resistor in one group gives the current a metal shortcut around it.",
    takeaway:
      "A row label locates a hole. The metal underneath defines the connection.",
    tryIt: [
      "Keep one probe at A10. Move the other from E10 to F10 on the example board. What changes?",
      "It stays near zero",
      "The path opens",
      1,
      "Compare Same strip and Across trench. The row number stays 10, but the right-hand group has a separate clip.",
    ],
    elsewhere:
      "A chip can straddle a breadboard trench so that the pins on opposite sides stay independent.",
  },
  {
    question:
      "How can one end of a board work while the other end does nothing?",
    now: "You mapped the short rows in Lesson 5. The long strips at the edges look even simpler, which makes it easy to assume the printed line is a continuous connection.",
    stage: "Measure",
    project:
      "Future sensor and indicator circuits need a common reference. A gap in a return rail could leave one section without that reference even though the colors match.",
    heading: "Separate the printed line from the conductor",
    reasoning:
      "A rail is a long group of connection points meant to distribute one electrical connection. Some boards use a single metal strip. Others divide the length into two independent sections, often near the middle. The color is a reminder of an intended use. It creates no electrical connection.\n\nA local check establishes that the nearby holes make contact. An end-to-end check asks a different question. If the second fails, testing each half separately narrows down where the path disappears.",
    takeaway:
      "A short connected section tells you nothing about the far end until you check it.",
    tryIt: [
      "On the split example, will the far end give the same low reading as the local section?",
      "Yes",
      "No",
      1,
      "Select Far end. The gap breaks the path. Your own board may be continuous, so the experiment accepts either result when the local check works.",
    ],
    elsewhere:
      "Two power distribution strips inside an instrument may be deliberately separate. A matching label alone is weak evidence that they share a conductor.",
  },
  {
    question: "Is a 471 Ω reading a mistake on a 470 Ω part?",
    now: "You can check a connection. Now decide how much disagreement matters. Lesson 8 uses two similar resistors, and you need to know whether you can actually tell them apart.",
    stage: "Measure",
    project:
      "An alert threshold has to survive variation in the parts you buy. Lesson 22 applies the same idea to two readings that can drift.",
    heading: "Give each part a range of plausible values",
    reasoning:
      "Imagine two boxes of pencils cut to slightly different lengths. Each box has a target length and a permitted spread. If the spreads overlap, measuring length alone cannot always tell you which box a pencil came from.\n\nA resistor’s tolerance describes the spread allowed for the component. The meter has its own uncertainty, and contact adds another small contribution. Start with the stated tolerance for the actual pack. A lesson’s comparison window is only a prompt to investigate.",
    takeaway:
      "Compare the difference with the uncertainty before calling it a fault.",
    tryIt: [
      "If both packs have a 1% tolerance, could a 470 Ω part normally land at 430 Ω?",
      "No",
      "Yes",
      0,
      "Switch between packs. A 40 Ω difference is much larger than either part’s allowance of roughly 4 to 5 Ω. The example labels show targets.",
    ],
    elsewhere:
      "A pair of audio channels can differ slightly even with identical labels on their parts. Matching the actual values can matter more than hitting one printed target.",
  },
  {
    question: "Can adding a resistor make the whole circuit easier to cross?",
    now: "Equal branches let you halve a value in Lesson 2. Your two packs now have different values. You need a prediction that works even when an easy shortcut like halving no longer applies.",
    stage: "Sense",
    project:
      "The final button adds this second path. Predicting the direction now lets you spot a reversed alert rule in Lesson 23.",
    heading: "Keep the first path in view",
    reasoning:
      "Imagine adding a narrow second doorway beside an existing one. Even if fewer people fit through it, the first doorway still works. Together they pass more people each second.\n\nFor two resistors spanning the same endpoints, each branch sees the same voltage. The lower resistance branch carries more of the current, but the higher resistance branch still contributes. For that same voltage the total current increases, so the equivalent resistance falls. You can reject a result above 430 Ω before doing any arithmetic.",
    takeaway:
      "Two positive resistances in parallel give less resistance than either alone.",
    tryIt: [
      "Start with 430 Ω. Add 470 Ω across the same rows. Which estimate is plausible?",
      "450 Ω",
      "225 Ω",
      1,
      "Select Two paths. An average like 450 Ω would mean the original route became harder to use. Both routes are still present.",
    ],
    elsewhere:
      "A connected measuring instrument can behave like a weak second path. Lesson 12 shows why that can change the signal you hoped to observe.",
  },
  {
    question: "The resistor is still there. Why has its contribution vanished?",
    now: "In Lesson 8 the extra path had resistance of its own. Now imagine that path is a plain wire. This gives you a controlled way to revisit the unexplained reading from Lesson 2.",
    stage: "Measure",
    project:
      "A misplaced jumper could silence one part of the sensor network. Lesson 23 asks you to distinguish a missing branch from a wire across the entire input.",
    heading: "Compare the endpoints of the shortcut",
    reasoning:
      "Trace from the first probe to the second. In the intact chain you cross two resistors. Add a wire between the ends of just the second one and the first resistor is still unavoidable. Almost all current through the second section takes the much easier wire route.\n\nThe extent of the change tells you which part of the chain to inspect. Losing about half the reading suggests a shortcut around one part. Losing almost the entire reading suggests a shortcut across both probe points.",
    takeaway: "A bypass affects the section between its endpoints.",
    tryIt: [
      "The wire bridges only the second resistor. Does the meter see nearly zero or one resistor?",
      "One resistor",
      "Nearly zero",
      0,
      "Choose One bypass. Follow the wire between the last two rows. The path from the first row still includes the first resistor. Only use the isolated exercise board.",
    ],
    elsewhere:
      "A stray solder bridge can leave a component looking perfectly installed while a nearby metal connection bypasses it.",
  },
  {
    question: "You turn a knob and the meter barely moves. Is the knob broken?",
    now: "You’ve learned to trace paths around fixed parts. A potentiometer hides a moving connection inside one package. Finding what stays constant first makes the moving part easier to understand.",
    stage: "Sense",
    project:
      "A knob can stand in for a sensor while you develop the monitor. You’ll reuse its two reliable endpoints in Lessons 11 and 22.",
    heading: "Imagine a pencil line with a sliding contact",
    reasoning:
      "Imagine drawing a thick graphite arc on paper. Its two ends are a fixed distance apart along the line. Moving a finger along the arc changes the distance from your finger to either end, but the whole line stays the same length.\n\nThe knob contains a resistive track and a third contact that sweeps along it. Two fixed terminals span the whole track. A stable reading across those two terminals is exactly what you want. The next lesson adds the third terminal to the measurement.",
    takeaway:
      "Find the pair that stays steady before you look for the changing value.",
    tryIt: [
      "Turn the model knob while measuring the fixed ends. What happens to the reading?",
      "It doubles",
      "It stays steady",
      1,
      "Drag Turn the knob. The wiper moves while the probes still span the entire track. That distinguishes this measurement from the wiper test in Lesson 11.",
    ],
    elsewhere:
      "A volume control can change the fraction of an audio signal that reaches an amplifier while the resistance across its two end terminals stays nearly constant.",
  },
  {
    question: "How does a turn of the wrist become a voltage?",
    now: "The fixed ends gave you the whole track. A third terminal now lets you choose a fraction of it. That fraction is the bridge from a moving knob to a sensor that a controller can read.",
    stage: "Sense",
    project:
      "A future sensor can replace one section of this divider. Lesson 15 makes light choose the fraction, and Lesson 20 turns the resulting voltage into a number.",
    heading: "Think in shares before you think in volts",
    reasoning:
      "Imagine a staircase with ten equal steps. Stand two steps above the bottom and you have climbed one fifth of its height. The wiper picks a point on an electrical staircase. The fixed end you call zero is the bottom.\n\nWith almost no current leaving the wiper, the same current passes through the two sections of track. A section with twice as much resistance takes twice the voltage drop. That is why the lower section’s share of the resistance predicts the wiper voltage relative to the bottom. The unpowered meter can establish the fraction alone.",
    takeaway:
      "Name the bottom end. Then compare the bottom section with the whole track.",
    tryIt: [
      "With Bottom section selected, move the wiper from 25% to 75%. Which way does its resistance move?",
      "It rises",
      "It falls",
      0,
      "Choose Bottom section and move the knob. More track now lies below the contact. Compare Whole track to see which value stays fixed.",
    ],
    elsewhere:
      "A joystick can use two tracks like this, one for horizontal position and one for vertical position.",
  },
  {
    question:
      "Why did a perfectly good 1.5 V signal fall when you connected the next device?",
    now: "The knob lesson assumed almost nothing took current from the middle. Lesson 8 gave you a way to test what happens when that assumption fails. A real input can create another path.",
    stage: "Sense",
    project:
      "A sensor can appear to change when you attach a reader. This is the check to make before trusting an analog reading in Lesson 20.",
    heading: "Follow the new path out of the middle",
    reasoning:
      "Start with two equal resistors sharing the supply voltage equally. Picture a second route from the midpoint down to the return. This extra route is called a load because it draws current from the divider. The two lower paths together offer less resistance.\n\nThe upper resistor now carries current for both paths, so more voltage drops across it. Less voltage remains between the middle and the return. The original lower resistor has not changed value. Its electrical surroundings have changed.\n\nThe model’s probes span the lower section. The resistance you see there lets you predict the voltage change in a hypothetical powered divider.",
    takeaway:
      "Include the reader as part of the circuit when predicting the signal.",
    tryIt: [
      "Add the 430 Ω load across the lower 470 Ω part. Which way should the midpoint voltage move?",
      "Up",
      "Down",
      1,
      "Compare Lower leg with Loaded leg. You’ll see the combined resistance drop. At a fixed 3 V supply, that smaller lower share would bring the midpoint below 1.5 V.",
    ],
    elsewhere:
      "Connecting a second audio input can reduce a signal if the source struggles to drive both loads.",
  },
  {
    question: "Why would an untouched button look permanently pressed?",
    now: "You have seen how an extra path changes a circuit. A pushbutton is meant to add a path on demand. First you have to find out which legs the moving contact actually connects.",
    stage: "Sense",
    project:
      "Lesson 23 uses a button to imitate two environmental states. A pair of legs already connected inside the case would erase the distinction.",
    heading: "Look for the change between states",
    reasoning:
      "A four-legged button can contain just two electrical sides. Each side may have two legs joined by one piece of metal. Pressing the cap briefly connects those two sides. Measuring two legs on the same side tells you nothing about that movement.\n\nA useful pair for this project has no complete route when released and a low-resistance route when pressed. Testing both states gives the internal map. Guessing from which legs look opposite can fail on a different package.",
    takeaway: "Choose contacts by what changes when you press.",
    tryIt: [
      "For the normally open pair shown, what should happen when the cap goes down?",
      "OL becomes low",
      "Low becomes OL",
      0,
      "Choose Pressed and then Released. The new bridge joins the two sides only while you hold the button.",
    ],
    elsewhere:
      "A lid detector can report that a cover has opened or closed, depending on which contacts the designer chose.",
  },
  {
    question: "When a switch opens, who decides what the input means?",
    now: "A button can break a connection, but a controller needs a predictable signal even while nobody is pressing it. This is where your resistor and button lessons meet.",
    stage: "Decide",
    project:
      "An alert control needs a reliable idle state. The same question will matter when you decide how a future monitor should react to a disconnected sensor.",
    heading: "Give the idle input a reference",
    reasoning:
      "Imagine a door with a light spring. The spring puts it in a known position when you let go. A push easily overcomes the spring. A pull-up resistor does a similar job for a voltage. It gives a nearly unloaded input a gentle connection to the positive reference.\n\nA closed switch provides a much easier route to the return. The input moves low, while the resistor keeps the two supply ends from being joined directly. With the supply absent, a meter across the outer ends can only check whether that route through the resistor exists.",
    takeaway: "Define what the input should do when nobody acts.",
    tryIt: [
      "Across the disconnected outer ends, when can the meter see a complete path through the resistor?",
      "Released",
      "Pressed",
      1,
      "Choose Pressed path and trace from the top row through the resistor and switch. The example reads resistance across the outside endpoints. An input would read voltage at the middle.",
    ],
    elsewhere:
      "An idle doorbell button also needs a predictable resting signal so that stray interference is less likely to look like a press.",
  },
  {
    question:
      "Could a shadow turn the same electrical knob you turned by hand?",
    now: "In Lesson 11 you moved a contact to change a fraction. Now the environment changes a resistance for you. Light gives you a convenient way to see how a sensor becomes a signal.",
    stage: "Sense",
    project:
      "This is a practice sensor for your monitor. You’ll need to discover which direction its signal moves before assigning meaning to readings in Lesson 22.",
    heading: "Follow the change through two steps",
    reasoning:
      "Light falling on a photoresistor makes more charge carriers available to move. For a typical part, stronger light makes the path easier to cross. A shadow increases resistance. The component itself provides no label saying bright or dark.\n\nPlace that changing resistance at the bottom of an imaginary divider. In shade the lower share grows, so the middle voltage rises. Put it at the top and the same shadow makes the middle voltage fall. An AI’s claim that darkness always means a higher reading is missing the circuit arrangement.",
    takeaway:
      "First ask how the sensor changes. Then ask where it sits in the divider.",
    tryIt: [
      "Shade the example photoresistor. Which resistance is more plausible than the initial 2 kΩ?",
      "20 kΩ",
      "200 Ω",
      0,
      "Switch from Room light to Shaded. The direction is the point. The actual resistance depends on the part and the surrounding light.",
    ],
    elsewhere:
      "A night light and an automatic screen dimmer can respond very differently to the same shadow.",
  },
  {
    question:
      "Why can a three-legged transistor give you two familiar diode readings?",
    now: "Return to the one-way test in Lesson 3. The next part can let a small signal influence a larger current. Before trusting a drawing of it, you need to know what the meter can establish.",
    stage: "Indicate",
    project:
      "A future alarm may need a separate switching stage. This is groundwork for examining that option. The passive prototype in Lesson 23 works without a transistor.",
    heading: "Use the shared terminal as a landmark",
    reasoning:
      "A bipolar transistor has three terminals called base, collector and emitter. In an NPN transistor, the base meets each of the other two regions at a separate boundary. Each boundary can behave like a forward diode during a meter check.\n\nHold the base as the common point in your mental picture. The second contact changes which boundary you inspect. Two plausible readings are consistent with the drawing, but they cannot prove which outer lead is which or how much current the transistor can control. Its switching action depends on how the regions interact.",
    takeaway:
      "Use a junction test to check a known pinout, never to guess a rating.",
    tryIt: [
      "Suppose the two junctions read 0.64 V and 0.66 V. Does the larger value reliably identify the collector?",
      "Yes",
      "No",
      1,
      "Compare Base to first with Base to second. The small difference is not a dependable pin label. Check the matching package drawing.",
    ],
    elsewhere:
      "A small signal can control a separate buzzer driver. Choosing the driver requires its ratings as well as its pinout.",
  },
  {
    question: "You set 5 V. Why does your supply show only 1.7 V?",
    now: "A shortcut in Lesson 9 made resistance fall. With power present that could increase current sharply. Before revisiting the LED, learn which setting the supply will give up when it cannot satisfy both.",
    stage: "Measure",
    project:
      "Being able to recognize a current limit helps tell a supply problem from a silent sensor. You see it happen on your own supply.",
    heading: "Think of the current setting as a ceiling",
    reasoning:
      "A supply can aim for a voltage and refuse to exceed a current at the same time. With a light load it holds the chosen voltage. How much current flows then depends on the load. Raising the ceiling further changes nothing.\n\nIf holding that voltage would exceed the ceiling, the supply reduces the voltage until the current fits. The change from CV to CC tells you which quantity the instrument is holding steady. A current ceiling alone cannot establish that a real component is safe.",
    takeaway:
      "A current limit is the most flow the supply will allow. It never forces flow.",
    tryIt: [
      "Raise the limit from 0.005 to 0.050 A with 330 Ω connected. Will the resistor draw all 50 mA?",
      "Yes",
      "No",
      1,
      "Watch the A display and the CV light. At 5 V the resistor wants only about 15 mA. The rest of the allowance stays unused.",
    ],
    elsewhere:
      "A device that restarts when its display lights up may be drawing enough extra current to pull its supply voltage down.",
  },
  {
    question:
      "If the supply has a current limit, why give the LED its own resistor?",
    now: "Lesson 17 considered the total current from one supply. Your first LED shows why each branch also needs attention. One shared limit cannot decide how several branches divide their current.",
    stage: "Indicate",
    project:
      "Choose the current while the warning light is on before considering how often it flashes. Lesson 21 separates those two decisions.",
    heading: "Start with the voltage left over",
    reasoning:
      "An LED can conduct much more current after a small rise in voltage. A series resistor makes the pair more predictable. When current increases, the voltage drop across the resistor increases too. That leaves less of the available voltage for the LED.\n\nYou keep the supply at 5 V and change just the resistor, so the leftover push stays about the same. The estimate gives direction and scale. A real design still needs the component limits and the range of possible supply and LED voltages.",
    takeaway:
      "For the same available voltage, a larger series resistor allows less current.",
    tryIt: [
      "Switch from 330 Ω to 470 Ω. How does the estimated LED current change?",
      "It falls",
      "It rises",
      0,
      "Compare the two readings on the supply's A display. The leftover push is about the same, so more resistance means less flow.",
    ],
    elsewhere:
      "A row of status lights may use different resistor values for different LED colors because their forward drops differ.",
  },
  {
    question:
      "Why does a signal keep changing after the switch has stopped moving?",
    now: "So far you’ve mostly compared settled readings. A sensor can give a different answer a moment later even when the environment stays still. You need a way to think about waiting time.",
    stage: "Sense",
    project:
      "A filter might calm a flickering signal, but it can also delay a real alert. Lesson 20 asks what happens when the controller reads at one particular instant.",
    heading: "Follow the shrinking difference",
    reasoning:
      "Imagine two water levels equalizing through a narrow passage. The initial difference makes the flow fast. As the levels approach each other, there is less reason for water to move. In the virtual circuit the difference is between the source voltage and the capacitor voltage.\n\nThe resistor limits how quickly charge moves. A larger capacitor needs more charge for the same voltage change. Together they set a characteristic time. In each such interval the same fraction of the remaining difference disappears, so the first second changes much more than the fifth.",
    takeaway:
      "Ask how long the signal has had to settle before interpreting a sample.",
    tryIt: [
      "In Charge mode, is the rise from 1 to 2 seconds as large as the rise from 0 to 1?",
      "Yes",
      "No",
      1,
      "Compare 0, 1 and 2 seconds. The voltage rises by about 1.90 V in the first second and only 0.70 V in the next. Try Discharge to see the same slowing in reverse.",
    ],
    elsewhere:
      "A light that fades after a button release can use stored charge to make the transition gradual.",
  },
  {
    question: "If a sensor reports 512, what have you actually learned?",
    now: "The divider gave you a voltage and the capacitor gave you a reason to care about timing. Now you need to understand what survives when a controller samples that voltage and returns a number.",
    stage: "Decide",
    project:
      "The alert will compare numbers. In Lesson 22 you’ll decide which observations give those numbers meaning. A halfway code alone tells you nothing about soil moisture.",
    heading: "Put a ruler beside the voltage",
    reasoning:
      "Picture a ruler made of narrow boxes. Every voltage that lands inside a particular box gets the same number. The reference voltage determines how much of the real world the ruler covers. More boxes mean finer steps, but they cannot fix an inaccurate reference or a badly chosen sensor.\n\nA 10-bit converter has ten yes-or-no places to encode its answer. Each additional place doubles the possibilities. That gives 1,024 different codes. Counting starts at zero, which explains why the highest label is 1,023.",
    takeaway:
      "A digital reading has meaning only with its reference and scale.",
    tryIt: [
      "Double the virtual input from 1.65 V to 3.30 V. Will code 512 become 1,024?",
      "No",
      "Yes",
      0,
      "Move the input to the top. There are 1,024 possible labels including zero, so the highest one is 1,023. Different inputs in that last bin share a label.",
    ],
    elsewhere:
      "A digital thermometer can keep showing the same last digit while the actual temperature changes slightly within one step.",
  },
  {
    question: "How can an LED look dimmer if every pulse is just as high?",
    now: "You can now interpret a digital input. On the output side, a controller can encode intensity in time. Keep the peak current decision from Lesson 18 separate from the brightness decision.",
    stage: "Indicate",
    project:
      "A quiet status glow and an attention-grabbing warning could use the same light. You can vary its on-time while keeping a known current path during each pulse.",
    heading: "Watch the width of each pulse",
    reasoning:
      "Imagine a shutter opening briefly ten times and then staying open longer on each pass. The lamp behind it stays equally bright whenever you can see it. Over the same interval more light gets through.\n\nThe model sends a repeating signal that alternates between zero and the full high level. A wider high section increases the average over time. A component connected to the signal still experiences the peak during every high interval. Your eye’s brightness response need not be linear.",
    takeaway: "A lower average does not imply a lower peak.",
    tryIt: [
      "At 100 cycles per second, change duty from 25% to 75%. What triples?",
      "Pulse height",
      "Time high",
      1,
      "Watch the high section widen from 2.5 to 7.5 milliseconds. The level remains 3.3 V during each pulse.",
    ],
    elsewhere:
      "A camera can reveal bands from a pulsing lamp even when the lamp looks steady to your eyes.",
  },
  {
    question:
      "Where would you put the dividing line between two sensor readings?",
    now: "You can turn a voltage into a number. The missing step is deciding what the number means. Use the knob from Lesson 11 to rehearse that decision with two repeatable positions.",
    stage: "Decide",
    project:
      "Lesson 23 replaces the two knob positions with two button states. Later, a real moisture sensor will need its own reference samples and repeated measurements.",
    heading: "Leave room for the readings to wander",
    reasoning:
      "Imagine marking two positions on a dial and returning to each several times. Your hand may miss the mark a little. If the two groups of readings stay far apart, a dividing line in the gap is useful. If they overlap, the same reading could mean either state.\n\nA midpoint gives equal room on either side for two fixed references. It is a starting choice. If missing an alert matters more than raising an occasional false alarm, the better threshold may be closer to one group. Two points alone cannot tell you how likely either error is.",
    takeaway:
      "Choose a threshold from the gap between observations and check it against repeats.",
    tryIt: [
      "A dial shifts by about 0.2 kΩ on each repeat. Which pair is easier to separate?",
      "2 and 8 kΩ",
      "4.9 and 5.1 kΩ",
      0,
      "Move the model knob to 20% and 80%, then compare 49% and 51%. Small deviations can blur the closer pair. The labels are yours to assign.",
    ],
    elsewhere:
      "A freezer door alarm needs a threshold that tolerates tiny movements while still recognizing an open door.",
  },
  {
    question:
      "Can you prove the monitor would notice a change before you buy a sensor?",
    now: "You have a switch that changes a path, two resistors that set distinct readings and a way to choose a threshold. Combine them to test one claim about the monitor while keeping power, software and soil out of the experiment.",
    stage: "Decide",
    project:
      "This prototype tests a two-state input. A complete monitor still needs a suitable sensor, a voltage interface, calibration and a tested indicator.",
    heading: "Trace the signal from the button to a decision",
    reasoning:
      "Start with the released button. The route through 470 Ω is complete. The second route stops at the switch. Pressing the button finishes that second path without removing the first. This is the unequal parallel pair from Lesson 8 in a form you can control.\n\nNow imagine receiving only the meter reading with the button hidden. A reading near 470 Ω suggests released. One near 225 Ω suggests pressed. A dividing line around 350 Ω separates those examples. Repeat both states before you trust that choice.\n\nOne more design question matters. A broken switch lead could look exactly like a button that was never pressed. A useful monitor needs a way to recognize when its input cannot be trusted.",
    takeaway:
      "A distinguishable test signal proves one part of the design. It cannot establish what real soil will do.",
    tryIt: [
      "A fault leaves the switched branch permanently open. What would both button positions read?",
      "About 225 Ω",
      "About 470 Ω",
      1,
      "Compare Rest state and Alert state on the working model. With an open branch, the second route could never appear. Only the permanent 470 Ω route would remain.",
    ],
    elsewhere:
      "A door alarm faces the same question. Can its controller tell the difference between a quiet door and a disconnected cable?",
  },
];
