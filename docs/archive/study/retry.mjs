// Repair two repetitive transcripts with shorter, named prompts and forced per-lesson keys.
import fs from "node:fs";
import { course } from "../src/course.ts";
const profiles = JSON.parse(
  fs.readFileSync(new URL("profiles.json", import.meta.url)),
);
for (const i of [3, 6]) {
  const [profile, goal] = profiles[i];
  const keys = course.map((l, i) => i + 1 + " " + l.title);
  const properties = Object.fromEntries(
    keys.map((k) => [k, { type: "string" }]),
  );
  const input = course
    .map(
      (l, j) => keys[j] + ": " + l.predict + " Task: " + l.readings.at(-1)[1],
    )
    .join("\n");
  const response = await fetch("http://127.0.0.1:11487/api/chat", {
    method: "POST",
    body: JSON.stringify({
      model: "gemma3:12b",
      stream: false,
      format: { type: "object", properties, required: keys },
      options: {
        temperature: 0.52,
        num_predict: 2400,
        num_ctx: 8192,
        seed: 56 + i,
      },
      messages: [
        {
          role: "system",
          content:
            "You are a fictional busy developer learning electronics. " +
            goal +
            " Address the particular device in EVERY task, even if tempted to skip. For each give your own prediction or assumption and one doubt or mistake. Use a unique short sentence tied to that specific circuit. No hardware has been tested. No commands or recommendations.",
        },
        { role: "user", content: input },
      ],
    }),
  });
  const data = await response.json();
  const results = JSON.parse(data.message.content);
  if (!keys.every((k) => results[k])) throw Error("Missing lesson");
  console.log(JSON.stringify({ profile, results }));
}
