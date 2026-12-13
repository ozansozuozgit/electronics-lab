// The current course: concepts to build with AI, plus the hands-on skills AI
// cannot do for you. Unit 0 is the start (meter, then supply); units 1–8
// follow in order. Each unit file owns its lessons, their bench cards and the
// unit's skip check. Lesson IDs start at 54 and never change.
import type { Lesson, Question } from "../course.ts";
import type { Card, Scene } from "../curriculum.ts";
import { u0 } from "./u0-start.ts";
import { u1 } from "./u1-circuits.ts";
import { u2 } from "./u2-prototyping.ts";
import { u3 } from "./u3-soldering.ts";
import { u4 } from "./u4-microcontrollers.ts";
import { u5 } from "./u5-power.ts";
import { u6 } from "./u6-loads.ts";
import { u7 } from "./u7-faults.ts";
import { u8 } from "./u8-ai.ts";
import { falstad, wokwi } from "./sims.ts";

export type BasicLesson = { id: number; lesson: Lesson; card: Card };
export type Unit = {
  title: string;
  line: string; // one sentence: what you can do after this unit
  scene: Scene;
  // Scenario questions. Getting them all right skips the unit's lessons,
  // except the ones marked required.
  skip: Question[];
  lessons: BasicLesson[];
};

export const units: Unit[] = [u0, u1, u2, u3, u4, u5, u6, u7, u8];
export const basics: BasicLesson[] = units
  .flatMap((u) => u.lessons)
  .sort((a, b) => a.id - b.id);
basics.forEach((b, i) => {
  if (b.id !== 54 + i) throw Error("Lesson IDs must run from 54 with no gaps.");
});

// Ready-made simulator content replaces the per-lesson "build it yourself" text.
const FALSTAD = "https://www.falstad.com/circuit/circuitjs.html";
for (const { id, lesson } of basics) {
  const f = falstad[id],
    w = wokwi[id];
  if (f)
    lesson.sim = {
      tool: "Falstad",
      url: FALSTAD + "?cct=" + encodeURIComponent(f.circuit),
      task: f.task,
      circuit: f.circuit,
    };
  if (w)
    lesson.sim = {
      tool: "Wokwi",
      url: "https://wokwi.com/projects/new/esp32",
      task: w.task,
      files: {
        diagram: JSON.stringify(w.diagram, null, 2),
        sketch: w.sketch,
        libraries: w.libraries,
      },
    };
}
