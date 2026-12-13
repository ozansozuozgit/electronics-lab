# Where the lessons were likely to lose Ozan

The biggest gap was between knowing an answer and knowing where to put the probes. One simulated learner predicted roughly 941 Ω in Lesson 2 and still could not describe how to connect the resistors. In Lesson 23 another predicted the lower reading correctly, then called the added branch a series connection. These are good reasons to ask for the current path before accepting a number.

These are hypotheses from ten variations on one brief. All ten share full-time software work, limited time, one LED experiment, an unresolved series reading, access to AI and a goal of inventing devices. Each adds a different constraint. None of these roles is a personal diagnosis. No one handled the equipment. No real learner success rate, duration or learning gain was measured.

## What changed first

| Lesson | Likely difficulty | What the learner can do now |
| --- | --- | --- |
| 1 · Voltage, current & resistance | Too easy to recite. The meaning of 2.41 V was still slippery. | Move the virtual probes from LED to ground, across the resistor and onto the same node. Explain why the last reading is zero. Check the loose resistor in both directions as a separate exercise. |
| 2 · Series & parallel | Too many simultaneous decisions. A lone 1, a decimal reading in kΩ and one ohm require different next steps. The old screen gave away 940 Ω. | Predict in Experiment before the model is revealed. Compare A–B with A–C, check units, trace a possible bypass and distinguish one branch from two. A good repeat leaves the original cause open. |
| 3 · Testing a diode | The old forward range blocked the very evidence needed to diagnose a reversed part. Both replacement role-plays misidentified the band. | Keep the part still and swap the illustrated clamps. Record both directions even when the first looks wrong. Compare an open pair, near-zero pair or reversed result. The check now asks what the band and measured pair support. Pause if the part is uncertain. |

## Ten perspectives

The middle column combines the stated constraint and the observed response. The last column describes the design response. These are editorial judgments.

| Variation | Where the lesson breaks down | Change in the app |
| --- | --- | --- |
| After work | Can estimate the series value, stalls at the actual connections in 2, 5 and 23. | One setup action at a time, expandable previous steps and a saved place. |
| Units first | Mixes up 0.94 Ω, kΩ and the range on a manual meter. | Conversion beside the draft, explicit overrange guidance and a unit question in 2. |
| Visual builder | Treats nearby holes as connected, especially at the center gap. | Labeled rows, visible connections and probe positions tied to the test. |
| AI delegator | Copies a plausible result. The retry called the 430 Ω path a series addition while predicting lower resistance. | Prediction before reveal in Experiment, two checks and a specific explanation of why resistance falls in 23. A preview earns no experiment credit. |
| Skeptical reviewer | Wants to know how much to trust a meter or strip. | Lead baseline, rail mapping and comparison windows. A flagged value is a reason to check again. These checks cannot calibrate a meter. |
| Hands busy | Loses track of nodes, polarity and the first reading while moving the probes. | Saved digits and unit, previous result in view, clamps that move on a stationary diode. |
| Inventor in a hurry | Jumps to the plant monitor. The retry expects a disconnected path to lower resistance. | Open previews, prerequisite links, two-state path trace and a limited passive prototype. |
| Uncertain parts | Has a similar-looking component but cannot confirm its identity. | Pause with the missing setup in the journal. Check the actual package and manufacturer. An example datasheet cannot identify a loose part. |
| Returning learner | Remembers the LED voltage without remembering the reference point. | Short concept review after a miss, a same-node question and difficulty-based recall dates. |
| Fault chaser | Wants the next discriminating observation after seeing an open or short indication. | Troubleshooting questions about isolation, leads and symptoms before drawing a conclusion. |

## Where the next 20 get difficult

* **4–9** start with easy, short checks on the leads. The leap comes in 5 and 6 when hole labels and split rails first matter. Map the actual strip before trusting a drawing. In 8 and 9 the learner has to distinguish another path from a bypass.
* **10–14** move from a knob to a loaded divider. Lesson 12 is the steepest conceptual jump here. Compare what the meter actually spans with the hypothetical output voltage. The button in 13 isolates a simpler connectivity question before the input in 14.
* **15–16** can be blocked by uncertain parts even when the idea makes sense. A learner who pauses here has made a defensible decision. A junction check alone cannot identify a transistor.
* **17–21** are virtual rehearsals. Moving a slider can be easy while explaining the output remains hard. The second questions test interpretation. These exercises leave real power setup, capacitor handling and controller wiring untested.
* **22–23** combine physical layout and interpretation. Four of the eight usable original walks explicitly predicted the released state would read lower in 23. This prompted a path trace and a question distinguishing parallel, series and a direct short. A threshold between two readings is still a long way from a calibrated moisture sensor.

## How to read the evidence

1. I used [ten profiles](profiles.json) and the local Gemma 3 12B model. The [pilot](pilot.mjs) described the original three screens at commit `489e7f5`. The [expanded walk](walk.mjs) sent each profile a text packet covering the 23 lessons in order. A blocked lesson could be previewed. The model received the lesson text and a summary of controls. It did not see the actual diagrams or operate a browser.
2. Two of the ten expanded walks repeated text and lost the lesson numbers. I kept those failures and [retried](retry.mjs) only AI delegator and Inventor in a hurry with shorter prompts keyed by lesson. That changed the context. The retries show possible misconceptions and are unsuitable for comparing difficulty ratings. The other eight had 23 numbered responses each. Some ignored the requested difficulty labels. Scripts read the current course so later runs include edits made after this review.
3. I separately ran [230 scripted cases](scenarios.md) through the actual lesson functions. [The replay](replay.mjs) defines its own synthetic readings, skips, mistakes and interruptions. It checks how the software responds. Its outcomes follow those inputs. It does not score the role-plays or predict how Ozan will perform.
4. Browser checks used a separate workspace. All 23 lessons opened with diagrams. Focused checks covered probe movement, unexpected diode pairs, draft recovery, wrong answers, virtual timing, the final switch and saved difficulty. Real handling, timing and long-term recall remain open questions. The reflection and difficulty controls collect direct evidence during future sessions.

**Do not use the raw responses as bench instructions.** They include incorrect, sometimes unsafe assumptions. The archived fictional responses are in [pilot.jsonl](pilot.jsonl), [walk.jsonl](walk.jsonl) and [retry.jsonl](retry.jsonl). No simulated response was entered into the personal journal.

Run the reproducible software checks from the repository root with Node 22.22.

```sh
node --experimental-strip-types study/replay.mjs
```

The optional role-play scripts need the local model server on port 11487. They print JSON lines to standard output. Generated wording can vary.
