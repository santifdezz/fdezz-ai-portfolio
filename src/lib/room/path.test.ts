import { describe, expect, it } from "vitest";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { cameraAt, focusOn, progressAt, SHOTS, shotAt, TOUR_IDS } from "./path";

describe("camera path", () => {
  it("rests exactly on every shot, first and last included", () => {
    SHOTS.forEach((shot, i) => {
      const { position, target, fov, shift } = shot;
      expect(cameraAt(progressAt(i))).toEqual({ position, target, fov, shift });
    });
  });

  it("holds still around a stop and moves between stops", () => {
    const step = 1 / (SHOTS.length - 1);
    expect(cameraAt(step * 1.1)).toEqual(cameraAt(step));
    expect(cameraAt(step * 0.9)).toEqual(cameraAt(step));
    expect(cameraAt(step * 1.5)).not.toEqual(cameraAt(step));
  });

  it("never jumps: a small scroll is a small move", () => {
    let last = cameraAt(0).position;
    const step = 0.003 / (SHOTS.length - 1); // a third of a percent of the way between two stops
    for (let p = step; p <= 1; p += step) {
      const next = cameraAt(p).position;
      expect(Math.hypot(...next.map((v, k) => v - last[k]))).toBeLessThan(0.5);
      last = next;
    }
  });

  it("clamps progress outside 0..1", () => {
    expect(cameraAt(-1)).toEqual(cameraAt(0));
    expect(cameraAt(2)).toEqual(cameraAt(1));
  });
});

describe("stops", () => {
  it("shows a card at its stop and none halfway between two", () => {
    SHOTS.forEach((_, i) => expect(shotAt(progressAt(i))).toBe(i));
    expect(shotAt(1.5 / (SHOTS.length - 1))).toBeNull();
  });

  it("focus is full at its stop and gone at the next", () => {
    expect(focusOn(1, progressAt(1))).toBe(1);
    expect(focusOn(1, progressAt(2))).toBe(0);
  });

  // Where the room shows, the plain list does not: a project left out of the tour would not be on the page.
  it.each(["en", "es"] as const)("%s: every project in the content has its stop, and every stop its project", (locale) => {
    const ids = getPortfolioContent(locale).projects.map((p) => p.id);
    expect([...TOUR_IDS].sort()).toEqual([...ids].sort());
    expect(SHOTS.slice(1).map((s) => s.id)).toEqual([...TOUR_IDS]);
  });
});
