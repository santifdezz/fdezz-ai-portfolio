import { describe, expect, it } from "vitest";
import { STAR_RATIO, starOutlines } from "./star";

describe("Makineo star", () => {
  const [star, trail] = starOutlines(2);
  const all = [...star, ...trail];

  it("is the star and its trail, and nothing else", () => {
    expect(starOutlines(2)).toHaveLength(2);
    expect(star).toHaveLength(10); // five points and five notches
    expect(trail).toHaveLength(12);
  });

  it("comes centred and at the height asked for", () => {
    const xs = all.map(([x]) => x);
    const ys = all.map(([, y]) => y);
    expect(Math.max(...ys)).toBeCloseTo(1);
    expect(Math.min(...ys)).toBeCloseTo(-1);
    expect(Math.max(...xs)).toBeCloseTo(STAR_RATIO);
    expect(Math.min(...xs)).toBeCloseTo(-STAR_RATIO);
  });

  it("stands the right way up, with the trail to the right of the star", () => {
    const middle = (c: typeof star) => c.reduce((sum, [x]) => sum + x, 0) / c.length;
    expect(middle(trail)).toBeGreaterThan(middle(star));
    // The topmost tip and the lowest one both belong to the trail; the lowest hangs on the right.
    const highest = all.reduce((a, b) => (b[1] > a[1] ? b : a));
    const lowest = all.reduce((a, b) => (b[1] < a[1] ? b : a));
    expect(trail).toContainEqual(highest);
    expect(trail).toContainEqual(lowest);
    expect(lowest[0]).toBeGreaterThan(highest[0]);
  });
});
