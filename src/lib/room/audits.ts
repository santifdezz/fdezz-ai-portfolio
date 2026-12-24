/** Punch's corner: a boxing machine that hits websites and gives the mark Punch gave them. */

/** Where the screenshots come from, in pixels: the project's own capture. */
export const AUDITS_SHEET = { src: "/work/punch.jpg", width: 1500, height: 937 } as const;

export interface Audit {
  host: string;
  /** Out of 100, as the showcase published it (16 to 25 October 2026). */
  score: number;
  /** Its thumbnail on the sheet: [x, y, width, height]. */
  crop: readonly [number, number, number, number];
}

export const AUDITS: readonly Audit[] = [
  { host: "makineo.es", score: 80, crop: [577, 300, 331, 164] },
  { host: "sfseoane.es", score: 82, crop: [227, 300, 331, 164] },
  { host: "www.wikipedia.org", score: 85, crop: [577, 637, 331, 164] },
  { host: "news.ycombinator.com", score: 64, crop: [227, 637, 331, 164] },
  { host: "www.gov.uk", score: 94, crop: [926, 637, 331, 164] },
];

/** Seconds a site is up; the punch lands, the mark counts up and then it stays to be read. */
const ROUND = 5;
const PUNCH_AT = 0.9;
const COUNT = 1.3;

export interface Round {
  audit: Audit;
  /** The mark on the display, or null before the punch. */
  mark: number | null;
  /** 0..1, how far through the count. */
  counted: number;
  /** Radians the bag hangs from the vertical; positive is away from whoever hits it. */
  swing: number;
}

export function roundAt(time: number): Round {
  const t = Math.max(0, time);
  const audit = AUDITS[Math.floor(t / ROUND) % AUDITS.length];
  const since = (t % ROUND) - PUNCH_AT;
  if (since < 0) return { audit, mark: null, counted: 0, swing: 0 };
  const counted = Math.min(1, since / COUNT);
  return {
    audit,
    mark: Math.round(audit.score * (1 - (1 - counted) ** 3)),
    counted,
    swing: 0.8 * Math.exp(-since * 1.5) * Math.sin(since * 8.5),
  };
}

/**
 * A visitor's own punch at `time`: the time to jump to so that it lands now. It
 * goes to the site that is waiting for its punch or, if that one already has
 * its mark, to the next.
 */
export function punchFrom(time: number): number {
  const t = Math.max(0, time);
  const round = Math.floor(t / ROUND);
  return (t % ROUND < PUNCH_AT ? round : round + 1) * ROUND + PUNCH_AT;
}
