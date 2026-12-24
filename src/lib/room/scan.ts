/** CuadroScan's corner: the board of its "Hager" sample, read by a bar that crosses it. */

export interface Breaker {
  label: string;
  /** What is printed on it. */
  rating: string;
  row: 0 | 1;
  /** First module it takes on its rail, and how many. */
  at: number;
  modules: 1 | 2;
  /** Has residual-current protection of its own; null for the main switch, which is not a circuit. */
  residual: boolean | null;
}

/** Modules on each rail. */
export const RAIL = 8;

/** As CuadroScan read it from the photo: cuadroscan/samples/real-hager.json. */
export const BREAKERS: readonly Breaker[] = [
  { label: "QS1", rating: "40", row: 0, at: 1, modules: 1, residual: null },
  { label: "QF1", rating: "B25", row: 0, at: 2, modules: 1, residual: false },
  { label: "QF2", rating: "B10", row: 0, at: 3, modules: 1, residual: false },
  { label: "QF3", rating: "B10", row: 0, at: 4, modules: 1, residual: false },
  { label: "QF4", rating: "B10", row: 0, at: 5, modules: 1, residual: false },
  { label: "QF5", rating: "B10", row: 0, at: 6, modules: 1, residual: false },
  { label: "RCBO1", rating: "B16", row: 1, at: 0, modules: 2, residual: true },
  { label: "RCBO2", rating: "B16", row: 1, at: 2, modules: 2, residual: true },
  { label: "RCBO3", rating: "B16", row: 1, at: 4, modules: 2, residual: true },
  { label: "RCBO4", rating: "C10", row: 1, at: 6, modules: 2, residual: true },
];

/** Seconds the bar takes to cross, and the whole loop: the verdict stays up a while before the next pass. */
const SWEEP = 2.4;
const LOOP = 7;

export interface Scan {
  /** How far the bar has got, 0 (left) to 1 (right). */
  bar: number;
  sweeping: boolean;
}

export function scanAt(time: number): Scan {
  const t = Math.max(0, time) % LOOP;
  return t < SWEEP ? { bar: t / SWEEP, sweeping: true } : { bar: 1, sweeping: false };
}

/** A breaker is read once the bar is past its far edge. */
export const isRead = ({ at, modules }: Breaker, bar: number) => (at + modules) / RAIL <= bar;
