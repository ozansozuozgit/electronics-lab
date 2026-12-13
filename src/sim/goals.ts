// Goal checks read the live bench as it runs. Shared by every lesson card.
import type { BenchState } from "../LiveBench.tsx";
import { HOT } from "./live.ts";
import type { Kind, Part } from "./types.ts";

export const find = (b: BenchState, id: string) =>
  b.circuit.parts.find((p) => p.id === id);
export const amps = (b: BenchState, id: string) => Math.abs(b.sol.i[id] ?? 0);
export const volts = (b: BenchState, a: string, z?: string) =>
  (b.sol.v[a] ?? 0) - (z ? (b.sol.v[z] ?? 0) : 0);
export const burnt = (b: BenchState, test: (p: Part) => boolean) =>
  b.circuit.parts.some((p) => test(p) && !!b.live.damage[p.id]);
export const burntKind = (b: BenchState, kind: Kind) =>
  burnt(b, (p) => p.kind === kind);
export const hot = (b: BenchState, id: string) => (b.live.heat[id] ?? 0) >= HOT;
export const removed = (b: BenchState, id: string) => !!find(b, id)?.removed;
export const ohms = (b: BenchState, id: string) => find(b, id)?.ohms ?? 0;
// A diode placed across a part so it blocks the normal push: a flyback diode.
export const across = (b: BenchState, id: string) => {
  const host = find(b, id);
  return (
    !!host &&
    b.circuit.parts.some((d) => {
      if (d.kind !== "diode" || d.removed || b.live.damage[d.id]) return false;
      const [anode, cathode] = d.reversed ? [d.b, d.a] : [d.a, d.b];
      return anode === host.b && cathode === host.a;
    })
  );
};
export const shorted = (b: BenchState, id: string) => {
  const host = find(b, id);
  return (
    !!host &&
    b.circuit.parts.some(
      (w) =>
        w.kind === "wire" &&
        w.label === "Short" &&
        !w.removed &&
        ((w.a === host.a && w.b === host.b) ||
          (w.a === host.b && w.b === host.a)),
    )
  );
};
export const brownout = (b: BenchState, id: string) => {
  const p = find(b, id);
  const v = Math.abs(volts(b, p?.a ?? "", p?.b));
  return !!p?.needs && v > 0.3 && v < p.needs;
};
export const kick = (b: BenchState, id: string) => b.live.kick[id] ?? 0;
export const duty = (b: BenchState, id: string) => find(b, id)?.pulse?.duty ?? 0;
export const nothingBurnt = (b: BenchState) => Object.keys(b.live.damage).length === 0;

