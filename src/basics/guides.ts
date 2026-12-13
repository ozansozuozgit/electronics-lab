import type { Guide } from "../steps.ts";
import { guides as a } from "./guide-a.ts";
import { guides as b } from "./guide-b.ts";

// Step-by-step bench guides, keyed by lesson number.
export const guides: Record<number, Guide> = { ...a, ...b };
