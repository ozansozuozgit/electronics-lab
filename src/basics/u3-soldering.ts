import type { Unit } from "./index.ts";
import * as L from "../sim/library.ts";
import {
  amps,
  brownout,
  find,
  ohms,
  removed,
  shorted,
  volts,
} from "../sim/goals.ts";

const OHM = ["Ω", "kΩ", "OL"];
const HEAT =
  "The tip runs at 330–360 °C. The iron lives in its stand, glasses stay on, a fan blows the smoke away from your face, no food at the bench, and you wash your hands after. Never catch a falling iron.";

// A module on header pins, fed through a spliced lead. The header went on
// along one strip, so a bridge joins VCC to GND.
const headerModule = () =>
  L.make(
    [
      ["plus", 80, 80, "Supply +"],
      ["s1", 230, 80, "Splice"],
      ["vcc", 440, 80, "VCC pin"],
      ["gpin", 440, 300, "GND pin"],
      ["gnd", 80, 300, "Ground"],
    ],
    [
      {
        id: "src",
        kind: "supply",
        a: "plus",
        b: "gnd",
        volts: 5,
        limit: 0.1,
        label: "Bench supply",
      },
      {
        id: "splice",
        kind: "resistor",
        a: "plus",
        b: "s1",
        ohms: 0.02,
        watts: 1,
        label: "Spliced lead",
      },
      { id: "pin", kind: "wire", a: "s1", b: "vcc", label: "Header pin" },
      {
        id: "mod",
        kind: "resistor",
        a: "vcc",
        b: "gpin",
        ohms: 330,
        watts: 0.5,
        needs: 4.5,
        label: "Sensor module",
      },
      {
        id: "bridge",
        kind: "wire",
        a: "vcc",
        b: "gpin",
        label: "Header along one strip",
        via: [
          [370, 120],
          [370, 260],
        ],
      },
      { id: "ground", kind: "wire", a: "gpin", b: "gnd", label: "GND wire" },
    ],
    { red: "vcc", black: "gpin" },
  );

// The graduation board: 5 V with a 20 mA limit, a button, R1 and an LED.
const gradBoard = () =>
  L.make(
    [
      ["plus", 80, 80, "+ pin"],
      ["t1", 260, 80, "Button strip"],
      ["top", 440, 80, "LED strip"],
      ["low", 440, 300, "LED −"],
      ["gnd", 80, 300, "− pin"],
    ],
    [
      {
        id: "src",
        kind: "supply",
        a: "plus",
        b: "gnd",
        volts: 5,
        limit: 0.02,
        label: "Bench supply",
      },
      {
        id: "sw",
        kind: "switch",
        a: "plus",
        b: "t1",
        closed: false,
        label: "Button",
      },
      { id: "r1", kind: "resistor", a: "t1", b: "top", ohms: 330, label: "R1" },
      { id: "led", kind: "led", a: "top", b: "low" },
      { id: "ground", kind: "wire", a: "low", b: "gnd", label: "Black wire" },
    ],
    { red: "t1", black: "top" },
  );

export const u3: Unit = {
  title: "Soldering",
  line: "Make, inspect and repair solder joints, then build and safely power a small soldered board.",
  scene: "solder",
  skip: [
    [
      "An AI tells you: solder the module's 10-pin header along strip 12 of your strip board so the pins line up. What's wrong?",
      "Every pin would be shorted together",
      "Headers must go on the copper side",
      "Strip 12 is too near the board edge",
      "One strip is one node. A header along it joins all ten pins, VCC and GND included. Turn it across the strips.",
    ],
    [
      "Your lead-free joints are matte and slightly grainy, but each is a smooth cone hugging its lead. What are they?",
      "Normal lead-free joints",
      "Cold joints, all to redo",
      "Overheated, burnt joints",
      "Lead-free alloys set with a duller finish. Shape and wetting tell you more than shine.",
    ],
    [
      "Solder melts onto the lead but sits on top as a ball and won't spread onto the pad. What fixes it?",
      "Heat pad and lead together, then feed",
      "Keep adding solder until it covers",
      "Blow on it so it sets faster",
      "The pad was too cool for the solder to wet it. Heat both metals, then feed solder into the joint.",
    ],
    [
      "Why do you keep soldering smoke out of your face with a fan?",
      "Flux smoke irritates and sensitises lungs",
      "It carries lead vapour into the room",
      "It is hot enough to burn your skin",
      "The smoke is burning rosin flux, which can cause asthma over time. Lead doesn't boil off at iron temperatures; it reaches you from your hands.",
    ],
    [
      "Two header pins are joined by a blob of solder. Which tool removes it best?",
      "Solder wick with the iron on top",
      "Flush cutters between the pins",
      "A hotter iron and nothing else",
      "Wick soaks up the molten solder. Cutters can tear pads, and heat alone just leaves the blob where it is.",
    ],
    [
      "An AI picks a sensor that only comes as a tiny leadless QFN chip. What's the practical plan?",
      "Buy it ready-made on a breakout board",
      "Solder it with a large chisel tip",
      "Bend wires onto its pads by hand",
      "QFN pads sit under the chip and need hot air or an oven. A breakout, or a board house that assembles parts, handles it for you.",
    ],
  ],
  lessons: [
    {
      id: 65,
      lesson: {
        title: "Station, safety and tip care",
        minutes: 30,
        pre: [64],
        kit: "X-Tronic station, solder, brass wool or damp sponge, safety glasses, fan, EPLZON board, meter",
        aim: "Set up a safe bench, pick the right temperature for your solder, keep the tip working, and map your solderable board.",
        idea: "The iron's job is to move heat into the joint, and a clean, tinned tip moves heat best. Leaded solder melts at about 183 °C and lead-free at about 217–227 °C, so they need different settings. The smoke is burning flux, which irritates lungs, so keep it out of your face. Lead reaches you from your hands, not the air.",
        example:
          "Leaded 63/37 or 60/40: start at 330 °C (about 625 °F). Lead-free SAC305 or Sn99.3Cu0.7: start at 360 °C (680 °F). If a joint takes longer than about 3 s to wet, try a bigger chisel tip before you raise the heat.",
        later:
          "AI shopping lists are full of modules with loose headers and lead-free solder. The iron is the one tool AI can't use for you, and a dead tip makes every joint bad.",
        predict:
          "On your EPLZON board, two pads in the same 5-hole strip: near 0 Ω or OL? Two pads in neighbouring strips?",
        setup:
          "Clear anything that burns off the bench, and keep food and drinks away. Put on safety glasses: clipped leads and spitting flux fly. Set a fan to blow the smoke away from your face, or work beside an open window. Read the solder spool: Sn63Pb37, 60/40 or Pb means leaded; SAC305, Sn99, Cu0.7 or lead-free means lead-free. Fit a chisel tip of about 2 mm if your kit has one. Set 330 °C for leaded or 360 °C for lead-free; if the display shows °F, use 625 °F or 680 °F. Check the stand is steady and the cord can't snag. When it reaches temperature, wipe the tip in brass wool, or on a sponge that is damp, not soaking. Melt solder onto the tip right away: it should coat it shiny. Touch solder to the tip's flat face; it should melt in under a second. Park the iron in its stand with a small blob of solder on the tip. Leave it there and map your EPLZON board with the meter. To finish, put fresh solder on the tip, switch the station off, and wash your hands.",
        readings: [
          [
            "Same strip",
            "Ω with the beep. Probes on two copper pads in the same 5-hole strip of the EPLZON board.",
            "Near 0 Ω, beeps",
            "low",
            OHM,
          ],
          [
            "Next strip",
            "Move one probe to the next numbered row, same letter (A10 to A11): that is the neighbouring strip.",
            "OL",
            "open",
            OHM,
          ],
        ],
        fix: "Solder beads up and rolls off the tip: the tip is oxidised or too hot; wipe, re-tin, or drop 20 °C. Black tip that won't take solder: rub it in brass wool with fresh solder, or use tip tinner; never file or sand it, which strips the plating and kills the tip. Solder melts slowly: the display is in °F, the tip is too small, or the iron isn't up to temperature yet. Same strip reads OL: you are on two strips; trace the copper pattern on the board.",
        apply:
          "Clean, tinned tip; the right temperature for your solder; smoke away from your face; iron always in its stand.",
        quiz: [
          [
            "An AI tutorial says to set your iron to 450 °C so joints are fast. Your solder is 63/37 leaded. Better call?",
            "About 330 °C; 450 °C burns the flux",
            "450 °C; hotter is always quicker",
            "About 200 °C, just over the melt",
            "At 450 °C the flux burns off before it cleans, the tip oxidises fast and pads can lift. 200 °C is barely above the 183 °C melt and gives cold joints.",
          ],
          [
            "The tip has turned black and solder beads up instead of coating it. What do you do?",
            "Rub it in brass wool with fresh solder",
            "Sand it bright with fine sandpaper",
            "Turn the heat up until solder sticks",
            "The black is oxide. Brass wool and fresh flux-cored solder, or tip tinner, remove it. Sanding strips the plating; more heat makes more oxide.",
          ],
        ],
        dial: "ohm",
        required: true,
        watch: true,
        video: [
          {
            id: "J5Sb21qbpEQ",
            title: "EEVblog #180 - Soldering Tutorial Part 1 - Tools",
            channel: "EEVblog",
            start: 1060,
            end: 1590,
          },
          {
            id: "yTcxn773G-4",
            title: "SDG #052 How to look after your soldering iron tip - Soldering Techniques #01",
            channel: "SDG Electronics",
          },
        ],
        notice: [
          "From 17:40: the stock pointed tip can't pass much heat, so a chisel of about 2 mm is his everyday tip.",
          "At 21:57: the smoke is burning flux, which harms lungs, so a small fan blows it away. Lead gets in from your hands, so wash before eating.",
          "Second video, 0:30–1:05: a tip put away wiped clean oxidises and won't take solder, even at 380 °C. One parked with a blob of solder tins instantly.",
          "At 1:36: wipe the tip just before each joint, and leave fresh solder on it when you switch off.",
        ],
      },
      card: {
        scene: "solder",
        see: "The tip is a heat pipe. A thin coat of fresh solder on a clean tip makes a wide contact patch; black oxide insulates it. A tip that can't deliver heat makes cold joints, and a cold joint is a resistor you didn't plan.",
        play: {
          build: L.joints,
          text: "Each solder joint is a tiny resistance in series with the LED. A dirty tip makes cold ones.",
          goals: [
            {
              text: "Make a cold joint: give Joint 1 1 kΩ and see the LED dim",
              test: (b) => ohms(b, "j1") >= 1000 && amps(b, "led") < 0.004,
            },
            {
              text: "Make it worse: 100 kΩ, LED almost dark",
              test: (b) => ohms(b, "j1") >= 100000 && amps(b, "led") < 0.0001,
            },
          ],
        },
        safety: HEAT,
        check: ["seed-4", "seed-5", "seed-12"],
      },
    },
    {
      id: 66,
      lesson: {
        title: "Through-hole joints",
        minutes: 35,
        pre: [65],
        kit: "Station, solder, flush cutters, EPLZON board, a 330 Ω resistor and five spare resistors, meter",
        aim: "Make through-hole joints that wet both pad and lead, trim them cleanly, and prove them with the meter.",
        idea: "Heat the pad and the lead together, then feed solder into the joint where they meet, not onto the iron. Molten solder runs toward the hottest metal, so a hot joint pulls it in and wraps the lead. The flux in the solder only works for a second or two, so each joint takes 2–4 s. Nothing moves until the solder sets. Each joint is a tiny resistance in series with your circuit: a good one is near 0 Ω, a bad one adds ohms or opens when bent.",
        example:
          "Tip on pad and lead for 1 s, feed a few mm of solder for 1 s, lift the solder, then the iron. You get a small concave cone, like a volcano, with the lead's outline visible. The joint adds well under 1 Ω.",
        later:
          "Every module, sensor and board you build from an AI design ends at joints like these. A bad one gives the classic fault: it works until you touch it.",
        predict:
          "You solder a 330 Ω resistor across two strips. From a pad in one strip to a pad in the other, what will the meter read?",
        setup:
          "Heat the iron to your solder's temperature, then clean and tin the tip. Bend the 330 Ω resistor's leads to the hole spacing. Insert it so its legs land in two different strips. Splay the leads slightly on the back so it can't fall out. Flip the board and rest it flat. Place the tip so it touches the pad and the lead at the same time. After 1 s, feed solder into the far side of the joint, where pad meets lead. Stop when the pad is covered and the solder forms a cone. Lift the solder away, then the iron. Hold still for 2 s while it sets. Do the other lead the same way. Trim each lead just above the cone, flat side of the cutters toward the joint, holding the lead so it can't fly. Solder the five spare resistors on the board's other half, away from R1's strips, for practice, then compare them in good light.",
        readings: [
          [
            "Through R1",
            "Ω. One probe on a pad in each strip R1's legs land in, away from R1 itself.",
            "About 330 Ω",
            "300..360",
            OHM,
          ],
          [
            "R1, pressed",
            "Keep the probes there and press R1's body gently sideways with a fingertip.",
            "Still about 330 Ω, steady",
            "300..360",
            OHM,
          ],
        ],
        fix: "Ball sitting on the pad without spreading: the pad wasn't hot; reheat pad and lead and add a little fresh solder. Crinkled, frosty surface: the joint moved while it set; reheat until it melts and hold still. Lead-free joints look matte even when good, so judge the shape, not the shine. Reading jumps when pressed: a cracked or cold joint; reheat it with fresh solder. Near 0 Ω: both legs landed in one strip. OL: a lead isn't soldered to its pad.",
        apply:
          "Heat both, feed into the joint, 2–4 s, hold still, trim: one recipe for every through-hole part.",
        quiz: [
          [
            "A joint is a shiny ball on the lead with a dark, unwetted ring of pad around it. What happened?",
            "The pad never got hot enough",
            "The solder had too much flux",
            "The lead was too long to solder",
            "Solder wet the hot lead but not the cooler pad. Heat both together, then feed the solder.",
          ],
          [
            "You used lead-free solder. Your joints are matte grey, smooth cones that hug each lead. An AI calls them cold. Verdict?",
            "Fine; lead-free is naturally duller",
            "Cold; reheat them until they shine",
            "Starved; add more solder to each",
            "Lead-free alloys set with a matte, slightly grainy look. A cold joint is lumpy, balled or not wetted to the pad.",
          ],
        ],
        dial: "ohm",
        required: true,
        watch: true,
        video: [
          {
            id: "fYz5nIHH0iY",
            title: "EEVblog #183 - Soldering Tutorial Part 2",
            channel: "EEVblog",
            start: 106,
            end: 966,
          },
          {
            id: "vAx89WhpZ3k",
            title: "SDG #066 Solder Through-hole Components - Soldering Techniques #02",
            channel: "SDG Electronics",
          },
        ],
        notice: [
          "At 1:52 the chisel tip touches pad and pin together. After about a second, solder goes in on the opposite side, never onto the tip.",
          "At 9:34 he trims each lead just above the joint with flush cutters, one at a time, so the joint doesn't crack.",
          "At 15:47: a small joint takes a few seconds. If it takes longer, something is wrong with the tip, the solder or the surfaces.",
          "Second video: 1:00 shows a joint with bare pad left, 1:40 a full concave cone, and 3:21 why solder carried on the tip won't wet.",
        ],
      },
      card: {
        scene: "joints",
        see: "A good joint is a concave cone that wets both pad and lead, with the lead's outline showing. A ball means one side was cold. Each joint is a tiny resistance in series with your circuit: good ones are near 0 Ω, bad ones add ohms or open when bent.",
        play: {
          build: L.joints,
          text: "Two joints sit in series with the LED. Make them fail the two ways real joints do.",
          goals: [
            {
              text: "Cold joint: give Joint 2 100 kΩ, LED almost dark",
              test: (b) => ohms(b, "j2") >= 100000 && amps(b, "led") < 0.0001,
            },
            {
              text: "Cracked joint: take Joint 1 out, everything stops",
              test: (b) => removed(b, "j1") && amps(b, "led") < 1e-5,
            },
          ],
        },
        safety: HEAT,
        check: ["seed-4", "seed-6", "seed-12"],
      },
    },
    {
      id: 67,
      lesson: {
        title: "Headers, wires and heat-shrink",
        minutes: 40,
        pre: [66],
        kit: "Station, solder, EPLZON board, pin header, hookup wire, heat-shrink kit, flush cutters, wire stripper if you have one, meter",
        aim: "Solder a header straight and across the strips, tin and splice wires, and insulate the splice with heat-shrink.",
        idea: "On a strip-pattern board each strip is one node, so a header must lie across the strips with every pin in its own strip. Lay it along a strip and every pin is shorted together. Tack one end pin, straighten the header, then solder the rest. Wires are tinned, joined, and covered with heat-shrink you slid on before soldering.",
        example:
          "A 6-pin header across six strips: each pin reads near 0 Ω to its own strip and OL to its neighbour. A splice of two hookup wires reads under 1 Ω end to end and survives a firm tug.",
        later:
          "Most modules an AI picks arrive with loose header strips. They need straight, well-wetted joints, and on a strip board the wrong orientation shorts every pin, VCC and GND included.",
        predict:
          "Two neighbouring header pins, both soldered, with the header across the strips. Between them: near 0 Ω or OL?",
        setup:
          "Heat the iron, then clean and tin the tip. Snap or cut a 6-pin header. Insert it from the front so its pins land in six different strips, never along one strip. Flip the board, with tape holding the header so it sits square. Solder one end pin only. Look from the side: if the header leans, reheat that pin and straighten it by the plastic, never the hot pin. Solder the other end pin, then the four in between. Next, strip 5 mm from the ends of two pieces of hookup wire; with no stripper, score the insulation lightly with the flush cutters and pull it off without nicking strands. If the wire is stranded, twist each end tight. Tin each end: heat the strands, feed a little solder until it soaks in, and stop before it wicks under the insulation. Slide 2 cm of heat-shrink onto one wire now, and park it well away from the heat. Lay the two tinned ends side by side, overlapping about 5 mm. Heat them and add a little solder until they join. Let it cool, then tug firmly. Slide the heat-shrink over the joint and shrink it with a heat gun; with no heat gun, rotate it just above the iron's tip without touching.",
        readings: [
          [
            "Neighbour pins",
            "Ω with the beep. Probes on two neighbouring header pins.",
            "OL",
            "open",
            OHM,
          ],
          [
            "Splice, tugged",
            "Probe the two free ends of the spliced wire after a firm tug.",
            "Under 2 Ω",
            "low",
            OHM,
          ],
        ],
        fix: "Neighbour pins beep: a solder bridge, or the header sits along one strip; check the copper pattern, and wick the bridge next lesson. Header crooked: reheat one end pin and straighten by the plastic. Splice reads OL or moves on the tug: the ends never wet together; reheat with fresh solder. Heat-shrink still on the bench: desolder, slide it on, redo. Wire stiff far under the insulation: solder wicked up; cut it back and tin less.",
        apply:
          "Headers across strips, tack one pin first, tin before joining, heat-shrink on before you solder.",
        quiz: [
          [
            "An AI layout for your EPLZON board puts a module's 8-pin header along one strip to save space. What happens?",
            "All eight pins are shorted together",
            "It works, since a strip is a wire",
            "Only the first pin gets any power",
            "One strip is one node. Every pin in it is joined, 3.3 V and GND included. Turn the header across the strips.",
          ],
          [
            "Your stranded wire is tinned so far up that it's stiff 2 cm under the insulation. What's the risk?",
            "It snaps where the stiff part ends",
            "It carries less current than before",
            "It shorts to the wire next to it",
            "Bending concentrates where stiff meets flexible, and the strands break there. Tin only the bare end.",
          ],
        ],
        dial: "ohm",
        required: true,
        watch: true,
        video: [
          {
            id: "6rmErwU5E-k",
            title: "Soldering Crash Course: Basic Techniques, Tips and Advice!",
            channel: "wermy",
            start: 314,
            end: 500,
          },
          {
            id: "ZwZ93rNy1ks",
            title: "Solder Those Headers - Collin's Lab Notes",
            channel: "Adafruit Industries",
          },
        ],
        notice: [
          "At 5:56 he solders one pin at each end before the rest, so the header can't shift. On your strip board, check it lies across the strips first.",
          "At 6:01, and in the Adafruit clip at 0:50: each header joint is a small shiny cone up the pin, none touching its neighbour.",
          "At 7:36 the heat-shrink goes onto one wire before the ends are joined.",
          "At 6:49 tinning is just enough solder to soak the twisted strands. At 7:51 the splice is heated, joined and then covered.",
        ],
      },
      card: {
        scene: "solder",
        see: "A strip board copies a breadboard: each strip is one node. A header across the strips gives every pin its own node; along a strip, it shorts them all. A splice is a tiny resistance in series, and a bad one browns out whatever comes after it.",
        play: {
          build: headerModule,
          text: "A module on header pins, fed through a spliced lead. The header went on along one strip, so VCC and GND are joined.",
          goals: [
            {
              text: "Fix the header: cut the bridge and the module gets 5 V back",
              test: (b) => removed(b, "bridge") && volts(b, "vcc", "gpin") > 4.5,
            },
            {
              text: "Make the splice bad, 47 Ω or more, and brown the module out",
              test: (b) => ohms(b, "splice") >= 47 && brownout(b, "mod"),
            },
          ],
        },
        safety:
          HEAT + " A heat gun's nozzle and freshly shrunk tubing are hot too.",
        check: ["seed-12", "seed-17", "seed-19", "seed-20"],
      },
    },
    {
      id: 68,
      lesson: {
        title: "Inspect, fix and desolder",
        minutes: 40,
        pre: [67],
        kit: "Station, solder, wick, solder pump if your kit has one, flux if you have it, isopropyl alcohol, practice board, meter",
        aim: "Spot bad joints by eye, remove bridges and parts without lifting pads, and know when SMD needs other tools.",
        idea: "Inspect every joint in good light, zoomed in with your phone camera. Wick is copper braid that soaks up molten solder; a pump sucks a melted joint clear in one go. Copper pads are only glued to the board, so use flux and short heat, and never pull a lead that's still held. Tiny surface-mount (SMD) parts need a fine tip, flux and tweezers, or are better bought on a ready-made board.",
        example:
          "A bridge between two header pins beeps. Lay clean wick on it, press the iron on the wick for 2–3 s, and lift both together: the pins read OL again, and each still beeps to its own strip.",
        later:
          "When an AI-built prototype misbehaves, a bridge or a cold joint is a top suspect, and no code change fixes it. For finished designs, an AI can prepare files for a board house that places the SMD parts for you.",
        predict:
          "After you wick a bridge, what will the two pins read between them? Will each still beep to its own strip?",
        setup:
          "Heat the iron, then clean and tin the tip. Inspect every joint you've made so far, zoomed in with your phone camera. Look for balls, bridges, spikes, cracks, holes and pads left bare. On two neighbouring header pins from last lesson, make a bridge on purpose with a blob of solder. Check it beeps between the two pins, so you know the bridge is real. Add a dab of flux if you have it. Lay clean wick across the bridge and press the iron's flat face on top of the wick. When the solder soaks into the wick, after 2–3 s, lift wick and iron together. Cut off the used, silvered end of the wick. Take readings 1 and 2. Then remove one practice resistor. With a pump: cock it, melt the joint, set the nozzle over it, take the iron away and press the button. With wick: add a little fresh solder to the joint first, then wick it. Wiggle the lead only once it moves freely; if it sticks, add fresh solder and clear it again. Stop if a pad starts to move. Solder the same resistor back in and check it reads its value between its two strips. Tin the tip, switch the station off and let it cool on its stand. Only then, away from the iron, wipe sticky flux off with isopropyl alcohol and an old toothbrush: it is flammable.",
        readings: [
          [
            "Bridged pins, after wick",
            "Ω with the beep. Probes on the two pins that were bridged.",
            "OL",
            "open",
            OHM,
          ],
          [
            "Each pin to its strip",
            "Probe each of those pins to another pad in its own strip. Record the higher.",
            "Under 2 Ω",
            "low",
            OHM,
          ],
        ],
        fix: "Still bridged: the wick was full or dry; cut fresh wick, add flux, and try again. Wick stuck to the board: it cooled before you lifted; reheat and lift both together. A pin reads OL to its own strip: the pad lifted or the joint was sucked dry; resolder it, or run a short wire to the next pad on that strip. The pump left solder behind: add fresh solder so the joint melts fully, then try again.",
        apply:
          "Inspect every joint; clear bridges and parts with flux, wick or pump and short heat; never pull a lead that's still held.",
        quiz: [
          [
            "The supply jumps to CC the moment you press OUT on a module you just soldered. First thing to check?",
            "A solder bridge between power pins",
            "The module's firmware version",
            "The supply's voltage calibration",
            "CC at power-on means something close to a short. A bridge across the VCC and GND header pins is the classic cause.",
          ],
          [
            "You're removing a resistor and one lead won't come free after 10 s of heat. Next move?",
            "Add fresh solder and flux, then wick",
            "Pull harder while heating it longer",
            "Turn the iron up to 450 °C and retry",
            "Fresh solder and flux help the old joint melt fully so the wick can take it. Force and long heat lift the pad.",
          ],
        ],
        dial: "ohm",
        required: true,
        watch: true,
        video: [
          {
            id: "Z38WsZFmq8E",
            title: "How to Desolder Through-Hole Parts, Why Some Joints are Difficult",
            channel: "CuriousInventor",
          },
          {
            id: "b9FC9fAlfQE",
            title: "EEVblog #186 - Soldering Tutorial Part 3 - Surface Mount",
            channel: "EEVblog",
            start: 340,
            end: 1150,
          },
        ],
        notice: [
          "At 0:37: used wick won't take a blob of solder, but fresh wick soaks it up at once, so cut off the used end. At 1:00 a dab of solder on the tip carries heat into the wick.",
          "At 3:02 the pump: cock it, melt the joint, swap the nozzle in, and fire while it's molten. At 3:39: if the hole is nearly empty, add fresh solder and try again.",
          "Second video, 6:53: tin one pad, slide the tiny resistor in with tweezers and reflow, then solder the other end.",
          "At 15:39: flux on, a solder-loaded tip dragged along fine pins, then wick for the bridge. Pads are only glued on: too much heat lifts them.",
        ],
      },
      card: {
        scene: "joints",
        see: "Wick is fine copper braid that soaks up molten solder. Copper pads are only glued to the board, so heat plus force lifts them. A bridge is a short; a lifted pad or a cold joint is an open or a hidden resistor.",
        play: {
          build: L.joints,
          text: "Bridge the LED's pads and lift a pad. Then find the hidden bad joint.",
          goals: [
            {
              text: "Bridge the LED's two pads with a short",
              test: (b) => shorted(b, "led") && amps(b, "led") < 1e-4,
            },
            {
              text: "Lift a pad: take Joint 2 out and stop the current",
              test: (b) => removed(b, "j2") && amps(b, "led") < 1e-5,
            },
          ],
        },
        fault: {
          build: L.joints,
          part: "j2",
          how: "value",
          ohms: 100000,
          why: "Joint 2 was cold: about 100 kΩ of solder that never wet the pad. Nearly all of the voltage dropped across the joint, so the LED barely lit.",
        },
        safety:
          HEAT + " Wick gets as hot as the iron within a second; hold it by the spool.",
        check: ["seed-5", "seed-12"],
      },
    },
    {
      id: 69,
      lesson: {
        title: "Graduation board",
        minutes: 60,
        pre: [68],
        kit: "EPLZON mini board, 3-pin header strip, 330 Ω resistor, red LED, 4-leg button, hookup wire, heat-shrink, two male-to-female jumpers, bench supply, meter",
        aim: "Plan, solder, inspect and safely power a small circuit on a strip board.",
        idea: "Plan before you heat: every node gets its own strip, and every leg lands in the right one. Check for shorts with the meter before power ever touches the board. Then power it from the bench supply with a low current limit, so a mistake shows as CC instead of smoke.",
        example:
          "5 V through 330 Ω and a red LED gives about 9 mA: about 3 V across the resistor and 2 V across the LED. With a 20 mA limit, a short just puts the supply in CC and nothing burns.",
        later:
          "This is the loop for every board you build from an AI design: plan, simulate, solder, inspect, check for shorts, then power with a limit.",
        predict:
          "Before power, what will the meter read between the + and − header pins? With 5 V on and the button held, about how many volts across R1?",
        setup:
          "Output off. Map the button with the meter: legs that beep at rest are a joined pair; legs that beep only when pressed are switched. Draw the plan on paper with four nodes. The + pin and one joined pair of button legs share the + strip. The other joined pair and one end of R1 share the button strip. No button leg goes in the − or LED strip. R1's other end and a red wire share the LED strip. A black wire and the − pin share the − strip. Check that no two nodes share a strip. One plan that works: − in strip 1, + in strip 3, the button across strips 3 and 5, R1 from strip 5 to 9, the LED's wires in strips 9 and 1. Pull the middle pin out of the 3-pin header and solder it so + and − sit two strips apart, with an empty strip between: clips on neighbouring pins would touch. Solder the button, then R1. Cut a red and a black wire about 8 cm long, then strip and tin both ends. Slide heat-shrink onto each wire, then solder red to the LED's long leg and black to its short leg. Shrink the tubes over the LED legs so they can't touch. Solder the red wire into the LED strip and the black wire into the − strip. Inspect every joint zoomed in, and wick any bridge. Leave the supply leads unclipped from the board and take reading 1 on Ω.",
        readings: [
          [
            "+ to −, no power",
            "Supply unclipped. Ω. Probes on the + and − header pins, button not pressed.",
            "OL, or well above 50 Ω",
            "notshort",
            OHM,
          ],
          [
            "Across R1, pressed",
            "Only after reading 1 passed: OUT off. Push a male-to-female jumper's socket end onto each header pin and clip + and − to the jumpers' metal pin ends. Dial to ⎓V, red on R1's button end, black on its LED end. Press OUT: LED dark, about 0 mA. Hold the button: LED lights, about 9 mA. Read, then OUT off before unclipping.",
            "About 3 V",
            "2.6..3.4",
            ["V", "mV"],
          ],
        ],
        fix: "Reading 1 beeps: a bridge or a leg in the wrong strip joins + to −; find it before any power. Supply jumps to CC when you press OUT: a short; output off and inspect. LED dark with the button held: LED backwards, a cold joint, or you used legs that are joined inside the button. LED on without pressing: the button legs you used are a joined pair; turn the button 90° in your plan. About 2 V across R1: a blue or white LED drops about 3 V, which is fine. 0 V across R1: no current; follow the loop with the meter.",
        apply:
          "Plan the strips, solder, inspect, meter for shorts, then power with a low limit: every board, every time.",
        quiz: [
          [
            "An AI plan puts one end of R1 and the LED's long leg both in the + strip. What will you see when you hold the button?",
            "The supply in CC at the 20 mA limit",
            "The LED glowing dimly through R1",
            "Nothing, the LED blocks the current",
            "R1's other end and the anode share the + node, so the LED sits straight across 5 V. The limit saves it; on USB power it would burn.",
          ],
          [
            "Your finished board reads 0.3 Ω between + and − with no power. What do you do?",
            "Find the short before powering it",
            "Power it at 1 A to burn it clear",
            "Power it; the LED will protect it",
            "0.3 Ω is a short. Look for a bridge or a leg in the wrong strip with your eyes and the meter, fix it, and measure again.",
          ],
        ],
        powered: true,
        supply: [5, 0.02],
        dial: "ohm",
        required: true,
        video: [
          {
            id: "M1B4t4Ukrwk",
            title: "Safe Circuit Board Power-Up: Troubleshoot like a Pro",
            channel: "Altium Academy",
            start: 42,
            end: 351,
          },
          {
            id: "F9Krq7seV1g",
            title:
              "From Solderless Breadboard to Soldered Circuit - Electronics with Becky Stern | Digi-Key Electronics",
            channel: "DigiKey",
            start: 33,
            end: 267,
          },
        ],
        notice: [
          "At 0:49: before any power, measure ohms from + to ground. High or OL is good; a few hundred ohms or less means hunt for a bridge.",
          "At 3:43 the supply is connected with its output off and the current limit set first. At 5:36, CC with a low voltage means a short.",
          "Second video, 0:33: every connection is drawn on paper before soldering. At 3:42 the board sits in a small vise.",
          "At 4:12: when checking continuity, probe the component's leg so a cold joint can't fool you.",
        ],
      },
      card: {
        scene: "solder",
        see: "Plan, solder, inspect, check for shorts, then power with a low limit. The current limit turns a mistake into a CC reading instead of a burnt part.",
        play: {
          build: gradBoard,
          text: "Your graduation board on the bench supply. Press the button, then add a bridge where a bad layout would put one.",
          goals: [
            {
              text: "Hold the button: about 9 mA through the LED",
              test: (b) =>
                !!find(b, "sw")?.closed &&
                amps(b, "led") > 0.006 &&
                amps(b, "led") < 0.012,
            },
            {
              text: "Bridge R1 like a strip mistake and see the limit hold 20 mA",
              test: (b) =>
                shorted(b, "r1") &&
                !!find(b, "sw")?.closed &&
                amps(b, "led") > 0.017,
            },
          ],
        },
        safety:
          "Real power and a hot iron. Solder with the supply unclipped. Set 5 V and 20 mA with OUT off, and switch OUT off before you touch a wire.",
        check: ["seed-2", "seed-12", "seed-17", "seed-20", "seed-32"],
      },
    },
  ],
};
