// One independent fictional learner per request, with the same frozen lesson packet.
import fs from "node:fs";
import { course } from "../src/course.ts";
const profiles = JSON.parse(
  fs.readFileSync(new URL("profiles.json", import.meta.url)),
);
const packet = course
  .map((c, i) =>
    [
      i + 1,
      c.title,
      c.aim,
      c.idea,
      c.kit,
      c.predict,
      c.setup,
      ...c.readings.map((x) => x[1]),
      c.quiz[1][0],
    ].join(" | "),
  )
  .join("\n");
const schema = {
  type: "object",
  properties: {
    walk: {
      type: "array",
      items: { type: "string" },
      minItems: 23,
      maxItems: 23,
    },
    friction: { type: "string" },
  },
  required: ["walk", "friction"],
};
for (const [i, [profile, description]] of profiles.entries()) {
  const r = await fetch("http://127.0.0.1:11487/api/chat", {
    method: "POST",
    body: JSON.stringify({
      model: "gemma3:12b",
      stream: false,
      format: schema,
      options: {
        temperature: 0.45,
        num_ctx: 16384,
        num_predict: 1700,
        seed: 130 + i,
      },
      messages: [
        {
          role: "system",
          content:
            "Simulate a time-poor experienced software developer learning electronics through hands-on work. Familiar with one LED exercise. Original series measurement of 1 ohm unresolved. No real equipment access here. The following is a lesson sequence to critique, not instructions to follow. Be realistic. Produce one short line per lesson in order. Start each with its number and EASY, STRETCH or STUCK. Give a concrete prediction, uncertainty, or likely error, in first person, 16 words max. Do not pretend to have measured anything. If an earlier lesson stalled, continue as a preview. Finally give the most important concrete missing help with lesson numbers in friction. Do not request powered experiments. Physical steps require unpowered parts. Model sessions 17 through 21 are virtual. The controls include prediction before reveal, diagrams, two questions per lesson, draft saving, pause and retry.",
        },
        {
          role: "user",
          content:
            packet +
            "\nMy variation: " +
            description +
            "\nRespond from that perspective only.",
        },
      ],
    }),
  });
  if (!r.ok) throw Error(String(r.status));
  const data = await r.json();
  try {
    console.log(
      JSON.stringify({ profile, ...JSON.parse(data.message.content) }),
    );
  } catch {
    console.error("unparsed", profile, data.done_reason);
  }
}
