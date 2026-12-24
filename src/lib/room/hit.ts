import type { TourId, Vec3 } from "./path";

/** What can be clicked in the room, as boxes in metres. Furniture with no project of its own is Planner's. */
interface Zone {
  id: TourId;
  min: Vec3;
  max: Vec3;
}

export const ZONES: readonly Zone[] = [
  { id: "makineo", min: [1.3, 0, 0], max: [3.1, 2.42, 0.68] },
  { id: "makineo", min: [2.02, 0, 0.85], max: [2.62, 0.9, 1.42] }, // the desk chair
  { id: "cuadroscan", min: [0, 0.92, 0.76], max: [0.16, 2.5, 1.64] },
  { id: "makineobeats", min: [0, 0, 2.02], max: [0.64, 2.12, 3.78] },
  { id: "chutabol", min: [2.02, 0, 3.78], max: [3.22, 0.95, 4.58] },
  { id: "smashit", min: [3.68, 0, 1.75], max: [5.12, 0.85, 4.65] },
  { id: "punch", min: [4.6, 0, 0], max: [5.44, 2.22, 0.78] },
  { id: "planner", min: [0.8, 0, 3.55], max: [1.76, 0.82, 4.5] }, // armchair
  { id: "planner", min: [3.38, 0, 0], max: [4.5, 0.78, 0.4] }, // cube shelf
  { id: "planner", min: [0, 0, 3.94], max: [0.42, 0.78, 4.76] }, // record shelf
  { id: "planner", min: [5.64, 0, 0.28], max: [6.0, 1.66, 0.64] }, // floor lamp
  { id: "planner", min: [0.26, 0, 1.58], max: [0.62, 0.97, 1.94] }, // plant
];

/** Distance along the ray at which it enters the box, or null if it misses it. */
function enters({ min, max }: Zone, from: Vec3, direction: Vec3): number | null {
  let near = 0;
  let far = Infinity;
  for (let k = 0; k < 3; k++) {
    if (direction[k] === 0) {
      if (from[k] < min[k] || from[k] > max[k]) return null;
      continue;
    }
    const a = (min[k] - from[k]) / direction[k];
    const b = (max[k] - from[k]) / direction[k];
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
  }
  return near <= far ? near : null;
}

/** The project whose object a ray meets first, or null. */
export function pick(from: Vec3, direction: Vec3): TourId | null {
  let best: { id: TourId; at: number } | null = null;
  for (const zone of ZONES) {
    const at = enters(zone, from, direction);
    if (at !== null && (best === null || at < best.at)) best = { id: zone.id, at };
  }
  return best?.id ?? null;
}
