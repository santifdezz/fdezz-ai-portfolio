import { describe, expect, it } from "vitest";
import { AUDITS, AUDITS_SHEET, punchFrom, roundAt } from "./audits";

const ROUND = 5;

describe("the boxing machine", () => {
  it.each(AUDITS.map((a, i) => [a.host, i] as const))("%s: the bag hangs still, then the mark climbs to the real one and stays", (_, i) => {
    const audit = AUDITS[i];
    const start = i * ROUND;
    expect(roundAt(start + 0.5)).toEqual({ audit, mark: null, counted: 0, swing: 0 });
    let last = 0;
    for (let t = 0.91; t < ROUND - 0.01; t += 0.05) {
      const { mark } = roundAt(start + t);
      expect(mark).toBeGreaterThanOrEqual(last);
      expect(mark).toBeLessThanOrEqual(audit.score);
      last = mark!;
    }
    expect(last).toBe(audit.score);
  });

  it("goes round all the sites and starts over", () => {
    const hosts = AUDITS.map((_, i) => roundAt(i * ROUND + 1).audit.host);
    expect(new Set(hosts).size).toBe(AUDITS.length);
    expect(roundAt(AUDITS.length * ROUND + 1)).toEqual(roundAt(1));
  });

  it("swings away from the punch first and is almost still by the next site", () => {
    expect(roundAt(1.05).swing).toBeGreaterThan(0.3);
    expect(Math.abs(roundAt(ROUND - 0.01).swing)).toBeLessThan(0.01);
  });

  it("a visitor's punch lands at once: on the site still waiting for one, or on the next", () => {
    const hit = (time: number) => roundAt(punchFrom(time) + 0.05);
    expect(hit(0.4).audit).toBe(AUDITS[0]);
    expect(hit(3).audit).toBe(AUDITS[1]);
    expect(hit(AUDITS.length * ROUND - 0.1).audit).toBe(AUDITS[0]);
    for (const time of [0.4, 3, 12.2]) {
      expect(hit(time).mark).not.toBeNull();
      expect(hit(time).swing).toBeGreaterThan(0.2);
    }
  });

  it("hitting it again and again goes site by site", () => {
    let time = 0;
    const hosts = AUDITS.map(() => roundAt((time = punchFrom(time + 0.1))).audit.host);
    expect(hosts).toEqual(AUDITS.map((a) => a.host));
  });

  it("every thumbnail is inside the sheet", () => {
    for (const { crop: [x, y, w, h] } of AUDITS) {
      expect(x + w).toBeLessThanOrEqual(AUDITS_SHEET.width);
      expect(y + h).toBeLessThanOrEqual(AUDITS_SHEET.height);
    }
  });
});
