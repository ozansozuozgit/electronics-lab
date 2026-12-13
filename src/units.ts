// Meter units: read what was typed, and show it in both units before saving.
export function reading(value: string, unit: string) {
  if (unit === "OL") return Infinity;
  if (!/^\d*\.?\d+$/.test(value.trim()))
    throw Error("Enter a non-negative number with a decimal point if needed.");
  const n =
    Number(value) *
    (unit === "MΩ"
      ? 1000000
      : unit === "kΩ"
        ? 1000
        : unit === "mV" || unit === "mA" || unit === "ms"
          ? 0.001
          : unit === "µA"
            ? 0.000001
            : 1);
  if (!Number.isFinite(n)) throw Error("Check the range.");
  return n;
}
export const agrees = (n: number, target: number) =>
  Math.abs(n - target) <= 0.03 * target;
export function conversion(val: string, unit: string) {
  // Code values, percentages and times have no second unit to show.
  if (!["MΩ", "V", "mV", "A", "mA", "Ω", "kΩ"].includes(unit))
    return val + " " + unit;
  if (unit === "MΩ") return val + " MΩ = " + Number(val) * 1000 + " kΩ";
  const other =
    unit === "V"
      ? "mV"
      : unit === "mV"
        ? "V"
        : unit === "A"
          ? "mA"
          : unit === "mA"
            ? "A"
            : unit === "Ω"
              ? "kΩ"
              : "Ω";
  const factor = unit === "V" || unit === "kΩ" || unit === "A" ? 1000 : 0.001;
  const amount = Number(val) * factor;
  return Number.isFinite(amount)
    ? val + " " + unit + " = " + Number(amount.toPrecision(12)) + " " + other
    : "Check the range";
}
