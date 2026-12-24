import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COPY } from "@/components/editorial/copy";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { PHOTO_IDS, photoOf, photoSrc } from "./photos";

describe("photos of the room", () => {
  it.each(PHOTO_IDS)("%s: is in public/ and says what it shows in both languages", (id) => {
    expect(existsSync(`public${photoSrc(id)}`)).toBe(true);
    expect(COPY.en.work.tour.photos[id]).toBeTruthy();
    expect(COPY.es.work.tour.photos[id]).not.toBe(COPY.en.work.tour.photos[id]);
  });

  it("every project has its corner's photo, or a picture of its own to show instead", () => {
    const projects = getPortfolioContent("en").projects;
    for (const p of projects) expect(photoOf(p.id) ?? p.media?.src, p.id).toBeTruthy();
    expect(projects.filter((p) => !photoOf(p.id)).map((p) => p.id)).toEqual(["planner"]);
    expect(photoOf("room")).toBeNull();
  });
});
