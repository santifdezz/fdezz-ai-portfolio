import { describe, expect, it } from "vitest";
import { BALL_RADIUS, rallyAt, REACH, SHOT_SECONDS, TABLE } from "./rally";

const frames = Array.from({ length: 6000 }, (_, i) => rallyAt(i / 250));

describe("rally", () => {
  it("never sinks into the table and touches it once per shot", () => {
    const lowest = TABLE.height + BALL_RADIUS;
    for (const { ball } of frames) expect(ball.y).toBeGreaterThanOrEqual(lowest - 1e-9);
    for (let shot = 0; shot < 8; shot++) {
      const ys = Array.from({ length: 400 }, (_, i) => rallyAt((shot + (i + 0.5) / 400) * SHOT_SECONDS).ball);
      const touch = ys.reduce((a, b) => (b.y < a.y ? b : a));
      expect(touch.y).toBeCloseTo(lowest, 2);
      expect(Math.abs(touch.z)).toBeLessThan(TABLE.halfLength);
    }
  });

  it("clears the net every time it crosses", () => {
    for (let i = 1; i < frames.length; i++) {
      const [a, b] = [frames[i - 1].ball, frames[i].ball];
      if (a.z * b.z <= 0) expect(b.y - BALL_RADIUS).toBeGreaterThan(TABLE.height + TABLE.net);
    }
  });

  it("stays over the table's width", () => {
    for (const { ball } of frames) expect(Math.abs(ball.x)).toBeLessThan(TABLE.halfWidth);
  });

  it("the paddle is where the ball is at each hit", () => {
    for (let n = 0; n < 10; n++) {
      const { ball, near, far, nearHit, farHit } = rallyAt(n * SHOT_SECONDS + 1e-6);
      const mine = n % 2 === 0;
      expect(ball.z).toBeCloseTo(mine ? REACH : -REACH, 3);
      expect(mine ? near : far).toBeCloseTo(ball.x, 3);
      expect(mine ? nearHit : farHit).toBeCloseTo(1, 3);
    }
  });

  it("moves without jumps, shot changes included", () => {
    for (let i = 1; i < frames.length; i++) {
      expect(Math.abs(frames[i].ball.x - frames[i - 1].ball.x)).toBeLessThan(0.02);
      expect(Math.abs(frames[i].near - frames[i - 1].near)).toBeLessThan(0.02);
      expect(Math.abs(frames[i].far - frames[i - 1].far)).toBeLessThan(0.02);
    }
  });
});
