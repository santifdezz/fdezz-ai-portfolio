import { describe, expect, it } from "vitest";
import { CONTACT, headersAt, STANCE } from "./headers";

const lap = 1.9;

describe("headers", () => {
  it("is over each player, at forehead height, when he heads it", () => {
    const first = headersAt(0);
    expect(first.x).toBeCloseTo(-STANCE);
    expect(first.y).toBeCloseTo(CONTACT);
    expect(first.nods[0]).toBeCloseTo(1);
    expect(first.nods[1]).toBe(0);
    const second = headersAt(lap / 2);
    expect(second.x).toBeCloseTo(STANCE);
    expect(second.y).toBeCloseTo(CONTACT);
    expect(second.nods[0]).toBe(0);
    expect(second.nods[1]).toBeCloseTo(1);
  });

  it("never drops below the foreheads nor flies past a player", () => {
    for (let t = 0; t < lap * 2; t += 0.01) {
      const { x, y } = headersAt(t);
      expect(y).toBeGreaterThanOrEqual(CONTACT - 1e-9);
      expect(Math.abs(x)).toBeLessThanOrEqual(STANCE + 1e-9);
    }
  });

  it("does not jump, not even where the loop closes", () => {
    for (let t = 0; t < lap * 2; t += 0.005) {
      const [a, b] = [headersAt(t), headersAt(t + 0.005)];
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(0.01);
    }
  });
});
