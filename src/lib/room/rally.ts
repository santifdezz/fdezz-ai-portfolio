/** An endless ping pong rally in closed form: the ball's place is a function of time, so any frame can be drawn alone. */
export const TABLE = { halfWidth: 0.7625, halfLength: 1.37, height: 0.76, net: 0.1525 } as const;
export const BALL_RADIUS = 0.02;

/** Seconds from one paddle to the other. */
export const SHOT_SECONDS = 0.92;
/** Where the paddles meet the ball: just behind each end of the table, a little above it. */
export const REACH = TABLE.halfLength + 0.16;
const HIT_HEIGHT = 0.2;
/** Fraction of a shot at which the ball bounces, on the receiver's half. */
const BOUNCE = 0.68;

export interface RallyFrame {
  /** Ball centre, in table space: x across, y up from the floor, z along (the reader's end is +z). */
  ball: { x: number; y: number; z: number };
  /** Lateral position of the paddles: the reader's and the rival's. */
  near: number;
  far: number;
  /** 0..1, one at the instant a paddle hits. */
  nearHit: number;
  farHit: number;
}

/** Where hit number `n` lands across the table; bounded, and never the same line twice in a row. */
const lane = (n: number) => 0.44 * Math.sin(n * 2.4) + 0.12 * Math.sin(n * 5.1);

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** A parabola through y0 at 0 and y1 at 1 that rises `lift` over the straight line at the middle. */
const arc = (y0: number, y1: number, lift: number, t: number) => mix(y0, y1, t) + 4 * lift * t * (1 - t);
const smooth = (t: number) => t * t * (3 - 2 * t);

export function rallyAt(seconds: number): RallyFrame {
  const at = Math.max(0, seconds) / SHOT_SECONDS;
  const n = Math.floor(at);
  const t = at - n;
  const away = n % 2 === 0; // even shots leave the reader's paddle
  const from = away ? REACH : -REACH;
  const rest = TABLE.height + BALL_RADIUS;
  const y = t < BOUNCE ? arc(rest + HIT_HEIGHT, rest, 0.16, t / BOUNCE) : arc(rest, rest + HIT_HEIGHT, 0.07, (t - BOUNCE) / (1 - BOUNCE));
  const [x0, x1] = [lane(n), lane(n + 1)];
  // The paddle that just hit drifts to where it will be needed; the other one is already waiting.
  const drift = mix(x0, lane(n + 2), smooth(t));
  const hit = Math.max(0, 1 - Math.min(t, 1 - t) / 0.16);
  const leaving = t < 0.5;
  return {
    ball: { x: mix(x0, x1, t), y, z: mix(from, -from, t) },
    near: away ? drift : x1,
    far: away ? x1 : drift,
    nearHit: away === leaving ? hit : 0,
    farHit: away === leaving ? 0 : hit,
  };
}
