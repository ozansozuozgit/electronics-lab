// Lessons 24 onward. IDs are permanent: never reorder, only add at the end.
// "capture" lessons take their reading from the live bench, for parts not in
// the kit yet. "powered" lessons use the bench supply or USB.
import type { Lesson } from "./course.ts";

const V = ["V", "mV", "OL"],
  mA = ["mA", "A"],
  Ω = ["Ω", "kΩ", "MΩ", "OL"];

export const more: Lesson[] = [
  {
    title: "Ground is the return path",
    minutes: 15,
    pre: [1],
    kit: "Bench supply at 5 V (limit 50 mA), 330 Ω resistor, red LED, breadboard, jumpers",
    aim: "See that flow must come back to where it started.",
    idea: "Ground is not a hole flow drains into. It is the road back to the minus side. Cut the road and nothing flows anywhere in the loop.",
    example:
      "With the loop closed, the LED top sits near 2 V. Lift the ground jumper: no flow, so the resistor drops nothing and the LED top rises to the full 5 V.",
    later:
      "Every reading you take is from some point you call zero. Usually that is ground.",
    predict:
      "Lift the ground jumper. Will the LED top read 0 V, about 2 V, or 5 V?",
    setup:
      "Build supply + to 330 Ω to LED long leg, LED short leg to a ground jumper back to supply −. Turn the output on.",
    readings: [
      [
        "LED top, loop closed",
        "Black on supply −, red on the LED long leg.",
        "About 2 V",
        "1.6..3.4",
      ],
      [
        "LED top, ground lifted",
        "Pull the ground jumper out. Measure the same point.",
        "About 5 V",
        "4.5..5.5",
      ],
    ],
    fix: "Near 0 V both times: the meter's black lead is not on supply −. Near 5 V both times: the LED may be in backwards, so no loop ever formed.",
    apply:
      "When something is dead, check its ground first. A missing return looks exactly like no power.",
    quiz: [
      [
        "An LED loop's ground wire falls out. What happens to the flow?",
        "It stops everywhere in the loop",
        "It stops only after the LED",
        "It keeps flowing into ground",
        "Flow needs a full loop. One gap stops all of it.",
      ],
      [
        "With no flow, how much push does a resistor drop?",
        "None",
        "Half the supply",
        "All of it",
        "A resistor only drops push while flow passes through it.",
      ],
    ],
    units: V,
    powered: true,
    supply: [5, 0.05],
  },
  {
    title: "Two supplies need a joined ground",
    minutes: 15,
    pre: [24],
    kit: "Bench supply, breadboard power module on USB, 330 Ω, LED, jumpers",
    aim: "Make a signal from one supply work on a board run from another.",
    idea: "A signal is a push measured from ground. If two boards have separate grounds, one board's push means nothing to the other. Join the grounds and the signal has a road back.",
    example:
      "Supply A drives the LED, but the LED returns to supply B's ground. With grounds apart there is no loop and the LED stays dark. One jumper between the grounds lights it.",
    later:
      "Every robot with a separate motor battery and logic supply joins their grounds at one point.",
    predict:
      "Grounds apart: will the LED light? Then join them: what will the LED read?",
    setup:
      "Supply A is the bench supply. Supply B: power module on USB, rail at 5 V. Build A + to 330 Ω to LED, LED short leg to B's ground rail. Leave A − unconnected to B.",
    readings: [
      [
        "Across LED, grounds apart",
        "Red on LED long leg, black on LED short leg.",
        "Near 0 V",
        "0..0.5",
      ],
      [
        "Across LED, grounds joined",
        "Add one jumper from A − to B's ground rail. Measure again.",
        "About 1.8–2 V",
        "1.6..3.4",
      ],
    ],
    fix: "Lit with grounds apart: the two supplies already share ground through a USB cable or the meter. Dark when joined: check the LED direction.",
    apply:
      "When a sensor on its own battery reads nonsense, join the grounds before anything else.",
    quiz: [
      [
        "A sensor runs from its own battery. Your board reads its signal wire. What must also connect?",
        "The two grounds",
        "The two plus sides",
        "Nothing else",
        "A signal is a push from ground. Both sides must share that zero.",
      ],
      [
        "Why did the LED stay dark with grounds apart?",
        "There was no road back to supply A",
        "Supply B was too weak",
        "The LED needs two supplies",
        "Flow out of A must return to A. Without a joined ground it cannot.",
      ],
    ],
    units: V,
    powered: true,
    supply: [3, 0.03],
  },
  {
    title: "Burn an LED on purpose",
    minutes: 15,
    pre: [18],
    kit: "Bench supply, one red LED, breadboard",
    aim: "Break an LED in the simulator, then protect a real one with the supply's flow limit.",
    idea: "An LED has almost no resistance once it lights. On its own, push makes flow climb until it burns. Something must limit the flow: a resistor, or the supply's current limit.",
    example:
      "With no resistor, 5 V would push hundreds of mA through an LED rated about 20 mA. Set the supply's limit to 10 mA and it holds 10 mA, lowering its push to the LED's own 2 V.",
    later:
      "The current limit is a safety net for testing, not a replacement for a resistor in a finished build.",
    predict:
      "LED straight on the supply at 5 V, limit 10 mA. What push will the supply show?",
    setup:
      "LED long leg in the + rail, short leg in the − rail. Turn the output on and watch the CC light.",
    readings: [
      [
        "Supply flow display",
        "Read the supply's current display while CC is lit.",
        "About 10 mA",
        "0.008..0.012",
      ],
      [
        "Push across the LED",
        "Red on the long leg, black on the short leg.",
        "About 2 V",
        "1.6..3.4",
      ],
    ],
    fix: "No CC light and flow above 12 mA: the limit is not set. Stop and set it with the output off. No light at all: the LED is reversed.",
    apply:
      "Test every unknown LED this way first: low limit, no resistor, watch it light.",
    quiz: [
      [
        "Why does an LED need something to limit its flow?",
        "Once lit, it barely resists, so flow runs away",
        "It needs extra push",
        "It stores charge",
        "Past its turn-on point, a little more push means a lot more flow.",
      ],
      [
        "The supply shows CC. What is it doing?",
        "Holding the flow at the limit and lowering its push",
        "Holding 5 V and raising the flow",
        "Switching off",
        "In CC the supply lets push fall to keep flow at the limit.",
      ],
    ],
    units: [...mA, ...V],
    powered: true,
    supply: [5, 0.01],
  },
  {
    title: "A supply gives only what parts take",
    minutes: 15,
    pre: [26],
    kit: "Bench supply at 5 V, two 330 Ω resistors, breadboard, jumpers",
    aim: "Show that a 10 A supply does not force 10 A into a small part.",
    idea: "A supply's rating is how much it can give, not how much it pushes out. Each part takes flow by its own resistance. Add a second path and the total rises.",
    example:
      "5 V across 330 Ω takes about 15 mA, even with the limit at 1 A. Two 330 Ω side by side take about 30 mA.",
    later:
      "Size a supply by adding up what every part takes at once, plus room for starting motors.",
    predict:
      "The limit is 1 A. One 330 Ω across 5 V: how much flow will the display show?",
    setup:
      "Put one 330 Ω across the supply. Output on.",
    readings: [
      [
        "One 330 Ω",
        "Read the supply's flow display.",
        "About 15 mA",
        "0.012..0.018",
      ],
      [
        "Two 330 Ω side by side",
        "Output off. Add the second resistor across the same two rows. Output on.",
        "About 30 mA",
        "0.025..0.035",
      ],
    ],
    fix: "Flow near zero: a loose jumper. Flow near 1 A: a short across the rows; switch off at once.",
    apply:
      "A big supply is safe for small parts. What matters is the total they take.",
    quiz: [
      [
        "A 5 V, 3 A charger powers a board that takes 200 mA. How much flows?",
        "About 200 mA",
        "3 A",
        "3.2 A",
        "The board takes what it needs. 3 A is only the most the charger can give.",
      ],
      [
        "Adding a second part side by side does what to the supply's flow?",
        "Raises it",
        "Lowers it",
        "Leaves it the same",
        "Each path takes its own flow. The supply gives the sum.",
      ],
    ],
    units: mA,
    powered: true,
    supply: [5, 1],
    meter: "none",
  },
  {
    title: "Brownouts",
    minutes: 15,
    pre: [27],
    kit: "Live bench: bench supply, a board, a motor and an LED",
    aim: "See why a board resets when a motor starts.",
    idea: "A starting motor takes a big gulp of flow. If the supply or wires cannot give it, the push sags for everything. A board that dips below its minimum resets: a brownout.",
    example:
      "With a 0.5 A limit, the board and LED are happy at 5 V. Close the motor switch and the supply hits its limit, the push drops, and the board browns out.",
    later:
      "Fixes: a bigger supply, a separate motor supply with a joined ground, or a large capacitor near the board.",
    predict:
      "Close the motor switch. Will the board's push stay at 5 V or dip?",
    setup:
      "On the bench at right: board and LED on, motor off. Red probe on Board +, black on Ground.",
    readings: [
      [
        "Board push, motor off",
        "Read the meter with the motor switch open.",
        "About 5 V",
        "4.7..5.1",
      ],
      [
        "Board push, motor starting",
        "Close the motor switch and capture the lowest reading.",
        "Below 4.5 V",
        "0..4.4",
      ],
    ],
    fix: "No dip: check the supply limit is still 0.5 A. Reset the bench and try again.",
    apply:
      "Random resets that happen when motors move are almost always brownouts.",
    quiz: [
      [
        "Your robot resets every time the wheels start. Most likely cause?",
        "The push sags when the motors gulp flow",
        "The code is wrong",
        "The wheels are too light",
        "Starting motors take a burst of flow. The push drops for everything sharing it.",
      ],
      [
        "Which change helps a brownout?",
        "A supply that can give more flow",
        "A thinner wire",
        "A bigger resistor to the board",
        "More available flow, or a separate motor supply, keeps the push up.",
      ],
    ],
    units: V,
    capture: true,
  },
  {
    title: "Bring 5 V down to 3.3 V",
    minutes: 20,
    pre: [11, 12],
    kit: "Bench supply at 5 V, 1 kΩ and 2 kΩ resistors, breadboard, jumpers",
    aim: "Make a 5 V sensor signal safe for a 3.3 V board.",
    idea: "Two resistors in a row split the push in proportion to their size. 1 kΩ on top and 2 kΩ below leaves two thirds of 5 V at the middle: about 3.3 V.",
    example:
      "The HC-SR04 echo pin gives 5 V. The ESP32 pin can take 3.6 V at most. A 1 kΩ / 2 kΩ split gives about 3.33 V at the middle, which is safe.",
    later:
      "Splits only work for signals that take almost no flow. Never power a board through one.",
    predict: "5 V, 1 kΩ on top, 2 kΩ below. What will the middle read?",
    setup:
      "Supply + to 1 kΩ, 1 kΩ to a middle row, middle row to 2 kΩ, 2 kΩ to supply −. Turn the output on.",
    readings: [
      [
        "Top of the split",
        "Black on supply −, red on the 1 kΩ top end.",
        "About 5 V",
        "4.8..5.2",
      ],
      [
        "Middle of the split",
        "Move red to the middle row.",
        "About 3.3 V",
        "3.0..3.6",
      ],
    ],
    fix: "About 1.7 V: the resistors are swapped. About 2.5 V: both are the same value. Check the bands.",
    apply:
      "Any 5 V output into a 3.3 V input gets this split, or a part made for shifting levels.",
    quiz: [
      [
        "1 kΩ on top, 2 kΩ below, 5 V in. The middle reads about?",
        "3.3 V",
        "1.7 V",
        "2.5 V",
        "The bottom resistor holds two of the three shares.",
      ],
      [
        "Why not power a sensor through this split?",
        "Its flow would drag the middle push down",
        "It would raise the push",
        "Resistors block all flow",
        "A load's flow changes the split. It only works for signals.",
      ],
    ],
    units: V,
    powered: true,
    supply: [5, 0.05],
  },
  {
    title: "A MOSFET is a valve",
    minutes: 20,
    pre: [16],
    kit: "Live bench: battery, lamp, MOSFET and a board pin",
    aim: "Use a small push on a gate to switch a big flow.",
    idea: "A MOSFET is a valve between drain and source. Push on the gate opens it; no push shuts it. The gate takes almost no flow, so a weak board pin can switch a lamp or motor.",
    example:
      "With the pin on, 3.3 V on the gate opens a logic-level MOSFET fully: about 1.5 A flows through the lamp. Pin off, the pull-down drains the gate and the valve shuts.",
    later:
      "Pick a logic-level MOSFET for 3.3 V boards. A standard one only half opens and gets hot. Check your part's gate threshold.",
    predict:
      "Pin on, 3.3 V on the gate. Will the drain read near 6 V or near 0 V?",
    setup:
      "On the bench at right: red probe on Drain, black on Ground. The pin starts off.",
    readings: [
      [
        "Drain, pin off",
        "Read the meter with the pin switch open.",
        "About 6 V",
        "5.5..6.2",
      ],
      [
        "Drain, pin on",
        "Close the pin switch and capture.",
        "Near 0 V",
        "0..0.5",
      ],
    ],
    fix: "Drain stays high with the pin on: the MOSFET may be a standard type, or the gate lead is open.",
    apply:
      "Low-side switching like this drives LEDs strips, pumps and motors from a board pin.",
    quiz: [
      [
        "What does the gate take from the board pin?",
        "Almost no flow, just push",
        "The full lamp flow",
        "Half the lamp flow",
        "The gate is like a valve handle. It needs push, not flow.",
      ],
      [
        "Why add a pull-down resistor on the gate?",
        "So the valve shuts when the pin lets go",
        "To make the lamp brighter",
        "To protect the battery",
        "Without it the gate can hold charge and stay half open.",
      ],
    ],
    units: V,
    capture: true,
  },
  {
    title: "Relays click a separate circuit",
    minutes: 20,
    pre: [30],
    kit: "Live bench: a 5 V relay, a lamp on its own 12 V supply",
    aim: "Switch a separate, bigger circuit with a magnet.",
    idea: "A relay is a coil and a switch. Flow through the coil makes a magnet that pulls the switch closed. The two circuits never touch, so 5 V can switch a 12 V lamp.",
    example:
      "Close the board pin: about 70 mA flows in the coil and the contact clicks closed. Open it: the coil's magnet collapses and throws back a big push unless a diode catches it.",
    later:
      "A board pin cannot drive a relay coil directly; put a MOSFET or transistor in between.",
    predict:
      "Switch the coil off with no diode. Will the coil's push be small or very large for a moment?",
    setup: "On the bench at right: red probe on Coil +, black on Ground.",
    readings: [
      [
        "Coil push, pin on",
        "Close the board pin switch and capture.",
        "About 5 V",
        "4.5..5.2",
      ],
      [
        "Coil push, pin off",
        "Open it again and capture the meter.",
        "Near 0 V",
        "0..0.5",
      ],
    ],
    fix: "Lamp never lights: check the coil is powered. Kick warning: add a diode across the coil, pointing back to +.",
    apply:
      "Use relays when the switched circuit must stay apart, like mains or a different battery.",
    quiz: [
      [
        "What actually closes a relay's contact?",
        "A magnet made by flow in its coil",
        "The lamp's push",
        "A spring pushed by the board",
        "The coil's magnet pulls the contact closed.",
      ],
      [
        "Why put a diode across a relay coil?",
        "To catch the kick when it switches off",
        "To make it click faster",
        "To lower the lamp's push",
        "A collapsing magnet throws back push. The diode gives it a loop.",
      ],
    ],
    units: V,
    capture: true,
  },
  {
    title: "DC, servo and stepper motors",
    minutes: 15,
    pre: [21],
    kit: "Live bench: a DC motor on a fast switch",
    aim: "Tell the three robot motors apart, and set a DC motor's speed with pulses.",
    idea: "A DC motor spins when pushed; flip the push and it reverses. A servo turns to an angle you ask for. A stepper moves in fixed clicks. Fast on-off pulses set a DC motor's speed.",
    example:
      "At 50% time on, the motor sees about half the push on average and runs at about half speed.",
    later:
      "Servos and steppers have their own drivers inside or beside them. They still need a supply that can give their stall flow.",
    predict:
      "Fast switch at 50% time on, 6 V battery. About what average push reaches the motor?",
    setup:
      "On the bench at right: red probe on Motor +, black on Ground. The fast switch runs at 50%.",
    readings: [
      [
        "Average push at 50%",
        "Let the motor settle and capture.",
        "About 3 V",
        "2.3..3.9",
      ],
      [
        "Average push at 100%",
        "Set Time on to 100% and capture.",
        "About 6 V",
        "5.2..6.1",
      ],
    ],
    fix: "Reading jumps around: wait a second for the average to settle.",
    apply:
      "Robot wheels: DC motors with a driver. Arms and steering: servos. Precise positioning: steppers.",
    quiz: [
      [
        "You need a joint that holds a set angle. Which motor?",
        "Servo",
        "Plain DC motor",
        "Stepper with no driver",
        "A servo has its own position feedback built in.",
      ],
      [
        "Fast pulses at 25% time on give about what share of the push?",
        "A quarter",
        "Three quarters",
        "All of it",
        "The motor feels the average of on and off.",
      ],
    ],
    units: V,
    capture: true,
  },
  {
    title: "Stall flow and the switch-off kick",
    minutes: 20,
    pre: [32],
    kit: "Live bench: battery, fuse, switch and a DC motor",
    aim: "See the two motor dangers: stall flow and the kick.",
    idea: "A spinning motor pushes back, which keeps its flow low. Hold it still and that push-back vanishes: flow jumps to its stall value and the winding heats. Switch it off and its magnet throws a spike back.",
    example:
      "This 6 V motor takes under 0.5 A spinning and about 1.7 A stalled. Switching off throws back over 20 V.",
    later: "Size wires, fuses and drivers for stall flow, not running flow.",
    predict: "Hold the shaft still. Will the flow go up or down?",
    setup:
      "On the bench at right: close the switch and let it spin. Tap the motor to open its panel.",
    readings: [
      [
        "Motor push, spinning",
        "Red on Motor +, black on Ground. Capture while it spins.",
        "About 6 V",
        "5..6.1",
      ],
      [
        "Motor push, stalled",
        "Hold the shaft (Jam it) and capture.",
        "Lower than spinning",
        "3..6",
      ],
    ],
    fix: "Fuse blew: stall flow is close to 2 A. Fit a new fuse and stall it only briefly.",
    apply:
      "Every motor circuit needs a fuse sized above running flow and a diode for the kick.",
    quiz: [
      [
        "Why does a stalled motor take more flow?",
        "It stops pushing back against the supply",
        "Its wire gets thinner",
        "The battery pushes harder",
        "Spinning makes a push-back. Stopped, only the winding's resistance limits flow.",
      ],
      [
        "Where does the switch-off kick come from?",
        "The motor's magnet collapsing",
        "The battery reversing",
        "The fuse",
        "Stored magnetic energy has to go somewhere when the loop breaks.",
      ],
    ],
    units: V,
    capture: true,
  },
  {
    title: "A motor driver does the switching",
    minutes: 20,
    pre: [33, 30],
    kit: "Live bench: battery, motor, MOSFET, flyback diode",
    aim: "Build the simplest motor driver and see why the diode matters.",
    idea: "A board pin cannot feed a motor. A MOSFET switches the motor's own supply, the pin only works the gate. A diode across the motor catches the kick before it reaches the MOSFET.",
    example:
      "Pin on: the MOSFET opens and the motor runs from the battery. Pin off: the diode carries the motor's kick, so the drain only rises a little above 6 V.",
    later:
      "Driver boards (like an H-bridge) put four valves and these diodes in one chip, and add reversing.",
    predict:
      "Remove the flyback diode and switch off. What happens at the drain?",
    setup: "On the bench at right: red probe on Motor −, black on Ground.",
    readings: [
      [
        "Motor − with the pin on",
        "Close the pin switch and capture.",
        "Near 0 V",
        "0..0.6",
      ],
      [
        "Motor − after switching off",
        "Open the pin switch and capture right away.",
        "About 6–7 V",
        "5..7.5",
      ],
    ],
    fix: "Huge spike or a failed MOSFET: the diode is missing or backwards. It points from Motor − to Motor +.",
    apply:
      "Never drive a motor straight from a board pin. Use a driver or a MOSFET with a diode.",
    quiz: [
      [
        "Which way does the flyback diode point?",
        "From motor − back to motor +",
        "From motor + to ground",
        "It does not matter",
        "It must block the normal push and give the kick a loop around the motor.",
      ],
      [
        "What does the board pin connect to in a motor driver?",
        "Only the gate",
        "The motor directly",
        "The battery +",
        "The pin works the valve. The motor runs from its own supply.",
      ],
    ],
    units: V,
    capture: true,
  },
  {
    title: "USB and the bench supply",
    minutes: 15,
    pre: [27],
    kit: "Bench supply, breadboard power module on USB, meter",
    aim: "Know what your two everyday supplies really give.",
    idea: "USB gives about 5 V and a few hundred mA to a few amps, depending on the port and cable. The bench supply gives any push you set, up to its limit. Measure before you trust either.",
    example:
      "A USB port often reads between 4.8 and 5.1 V with no load. The bench supply reads what it shows, within a few hundredths.",
    later:
      "Long thin USB cables drop push under load. Measure at the board, not at the plug.",
    predict:
      "Bench supply set to 5.00 V. What will your meter read at its terminals?",
    setup:
      "Turn the output on with nothing connected. Plug the power module into USB and switch it to 5 V.",
    readings: [
      [
        "Bench supply terminals",
        "Black on −, red on +.",
        "About 5.00 V",
        "4.9..5.1",
      ],
      [
        "Power module 5 V rail",
        "Black on the module's GND rail, red on its 5 V rail.",
        "About 5 V",
        "4.6..5.25",
      ],
    ],
    fix: "Rail near 3.3 V: the module's jumper is on 3.3. Near 0: its switch is off or the USB port gives no power.",
    apply:
      "Before connecting a board, measure the supply rail. It takes ten seconds.",
    quiz: [
      [
        "Where should you measure a board's supply push?",
        "At the board's own pins",
        "At the wall socket",
        "At the USB plug only",
        "Wires and connectors drop push. What counts is what arrives.",
      ],
      [
        "The bench supply is set to 12 V and shows CC. What is happening?",
        "The load wants more flow than the limit",
        "It is giving exactly 12 V",
        "It is switched off",
        "CC means it is holding flow and letting push fall.",
      ],
    ],
    units: V,
    powered: true,
    supply: [5, 0.05],
  },
  {
    title: "Step-down without burning",
    minutes: 20,
    pre: [35],
    kit: "Live bench: a 12 V pack, a dropping resistor and a board",
    aim: "See why a resistor is a bad way to bring 12 V down to 5 V.",
    idea: "A resistor drops push by turning it into heat, and the drop changes with the flow. A buck converter switches fast to step push down and wastes little. A USB-C PD trigger asks a charger for a set push.",
    example:
      "Dropping 7 V across a resistor at 150 mA turns about 1 W into heat in a 0.25 W part. Add a servo and the board's push collapses.",
    later:
      "Buck converters and PD trigger boards are cheap. Check your part's input range and output limit.",
    predict: "Close the servo switch. Will the board keep 5 V?",
    setup: "On the bench at right: red probe on Board +, black on Ground.",
    readings: [
      [
        "Board push, servo off",
        "Capture with the servo switch open.",
        "About 6 V",
        "4.5..7",
      ],
      [
        "Board push, servo on",
        "Close the servo switch and capture.",
        "Well below 4.5 V",
        "0..4.4",
      ],
    ],
    fix: "Dropper burnt before you measured: reset the bench and capture quickly.",
    apply:
      "From batteries above 5 V, use a buck converter rated for the total flow.",
    quiz: [
      [
        "Why does a dropping resistor waste power?",
        "Every volt it drops becomes heat",
        "It stores the power",
        "It sends power back to the battery",
        "Push dropped across a resistor times the flow is heat.",
      ],
      [
        "What does a buck converter do?",
        "Steps push down by switching, with little heat",
        "Raises push",
        "Limits flow to zero",
        "It trades push for flow instead of burning the difference.",
      ],
    ],
    units: V,
    capture: true,
  },
  {
    title: "Fuses and reverse polarity",
    minutes: 20,
    pre: [3],
    kit: "Bench supply at 5 V (limit 50 mA), rectifier diode, 330 Ω, LED",
    aim: "Protect a circuit from a short and from a battery put in backwards.",
    idea: "A fuse is a weak link that melts before your wires do. A diode in series only lets flow go the right way, so a backwards battery does nothing. The price is about 0.7 V lost in the diode.",
    example:
      "With the diode in series, the LED still lights, and the diode drops about 0.7 V. Swap the supply leads and nothing flows.",
    later:
      "A MOSFET can do reverse protection with almost no drop. Fuses are sized above normal flow, below what the wires can take.",
    predict:
      "Swap the supply leads. Will the LED glow dimly, brightly, or not at all?",
    setup:
      "Supply + to the diode's plain end, the band end to 330 Ω, then the LED, then supply −. Output on.",
    readings: [
      [
        "Across the protection diode",
        "Red on the diode's plain end, black on the band end.",
        "About 0.7 V",
        "0.5..1.0",
      ],
      [
        "Across the LED, leads swapped",
        "Output off, swap the supply leads, output on. Measure the LED.",
        "Near 0 V",
        "0..0.3",
      ],
    ],
    fix: "LED dark the right way round: the diode is backwards. Check the band faces away from +.",
    apply:
      "Battery-powered builds get a series diode or MOSFET for reverse protection and a fuse near the battery.",
    quiz: [
      [
        "Where does the fuse go?",
        "As close to the battery + as possible",
        "After the load",
        "On the ground wire at the far end",
        "It protects every wire after it, so put it first.",
      ],
      [
        "What does a series diode cost you?",
        "About 0.7 V of push",
        "Half the flow",
        "Nothing",
        "A silicon diode drops about 0.7 V while it conducts.",
      ],
    ],
    units: V,
    powered: true,
    supply: [5, 0.05],
  },
  {
    title: "LiPo safety",
    minutes: 15,
    pre: [37],
    kit: "Live bench: a 2S LiPo, a fuse and a motor",
    aim: "Respect a battery that can give huge flow.",
    idea: "A LiPo has almost no inside resistance, so a short can push tens of amps and make it swell or burn. Always fuse it, never short it, never charge or puncture an unknown one.",
    example:
      "With a 5 A fuse, a short blows the fuse in a moment. Without it, the pack heats fast and the wires take the full flow.",
    later:
      "Use a proper balance charger, a fire-safe bag, and store packs at storage charge.",
    predict: "Short the motor with the fuse in place. Which part fails first?",
    setup:
      "On the bench at right: red probe on Battery +, black on Ground. Close the power switch.",
    readings: [
      [
        "Pack push, motor running",
        "Capture with the motor running.",
        "About 7.3 V",
        "6.8..7.5",
      ],
      [
        "Pack push, switch off",
        "Open the power switch and capture.",
        "About 7.4 V",
        "7.2..7.5",
      ],
    ],
    fix: "Reading near 0: the fuse blew. Reset the bench.",
    apply:
      "Your small pouch battery has unknown specs. Do not connect or charge it.",
    quiz: [
      [
        "Why is a shorted LiPo so dangerous?",
        "Almost nothing limits its flow",
        "Its push rises",
        "It stores no energy",
        "Very low inside resistance means enormous short-circuit flow.",
      ],
      [
        "A pack looks puffy. What do you do?",
        "Stop using it and dispose of it safely",
        "Charge it to fix it",
        "Press it flat",
        "Swelling means damage inside. It can catch fire.",
      ],
    ],
    units: V,
    capture: true,
  },
  {
    title: "Dupont and JST connectors",
    minutes: 15,
    pre: [5],
    kit: "One female-to-female jumper, meter",
    aim: "Check that a connector really connects, even when wiggled.",
    idea: "A connector is two bits of metal pressed together. When they press well, the joint is a tiny resistance. Loose or bent, it adds resistance or opens when the wire moves.",
    example:
      "A good jumper reads under 1 Ω end to end, and stays there while you wiggle it.",
    later:
      "JST connectors lock and only fit one way, which is why robots use them for batteries and motors.",
    predict: "End to end, will a good jumper read near 0 Ω or near 100 Ω?",
    setup:
      "Meter on Ω (it picks its own range). Push a male jumper pin into each end of the female jumper, then clip the probes to those pins.",
    readings: [
      [
        "End to end, still",
        "Hold everything still and read.",
        "Under 2 Ω",
        "low",
      ],
      [
        "End to end, wiggled",
        "Wiggle the female ends gently while reading. Record the highest value.",
        "Still under 2 Ω",
        "low",
      ],
    ],
    fix: "Jumps or OL when wiggled: that jumper is bad. Cut it and throw it away so it never returns.",
    apply:
      "Intermittent faults on a robot are usually a connector. Wiggle-test while measuring.",
    quiz: [
      [
        "A robot works until it hits a bump. Most likely?",
        "A loose connector",
        "A wrong resistor value",
        "Too much push",
        "Movement opens a bad contact for a moment.",
      ],
      [
        "Why do battery leads use locking connectors?",
        "They cannot shake loose or go in backwards",
        "They carry less flow",
        "They are cheaper",
        "Locking and keyed connectors prevent the two worst mistakes.",
      ],
    ],
    units: Ω,
  },
  {
    title: "Screw terminals and crimps",
    minutes: 20,
    pre: [39],
    kit: "A screw-terminal adapter (check your barrel accessories), hookup wire, meter",
    aim: "Make a joint that carries flow without heating.",
    idea: "A good crimp or screw joint squeezes metal hard against metal: almost no resistance. A loose one is a small resistor, and big flow through a small resistor makes heat.",
    example:
      "A tight screw terminal reads well under 1 Ω through wire and terminal. At 3 A, a 1 Ω bad crimp makes 9 W of heat.",
    later:
      "Use the right crimp tool. Pliers flatten the barrel without gripping the strands.",
    predict: "Tug the wire after tightening. Should the reading change?",
    setup:
      "Strip 6 mm of hookup wire, twist the strands, put it fully in the terminal, and tighten. Probe the bare far end and the terminal's metal.",
    readings: [
      [
        "Through the terminal",
        "Probe wire end to terminal metal.",
        "Under 2 Ω",
        "low",
      ],
      [
        "After a firm tug",
        "Pull the wire firmly, then read again.",
        "Still under 2 Ω",
        "low",
      ],
    ],
    fix: "Wire came out: it was under the screw, not in the clamp, or insulation was trapped. Strip and redo.",
    apply: "Motor and battery wires: crimp or screw, then tug-test every one.",
    quiz: [
      [
        "Why does a loose crimp get hot at high flow?",
        "It is a small resistance, and flow through it makes heat",
        "It stores charge",
        "It raises the push",
        "Heat is flow times flow times resistance. Big flow makes even a little hurt.",
      ],
      [
        "Best quick check for a screw terminal?",
        "Tug the wire",
        "Look at the screw color",
        "Tap the screw",
        "A firm tug finds a wire that is not really clamped.",
      ],
    ],
    units: Ω,
  },
  {
    title: "Heat the joint, then feed solder",
    minutes: 25,
    pre: [],
    kit: "Soldering station, solder, solderable mini board, pin header",
    aim: "Make one shiny joint that holds and conducts.",
    idea: "Solder flows to heat. Touch the iron to both the pad and the pin for two seconds, then feed solder into the joint, not onto the iron. Flux in the solder cleans the metal so it wets.",
    example:
      "A good joint is a small shiny cone hugging the pin. It reads near 0 Ω from pin to pad.",
    later:
      "A clean, tinned tip moves heat best. Wipe it and add a little fresh solder before each joint.",
    predict:
      "Feed solder onto the iron tip instead of the joint. Will it stick to the pad?",
    setup:
      "Set the iron near 330 °C. Push a header into the board, tape it, flip it. Heat pad and pin together for 2 s, feed solder 1 s, lift solder, then the iron.",
    readings: [
      [
        "Pin to pad",
        "Probe the header pin and the pad's trace or neighbor hole.",
        "Under 2 Ω",
        "low",
      ],
      [
        "Pin to pad, pressed",
        "Press the pin sideways gently while reading.",
        "Still under 2 Ω",
        "low",
      ],
    ],
    fix: "Ball sitting on top: the pad was not hot. Reheat both and add a touch of solder.",
    apply:
      "Header pins on modules, wires to motors and switches: same rule every time.",
    quiz: [
      [
        "Where do you feed the solder?",
        "Into the hot joint, opposite the iron",
        "Onto the iron tip",
        "Before heating",
        "Solder flows toward heat. A hot joint pulls it in.",
      ],
      [
        "What does flux do?",
        "Cleans the metal so solder wets it",
        "Makes the joint stronger by itself",
        "Cools the iron",
        "Oxide stops solder sticking. Flux removes it.",
      ],
    ],
    units: Ω,
  },
  {
    title: "Enough solder, no cold joints",
    minutes: 20,
    pre: [41],
    kit: "Soldering station, solder, mini board, header",
    aim: "Tell a good joint from a cold or starved one by eye and by meter.",
    idea: "Too little solder leaves a gap. Too much hides whether it wetted. A cold joint is dull and lumpy because the solder cooled before it flowed. It can work today and fail tomorrow.",
    example:
      "Three neighbor pins: each reads near 0 Ω pin to pad, and OL to its neighbor.",
    later: "Reheat any dull joint with a dab of fresh solder for its flux.",
    predict:
      "Two neighbor pins, both well soldered. Between them: near 0 Ω or OL?",
    setup: "Solder three neighbor header pins. Look at each under good light.",
    readings: [
      [
        "Pin to its own pad",
        "Measure each pin to its pad. Record the highest.",
        "Under 2 Ω",
        "low",
      ],
      ["Pin to its neighbor", "Probe two neighboring pins.", "OL", "open"],
    ],
    fix: "Neighbors read low: there is a bridge. Next lesson removes it.",
    apply:
      "Inspect every joint: shiny, a concave cone, the pin visible inside.",
    quiz: [
      [
        "A joint is dull, grainy and lumpy. What is it?",
        "A cold joint",
        "A perfect joint",
        "A bridge",
        "Solder that cooled before flowing looks dull and lumpy.",
      ],
      [
        "Why is too much solder a problem?",
        "It can hide a bad joint or bridge to the next pin",
        "It conducts less",
        "It melts the board",
        "A blob can sit on top without wetting, or spill to a neighbor.",
      ],
    ],
    units: Ω,
  },
  {
    title: "Bridges and lifted pads",
    minutes: 20,
    pre: [42],
    kit: "Soldering station, solder wick, mini board, header",
    aim: "Remove a solder bridge without tearing a pad.",
    idea: "A bridge joins two pins that should be apart. Lay wick on it, press the iron on top, and the wick drinks the solder. Too long or too much force and the copper pad lifts off the board.",
    example:
      "After wicking, the two pins read OL again, and each still reads near 0 Ω to its own pad.",
    later:
      "A lifted pad can sometimes be saved with a short wire to the next point on the same trace.",
    predict:
      "After wicking, will the two pins read near 0 Ω or OL between them?",
    setup:
      "On scrap pins, bridge two neighbors on purpose. Lay clean wick across the bridge, press the iron on the wick for 2–3 s, lift both together.",
    readings: [
      [
        "Between pins after wicking",
        "Probe the two pins that were bridged.",
        "OL",
        "open",
      ],
      [
        "Each pin to its pad",
        "Probe each pin to its own pad.",
        "Under 2 Ω",
        "low",
      ],
    ],
    fix: "Wick stuck to the joint: lift wick and iron together. Still bridged: cut fresh wick and add flux.",
    apply:
      "Inspect after every header; a bridge on a power pin can short your supply.",
    quiz: [
      [
        "How do you avoid lifting a pad while wicking?",
        "Short heat, light pressure, lift wick and iron together",
        "Press hard for ten seconds",
        "Pull the wick off cold",
        "Copper pads are glued on. Heat and force unglue them.",
      ],
      [
        "A bridge between 5 V and GND pins does what when powered?",
        "Shorts the supply",
        "Nothing",
        "Doubles the push",
        "A bridge is a wire. Across power, it is a short.",
      ],
    ],
    units: Ω,
  },
  {
    title: "VCC, GND and signal",
    minutes: 15,
    pre: [24],
    kit: "One HC-SR04 sensor, unpowered; meter",
    aim: "Find a module's power pins and make sure they are not shorted before powering.",
    idea: "Almost every module has VCC (its plus), GND (its zero), and one or more signal pins. Power goes on VCC and GND only. Swap them and the module's inside protection diode carries a short.",
    example:
      "Unpowered, VCC to GND on a good module reads well above 50 Ω or climbs slowly as its capacitor charges from the meter.",
    later:
      "Read the pin labels printed on the board itself, then check against your part's data.",
    predict: "VCC to GND on an unpowered sensor: near 0 Ω, or high?",
    setup:
      "Meter on Ω (it picks its own range). Read the printed pin names on the sensor.",
    readings: [
      [
        "VCC to GND",
        "Red on VCC, black on GND. Let it settle.",
        "Not a short (above 50 Ω)",
        "notshort",
      ],
      [
        "Trig to GND",
        "Red on Trig, black on GND.",
        "Not a short (above 50 Ω)",
        "notshort",
      ],
    ],
    fix: "Near 0 Ω across VCC and GND: do not power it. Look for a solder bridge or damage.",
    apply:
      "Check VCC to GND on every new or reworked module before power. It catches shorts in seconds.",
    quiz: [
      [
        "What happens if you swap VCC and GND on a module?",
        "Its inside diode conducts hard and it can burn",
        "It runs backwards",
        "Nothing",
        "Modules have a diode across their supply that only blocks the right way.",
      ],
      [
        "Which pins carry the module's power?",
        "VCC and GND",
        "Trig and Echo",
        "Any two",
        "Signal pins carry information, not power.",
      ],
    ],
    units: Ω,
  },
  {
    title: "Absolute maximum and 5 V tolerance",
    minutes: 15,
    pre: [44, 29],
    kit: "ESP32 board on USB, meter",
    aim: "Know your board's logic push and never exceed its absolute maximum.",
    idea: "An ESP32 runs at 3.3 V. Its pins take at most about 3.6 V. More, and the pin's clamp diode carries the extra flow until it burns. 5 V tolerant pins exist on some chips, not on the ESP32.",
    example:
      "On USB, the 3V3 pin reads about 3.3 V and the 5V pin about 5 V. Only the first is safe on a signal pin.",
    later:
      "The absolute maximum is a cliff edge, not a target. Check your part's data sheet.",
    predict: "ESP32 on USB: what does the 3V3 pin read?",
    setup:
      "Plug the ESP32 into USB. Black probe on a GND pin. Read the printed pin labels.",
    readings: [
      ["3V3 pin", "Red on the 3V3 pin.", "About 3.3 V", "3.1..3.5"],
      ["5V or VIN pin", "Red on the 5V (or VIN) pin.", "About 5 V", "4.4..5.3"],
    ],
    fix: "5V pin near 0: some boards only feed it from VIN. Check your board's labels.",
    apply:
      "Any 5 V signal into an ESP32 gets a 1 kΩ / 2 kΩ split or a level shifter.",
    quiz: [
      [
        "An ESP32 pin gets 5 V straight from a sensor. What carries the extra?",
        "The pin's clamp diode, until it burns",
        "Nothing, it is fine",
        "The USB cable",
        "Above about 3.6 V, the protection diode conducts and heats.",
      ],
      [
        "Absolute maximum means what?",
        "Never go past this, even briefly",
        "The best operating point",
        "The typical value",
        "It is the edge of damage, not a target.",
      ],
    ],
    units: V,
    powered: true,
  },
  {
    title: "Measure push under load",
    minutes: 20,
    pre: [28],
    kit: "Bench supply at 5 V, 100 Ω and 220 Ω resistors, meter",
    aim: "See why a supply that reads fine can still fail when a load is on.",
    idea: "A weak source, thin wire or bad joint looks perfect with nothing drawing flow. Add a load and the flow drops push across the weak part. Always measure while the circuit is working.",
    example:
      "Through a 100 Ω 'weak wire', the far end reads 5 V with no load and about 3.4 V with a 220 Ω load.",
    later: "This is why batteries that read full can still fail under a motor.",
    predict: "Add the 220 Ω load. Will the far end stay at 5 V?",
    setup:
      "Supply + to 100 Ω (the weak wire), its far end to a free row. Turn the output on.",
    readings: [
      [
        "Far end, no load",
        "Black on supply −, red on the far end.",
        "About 5 V",
        "4.8..5.2",
      ],
      [
        "Far end, 220 Ω load",
        "Add 220 Ω from the far end to supply −. Measure again.",
        "About 3.4 V",
        "3.1..3.7",
      ],
    ],
    fix: "No drop with the load: the load is not connected to supply −.",
    apply:
      "Measure supply rails with the motors running and the radio sending, not at rest.",
    quiz: [
      [
        "A battery reads 7.4 V at rest, 5 V with motors on. What does that tell you?",
        "It or its wiring cannot give that flow",
        "The meter is broken",
        "The motors make push",
        "Push lost under load is lost in a weak part of the path.",
      ],
      [
        "When should you measure a supply rail?",
        "While the circuit is working",
        "Only with everything off",
        "Before connecting anything",
        "Weak spots only show when flow passes through them.",
      ],
    ],
    units: V,
    powered: true,
    supply: [5, 0.1],
  },
  {
    title: "Follow the power path",
    minutes: 20,
    pre: [46],
    kit: "Bench supply at 5 V (limit 50 mA), 330 Ω, LED, breadboard, jumpers",
    aim: "Find a fault by measuring push along the path, one point at a time.",
    idea: "Keep black on ground. Walk red from the supply along the path. Push should stay high until a part that uses it. Where it drops to zero too early, the break is just before.",
    example:
      "Supply + reads 5 V, after the resistor 2 V, after the LED near 0 V. A dead jumper would show 5 V on one side and 0 V on the other.",
    later:
      "This one method finds most faults on any robot: power first, then signals.",
    predict: "Black on ground, red on the LED long leg. What do you expect?",
    setup:
      "Build supply + to 330 Ω to LED long leg, short leg to supply −. Turn the output on.",
    readings: [
      [
        "At supply +",
        "Black on supply −, red on supply +.",
        "About 5 V",
        "4.8..5.2",
      ],
      [
        "At the LED long leg",
        "Move red to the LED's long leg.",
        "About 2 V",
        "1.6..3.4",
      ],
    ],
    fix: "5 V at the LED long leg with no light: the return path is open, or the LED is backwards.",
    apply:
      "Write down each reading as you go. The fault is where the numbers stop making sense.",
    quiz: [
      [
        "Push is 5 V before a jumper and 0 V after it. Where is the fault?",
        "In that jumper",
        "At the supply",
        "At the end of the circuit",
        "A good wire drops nothing. A full drop means it is open.",
      ],
      [
        "Where does the black probe stay while you walk the path?",
        "On ground",
        "On supply +",
        "Next to the red probe",
        "One fixed zero lets you compare every point.",
      ],
    ],
    units: V,
    powered: true,
    supply: [5, 0.05],
  },
  {
    title: "Meet your bench supply",
    minutes: 10,
    pre: [4],
    kit: "Jesverty SPS-3010V bench supply, its red and black leads, meter",
    aim: "Set push and a flow limit on your supply, and prove the limit works before you trust it.",
    idea: "The supply holds the push you set until flow reaches the limit. Then it lowers its push to keep flow at the limit and lights CC (constant current). Set both numbers with the output off, then prove the limit by touching the leads together.",
    example:
      "Set 5.00 V and 0.050 A. Leads apart: the display shows 5.00 V and 0.000 A. Leads touching: about 0.050 A, push near 0 V, CC lit.",
    later:
      "Every powered lesson starts this way: output off, set the push, set a low limit, then wire.",
    predict:
      "You touch the leads together at 5 V with a 0.050 A limit. What flow will the display show?",
    setup:
      "Leave the front USB-A and USB-C ports empty. Check your part: they may stay live with OUT off.",
    readings: [
      [
        "Flow display, leads touching",
        "Output off. Clip the red and black leads together. Output on. Read the supply's current display while CC is lit.",
        "About 0.050 A",
        "0.045..0.055",
      ],
      [
        "Push across the open leads",
        "Output off. Unclip the leads. Output on. Meter on DC V: black on the black lead, red on the red lead.",
        "About 5 V",
        "4.9..5.1",
      ],
    ],
    fix: "Flow far above 0.050 A with the leads touching: the limit is set too high. Output off and set it again. No flow and no CC: a lead is broken or not clipped. Push near 0 V across open leads: the output is off.",
    apply:
      "Set a low limit first whenever you power something new. A mistake then gets only a little flow.",
    quiz: [
      [
        "Why set the limit before you wire anything?",
        "A mistake then gets only the limit's small flow",
        "It makes the push steadier",
        "The display needs it to turn on",
        "A short at 0.050 A warms nothing. At 10 A it can burn wires.",
      ],
      [
        "With the leads touching, CC is lit. What is the supply doing?",
        "Holding flow at the limit and lowering its push",
        "Holding 5 V and letting flow climb",
        "Switching its output off",
        "In CC the supply gives up push to keep flow at the limit.",
      ],
    ],
    units: [...mA, ...V],
    powered: true,
    supply: [5, 0.05],
  },
  // Module 13: building with AI. The AI writes the program; you give it an
  // exact map of the hardware and check its work with the meter.
  {
    title: "Your board's pins",
    minutes: 15,
    pre: [45],
    kit: "ESP32 board on USB, meter",
    aim: "Learn which pins are safe to give an AI, and see why some are not.",
    idea: "Not every pin is free. Some decide how the board starts, some only read, some run the memory chip. GPIO 0 is held high by a pull-up; the BOOT button pulls it low. A part hung on it can stop the board starting normally.",
    example:
      "GPIO 0 reads about 3.3 V. Hold BOOT and it reads 0 V. That is why you tell the AI which pins it may use.",
    later:
      "Pins to keep out of a pin map on most ESP32 boards: 0, 2, 12, 15 (start-up), 6 to 11 (memory), 34 to 39 (input only). Check your part.",
    predict:
      "Black on GND, red on GPIO 0 (often printed IO0). What do you expect while you hold BOOT?",
    setup:
      "Plug the board into USB. Black probe on a GND pin. Find the pin printed IO0 or GPIO 0 and the button printed BOOT. Check your part: board makers print these differently.",
    readings: [
      [
        "GPIO 0, BOOT up",
        "Red on GPIO 0. Do not press anything.",
        "About 3.3 V",
        "3.0..3.5",
      ],
      ["GPIO 0, BOOT held", "Hold BOOT down and read.", "About 0 V", "0..0.2"],
    ],
    fix: "Near 0 V both times: red is on the wrong pin, or black is not on GND. No change when you press: that button is EN (reset), not BOOT.",
    apply:
      "Before you ask an AI for wiring, list the pins you will let it use. It saves a board that will not start.",
    quiz: [
      [
        "Why keep GPIO 0 out of your pin map?",
        "It decides how the board starts",
        "It is too slow",
        "It only gives 1.8 V",
        "A part that pulls it low at power-up can stop the program running.",
      ],
      [
        "Pins 34 to 39 on most ESP32 boards can…",
        "Only read, not drive an LED",
        "Give 5 V",
        "Drive motors directly",
        "They are input only. Check your part.",
      ],
    ],
    units: V,
    powered: true,
  },
  {
    title: "Pin map and power map",
    minutes: 20,
    pre: [49, 29],
    kit: "ESP32 board (unpowered), breadboard, jumpers, 330 Ω, LED, meter",
    aim: "Write the map an AI needs, then prove your wires match it.",
    idea: "An AI can only be as right as what you tell it. A pin map says which part goes on which pin. A power map says what feeds what, at what push, and where the grounds join. Then you check the wires against the map, unpowered.",
    example:
      "GPIO 23 → 330 Ω → LED → GND. HC-SR04 Echo (5 V) → 1 kΩ/2 kΩ split → GPIO 18. Sensor VCC from 5V, all grounds joined.",
    later:
      "The Build log's Build with AI brief turns this map into a prompt. Paste it with every request.",
    predict:
      "You wire GPIO 23 to row 12 with a jumper. Ohms between the pin and row 12?",
    setup:
      "Unplug USB. Wire GPIO 23 to a breadboard row with a jumper, then 330 Ω and the LED to GND. Write the pin map and power map in the Build log's Build with AI brief.",
    readings: [
      [
        "GPIO 23 to its row",
        "Ohms mode. One probe on the GPIO 23 pin, the other in the row the map names.",
        "Under 2 Ω",
        "low",
      ],
      [
        "GPIO 23 to the GND row",
        "One probe on GPIO 23, the other on the ground row.",
        "Not a short",
        "notshort",
      ],
    ],
    fix: "OL on the first reading: the jumper is in the wrong row or broken. Near 0 Ω on the second: the pin is shorted to ground. Fix it before you plug in USB.",
    apply:
      "Check every line of the map with the meter before power. The map is only true if the wires are.",
    quiz: [
      [
        "What does a power map add to a pin map?",
        "What feeds each part, at what push, and where grounds join",
        "The program's speed",
        "The colors of the wires",
        "Power mistakes burn parts. Pin mistakes only confuse.",
      ],
      [
        "When do you check the wires against the map?",
        "Unpowered, before USB goes in",
        "After the AI's program runs",
        "Only if something smokes",
        "Ohms mode needs a dead circuit, and a short is cheap to find then.",
      ],
    ],
    units: Ω,
  },
  {
    title: "Upload and watch",
    minutes: 25,
    pre: [50],
    kit: "ESP32 board, a USB data cable, a computer with Arduino IDE 2, meter",
    aim: "Get an AI's program onto the board and see the board report what it does.",
    idea: "The AI writes the program; Arduino IDE 2 sends it over a USB data cable. A charge-only cable gives power but no new port. The serial monitor is a text window where the board reports each step, so you can see what it thinks it did.",
    example:
      "Ask the AI: \"ESP32 dev board, Arduino IDE 2. Set GPIO 23 on and print 'pin 23 on' every second.\" Upload, open the serial monitor at the speed it names, then measure the pin.",
    later:
      "Always ask the AI to print each step. When a robot misbehaves, the serial monitor shows where the program and the wires disagree.",
    predict:
      "The serial monitor says pin 23 on. What will the meter read on GPIO 23?",
    setup:
      "Install Arduino IDE 2 and its ESP32 board package. Plug the board in with a data cable: a new port must appear. Pick your board and port. Paste the AI's program and upload. Check your part: some boards need BOOT held while uploading starts.",
    readings: [
      [
        "GPIO 23, program says on",
        "Black on GND, red on GPIO 23, while the monitor prints on.",
        "About 3.3 V",
        "3.0..3.5",
      ],
      [
        "GPIO 23, program says off",
        "Ask the AI to change it to off, upload again, and read.",
        "About 0 V",
        "0..0.2",
      ],
    ],
    fix: "No new port: try another cable; it may be charge-only. Port appears but upload fails: hold BOOT as the upload starts. Monitor shows strange symbols: set it to the speed the program names.",
    apply:
      "Trust the meter over the message. The program can say on while a wire says off.",
    quiz: [
      [
        "No new port appears when you plug the board in. Most likely?",
        "A charge-only cable",
        "The program is wrong",
        "The board needs 12 V",
        "Charge-only cables have no data wires inside.",
      ],
      [
        "What is the serial monitor for?",
        "Reading what the board reports, step by step",
        "Measuring push",
        "Powering the board",
        "Ask the AI to print each step so you can follow it.",
      ],
    ],
    units: V,
    powered: true,
  },
  {
    title: "One part at a time",
    minutes: 20,
    pre: [51],
    kit: "ESP32 board on USB, 330 Ω, red LED, breadboard, jumpers, meter",
    aim: "Bring up a build one part at a time, measuring each before the next.",
    idea: "Add one part, ask the AI for a short test program for just that part, upload, measure. Only then add the next. When something fails, you know which part did it. A pin gives about 3.3 V and should give no more than about 20 to 40 mA.",
    example:
      "LED on GPIO 23 through 330 Ω: about 4 mA. Pin push sags a little, to about 3.2 V, because the pin itself has some resistance.",
    later:
      "Robot bring-up: one sensor, then one motor on its own driver and supply, then both together.",
    predict: "GPIO 23 on, 330 Ω and a red LED to GND. About how much flow?",
    setup:
      "Unplug USB. Wire GPIO 23 to 330 Ω to the LED's long leg, short leg to GND. Plug in USB. Ask the AI for a program that turns GPIO 23 on and prints it.",
    readings: [
      [
        "Pin push, LED lit",
        "Black on GND, red on GPIO 23.",
        "About 3.2 V",
        "2.9..3.4",
      ],
      [
        "LED flow",
        "Unplug USB. Turn the dial to mA; red stays in its jack. The screen must show DC. Open the loop between R1 and the LED, bridge it with the probes. Plug in USB.",
        "About 4 mA",
        "2..7",
      ],
    ],
    fix: "0 mA: the LED is backwards or the loop is open. Over 15 mA: the resistor is too small or bypassed. Pin near 0 V: the program did not run, so check the serial monitor.",
    apply:
      "One part, one test program, one measurement. It is slower for a minute and faster for the whole build.",
    quiz: [
      [
        "Why add one part at a time?",
        "When something fails, you know which part did it",
        "The board can only power one part",
        "The AI can only write short programs",
        "Small steps make every fault easy to place.",
      ],
      [
        "About how much flow should one board pin give at most?",
        "About 20 to 40 mA",
        "About 1 A",
        "As much as the part wants",
        "More than that heats the pin. Use a transistor or driver for bigger loads.",
      ],
    ],
    units: [...V, ...mA],
    powered: true,
  },
  {
    title: "When the AI is wrong",
    minutes: 15,
    pre: [52, 34],
    kit: "Live bench: battery, motor, MOSFET, flyback diode and a board pin",
    aim: "Catch the wiring mistakes an AI makes most, before they burn anything.",
    idea: "AIs sound sure even when wrong. The usual mistakes: a 5 V signal straight into a 3.3 V pin, a motor fed from a pin, a missing flyback diode, grounds never joined. Check every AI wiring answer against your power map, and measure.",
    example:
      "The AI drew the MOSFET's source to nothing. The gate got 3.3 V, the motor never ran. One measurement found it: the source read the full battery push, not 0 V.",
    later:
      'Paste your measurements back to the AI. It corrects itself far better with numbers than with "it doesn\'t work".',
    predict:
      "The AI forgot the diode across the motor. What happens at switch-off?",
    setup:
      "Use the live bench. Run the motor from the pin, take the diode out, and capture the source push.",
    readings: [
      [
        "MOSFET source, motor running",
        "Black on ground, red on the MOSFET's lower leg (source). Capture while the motor runs.",
        "About 0 V",
        "0..0.3",
      ],
      [
        "Motor −, motor running",
        "Red on Motor −. Capture.",
        "Near 0 V",
        "0..1",
      ],
    ],
    fix: "Source reads the battery push: the source is not joined to ground. Motor − reads the battery push: the MOSFET is not switching on.",
    apply:
      "Read the AI's wiring like a stranger's. Check push levels, grounds and diodes against your power map.",
    quiz: [
      [
        "The best thing to send the AI when its wiring fails?",
        "What you measured, at which points",
        '"It doesn\'t work"',
        "A request to start over",
        "Numbers let it find its own mistake.",
      ],
      [
        "Which mistake burns a 3.3 V pin?",
        "A 5 V signal wired straight into it",
        "A long jumper",
        "Printing too often",
        "Split 5 V signals down first.",
      ],
    ],
    units: V,
    capture: true,
  },
];
