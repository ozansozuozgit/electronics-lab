// Plain words for every mark on the bench. One entry per thing you can see.
// "look" says what the drawing is; "does" says what the real part does.
export type Meaning = { name: string; look: string; does: string };

export const meaning: Record<string, Meaning> = {
  battery: {
    name: "Battery",
    look: "Box with a long plate (+) and a short plate (−).",
    does: "Drives current out of + and around the loop back into −.",
  },
  supply: {
    name: "Bench supply",
    look: "Box showing the voltage it is set to and its current limit (≤).",
    does: "A battery you can set. Lights CC when it caps the current.",
  },
  resistor: {
    name: "Resistor",
    look: "Striped body. The colour bands give its value.",
    does: "Limits current. The voltage across it turns into heat inside it.",
  },
  pot: {
    name: "Knob (potentiometer)",
    look: "Body with an arrow: the arrow is a slider on the track.",
    does: "A resistor you can turn. It splits the voltage.",
  },
  ldr: {
    name: "Light sensor",
    look: "Circle with a zigzag and arrows of light coming in.",
    does: "A resistor whose resistance drops in bright light.",
  },
  led: {
    name: "LED",
    look: "Triangle, bar and two small arrows. The bar is the short (−) leg.",
    does: "Current only goes the way the triangle points. It glows when current passes.",
  },
  diode: {
    name: "Diode",
    look: "Triangle and bar. The bar matches the stripe on the real part.",
    does: "A one-way valve: current goes the way the triangle points, never back.",
  },
  switch: {
    name: "Switch",
    look: "Two contact circles and a lever. Lever touching both: closed.",
    does: "Closed lets current through. Open breaks the loop. Tap it to flip.",
  },
  motor: {
    name: "Motor",
    look: "Circle with an M. The cross inside spins when it turns.",
    does: "Turns current into spin. Held still, it pulls much more current.",
  },
  capacitor: {
    name: "Capacitor",
    look: "Two plates with a gap. The glow between them shows its charge.",
    does: "Stores charge and gives it back. A curved plate means + and − matter.",
  },
  fuse: {
    name: "Fuse",
    look: "Small box with a thin wire through it.",
    does: "A weak link on purpose. Too much current melts the wire and opens the loop.",
  },
  mosfet: {
    name: "MOSFET",
    look: "Box with a lead on top (the gate). The line inside lights when open.",
    does: "A valve for current from D to S. A few volts on the gate open it; 0 V shuts it.",
  },
  coil: {
    name: "Relay coil",
    look: "Loops of wire. A dashed line links it to the switch it moves.",
    does: "Current through the loops makes a magnet that pulls its switch closed.",
  },
  board: {
    name: "Board",
    look: "A small green board with a chip. The tag says the voltage it needs.",
    does: "Stands in for a controller board. Below that voltage it resets: a brownout.",
  },
  wire: {
    name: "Wire",
    look: "A plain line. Zigzag line: a short wire you added.",
    does: "Joins points. Both ends are the same point.",
  },
};

export const marks: Record<string, Meaning> = {
  joint: {
    name: "Joint",
    look: "A dot where lines meet.",
    does: "Everything touching one dot is the same point, so it has the same voltage.",
  },
  flow: {
    name: "Moving dots",
    look: "Dots travelling along the wires.",
    does: "Current. Faster dots mean more current. No dots means no current.",
  },
  arrows: {
    name: "Arrows",
    look: "Chevrons on the wires.",
    does: "Which way the current goes. Shown instead of moving dots.",
  },
  push: {
    name: "Wire colour",
    look: "Blue near 0 V, amber in the middle, red at the top.",
    does: "The voltage of a point compared with ground.",
  },
  red: {
    name: "Red probe",
    look: "Red circle on a lead to the meter.",
    does: "The meter's + tip. Drag it onto a joint.",
  },
  black: {
    name: "Black probe",
    look: "Hollow circle on a dark lead.",
    does: "The meter's − tip. Usually on ground.",
  },
  hot: {
    name: "Glow, smoke, crack",
    look: 'Orange glow, then smoke, then a crack and "burnt".',
    does: "The part is past its rating. Fix the cause, then fit a new one.",
  },
};

// A short name for the tag under a part on the stage.
export function shortName(kind: string, color?: string) {
  if (kind === "led" && color)
    return color[0].toUpperCase() + color.slice(1) + " LED";
  if (kind === "pot") return "Knob";
  return meaning[kind]?.name ?? kind;
}
