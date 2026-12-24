/** ChutaBol's corner: two bobbleheads heading a ball to each other forever. Closed form, so any instant can be asked for. */

/** Seconds between headers. */
const FLIGHT = 0.95;
/** Metres each stands from the middle. */
export const STANCE = 0.21;
/** Height of the ball when a forehead meets it, and how much it climbs on the way. */
export const CONTACT = 0.408;
const CLIMB = 0.17;

export interface HeadersMoment {
  /** Across the pitch: -STANCE is over the first player, STANCE over the second. */
  x: number;
  y: number;
  /** 0..1, how far into the header each player is: 1 at the touch. */
  nods: readonly [number, number];
}

/** A pulse around a touch: it winds up quickly before it and settles after. */
const pulse = (since: number) => (since < 0 ? Math.max(0, 1 + since / 0.14) : Math.max(0, 1 - since / 0.32));

export function headersAt(time: number): HeadersMoment {
  const lap = FLIGHT * 2;
  const t = ((time % lap) + lap) % lap;
  const way = t < FLIGHT ? 1 : -1; // the first player heads it at 0, the second at FLIGHT
  const u = (t % FLIGHT) / FLIGHT;
  const nod = (touch: number) => {
    const since = ((t - touch + lap / 2 + lap) % lap) - lap / 2;
    return pulse(since);
  };
  return {
    x: way * STANCE * (2 * u - 1),
    y: CONTACT + CLIMB * 4 * u * (1 - u),
    nods: [nod(0), nod(FLIGHT)],
  };
}
