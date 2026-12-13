// Frozen description of the original three screens at 489e7f5. No workspace data is read.
import fs from "node:fs";
const profiles = JSON.parse(
  fs.readFileSync(new URL("profiles.json", import.meta.url)),
);
const prompt = `Role-play one plausible student in first person. A full-time experienced software developer, delegating code and calculations to AI, wants practical electronics intuition, short experiments and inventions. No programming analogies. You are not a real participant. Never claim to have made physical measurements. Describe what you would do and where you would pause. Be concrete, honest, allow some lessons to be easy. Write one short sentence per numbered lesson, plus one specific request. 100 words maximum. No generic praise. Here is the actual old flow:
1 Already complete. Voltage, energy and ground in one paragraph. Slider LED model uses 3.50 V supply, 2.41 V LED node, 330 ohms. Physical review measures an isolated 330 ohm resistor. Quiz asks whether current stays the same.
2 In progress. You recorded single 471, parallel 235 and series 1 ohm. Screen shows simulated 940 Ω and the expected value before asking for your prediction. A hidden tip mentions overload. Isolate, set meter to 2k, join ends at B, measure A-C. Free text prediction. Generic failure tip. Quiz removes one of two parallel branches.
3 Loose black diode, exact model uncertain. Simulator shows 0.65 V forward. Only a forward value 0.45–0.85 V unlocks reverse. Next screen swaps polarity and expects OL. Skip to quiz is possible. No way to log missing parts. Quiz shows 630 mV and OL.
The five-step progress saves, unsubmitted meter digits do not. Only three lessons exist. Your perspective: `;
for (const [i, [profile, description]] of profiles.entries()) {
  const r = await fetch("http://127.0.0.1:11487/api/chat", {
    method: "POST",
    body: JSON.stringify({
      model: "gemma3:12b",
      messages: [{ role: "user", content: prompt + description }],
      stream: false,
      options: {
        seed: 21 + i,
        temperature: 0.55,
        num_predict: 250,
        num_ctx: 4096,
      },
    }),
  });
  if (!r.ok) throw Error(String(r.status));
  console.log(
    JSON.stringify({ profile, simulation: (await r.json()).message.content }),
  );
}
