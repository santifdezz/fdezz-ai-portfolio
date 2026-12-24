import { describe, expect, it } from "vitest";
import { pick } from "./hit";
import { SHOTS, TOUR_IDS, type Vec3 } from "./path";

const toward = (from: Vec3, to: Vec3): Vec3 => [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
const overview = SHOTS[0].position;

describe("pick", () => {
  // Points on each object, in metres; what the camera sees from the opening shot.
  it.each([
    ["the star", [2.2, 1.9, 0.02], "makineo"],
    ["the board", [0.05, 1.75, 1.2], "cuadroscan"],
    ["the booth", [0.34, 0.9, 2.9], "makineobeats"],
    ["the pitch", [2.62, 0.43, 4.18], "chutabol"],
    ["the ping pong table", [4.4, 0.7, 3.2], "smashit"],
    ["the marquee", [5.02, 2.02, 0.5], "punch"],
    ["the armchair", [1.28, 0.6, 4.02], "planner"],
  ] as const)("from the opening shot, %s", (_, point, id) => {
    expect(pick(overview, toward(overview, point))).toBe(id);
  });

  it("nothing on the bare floor, or looking away from the room", () => {
    expect(pick(overview, toward(overview, [1.9, 0, 4.9]))).toBeNull();
    expect(pick(overview, [1, 1, 1])).toBeNull();
  });

  it("the object in front wins over the one behind it", () => {
    // Along the floor from the front: the table stands before the boxing machine.
    expect(pick([5, 0.5, 7], [0, 0, -1])).toBe("smashit");
    expect(pick([5, 0.5, 1.2], [0, 0, -1])).toBe("punch");
  });

  it("each project's own shot looks straight at its object", () => {
    for (const { id, position, target } of SHOTS.slice(1, -1)) expect(pick(position, toward(position, target))).toBe(id);
  });

  it("every project can be reached by clicking something", () => {
    const seen = new Set<string | null>();
    for (let x = 0; x <= 6.2; x += 0.1) for (let z = 0; z <= 5; z += 0.1) for (const y of [0.3, 1.2, 1.9]) seen.add(pick(overview, toward(overview, [x, y, z])));
    for (const id of TOUR_IDS) expect(seen).toContain(id);
  });
});
