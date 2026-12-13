# Electronics Lab

A hands-on electronics course that runs in the browser. It teaches the concepts and bench skills you need to build your own projects with an AI doing the design, code and shopping list: what each part does, how to read and check a circuit, how to solder properly, and how to tell when the AI is wrong. There are no formulas to memorize.

Each lesson explains one idea with a labelled animation, lets you try it in a live simulator, then walks you through the real circuit on your own bench step by step, with pictures of your meter and supply, and checks your readings.

![A lesson page: the idea in plain words with a labelled animation, and the course in the sidebar](docs/screenshots/lesson.png)

## What's inside

- **37 lessons in eight units**, from "how circuits work" to soldering, microcontrollers, power, driving motors, finding faults and building with AI. Each unit has a skip check for things you already know; safety lessons can't be skipped.
- **A guided bench.** Every hands-on lesson becomes one instruction at a time: which dial stop, which jack, which knob, which breadboard hole. Each step shows a drawing of the exact part, with the thing to touch ringed in amber.
- **Reading checks.** Type what your meter shows and the lab says whether it's right, tells you what a wrong number usually means (a loose wire, the wrong range, a reading in mV), and won't let you skip past a failed check before power goes on.
- **A live circuit simulator** (nodal analysis with LEDs, capacitors, motors, fuses, a current-limited supply, heat and burnout), plus ready-made [Falstad](https://www.falstad.com/circuit/) circuits and [Wokwi](https://wokwi.com/) ESP32 projects.
- **An adaptive tutor.** Ask about the step you're on and it already knows the lesson, the step and your last reading. You can attach up to three bench photos ("is this LED in the right way round?"). It's powered by Claude.
- **A local journal.** Progress, readings, inventory, notes and tutor chats save automatically; back up or restore everything as one JSON file.

![A bench step: set the current limit, with the supply drawn and the A-FINE knob ringed](docs/screenshots/bench-step.png)

![A breadboard step: place the resistor from hole c10 to c15, drawn on the board](docs/screenshots/breadboard-step.png)

## Course

| Unit | Lessons |
| --- | --- |
| Start: your meter and bench supply | 54, 55 |
| 1 How circuits work | 56–62 |
| 2 Prototyping | 63, 64 |
| 3 Soldering | 65–69 |
| 4 Microcontrollers | 70–77 |
| 5 Power | 78–81 |
| 6 Driving loads | 82–84 |
| 7 Finding faults | 85, 86 |
| 8 Building with AI | 87–90 |

Lesson numbers start at 54 because lessons 1–53 were an earlier, retired course; their history is kept in the data format. Every lesson page runs **Understand → Try it → Bench → Check**, with a **Find the fault** section in fault-finding lessons. Short YouTube demos are optional and load only when you press play.

The bench pictures are drawn for a Crenova MS8233D multimeter and a Jesverty SPS-3010V bench supply. Other auto-ranging meters and 30 V / 10 A supplies work the same way; facts marked **Check your part** depend on your exact part.

## Run it locally

You need Node 22.13 or later.

```sh
npm ci
npm run dev
```

This builds the app and serves it at http://127.0.0.1:4178/. After a build, `npm start` is enough. Data lives in `data/lab.sqlite`.

The local tutor runs through the [Claude Code](https://claude.com/claude-code) CLI with your own sign-in (`claude -p`, or the path in `LAB_CLAUDE`); no API key is stored. Set `LAB_TUTOR_MODEL` to pick a model or `LAB_NO_AI=1` to turn the tutor off. Photo questions need the hosted version.

## Host it on Cloudflare

The same app runs as a Cloudflare Worker with a D1 database, so any browser can use it.

1. `npx wrangler d1 create electronics-lab`, then put the new `database_id` in `wrangler.jsonc`.
2. `npm run deploy` builds and deploys. The Worker name in `wrangler.jsonc` becomes part of your `workers.dev` address.
3. `npx wrangler secret put ANTHROPIC_API_KEY` gives the tutor a Claude API key.

The hosted version has no login. Anyone with the address can open it, so the tutor stops after 300 questions a day, and saves from other websites are refused. Keep the address to yourself or put it behind [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/policies/access/).

## How it's built

React 19, TypeScript and Vite on the front end; `server.mjs` (Node with `node:sqlite`) locally and `worker/index.ts` on Cloudflare, both serving the same routes, revision checks and backups.

| Path | What it holds |
| --- | --- |
| `src/basics/` | The lessons, one file per unit |
| `src/LessonPage.tsx`, `src/Scenes.tsx` | The scrolling lesson page and its labelled animations |
| `src/instruments.ts`, `src/Instruments.tsx` | Meter and supply pictures for each bench step |
| `src/sim/` | The circuit solver and each lesson's starting circuit |
| `src/tutor.ts`, `src/benchContext.ts` | The tutor's prompt, lesson brief and bench context |
| `src/state.ts` | The validated save and backup format, with migrations |
| `tests/` | Solver, lesson, schema, tutor and server tests |

```sh
npm test         # unit and server tests, on a temporary database
npm run build    # type-check and build
```

Design notes and sources are in [docs/research.md](docs/research.md), and the lesson-writing rules are in [docs/plans/2026-12-12-builder-basics-spec.md](docs/plans/2026-12-12-builder-basics-spec.md).

## Safety

This is a learning tool, not a safety authority. Keep to low-voltage DC on the bench, start powered circuits with the supply turned down and the output off, and follow each lesson's safety notes. Never work on mains wiring, and never charge a lithium battery you can't identify. The tutor can be wrong, especially about power.

## Credits

Simulations open in [Falstad's circuit simulator](https://www.falstad.com/circuit/) and [Wokwi](https://wokwi.com/). Demo videos belong to their creators and play from YouTube. The tutor uses the [Claude API](https://docs.claude.com/).

## License

[MIT](LICENSE). Demo videos, Falstad and Wokwi are not covered: they belong to their owners.
