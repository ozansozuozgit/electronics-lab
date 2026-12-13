import { useState } from "react";
import { course } from "./course.ts";
const clues: Record<number, [string, string][]> = {
  2: [
    [
      "1 or OL",
      "If the display shows OL, the pair is open. Test each resistor alone. If both are near 470 Ω and the pair is open, inspect the joint at B.",
    ],
    [
      "Around 470 Ω",
      "Move the black probe from B to C in Concept. The same reading at both points suggests a path around R2.",
    ],
    [
      "Around 235 Ω",
      "Check whether both parts share both ends. Separate one end of each to make distinct outer nodes.",
    ],
  ],
  3: [
    [
      "OL both ways",
      "Check diode mode and the OL symbol. Confirm bare metal contact and try a verified comparison diode. If both parts appear open, suspect the setup first.",
    ],
    [
      "Low both ways",
      "Separate the clips completely. If the display is still near zero, stop and check the leads. Otherwise repeat on the isolated part without letting clips touch.",
    ],
    [
      "Conducts only in reverse",
      "Confirm that the cathode band really marks the cathode for this part. Verify red goes to the VΩ jack. A package stripe alone does not identify the device.",
    ],
  ],
  4: [
    [
      "Low with tips apart",
      "Stop. Check for touching clips or damaged insulation. Keep questionable leads out of service.",
    ],
    [
      "OL with tips touching",
      "With the meter off, inspect the plugs and leads. Confirm the correct jacks and mode in the manual. Stop if a known-good lead set is unavailable.",
    ],
  ],
  9: [
    [
      "Still about 940 Ω",
      "Remove the bypass and check that jumper on its own. If it measures low, trace C15 and C20 to the second resistor’s endpoints.",
    ],
    [
      "Nearly zero",
      "Remove the jumper. If about 940 Ω returns, the jumper probably joined the outer rows instead of just the second part.",
    ],
  ],
  13: [
    [
      "Always low",
      "Lift a clip. If the meter goes open, compare another leg pair. Some legs share metal even when released.",
    ],
    [
      "Always open",
      "Check the probe baseline first. If it passes, confirm metal contact on each leg and the switch type. A latching switch can keep its state.",
    ],
  ],
  16: [
    [
      "Both junctions open",
      "Check the manufacturer drawing and package view. Confirm an NPN part and red on the documented base. Do not guess by bending or powering leads.",
    ],
    [
      "Only one forward result",
      "Check that the second clip contacts just one terminal. Repeat on a second matching, identified part. This alone cannot prove transistor gain or failure.",
    ],
  ],
  23: [
    [
      "Both around 470 Ω",
      "The direct path works. Test the isolated switch pair following Lesson 13. If it changes state, trace row 15 to the switch and row 20 back to the meter.",
    ],
    [
      "Both around 225 Ω",
      "Disconnect one switch lead. A return to about 470 Ω points to a permanent connection in the button path.",
    ],
    [
      "Both nearly zero",
      "Remove the switch leads and look for a direct connection from row 10 to row 20. Check the resistor by itself.",
    ],
  ],
};
export function Diagnosis({ n }: { n: number }) {
  const [phase, P] = useState(0),
    [result, R] = useState("");
  const choices = clues[n] ?? [
    ["Reading outside the example", course[n - 1].fix],
  ];
  return (
    <div className="diagnosis">
      <b>Trace a surprising result</b>
      {phase === 0 ? (
        <>
          <p>
            First disconnect all sources, including USB. Verify this is an
            isolated, unpowered setup with intact leads. If unsure, stop here.
          </p>
          <button className="secondary" onClick={() => P(1)}>
            Isolated and unpowered
          </button>
        </>
      ) : phase === 1 ? (
        <>
          <p>
            Check COM, the red VΩ jack and the Ω dial position. In resistance mode
            with leads clear of the circuit, compare separated and touching
            tips. Does the meter change from open to near zero?
          </p>
          <div className="wrap">
            <button className="secondary" onClick={() => P(2)}>
              Yes, both checks pass
            </button>
            <button className="secondary" onClick={() => P(3)}>
              No or unsure
            </button>
          </div>
        </>
      ) : phase === 2 ? (
        <>
          <p>
            Return to {n === 3 || n === 16 ? "diode" : "resistance"} mode with
            tips clear. Which pattern did you see?
          </p>
          {choices.map(([label, help]) => (
            <button className="answer" key={label} onClick={() => R(help)}>
              {label}
            </button>
          ))}
          {result && (
            <p role="status" className="prior">
              {result}
            </p>
          )}
        </>
      ) : (
        <p>
          Stop here. Check the meter manual, lead condition and battery
          indicator. Rule out the instrument before diagnosing the component.
        </p>
      )}
      {phase > 0 && (
        <button
          className="link next"
          onClick={() => {
            P(0);
            R("");
          }}
        >
          Restart diagnosis
        </button>
      )}
    </div>
  );
}
