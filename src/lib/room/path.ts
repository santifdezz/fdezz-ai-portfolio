/** The tour's camera work: where it stops, and where it is for any scroll position. Metres; the room is 6.2 × 5. */
export type Vec3 = readonly [x: number, y: number, z: number];

export interface Shot {
  id: string;
  position: Vec3;
  target: Vec3;
  /** Vertical field of view, degrees. */
  fov: number;
  /** How far the subject sits left of centre to clear the card, as a fraction of the stage width (negative: right). */
  shift: number;
}

/** The projects in the order the camera visits them: around the room, and Planner, which made it, from outside. */
export const TOUR_IDS = ["makineo", "cuadroscan", "makineobeats", "chutabol", "smashit", "punch", "planner"] as const;
export type TourId = (typeof TOUR_IDS)[number];

/** Opens on the whole room, visits each object and pulls back out to show what the room is. */
export const SHOTS: readonly Shot[] = [
  { id: "room", position: [13.5, 9.5, 12.75], target: [3.1, 0.7, 2.45], fov: 30, shift: -0.13 },
  { id: "makineo", position: [2.75, 1.6, 4.1], target: [2.2, 1.3, 0], fov: 37, shift: 0.17 },
  { id: "cuadroscan", position: [2.05, 1.52, 1.2], target: [0, 1.55, 1.2], fov: 40, shift: 0.17 },
  { id: "makineobeats", position: [3.05, 2.1, 3.5], target: [0.2, 1.3, 2.9], fov: 44, shift: 0.17 },
  { id: "chutabol", position: [3.2, 1.12, 5.75], target: [2.62, 0.64, 4.18], fov: 38, shift: 0.17 },
  { id: "smashit", position: [4.5, 1.62, 6.35], target: [4.45, 0.62, 2.95], fov: 42, shift: 0.17 },
  { id: "punch", position: [5.9, 1.55, 2.75], target: [5.05, 1.4, 0.35], fov: 49, shift: 0.15 },
  { id: "planner", position: [19.9, 15.6, 19.3], target: [3.1, 0.8, 2.5], fov: 19, shift: 0.16 },
];

/** Share of each leg the camera stays put around a stop, so a card can be read without the room sliding under it. */
const HOLD = 0.2;
/** How close to a stop (in legs) its card shows. */
const CARD_REACH = 0.34;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a * (1 - t) + b * t; // exact at both ends
const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const legs = SHOTS.length - 1;

/** Scroll progress (0..1) at which the camera rests on a shot. */
export const progressAt = (index: number) => clamp01(index / legs);

/** The shot whose card is showing, or null while the camera travels. */
export function shotAt(progress: number): number | null {
  const at = clamp01(progress) * legs;
  const nearest = Math.round(at);
  return Math.abs(at - nearest) <= CARD_REACH ? nearest : null;
}

/** 0..1: how much the camera is on a shot; its lights and motion follow it. */
export function focusOn(index: number, progress: number): number {
  const at = clamp01(progress) * legs;
  return clamp01(1 - (Math.abs(at - index) - HOLD) / (0.75 - HOLD));
}

export function cameraAt(progress: number): Omit<Shot, "id"> {
  const at = clamp01(progress) * legs;
  const i = Math.min(legs - 1, Math.floor(at));
  const t = ease(clamp01((at - i - HOLD) / (1 - 2 * HOLD)));
  const [a, b] = [SHOTS[i], SHOTS[i + 1]];
  return {
    position: mix3(a.position, b.position, t),
    target: mix3(a.target, b.target, t),
    fov: mix(a.fov, b.fov, t),
    shift: mix(a.shift, b.shift, t),
  };
}
