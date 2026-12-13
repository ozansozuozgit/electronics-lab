# Plain electronics rebuild

Branch: `plain-electronics` (from `main` at `b42b9e9`). Never pushed to `main`.
Each slice ends with a stop for the owner's OK. Check tasks off as they land.

## Starting point (read 2026-12-12)

- Live workspace (`data/lab.sqlite`, read-only check): version 3, rev 15, lesson 1 complete, 7 readings, 3 notes, 45 parts, 0 projects.
- Lesson IDs are positions 1–23 in `course.ts`. `state.ts` requires `progress.length === course.length`, so adding lessons needs a version bump and a migration.
- The simulator is per-lesson branches: `Simulator.tsx` (lessons 1–3), `Bench.tsx` plots (17–21), `bench.ts` boards (5, 8, 9, 12, 14, 23), `circuits.ts` (two-resistor graph, fixed LED drop, diode table).
- `server.mjs` rejects POSTs from older versions (409). It never backs up before a migration.

## Keep / evolve / replace / archive

| File | Action | Notes |
| --- | --- | --- |
| `server.mjs` | Keep | Add: back up `data/lab.sqlite` to `data/pre-v4-rev<N>.sqlite` before the first migrated write; reject v3 POSTs after the bump. |
| `state.ts` | Keep, evolve | v4: progress for new lessons, `tab` replaced by lesson scroll position. v5 (slice 5): build log fields. Old backups still restore. |
| Backup / restore, spaced review, journal, inventory (`Workspace.tsx`, `learning.ts` review parts) | Keep | `learning.ts` lesson-keyed `model()` retires with the old simulator. |
| `BoardView.tsx` | Keep, evolve | Takes a layout generated from the bench circuit instead of a lesson number, so breadboard and schematic highlight the same part. |
| `bench.ts` | Keep, evolve | Strip connectivity (`connected`) stays. The lesson switch becomes a layout builder. |
| `circuits.ts` | Replace | New `src/sim/` solver (nodal analysis, diode/LED curves, time steps for capacitor and motor, heat and burnout). `reading()`/`conversion()` move to a small units file. |
| `Simulator.tsx`, `Bench.tsx` | Replace | One live bench component driven by a circuit description. |
| `course.ts`, `guide.ts` | Evolve | Same 23 IDs, new card shape per lesson. Guide analogies (staircase, valve) move into the cards. New lessons get IDs 24+. |
| `Lessons.tsx`, `Reader.tsx` | Replace | One scrolling lesson page and a module map. `History` is kept. |
| `Diagnosis.tsx` | Evolve | Becomes Break It mode. |
| `PartsGuide.tsx` | Evolve | Becomes the part and connector identifier tied to inventory. |
| `Prototypes.tsx`, `builds.ts` | Replace (slice 5) | Build log. Old projects migrate, five starter ideas stay. |
| `seed.ts` | Evolve (slice 5) | Bench supply owned, stale note cleared, pouch battery unchanged. |
| `style.css`, `board.css`, `prototypes.css` | Replace (slice 2) | Bench theme, dark default plus light. |
| `study/` | Archive | `git mv` to `docs/archive/study/`. Its scripts import old lesson functions and will stop running. That is expected. |
| `tests/` | Evolve | Migration tests stay. Old simulator tests are replaced by known-answer solver tests. |

## Old lessons → new modules

Retired lessons stay in the data with their progress, hidden from the map.

| Module | Existing IDs | New lessons (IDs 24+, slice 3) |
| --- | --- | --- |
| 1 Push, flow and loops | 1, 2, 8, 9 | — |
| 2 Ground and a shared reference | — | Ground is the return path; two supplies need a joined ground |
| 3 Heat is the price | 17, 18 | Burn an LED on purpose |
| 4 Parts take what they need | — | Supply ratings; brownouts |
| 5 Splitting a push | 10, 11, 12, 15 | 5 V down to 3.3 V for the HC-SR04 echo |
| 6 Switches you control electrically | 16, 21 | MOSFET as a valve; relays |
| 7 Motors fight back | — | DC, servo, stepper; stall current and the switch-off kick; motor driver |
| 8 Power for robots | 19 (bulk capacitor) | USB and bench supply; PD trigger and buck; fuses and reverse polarity; LiPo safety |
| 9 Connections that last | 5, 6, 13 | Dupont and JST; screw terminals and crimping |
| 10 Soldering cleanly | — | Heat the joint and flux; amount and cold joints; bridges and lifted pads |
| 11 Reading a module or board | 14 | VCC/GND/signal; absolute maximum and 5 V tolerance |
| 12 Fault-finding with a meter | 3, 7, 23 | Voltage under load; follow the power path and isolate |
| Using your meter (one card) | 4 | — |
| Retired (owner OK 2026-12-12) | 20, 22 | — |

## Slices

- [x] 0 Plan (this file)
- [x] 1 Living bench: solver + known-answer tests, live bench view, BoardView link, reduced motion
- [x] 2 Look and layout: theme, scrolling lesson, home screen, module map
- [x] 3 Curriculum: v4 migration, 12 modules, skip checks, new lessons
- [x] 4 Tools: Break It, Power Check, soldering trainer, robot anatomy map, part identifier
- [x] 5 Build log and AI handoff: v5 migration, Check with AI, seed update

## Verification per slice

- `npm run build` and `npm test` at every commit.
- UI checks in the app's built-in browser against a temporary `LAB_DATA` folder, never the live `data/`. iPad sizes: 1024×768 landscape and 768×1024 portrait.
- No Playwright install. Ask first if it becomes necessary.

## Decisions

- 2026-12-12: bench editing is option A (lesson circuits you change, break and bridge; no free-form editor yet). Lessons 20 and 22 retire. Slice 5 also updates the live workspace: Jesverty supply Owned, stale note closed with a dated line.
- Slice 1 keeps `learning.model()` for the guided virtual readouts of lessons 17–21 until slice 3 rewrites those lessons.
