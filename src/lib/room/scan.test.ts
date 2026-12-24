import { describe, expect, it } from "vitest";
import { BREAKERS, isRead, RAIL, scanAt } from "./scan";

const read = (time: number) => BREAKERS.filter((b) => isRead(b, scanAt(time).bar)).map((b) => b.label);

describe("the board scan", () => {
  it("starts with nothing read, reads left to right and keeps the verdict up", () => {
    expect(read(0)).toEqual([]);
    expect(read(0.7)).toEqual(["QS1", "RCBO1"]);
    expect(read(2.5)).toHaveLength(BREAKERS.length);
    expect(scanAt(2.5).sweeping).toBe(false);
    expect(read(6.9)).toHaveLength(BREAKERS.length);
  });

  it("never forgets a breaker halfway through a pass", () => {
    let last = 0;
    for (let t = 0; t < 7; t += 0.02) {
      const n = read(t).length;
      expect(n).toBeGreaterThanOrEqual(last);
      last = n;
    }
  });

  it("starts over", () => {
    expect(scanAt(7)).toEqual(scanAt(0));
  });

  it("no two breakers share a module and none hangs off the rail", () => {
    const taken = BREAKERS.flatMap((b) => Array.from({ length: b.modules }, (_, k) => `${b.row}:${b.at + k}`));
    expect(new Set(taken).size).toBe(taken.length);
    for (const b of BREAKERS) expect(b.at + b.modules).toBeLessThanOrEqual(RAIL);
  });

  it("is the board of the capture: four with residual protection, five without", () => {
    expect(BREAKERS.filter((b) => b.residual === true)).toHaveLength(4);
    expect(BREAKERS.filter((b) => b.residual === false)).toHaveLength(5);
  });
});
