export type PartPath = [
  column: string,
  start: number,
  end: number,
  part: string,
];
type Board = { paths: PartPath[]; contacts: [string, string] };
export function board(
  n: number,
  second: boolean,
  column: "A" | "D" = "A",
): Board {
  const circuit = lessonBoard(n, second);
  if (circuit.paths.length) circuit.paths[0][0] = column;
  return circuit;
}
function lessonBoard(n: number, second: boolean): Board {
  const pair: [string, string] = ["E10", "E20"];
  switch (n) {
    case 5:
      return { paths: [], contacts: ["A10", second ? "F10" : "E10"] };
    case 8:
      return {
        paths: second
          ? [
              ["A", 10, 15, "430 Ω"],
              ["B", 10, 15, "470 Ω"],
            ]
          : [["A", 10, 15, "430 Ω"]],
        contacts: ["E10", "E15"],
      };
    case 9:
      return {
        paths: [
          ["A", 10, 15, "470 Ω"],
          ["B", 15, 20, "470 Ω"],
          ...(second ? [["C", 15, 20, "Wire"] as PartPath] : []),
        ],
        contacts: pair,
      };
    case 12:
      return {
        paths: [
          ["A", 10, 15, "470 Ω"],
          ["B", 15, 20, "470 Ω"],
          ...(second ? [["C", 15, 20, "430 Ω"] as PartPath] : []),
        ],
        contacts: ["E15", "E20"],
      };
    case 14:
      return {
        paths: [
          ["A", 10, 15, "470 Ω"],
          ["B", 15, 20, second ? "Closed" : "Open"],
        ],
        contacts: pair,
      };
    case 23:
      return {
        paths: [
          ["A", 10, 20, "470 Ω"],
          ["B", 10, 15, "430 Ω"],
          ["C", 15, 20, second ? "Closed" : "Open"],
        ],
        contacts: pair,
      };
    default:
      throw Error("No board for this lesson");
  }
}
// Three numbered strips. Reduce the direct and two-edge routes between the probes.
export function equivalent({ paths, contacts }: Board) {
  const strip = (pin: string) =>
    Number(pin.slice(1)) + (pin[0] > "E" ? 100 : 0);
  const [a, b] = contacts.map(strip);
  if (a === b) return 0;
  const other = [10, 15, 20].find((x) => x !== a && x !== b)!;
  function between(u: number, v: number) {
    const matching = paths.filter(
      ([, l, r]) => Math.min(u, v) === l && Math.max(u, v) === r,
    );
    return (
      1 /
      matching.reduce(
        (sum, [, , , p]) =>
          sum +
          (p === "Open"
            ? 0
            : p === "Wire" || p === "Closed"
              ? Infinity
              : 1 / parseInt(p)),
        0,
      )
    );
  }
  return 1 / (1 / between(a, b) + 1 / (between(a, other) + between(other, b)));
}
export function benchValue(n: number, second: boolean, position = 50) {
  if ([5, 8, 9, 12, 14, 23].includes(n)) {
    const v = equivalent(board(n, second));
    return v === Infinity ? "OL" : Number(v.toFixed(1)) + " Ω";
  }
  switch (n) {
    case 4:
    case 13:
      return second ? "0 Ω" : "OL";
    case 6:
      return second ? "OL on a split rail" : "0 Ω";
    case 7:
      return second ? "470 Ω" : "430 Ω";
    case 10:
    case 11:
    case 22:
      return (n === 10 || (n === 11 && !second) ? 10 : position / 10) + " kΩ";
    case 15:
      return second ? "20 kΩ" : "2 kΩ";
    case 16:
      return second ? "0.66 V" : "0.64 V";
    default:
      return "";
  }
}

// The practice fault in Lesson 23: the 430 Ω leg lands one row short.
export const faultPath: PartPath = ["B", 10, 14, "430 Ω"];
export function withFault(paths: PartPath[]) {
  const next = [...paths];
  next[1] = faultPath;
  return next;
}
export const mapped = (n: number) => [5, 8, 9, 12, 14, 23].includes(n);
export type Placement = {
  title: string;
  text: string;
  why: string;
  pins: string[];
};
export function placements(n: number, column: "A" | "D" = "A"): Placement[] {
  const { paths, contacts } = board(n, false, column);
  const setup: Placement[] = [
    {
      title: "Find the numbered strips",
      text:
        n === 5
          ? "Find row 10 and the gap between E and F on an empty board."
          : "Use an isolated board you’ve already mapped. Find A–E and rows 10, 15 and 20. Leave all power disconnected.",
      why: "Five holes share one metal clip. The next numbered row has its own clip. The center gap separates E from F.",
      pins: [],
    },
  ];
  for (const [col, a, b, kind] of paths) {
    const pins = [col + a, col + b],
      isSwitch = kind === "Open";
    setup.push({
      title: isSwitch
        ? "Connect the button"
        : "Place the " + kind + " resistor",
      text: isSwitch
        ? "Use separate jumpers from the verified normally open pair to " +
          pins.join(" and ") +
          ". Leave it released."
        : "One leg in " + pins[0] + ", the other in " + pins[1] + ".",
      pins,
      why: isSwitch
        ? "Row 15 meets the resistor. Pressing the button connects that end to row 20. Check the pair in Lesson 13 if you’re unsure."
        : col === column
          ? "The two legs need different strips. On a single strip the metal would carry the current around the resistor."
          : n === 23
            ? "Row 10 starts both paths. Row 15 leaves room for the button to complete the second path."
            : "Row 15 joins the two resistors. The other end reaches a separate strip on row 20.",
    });
  }
  setup.push({
    title: "Add the probe jumpers",
    text:
      "Put separate jumpers in " +
      contacts.join(" and ") +
      ". Leave their free ends apart.",
    why:
      n === 5
        ? "You’ll test the metal underneath before moving one jumper across the gap."
        : n === 12
          ? "The two jumpers span only the lower resistor. Leave row 10 disconnected from everything else."
          : "These holes share strips with the ends you want to measure. The jumpers let you reach those strips without damaging the springs.",
    pins: contacts,
  });
  setup.push({
    title: "Check the probe points",
    text:
      "Touch red to the free end at " +
      contacts[0] +
      " and black to the one at " +
      contacts[1] +
      ". Never force probes into the holes.",
    why: "Keep the tips apart. If they touch each other, you’ll measure a shortcut through the probes.",
    pins: contacts,
  });
  return setup;
}
// Only bare metal, jumpers and closed contacts merge strips. A resistor is an edge, never a node.
export function connected(paths: PartPath[], pin: string) {
  const side = pin[0] > "E" ? "FGHIJ" : "ABCDE",
    rows = new Set([+pin.slice(1)]);
  for (const row of rows)
    for (const [col, a, b, type] of paths) {
      if (
        side.includes(col) &&
        (type === "Wire" || type === "Closed") &&
        (row === a || row === b)
      )
        rows.add(row === a ? b : a);
    }
  return [...rows].flatMap((row) => [...side].map((col) => col + row));
}
