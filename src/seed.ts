import { course } from "./course.ts";
import { fresh } from "./state.ts";
import {
  blank,
  RESOLVED,
  GONE,
  CRENOVA,
  type Part,
  type State,
} from "./state.ts";
const inventory: Part[] = [];
let category = "Tools";
function add(
  name: string,
  model = "",
  ratings = "",
  extra: Partial<Part> = {},
) {
  inventory.push({
    ...blank,
    id: "seed-" + inventory.length,
    name,
    category,
    model,
    ratings,
    ...extra,
  });
}
const unknown = { confidence: "Unconfirmed" as const },
  probable = { confidence: "Probable" as const };
add("AstroAI multimeter", "AM33D", "Manual range", {
  ...GONE,
  link: "https://help.astroai.com/sku/user-manual/ASIMT33D-EN-v1.pdf?version=1720714736",
});
add(...CRENOVA);
add(
  "Jesverty bench power supply",
  "SPS-3010V",
  "0–32 V, 0–10 A • arrived Dec 12, 2026",
  { status: "Owned" },
);
add(
  "ELEGOO breadboard power module",
  "",
  "Avoid the unsuitable 5 V barrel adapter",
);
add("X-Tronic soldering station", "", "Temperature controlled");
add("Soldering mat, solder, replacement tips, wick and accessories");
add("IGAN flush cutters", "IGAN-170");
add("Hyper Tough precision screwdriver set", "", "44 pieces");
add("Anti-static wrist strap");
add("Akro-Mils storage cabinet", "10124", "24 large drawers");
add("NIIMBOT label printer", "B1");
category = "Prototyping";
for (const n of [
  "Full-size solderless breadboard",
  "EPLZON solderable breadboards and mini boards",
  "Male-to-male jumper wires",
  "Male-to-female jumper wires",
  "Female-to-female jumper wires",
  "Pre-cut rigid jumpers",
  "Pin headers and sockets",
  "Barrel adapter tips, connectors and mounting accessories",
])
  add(n);
add("Colored hookup wire", "", "", { quantity: "6 spools" });
add("Eventronic heat-shrink assortment", "", "600-piece kit");
category = "Components";
add("ELEGOO resistor assortment");
for (const n of [330, 430, 470])
  add(n + " Ω resistor", "", n === 330 ? "330 Ω" : n + " Ω • 0.25 W • ±1%", {
    uses: n === 470 ? "Lesson 2" : "Lesson 1 • LED current limiting",
  });
add(
  "BOJACK BJT kit",
  "A1015, BC327, BC337, C1815, S8050, S8550, 2N2222, 2N2907, 2N3904, 2N3906",
  "250-piece kit",
);
add("Colored LEDs", "", "", { uses: "Lesson 1 • lighting" });
add("Ceramic capacitors");
add("Electrolytic capacitors");
add("Black axial rectifier diodes", "Possibly 1N400x", "", {
  ...probable,
  uses: "Lesson 3",
});
add("Blue rotary potentiometer");
add("Electronic buzzers");
add("Switches and buttons", "", "", unknown);
add("Green-base miniature incandescent bulbs", "", "Voltage unknown", unknown);
add(
  "Small lithium pouch battery",
  "",
  "Unknown specifications • do not connect or charge",
  unknown,
);
category = "Boards & sensors";
add("Arduino Uno-style board", "", "", {
  ...unknown,
  uses: "Plant monitor • Distance meter",
});
add("ESP32 development board");
add("ESP32-S3-labeled board or adapter", "", "", {
  ...unknown,
  status: "Unidentified",
});
add("Ultrasonic distance sensors", "HC-SR04", "", { uses: "Distance meter" });
add("Capacitive soil moisture sensors", "V2.0.0", "", {
  uses: "Plant monitor",
});
add("Infrared receivers and transmitters", "", "", { uses: "Infrared remote" });
add("Photoresistors", "", "", probable);
add("Thermistor", "", "", probable);
add("Proxmark3 Easy with RFID cards and tags", "Easy 512");
add("Unidentified modules", "", "", { ...unknown, status: "Unidentified" });
export const seed: State = {
  version: 10,
  lesson: 54,
  skips: [],
  log: [],
  preference:
    "15–30 minutes. Concepts to build with AI, plus real hands-on skills. No formulas to memorize.",
  progress: course.map((_, i) =>
    i === 0 ? { ...fresh(), verified: true, passed: true, hits: 2 } : fresh(),
  ),
  inventory,
  projects: [],
  messages: [],
  readings: [
    ["Series", "1", "Ω", "940 Ω", false],
    ["Parallel", "235", "Ω", "235 Ω", true],
    ["Single", "471", "Ω", "470 Ω", true],
    ["Supply", "3.50", "V", "Recorded", true],
    ["LED node", "2.41", "V", "Recorded", true],
    ["Ground", "0", "V", "Reference", true],
    ["Resistor", "≈330", "Ω", "Nominal", true],
  ].map(([label, value, unit, target, ok], i) => ({
    lesson: i < 3 ? 2 : 1,
    label: String(label),
    value: String(value),
    unit: String(unit),
    target: String(target),
    ok: Boolean(ok),
    date: "Imported",
    prediction: "",
  })),
  notes: [
    {
      lesson: 2,
      date: "Imported",
      open: true,
      text: "Why did two 470 Ω resistors in series read 1 Ω? Check units, range and the middle connection.",
    },
    {
      lesson: 2,
      date: "Imported",
      open: false,
      text: "Powered LED experiments postponed. The 5 V barrel adapter is unsuitable. Verify the new bench supply before any powered work. " + RESOLVED,
    },
    {
      lesson: 1,
      date: "Imported",
      open: false,
      text: "Resistors transfer energy to heat. Charge keeps flowing. Current is equal around a steady series loop.",
    },
  ],
};
